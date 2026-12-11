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
    subject: {
      type: String,
      required: true,
      trim: true,
      index: true,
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
