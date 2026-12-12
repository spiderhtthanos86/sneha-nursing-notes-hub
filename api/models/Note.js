const mongoose = require("mongoose");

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
      default: "",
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
      default: "",
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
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

noteSchema.index({ isActive: 1, createdAt: -1 });
noteSchema.index({ isActive: 1, courseName: 1, semesterName: 1, subject: 1 });

module.exports = mongoose.models.Note || mongoose.model("Note", noteSchema);
