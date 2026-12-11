const express = require("express");
const Note = require("../models/Note");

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
      .select("-b2FileKey -__v")
      .sort({ createdAt: 1 })
      .lean();

    res.json({ notes });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
