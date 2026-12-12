const express = require("express");
const Note = require("../models/Note");
const { createPresignedSampleViewUrl } = require("../config/b2");

const router = express.Router();

const VALID_NOTE_TYPES = new Set(["topic", "unit", "subject", "semester", "course"]);

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * GET /api/notes
 * List active nursing notes with filters:
 * ?noteType=, ?course=, ?semester=, ?subject=, and multi-word ?search=
 * Strictly excludes private Backblaze B2 object keys.
 */
router.get("/", async (req, res, next) => {
  try {
    const { noteType, course, semester, subject, search } = req.query;
    const andClauses = [{ isActive: true }];

    if (noteType && typeof noteType === "string") {
      const cleanType = noteType.trim().toLowerCase();
      if (VALID_NOTE_TYPES.has(cleanType)) {
        andClauses.push({ noteType: cleanType });
      }
    }

    if (course && typeof course === "string" && course.trim() && course.trim().toLowerCase() !== "all") {
      const courseRegex = new RegExp(escapeRegex(course.trim().slice(0, 100)), "i");
      andClauses.push({
        $or: [{ courseName: courseRegex }, { semesterOrExam: courseRegex }],
      });
    }

    if (semester && typeof semester === "string" && semester.trim() && semester.trim().toLowerCase() !== "all") {
      const semRegex = new RegExp(escapeRegex(semester.trim().slice(0, 100)), "i");
      andClauses.push({
        $or: [{ semesterName: semRegex }, { semesterOrExam: semRegex }],
      });
    }

    if (subject && typeof subject === "string" && subject.trim() && subject.trim().toLowerCase() !== "all") {
      andClauses.push({
        subject: new RegExp(`^${escapeRegex(subject.trim().slice(0, 100))}$`, "i"),
      });
    }

    if (search && typeof search === "string" && search.trim()) {
      const tokens = search
        .trim()
        .slice(0, 150)
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 8);

      for (const token of tokens) {
        const tokenRegex = new RegExp(escapeRegex(token), "i");
        andClauses.push({
          $or: [
            { title: tokenRegex },
            { noteType: tokenRegex },
            { courseName: tokenRegex },
            { semesterName: tokenRegex },
            { semesterOrExam: tokenRegex },
            { subject: tokenRegex },
            { unitName: tokenRegex },
            { topicName: tokenRegex },
            { description: tokenRegex },
          ],
        });
      }
    }

    const isUnfiltered = andClauses.length === 1;
    const filter = isUnfiltered ? andClauses[0] : { $and: andClauses };

    const [notes, allActiveMeta] = await Promise.all([
      Note.find(filter)
        .select("-b2FileKey -sampleB2Key -__v")
        .sort({ createdAt: -1 })
        .lean(),
      isUnfiltered
        ? Promise.resolve(null)
        : Note.find({ isActive: true })
            .select("courseName semesterName -_id")
            .lean(),
    ]);

    const facetSource = allActiveMeta || notes;

    const courses = [
      ...new Set(
        facetSource
          .map((n) => String(n.courseName || "").trim())
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

    const semesters = [
      ...new Set(
        facetSource
          .map((n) => String(n.semesterName || "").trim())
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

    res.json({ notes, facets: { courses, semesters } });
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
    const slug = String(req.params.slug || "").trim().toLowerCase().slice(0, 160);
    if (!slug) {
      return res.status(400).json({ error: "Invalid sample slug." });
    }
    const note = await Note.findOne({ slug, isActive: true }).select("+sampleB2Key");
    if (!note) {
      return res.status(404).json({ error: "Sample preview not found." });
    }

    if (note.sampleB2Key) {
      const signedUrl = await createPresignedSampleViewUrl(note.sampleB2Key, note.slug);
      return res.redirect(302, signedUrl);
    }

    if (
      note.samplePdfUrl &&
      !note.samplePdfUrl.startsWith("/api/notes/") &&
      /^https:\/\//i.test(note.samplePdfUrl)
    ) {
      return res.redirect(302, note.samplePdfUrl);
    }

    return res.status(404).json({ error: "No free sample PDF uploaded for this note." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
