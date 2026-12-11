const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, ".env") });

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Note = require("./models/Note");

const sampleNotes = [
  {
    title: "Anatomy & Physiology Complete Exam Notes",
    slug: "anatomy-physiology-complete-exam-notes",
    subject: "Anatomy & Physiology",
    semesterOrExam: "B.Sc. Nursing 1st Year / GNM",
    description:
      "Concise, diagram-supported revision notes covering human organ systems, homeostasis, and university exam short & long questions.",
    topicsCovered: [
      "Cell Structure, Tissues & Skeletal System",
      "Cardiovascular & Respiratory Physiology",
      "Nervous System & Special Senses",
      "Renal, Endocrine & Reproductive Systems",
    ],
    pageCount: 148,
    priceInr: 199,
    coverImageUrl: "",
    samplePdfUrl: "/samples/anatomy-physiology-sample.pdf",
    icon: "🫀",
    b2FileKey: "notes/anatomy-physiology-complete.pdf",
    isActive: true,
  },
  {
    title: "Medical-Surgical Nursing (MSN I & II) Master Bundle",
    slug: "medical-surgical-nursing-master-bundle",
    subject: "Medical-Surgical Nursing",
    semesterOrExam: "B.Sc. Nursing 2nd & 3rd Year / NORCET",
    description:
      "System-wise pathophysiology, clinical manifestations, diagnostic evaluation, nursing management, and care plans for university & NORCET exams.",
    topicsCovered: [
      "Fluid, Electrolyte & Acid-Base Imbalances",
      "Cardiovascular, Respiratory & GI Disorders",
      "Neurological, Renal & Endocrine Management",
      "Perioperative Care, Burns & ICU Protocols",
    ],
    pageCount: 210,
    priceInr: 299,
    coverImageUrl: "",
    samplePdfUrl: "/samples/medical-surgical-nursing-sample.pdf",
    icon: "🩺",
    b2FileKey: "notes/medical-surgical-nursing-master.pdf",
    isActive: true,
  },
  {
    title: "Pharmacology Drug Classifications & Nursing Implications",
    slug: "pharmacology-drug-classifications-notes",
    subject: "Pharmacology",
    semesterOrExam: "B.Sc. Nursing 2nd Year / NORCET",
    description:
      "High-yield drug charts, mechanisms of action, adverse effects, antidotes, and bedside nursing responsibilities for rapid revision.",
    topicsCovered: [
      "Autonomic & Cardiovascular Pharmacology",
      "Antimicrobials, Antivirals & Chemotherapy",
      "CNS Drugs, Analgesics & Emergency Meds",
      "Dosage Calculations & High-Alert Antidotes",
    ],
    pageCount: 124,
    priceInr: 199,
    coverImageUrl: "",
    samplePdfUrl: "/samples/pharmacology-sample.pdf",
    icon: "💊",
    b2FileKey: "notes/pharmacology-drug-guide.pdf",
    isActive: true,
  },
  {
    title: "Obstetrics & Gynaecological Nursing (OBG) High-Yield Notes",
    slug: "obstetrics-gynaecological-nursing-obg-notes",
    subject: "OBG",
    semesterOrExam: "B.Sc. Nursing 4th Year / GNM / NORCET",
    description:
      "Complete maternal health, antenatal assessment, stages of labour, high-risk pregnancy, and neonatal resuscitation notes in easy bullet format.",
    topicsCovered: [
      "Antenatal Care & Physiological Changes",
      "Normal Labour Stages & Partograph",
      "PIH, APH, PPH & High-Risk Obstetrics",
      "Puerperium & Essential Newborn Care",
    ],
    pageCount: 162,
    priceInr: 199,
    coverImageUrl: "",
    samplePdfUrl: "/samples/obg-nursing-sample.pdf",
    icon: "🤱",
    b2FileKey: "notes/obg-nursing-high-yield.pdf",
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
