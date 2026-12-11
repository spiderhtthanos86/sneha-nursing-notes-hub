const crypto = require("crypto");
const express = require("express");
const Note = require("../models/Note");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const adminLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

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

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * POST /api/admin/notes
 * Protected by x-admin-key header matching ADMIN_SECRET_KEY.
 * Allows adding new note metadata + b2FileKey cleanly.
 */
router.post("/notes", adminLimiter, async (req, res, next) => {
  try {
    if (!process.env.ADMIN_SECRET_KEY) {
      return res.status(500).json({ error: "ADMIN_SECRET_KEY is not configured on the server." });
    }

    const providedKey = req.headers["x-admin-key"];
    if (!isValidAdminKey(providedKey)) {
      return res.status(401).json({ error: "Unauthorized: invalid or missing x-admin-key header." });
    }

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
      icon,
      b2FileKey,
      isActive,
    } = req.body || {};

    if (!title || !subject || !semesterOrExam || !description || !pageCount || !priceInr || !b2FileKey) {
      return res.status(400).json({
        error:
          "Missing required fields: title, subject, semesterOrExam, description, pageCount, priceInr, and b2FileKey are required.",
      });
    }

    const finalSlug = slug ? slugify(slug) : slugify(title);
    if (!finalSlug) {
      return res.status(400).json({ error: "Unable to generate a valid slug." });
    }

    const existing = await Note.findOne({ slug: finalSlug });
    if (existing) {
      return res.status(409).json({ error: `A note with slug "${finalSlug}" already exists.` });
    }

    const created = await Note.create({
      title: String(title).trim(),
      slug: finalSlug,
      subject: String(subject).trim(),
      semesterOrExam: String(semesterOrExam).trim(),
      description: String(description).trim(),
      topicsCovered: Array.isArray(topicsCovered)
        ? topicsCovered.map((t) => String(t).trim()).filter(Boolean)
        : [],
      pageCount: Number(pageCount),
      priceInr: Number(priceInr),
      coverImageUrl: coverImageUrl ? String(coverImageUrl).trim() : "",
      samplePdfUrl: samplePdfUrl ? String(samplePdfUrl).trim() : "",
      icon: icon ? String(icon).trim() : "📘",
      b2FileKey: String(b2FileKey).trim(),
      isActive: typeof isActive === "boolean" ? isActive : true,
    });

    const safeNote = created.toObject();
    delete safeNote.b2FileKey;

    return res.status(201).json({ note: safeNote });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
