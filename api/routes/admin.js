const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");
const Order = require("../models/Order");
const { createPresignedUploadUrl } = require("../config/b2");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const adminLimiter = createRateLimiter({ windowMs: 60_000, max: 60 });
const failedAdminAuthBuckets = new Map();
const MAX_FAILED_ADMIN_ATTEMPTS = 6;
const FAILED_ADMIN_WINDOW_MS = 5 * 60_000;

const VALID_NOTE_TYPES = new Set(["topic", "unit", "subject", "semester", "course"]);

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  return (
    (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || ""))
      .split(",")[0]
      .trim() ||
    req.ip ||
    "unknown"
  );
}

function isSafeB2Key(key, prefix) {
  return (
    typeof key === "string" &&
    key.startsWith(prefix) &&
    !key.includes("..") &&
    key.length <= 240
  );
}

function isSafeAssetUrl(url) {
  if (!url) return true;
  return /^https:\/\//i.test(url) || (url.startsWith("/") && !url.startsWith("//"));
}

function isValidAdminKey(providedKey) {
  const expectedKey = process.env.ADMIN_SECRET_KEY;
  if (!expectedKey || typeof providedKey !== "string") {
    return false;
  }
  const expectedBuf = Buffer.from(expectedKey, "utf8");
  const providedBuf = Buffer.from(providedKey, "utf8");
  if (expectedBuf.length !== providedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

function requireAdmin(req, res, next) {
  if (!process.env.ADMIN_SECRET_KEY) {
    return res.status(500).json({ error: "ADMIN_SECRET_KEY is not configured on the server." });
  }

  const ip = getClientIp(req);
  const now = Date.now();
  const failRecord = failedAdminAuthBuckets.get(ip);
  if (
    failRecord &&
    now - failRecord.start < FAILED_ADMIN_WINDOW_MS &&
    failRecord.count >= MAX_FAILED_ADMIN_ATTEMPTS
  ) {
    return res.status(429).json({
      error: "Too many failed Admin Key attempts. Please wait 5 minutes before trying again.",
    });
  }

  const providedKey = req.headers["x-admin-key"];
  if (!isValidAdminKey(providedKey)) {
    if (!failRecord || now - failRecord.start >= FAILED_ADMIN_WINDOW_MS) {
      failedAdminAuthBuckets.set(ip, { start: now, count: 1 });
      if (failedAdminAuthBuckets.size > 1000) {
        for (const [k, v] of failedAdminAuthBuckets.entries()) {
          if (now - v.start >= FAILED_ADMIN_WINDOW_MS) failedAdminAuthBuckets.delete(k);
        }
      }
    } else {
      failRecord.count += 1;
    }
    return res.status(401).json({ error: "Unauthorized: invalid or missing Admin Secret Key." });
  }

  failedAdminAuthBuckets.delete(ip);
  return next();
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildSemesterOrExamLabel({ semesterOrExam, courseName, semesterName }) {
  if (semesterOrExam && String(semesterOrExam).trim()) {
    return String(semesterOrExam).trim();
  }
  const parts = [courseName, semesterName]
    .map((v) => String(v || "").trim())
    .filter(Boolean);
  return parts.join(" · ") || "";
}

router.use(adminLimiter, requireAdmin);

/**
 * GET /api/admin/notes
 * List all notes (active & hidden) for the Admin management dashboard.
 */
router.get("/notes", async (_req, res, next) => {
  try {
    const notes = await Note.find({})
      .select("+b2FileKey +sampleB2Key -__v")
      .sort({ createdAt: -1 })
      .lean();
    res.json({ notes });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/upload-url
 * Generate a 15-minute presigned PUT URL for uploading a PDF or ZIP directly
 * from browser to Backblaze B2 under organized type folders (notes/<type>/ or samples/<type>/).
 */
router.post("/upload-url", async (req, res, next) => {
  try {
    const {
      filename,
      folder = "notes",
      noteType = "subject",
      contentType = "application/pdf",
    } = req.body || {};

    if (!filename || typeof filename !== "string") {
      return res.status(400).json({ error: "Filename is required." });
    }

    const cleanType = VALID_NOTE_TYPES.has(String(noteType).toLowerCase())
      ? String(noteType).toLowerCase()
      : "subject";

    const isSample = folder === "samples";
    const lowerFilename = filename.toLowerCase();
    const isZip =
      !isSample &&
      (lowerFilename.endsWith(".zip") ||
        contentType === "application/zip" ||
        contentType === "application/x-zip-compressed");

    const isPdf =
      lowerFilename.endsWith(".pdf") || contentType === "application/pdf";

    if (!isPdf && !isZip) {
      return res.status(400).json({
        error: isSample
          ? "Free sample files must be PDF (.pdf)."
          : "Only PDF (.pdf) or ZIP (.zip) files are allowed.",
      });
    }

    const ext = isZip ? "zip" : "pdf";
    const finalContentType = isZip ? "application/zip" : "application/pdf";
    const baseName =
      slugify(filename.replace(/\.(pdf|zip)$/i, "")) || "nursing-note";
    const stamp = `${Date.now()}-${crypto.randomBytes(2).toString("hex")}`;
    const prefix = isSample ? `samples/${cleanType}` : `notes/${cleanType}`;
    const fileKey = `${prefix}/${stamp}-${baseName}.${ext}`;

    const uploadUrl = await createPresignedUploadUrl(fileKey, finalContentType);
    return res.json({
      uploadUrl,
      fileKey,
      contentType: finalContentType,
      fileFormat: ext,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/admin/notes
 * Protected by x-admin-key header matching ADMIN_SECRET_KEY.
 */
router.post("/notes", async (req, res, next) => {
  try {
    const {
      title,
      slug,
      noteType = "subject",
      courseName = "",
      semesterName = "",
      subject,
      unitName = "",
      topicName = "",
      semesterOrExam,
      description,
      pageCount,
      priceInr,
      fileFormat,
      coverImageUrl,
      samplePdfUrl,
      sampleB2Key,
      icon,
      b2FileKey,
      isActive,
    } = req.body || {};

    const cleanType = String(noteType || "subject").trim().toLowerCase();
    if (!VALID_NOTE_TYPES.has(cleanType)) {
      return res.status(400).json({ error: "Invalid noteType selected." });
    }

    if (!title || !subject || !description || !pageCount || !priceInr || !b2FileKey) {
      return res.status(400).json({
        error:
          "Missing required fields: title, subject, description, pageCount, priceInr, and paid PDF/ZIP file are required.",
      });
    }

    const parsedPages = Number(pageCount);
    const parsedPrice = Number(priceInr);
    if (
      !Number.isFinite(parsedPages) ||
      parsedPages < 1 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 1
    ) {
      return res.status(400).json({
        error: "Page count and price in INR must be positive numbers.",
      });
    }

    let finalSlug = slug ? slugify(slug) : slugify(title);
    if (!finalSlug) {
      return res.status(400).json({ error: "Unable to generate a valid slug." });
    }

    const existing = await Note.findOne({ slug: finalSlug });
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const cleanB2Key = String(b2FileKey).trim();
    if (!isSafeB2Key(cleanB2Key, "notes/")) {
      return res.status(400).json({ error: "Invalid paid notes file key." });
    }

    const cleanCoverUrl = coverImageUrl ? String(coverImageUrl).trim() : "";
    const cleanSampleUrl = samplePdfUrl ? String(samplePdfUrl).trim() : "";
    if (!isSafeAssetUrl(cleanCoverUrl) || !isSafeAssetUrl(cleanSampleUrl)) {
      return res.status(400).json({ error: "Invalid cover or sample URL protocol." });
    }

    const resolvedFormat =
      fileFormat === "zip" || cleanB2Key.toLowerCase().endsWith(".zip")
        ? "zip"
        : "pdf";

    const cleanSampleB2Key = sampleB2Key ? String(sampleB2Key).trim() : "";
    if (cleanSampleB2Key && !isSafeB2Key(cleanSampleB2Key, "samples/")) {
      return res.status(400).json({ error: "Invalid sample PDF file key." });
    }

    const resolvedSampleUrl = cleanSampleB2Key
      ? `/api/notes/${finalSlug}/sample`
      : cleanSampleUrl;

    const created = await Note.create({
      title: String(title).trim(),
      slug: finalSlug,
      noteType: cleanType,
      courseName: String(courseName || "").trim(),
      semesterName: String(semesterName || "").trim(),
      subject: String(subject).trim(),
      unitName: String(unitName || "").trim(),
      topicName: String(topicName || "").trim(),
      semesterOrExam: buildSemesterOrExamLabel({
        semesterOrExam,
        courseName,
        semesterName,
      }),
      description: String(description).trim(),
      pageCount: parsedPages,
      priceInr: parsedPrice,
      fileFormat: resolvedFormat,
      coverImageUrl: cleanCoverUrl,
      samplePdfUrl: resolvedSampleUrl,
      sampleB2Key: cleanSampleB2Key,
      icon: icon ? String(icon).trim() : "📘",
      b2FileKey: cleanB2Key,
      isActive: typeof isActive === "boolean" ? isActive : true,
    });

    const noteObj = created.toObject();
    return res.status(201).json({ note: noteObj });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/admin/notes/:id
 * Update an existing nursing note listing.
 */
router.patch("/notes/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid note ID." });
    }

    const existing = await Note.findById(id).select("+b2FileKey +sampleB2Key");
    if (!existing) {
      return res.status(404).json({ error: "Note not found." });
    }

    const body = req.body || {};
    if (body.title !== undefined) {
      const cleanTitle = String(body.title).trim();
      if (!cleanTitle) return res.status(400).json({ error: "Title cannot be empty." });
      existing.title = cleanTitle;
    }
    if (body.noteType !== undefined) {
      const cleanType = String(body.noteType).trim().toLowerCase();
      if (!VALID_NOTE_TYPES.has(cleanType)) {
        return res.status(400).json({ error: "Invalid noteType selected." });
      }
      existing.noteType = cleanType;
    }
    if (body.courseName !== undefined) existing.courseName = String(body.courseName).trim();
    if (body.semesterName !== undefined) existing.semesterName = String(body.semesterName).trim();
    if (body.subject !== undefined) {
      const cleanSubject = String(body.subject).trim();
      if (!cleanSubject) return res.status(400).json({ error: "Subject cannot be empty." });
      existing.subject = cleanSubject;
    }
    if (body.unitName !== undefined) existing.unitName = String(body.unitName).trim();
    if (body.topicName !== undefined) existing.topicName = String(body.topicName).trim();
    if (
      body.semesterOrExam !== undefined ||
      body.courseName !== undefined ||
      body.semesterName !== undefined
    ) {
      existing.semesterOrExam = buildSemesterOrExamLabel({
        semesterOrExam: body.semesterOrExam,
        courseName: existing.courseName,
        semesterName: existing.semesterName,
      });
    }
    if (body.description !== undefined) {
      const cleanDesc = String(body.description).trim();
      if (!cleanDesc) return res.status(400).json({ error: "Description cannot be empty." });
      existing.description = cleanDesc;
    }
    if (body.pageCount !== undefined) {
      const p = Number(body.pageCount);
      if (!Number.isFinite(p) || p < 1) {
        return res.status(400).json({ error: "Page count must be a positive number." });
      }
      existing.pageCount = p;
    }
    if (body.priceInr !== undefined) {
      const pr = Number(body.priceInr);
      if (!Number.isFinite(pr) || pr < 1) {
        return res.status(400).json({ error: "Price in INR must be a positive number." });
      }
      existing.priceInr = pr;
    }
    if (body.icon !== undefined) existing.icon = String(body.icon).trim() || "📘";
    if (body.coverImageUrl !== undefined) {
      const cleanCover = String(body.coverImageUrl).trim();
      if (!isSafeAssetUrl(cleanCover)) {
        return res.status(400).json({ error: "Invalid cover image URL protocol." });
      }
      existing.coverImageUrl = cleanCover;
    }
    if (body.b2FileKey !== undefined && String(body.b2FileKey).trim()) {
      const nextB2Key = String(body.b2FileKey).trim();
      if (!isSafeB2Key(nextB2Key, "notes/")) {
        return res.status(400).json({ error: "Invalid paid notes file key." });
      }
      existing.b2FileKey = nextB2Key;
      existing.fileFormat = existing.b2FileKey.toLowerCase().endsWith(".zip")
        ? "zip"
        : "pdf";
    }
    if (body.fileFormat === "pdf" || body.fileFormat === "zip") {
      existing.fileFormat = body.fileFormat;
    }
    if (body.sampleB2Key !== undefined) {
      const nextSampleKey = String(body.sampleB2Key).trim();
      if (nextSampleKey && !isSafeB2Key(nextSampleKey, "samples/")) {
        return res.status(400).json({ error: "Invalid sample PDF file key." });
      }
      existing.sampleB2Key = nextSampleKey;
      if (existing.sampleB2Key) {
        existing.samplePdfUrl = `/api/notes/${existing.slug}/sample`;
      }
    }
    if (body.samplePdfUrl !== undefined && !existing.sampleB2Key) {
      const nextSampleUrl = String(body.samplePdfUrl).trim();
      if (!isSafeAssetUrl(nextSampleUrl)) {
        return res.status(400).json({ error: "Invalid sample URL protocol." });
      }
      existing.samplePdfUrl = nextSampleUrl;
    }
    if (typeof body.isActive === "boolean") {
      existing.isActive = body.isActive;
    }

    await existing.save();
    return res.json({ note: existing.toObject() });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/admin/notes/:id
 * Remove a note listing from the catalog.
 */
router.delete("/notes/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid note ID." });
    }
    const deleted = await Note.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Note not found." });
    }
    return res.json({ deleted: true, id });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/orders
 * List student orders (default PAID, or ?status=ALL) with revenue summary for Admin dashboard.
 */
router.get("/orders", async (req, res, next) => {
  try {
    const statusParam = String(req.query.status || "PAID").toUpperCase();
    const filter = statusParam === "ALL" ? {} : { status: "PAID" };

    const orders = await Order.find(filter)
      .select("-razorpaySignature -razorpayOrderId -__v")
      .populate("noteId", "title subject semesterOrExam noteType")
      .sort({ createdAt: -1 })
      .limit(250)
      .lean();

    const paidOrders =
      statusParam === "ALL"
        ? orders.filter((o) => o.status === "PAID")
        : orders;

    const totalPaidOrders = paidOrders.length;
    const totalRevenueInr = paidOrders.reduce(
      (sum, o) => sum + Number(o.amountInr || 0),
      0
    );

    const formatted = orders.map((o) => ({
      _id: o._id,
      orderNumber: o.orderNumber,
      buyerName: o.buyerName,
      buyerEmail: o.buyerEmail,
      buyerPhone: o.buyerPhone,
      amountInr: o.amountInr,
      status: o.status,
      razorpayPaymentId: o.razorpayPaymentId || "",
      downloadCount: o.downloadCount || 0,
      maxDownloads: o.maxDownloads || 3,
      invoiceSentAt: o.invoiceSentAt || null,
      createdAt: o.createdAt,
      noteTitle: o.noteId?.title || "Deleted / Archived Note",
      noteSubject: o.noteId?.subject || "",
      noteType: o.noteId?.noteType || "",
    }));

    return res.json({
      orders: formatted,
      summary: {
        totalPaidOrders,
        totalRevenueInr,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
