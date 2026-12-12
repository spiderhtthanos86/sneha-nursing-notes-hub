const mongoose = require("mongoose");

const contentSectionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    items: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    noteType: {
      type: String,
      enum: ["topic", "unit", "subject", "semester", "course"],
      default: "subject",
      required: true,
      index: true,
    },
    courseName: {
      type: String,
      default: "B.Sc. Nursing",
      trim: true,
      index: true,
    },
    semesterName: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    unitName: {
      type: String,
      default: "",
      trim: true,
    },
    topicName: {
      type: String,
      default: "",
      trim: true,
    },
    semesterOrExam: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    topicsCovered: {
      type: [String],
      default: [],
    },
    contentsBreakdown: {
      type: [contentSectionSchema],
      default: [],
    },
    pageCount: {
      type: Number,
      required: true,
      min: 1,
    },
    priceInr: {
      type: Number,
      required: true,
      min: 1,
    },
    fileFormat: {
      type: String,
      enum: ["pdf", "zip"],
      default: "pdf",
    },
    coverImageUrl: {
      type: String,
      default: "",
      trim: true,
    },
    samplePdfUrl: {
      type: String,
      default: "",
      trim: true,
    },
    sampleB2Key: {
      type: String,
      default: "",
      trim: true,
      select: false,
    },
    icon: {
      type: String,
      default: "📘",
      trim: true,
    },
    b2FileKey: {
      type: String,
      required: true,
      trim: true,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.models.Note || mongoose.model("Note", noteSchema);
