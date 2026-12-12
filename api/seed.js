const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, ".env") });

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Note = require("./models/Note");

// Optional developer seed script aligned with noteTypes & contentsBreakdown
const sampleNotes = [
  {
    title: "Structure of the Heart (Anatomy Topic PDF)",
    slug: "structure-of-the-heart-topic-pdf",
    noteType: "topic",
    courseName: "B.Sc. Nursing",
    semesterName: "Semester 1",
    subject: "Anatomy & Physiology",
    unitName: "Unit 3: Cardiovascular System",
    topicName: "Structure of the Heart",
    semesterOrExam: "B.Sc. Nursing · Semester 1",
    description:
      "Handwritten, diagram-rich topic PDF covering chambers, valves, blood flow pathway, and university short notes.",
    topicsCovered: [
      "4 Chambers & Heart Valves",
      "Pericardium & Myocardial Layers",
      "Coronary Blood Supply & Conduction",
      "Exam Diagram Practice Points",
    ],
    contentsBreakdown: [
      {
        title: "Topics Included in This PDF",
        items: [
          "External & Internal Chambers of Heart",
          "Tricuspid, Bicuspid, Pulmonary & Aortic Valves",
          "Systemic vs Pulmonary Circulation Flow",
          "Labeled Exam Diagrams (INC Syllabus)",
        ],
      },
    ],
    pageCount: 14,
    priceInr: 11,
    fileFormat: "pdf",
    samplePdfUrl: "",
    icon: "🫀",
    b2FileKey: "notes/topic/structure-of-the-heart.pdf",
    isActive: true,
  },
];

async function seed() {
  try {
    await connectDB();
    for (const note of sampleNotes) {
      await Note.findOneAndUpdate({ slug: note.slug }, note, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
    }
    console.log(`Seeded ${sampleNotes.length} nursing notes successfully.`);
  } catch (err) {
    console.error("Failed to seed database:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seed();
}

module.exports = { sampleNotes, seed };
