const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");
const Order = require("../models/Order");
const { createPresignedUploadUrl } = require("../config/b2");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const adminLimiter = createRateLimiter({ windowMs: 60_000, max: 30 });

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
  const providedKey = req.headers["x-admin-key"];
  if (!isValidAdminKey(providedKey)) {
    return res.status(401).json({ error: "Unauthorized: invalid or missing Admin Secret Key." });
  }
  return next();
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeTopics(topicsCovered) {
  if (Array.isArray(topicsCovered)) {
    return topicsCovered.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof topicsCovered === "string") {
    return topicsCovered
      .split(/\r?\n|,/)
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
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
 * Generate a 15-minute presigned PUT URL for uploading a PDF directly from browser to Backblaze B2.
 */
router.post("/upload-url", async (req, res, next) => {
  try {
    const { filename, folder = "notes", contentType = "application/pdf" } = req.body || {};

    if (!filename || typeof filename !== "string") {
      return res.status(400).json({ error: "Filename is required." });
    }
    if (contentType !== "application/pdf") {
      return res.status(400).json({ error: "Only PDF files (application/pdf) are allowed." });
    }

    const safeFolder = folder === "samples" ? "samples" : "notes";
    const baseName = slugify(filename.replace(/\.pdf$/i, "")) || "nursing-note";
    const stamp = Date.now();
    const fileKey = `${safeFolder}/${stamp}-${baseName}.pdf`;

    const uploadUrl = await createPresignedUploadUrl(fileKey, "application/pdf");
    return res.json({ uploadUrl, fileKey });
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
      subject,
      semesterOrExam,
      description,
      topicsCovered,
      pageCount,
      priceInr,
      coverImageUrl,
      samplePdfUrl,
      sampleB2Key,
      icon,
      b2FileKey,
      isActive,
    } = req.body || {};

    if (!title || !subject || !semesterOrExam || !description || !pageCount || !priceInr || !b2FileKey) {
      return res.status(400).json({
        error:
          "Missing required fields: title, subject, semesterOrExam, description, pageCount, priceInr, and paid PDF file are required.",
      });
    }

    const parsedPages = Number(pageCount);
    const parsedPrice = Number(priceInr);
    if (!Number.isFinite(parsedPages) || parsedPages < 1 || !Number.isFinite(parsedPrice) || parsedPrice < 1) {
      return res.status(400).json({ error: "Page count and price in INR must be positive numbers." });
    }

    let finalSlug = slug ? slugify(slug) : slugify(title);
    if (!finalSlug) {
      return res.status(400).json({ error: "Unable to generate a valid slug." });
    }

    const existing = await Note.findOne({ slug: finalSlug });
    if (existing) {
      finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
    }

    const cleanSampleB2Key = sampleB2Key ? String(sampleB2Key).trim() : "";
    const resolvedSampleUrl = cleanSampleB2Key
      ? `/api/notes/${finalSlug}/sample`
      : samplePdfUrl
        ? String(samplePdfUrl).trim()
        : "";

    const created = await Note.create({
      title: String(title).trim(),
      slug: finalSlug,
      subject: String(subject).trim(),
      semesterOrExam: String(semesterOrExam).trim(),
      description: String(description).trim(),
      topicsCovered: normalizeTopics(topicsCovered),
      pageCount: parsedPages,
      priceInr: parsedPrice,
      coverImageUrl: coverImageUrl ? String(coverImageUrl).trim() : "",
      samplePdfUrl: resolvedSampleUrl,
      sampleB2Key: cleanSampleB2Key,
      icon: icon ? String(icon).trim() : "📘",
      b2FileKey: String(b2FileKey).trim(),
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
    if (body.title !== undefined) existing.title = String(body.title).trim();
    if (body.subject !== undefined) existing.subject = String(body.subject).trim();
    if (body.semesterOrExam !== undefined) existing.semesterOrExam = String(body.semesterOrExam).trim();
    if (body.description !== undefined) existing.description = String(body.description).trim();
    if (body.topicsCovered !== undefined) existing.topicsCovered = normalizeTopics(body.topicsCovered);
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
    if (body.coverImageUrl !== undefined) existing.coverImageUrl = String(body.coverImageUrl).trim();
    if (body.b2FileKey !== undefined && String(body.b2FileKey).trim()) {
      existing.b2FileKey = String(body.b2FileKey).trim();
    }
    if (body.sampleB2Key !== undefined) {
      existing.sampleB2Key = String(body.sampleB2Key).trim();
      if (existing.sampleB2Key) {
        existing.samplePdfUrl = `/api/notes/${existing.slug}/sample`;
      }
    }
    if (body.samplePdfUrl !== undefined && !existing.sampleB2Key) {
      existing.samplePdfUrl = String(body.samplePdfUrl).trim();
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
      .populate("noteId", "title subject semesterOrExam")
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
