const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  noteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Note",
    required: true,
  },
  buyerName: {
    type: String,
    required: true,
    trim: true,
  },
  buyerEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  buyerPhone: {
    type: String,
    required: true,
    trim: true,
  },
  amountInr: {
    type: Number,
    required: true,
    min: 1,
  },
  razorpayOrderId: {
    type: String,
    index: true,
    trim: true,
  },
  razorpayPaymentId: {
    type: String,
    trim: true,
  },
  razorpaySignature: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ["PENDING", "PAID", "FAILED"],
    default: "PENDING",
    index: true,
  },
  downloadCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  maxDownloads: {
    type: Number,
    default: 3,
    min: 1,
  },
  invoiceSentAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

orderSchema.index({ buyerEmail: 1, status: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.Order || mongoose.model("Order", orderSchema);
