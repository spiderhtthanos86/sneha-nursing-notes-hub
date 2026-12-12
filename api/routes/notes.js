const express = require("express");
const Note = require("../models/Note");
const { createPresignedSampleViewUrl } = require("../config/b2");

const router = express.Router();

const VALID_NOTE_TYPES = new Set(["topic", "unit", "subject", "semester", "course"]);

function escapeRegex(input) {
  return String(input).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const ROMAN_DIGIT_PAIRS = [
  ["I", "1"],
  ["II", "2"],
  ["III", "3"],
  ["IV", "4"],
  ["V", "5"],
  ["VI", "6"],
  ["VII", "7"],
  ["VIII", "8"],
];

function buildCourseRegex(courseInput) {
  const clean = courseInput.trim().slice(0, 100);
  const lower = clean.toLowerCase().replace(/[.\s]/g, "");
  if (lower === "bscnursing") {
    return /^b\.?\s*sc\.?\s*nursing(?:\s*·|$)/i;
  }
  if (lower === "pbbbscnursing" || lower === "pbbscnursing") {
    return /^p\.?\s*b\.?\s*b\.?\s*sc\.?\s*nursing(?:\s*·|$)/i;
  }
  if (lower === "mscnursing") {
    return /^m\.?\s*sc\.?\s*nursing(?:\s*·|$)/i;
  }
  if (lower === "phdnursing") {
    return /^ph\.?\s*d\.?\s*nursing(?:\s*·|$)/i;
  }
  return new RegExp(`^${escapeRegex(clean)}(?:\\s*·|$)`, "i");
}

function buildSemesterClauses(semesterInput) {
  const clean = semesterInput.trim().slice(0, 100);
  const exactSemNameRegex = new RegExp(`^${escapeRegex(clean)}$`, "i");
  const boundSemOrExamRegex = new RegExp(
    `(?:^|·\\s*)${escapeRegex(clean)}$`,
    "i"
  );
  const clauses = [
    { semesterName: exactSemNameRegex },
    { semesterOrExam: boundSemOrExamRegex },
  ];

  const semMatch = clean.match(/^(?:semester|sem)\s+([ivx]+|\d+)$/i);
  const yearMatch = clean.match(/^year\s+([ivx]+|\d+)$/i);
  const numToken = (semMatch?.[1] || yearMatch?.[1] || clean).toUpperCase();

  const pair = ROMAN_DIGIT_PAIRS.find(
    ([roman, digit]) => roman === numToken || digit === numToken
  );

  if (pair) {
    const [roman, digit] = pair;
    const prefix = yearMatch ? "year" : "(?:semester|sem)";
    const altSemNameRegex = new RegExp(
      `^(?:${prefix}\\s*(?:${roman}|${digit})|${digit})$`,
      "i"
    );
    const altSemOrExamRegex = new RegExp(
      `(?:^|·\\s*)(?:${prefix}\\s*(?:${roman}|${digit})|${digit})$`,
      "i"
    );
    clauses.push(
      { semesterName: altSemNameRegex },
      { semesterOrExam: altSemOrExamRegex }
    );
  }

  return clauses;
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
      const courseRegex = buildCourseRegex(course);
      andClauses.push({
        $or: [{ courseName: courseRegex }, { semesterOrExam: courseRegex }],
      });
    }

    if (semester && typeof semester === "string" && semester.trim() && semester.trim().toLowerCase() !== "all") {
      andClauses.push({
        $or: buildSemesterClauses(semester),
      });
    }

    if (subject && typeof subject === "string" && subject.trim() && subject.trim().toLowerCase() !== "all") {
      const cleanSubj = escapeRegex(subject.trim().slice(0, 100));
      const exactSubjRegex = new RegExp(`^${cleanSubj}$`, "i");
      const boundedTitleRegex = new RegExp(
        `(?:^|\\b)${cleanSubj}(?=$|[^A-Za-z0-9])`,
        "i"
      );
      andClauses.push({
        $or: [{ subject: exactSubjRegex }, { title: boundedTitleRegex }],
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
