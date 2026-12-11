const express = require("express");
const Note = require("../models/Note");
const { createPresignedSampleViewUrl } = require("../config/b2");

const router = express.Router();

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * GET /api/notes
 * List active nursing notes with optional ?subject= and ?search= query filters.
 * Strictly excludes private Backblaze B2 object keys.
 */
router.get("/", async (req, res, next) => {
  try {
    const { subject, search } = req.query;
    const filter = { isActive: true };

    if (subject && typeof subject === "string" && subject.trim() && subject.trim().toLowerCase() !== "all") {
      filter.subject = new RegExp(`^${escapeRegex(subject.trim())}$`, "i");
    }

    if (search && typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { title: regex },
        { subject: regex },
        { semesterOrExam: regex },
        { description: regex },
        { topicsCovered: regex },
      ];
    }

    const notes = await Note.find(filter)
      .select("-b2FileKey -sampleB2Key -__v")
      .sort({ createdAt: 1 })
      .lean();

    res.json({ notes });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/notes/:slug/sample
 * Serves the 2-page free sample preview PDF via a 15-minute inline B2 presigned URL.
 */
router.get("/:slug/sample", async (req, res, next) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    const note = await Note.findOne({ slug, isActive: true }).select("+sampleB2Key");
    if (!note) {
      return res.status(404).json({ error: "Sample preview not found." });
    }

    if (note.sampleB2Key) {
      const signedUrl = await createPresignedSampleViewUrl(note.sampleB2Key, note.slug);
      return res.redirect(302, signedUrl);
    }

    if (note.samplePdfUrl && !note.samplePdfUrl.startsWith("/api/notes/")) {
      return res.redirect(302, note.samplePdfUrl);
    }

    return res.status(404).json({ error: "No free sample PDF uploaded for this note." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
