const crypto = require("crypto");
const express = require("express");
const mongoose = require("mongoose");
const Note = require("../models/Note");
const Order = require("../models/Order");
const { createPresignedPdfUrl, PRESIGN_EXPIRY_SECONDS } = require("../config/b2");
const {
  getRazorpayClient,
  verifyPaymentSignature,
  verifyWebhookSignature,
} = require("../config/razorpay");
const { sendInvoiceOnce } = require("../config/mailer");
const { createRateLimiter } = require("../middleware/rateLimit");

const router = express.Router();
const createOrderLimiter = createRateLimiter({ windowMs: 60_000, max: 12 });
const verifyOrderLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });
const recoverOrderLimiter = createRateLimiter({ windowMs: 60_000, max: 15 });

function normalizePhoneDigits(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

async function generateUniqueOrderNumber() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const num = crypto.randomInt(1000, 10000);
    const candidate = `SNH-${year}-${num}`;
    const existing = await Order.exists({ orderNumber: candidate });
    if (!existing) return candidate;
  }
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SNH-${year}-${suffix}`;
}

/**
 * POST /api/orders/create
 * Create a PENDING guest order and corresponding Razorpay order.
 */
router.post("/create", createOrderLimiter, async (req, res, next) => {
  try {
    const { noteId, buyerName, buyerEmail, buyerPhone } = req.body || {};

    if (
      typeof noteId !== "string" ||
      !mongoose.Types.ObjectId.isValid(noteId) ||
      typeof buyerName !== "string" ||
      typeof buyerEmail !== "string" ||
      typeof buyerPhone !== "string"
    ) {
      return res.status(400).json({ error: "Please enter valid checkout details." });
    }

    const cleanName = buyerName.trim();
    const cleanEmail = buyerEmail.trim().toLowerCase();
    const cleanPhone = buyerPhone.trim();
    const phoneDigits = normalizePhoneDigits(cleanPhone);

    if (cleanName.length < 2 || cleanName.length > 120) {
      return res.status(400).json({ error: "Please enter a valid full name (2–120 characters)." });
    }
    if (cleanEmail.length > 160 || !isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({ error: "Please enter a valid 10-digit phone or WhatsApp number." });
    }

    const note = await Note.findOne({ _id: noteId, isActive: true }).select("-b2FileKey");
    if (!note) {
      return res.status(404).json({ error: "Selected note was not found or is unavailable." });
    }

    const amountPaise = Math.round(Number(note.priceInr) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return res.status(400).json({ error: "Invalid note price configured." });
    }
    const orderNumber = await generateUniqueOrderNumber();

    const razorpay = getRazorpayClient();
    const razorpayOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: orderNumber,
      notes: {
        orderNumber,
        noteId: String(note._id),
        noteTitle: note.title,
        buyerEmail: cleanEmail,
      },
    });

    const order = await Order.create({
      orderNumber,
      noteId: note._id,
      buyerName: cleanName,
      buyerEmail: cleanEmail,
      buyerPhone: cleanPhone,
      amountInr: note.priceInr,
      razorpayOrderId: razorpayOrder.id,
      status: "PENDING",
    });

    return res.status(201).json({
      orderId: order._id,
      orderNumber: order.orderNumber,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
      noteTitle: note.title,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/orders/verify
 * Verify Razorpay HMAC signature, mark order PAID, increment downloadCount,
 * and issue a 15-minute Backblaze B2 presigned download URL.
 */
router.post("/verify", verifyOrderLimiter, async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string" ||
      !razorpay_order_id.trim() ||
      !razorpay_payment_id.trim() ||
      !razorpay_signature.trim()
    ) {
      return res.status(400).json({ error: "Missing Razorpay payment verification parameters." });
    }

    const isValid = verifyPaymentSignature(
      razorpay_order_id.trim(),
      razorpay_payment_id.trim(),
      razorpay_signature.trim()
    );

    if (!isValid) {
      return res.status(400).json({ error: "Payment signature verification failed." });
    }

    const existingOrder = await Order.findOne({ razorpayOrderId: razorpay_order_id.trim() });
    if (!existingOrder) {
      return res.status(404).json({ error: "Order not found for this payment." });
    }

    const note = await Note.findById(existingOrder.noteId).select("+b2FileKey");
    if (!note) {
      return res.status(404).json({ error: "Associated note file was not found." });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: existingOrder._id,
        $expr: { $lt: ["$downloadCount", "$maxDownloads"] },
      },
      {
        $set: {
          status: "PAID",
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
        },
        $inc: { downloadCount: 1 },
      },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(403).json({
        error: `Download limit (${existingOrder.maxDownloads}) reached for order ${existingOrder.orderNumber}.`,
      });
    }

    const [downloadUrl, invoiceResult] = await Promise.all([
      createPresignedPdfUrl(note.b2FileKey, note.slug || note.title),
      sendInvoiceOnce(updatedOrder._id, note),
    ]);

    return res.json({
      success: true,
      orderNumber: updatedOrder.orderNumber,
      noteTitle: note.title,
      downloadUrl,
      expiresInSeconds: PRESIGN_EXPIRY_SECONDS,
      downloadCount: updatedOrder.downloadCount,
      maxDownloads: updatedOrder.maxDownloads,
      remainingDownloads: Math.max(0, updatedOrder.maxDownloads - updatedOrder.downloadCount),
      invoiceSent: Boolean(invoiceResult?.sent),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/orders/webhook
 * Backup Razorpay webhook handler for payment.captured and payment.failed events.
 */
router.post("/webhook", async (req, res, next) => {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const rawBody = req.rawBody;

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ error: "Invalid webhook signature." });
    }

    const event = req.body;
    const paymentEntity = event?.payload?.payment?.entity;

    if (event?.event === "payment.captured" && paymentEntity?.order_id) {
      const paidOrder = await Order.findOneAndUpdate(
        { razorpayOrderId: paymentEntity.order_id },
        {
          $set: {
            status: "PAID",
            razorpayPaymentId: paymentEntity.id,
          },
        },
        { new: true }
      );
      if (paidOrder) {
        await sendInvoiceOnce(paidOrder._id);
      }
    } else if (event?.event === "payment.failed" && paymentEntity?.order_id) {
      await Order.findOneAndUpdate(
        { razorpayOrderId: paymentEntity.order_id, status: "PENDING" },
        {
          $set: {
            status: "FAILED",
            razorpayPaymentId: paymentEntity.id,
          },
        }
      );
    }

    return res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/orders/recover
 * Guest re-download endpoint verifying orderNumber + buyerEmail/buyerPhone (capped at maxDownloads).
 */
router.post("/recover", recoverOrderLimiter, async (req, res, next) => {
  try {
    const { orderNumber, identifier, buyerEmail, buyerPhone } = req.body || {};

    const rawContact = identifier ?? buyerEmail ?? buyerPhone ?? "";
    if (typeof orderNumber !== "string" || typeof rawContact !== "string") {
      return res.status(400).json({
        error: "Please enter a valid Order ID and Email or Phone number.",
      });
    }

    const cleanOrderNumber = orderNumber.trim().toUpperCase().slice(0, 40);
    const contactInput = rawContact.trim().slice(0, 160);

    if (!cleanOrderNumber || !contactInput) {
      return res.status(400).json({
        error: "Please enter both your Order ID and Email or Phone number.",
      });
    }

    const order = await Order.findOne({ orderNumber: cleanOrderNumber });
    if (!order) {
      return res.status(404).json({
        error: "No matching order found. Please check your Order ID and Email/Phone.",
      });
    }

    const lowerContact = contactInput.toLowerCase();
    const contactDigits = normalizePhoneDigits(contactInput);
    const storedDigits = normalizePhoneDigits(order.buyerPhone);

    const emailMatches = order.buyerEmail === lowerContact;
    const phoneMatches =
      contactDigits.length >= 10 &&
      (storedDigits === contactDigits ||
        storedDigits.slice(-10) === contactDigits.slice(-10));

    if (!emailMatches && !phoneMatches) {
      return res.status(404).json({
        error: "No matching order found. Please check your Order ID and Email/Phone.",
      });
    }

    if (order.status !== "PAID") {
      return res.status(400).json({
        error: "Payment for this order is not completed yet.",
      });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        status: "PAID",
        $expr: { $lt: ["$downloadCount", "$maxDownloads"] },
      },
      { $inc: { downloadCount: 1 } },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(403).json({
        error: `Download limit (${order.maxDownloads}/${order.maxDownloads}) reached for this order. Contact support if you need help.`,
      });
    }

    const note = await Note.findById(updatedOrder.noteId).select("+b2FileKey");
    if (!note) {
      return res.status(404).json({ error: "Associated PDF note was not found." });
    }

    const [downloadUrl, invoiceResult] = await Promise.all([
      createPresignedPdfUrl(note.b2FileKey, note.slug || note.title),
      sendInvoiceOnce(updatedOrder._id, note),
    ]);

    return res.json({
      success: true,
      orderNumber: updatedOrder.orderNumber,
      noteTitle: note.title,
      downloadUrl,
      expiresInSeconds: PRESIGN_EXPIRY_SECONDS,
      downloadCount: updatedOrder.downloadCount,
      maxDownloads: updatedOrder.maxDownloads,
      remainingDownloads: Math.max(0, updatedOrder.maxDownloads - updatedOrder.downloadCount),
      invoiceSent: Boolean(invoiceResult?.sent),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/orders/find
 * Allows guests who forgot their Order ID to look up paid orders using BOTH Email and Phone.
 */
router.post("/find", recoverOrderLimiter, async (req, res, next) => {
  try {
    const { buyerEmail, buyerPhone } = req.body || {};
    if (typeof buyerEmail !== "string" || typeof buyerPhone !== "string") {
      return res.status(400).json({
        error: "Please enter both the Email address and 10-digit Phone number used at checkout.",
      });
    }
    const cleanEmail = buyerEmail.trim().toLowerCase().slice(0, 160);
    const phoneDigits = normalizePhoneDigits(buyerPhone);

    if (!isValidEmail(cleanEmail) || phoneDigits.length < 10) {
      return res.status(400).json({
        error: "Please enter both the Email address and 10-digit Phone number used at checkout.",
      });
    }

    const candidates = await Order.find({
      buyerEmail: cleanEmail,
      status: "PAID",
    })
      .populate("noteId", "title subject semesterOrExam")
      .sort({ createdAt: -1 })
      .lean();

    const matched = candidates
      .filter((order) => {
        const storedDigits = normalizePhoneDigits(order.buyerPhone);
        return (
          storedDigits === phoneDigits ||
          (storedDigits.length >= 10 &&
            storedDigits.slice(-10) === phoneDigits.slice(-10))
        );
      })
      .map((order) => ({
        orderNumber: order.orderNumber,
        noteTitle: order.noteId?.title || "Nursing PDF Notes",
        subject: order.noteId?.subject || "",
        semesterOrExam: order.noteId?.semesterOrExam || "",
        amountInr: order.amountInr,
        downloadCount: order.downloadCount,
        maxDownloads: order.maxDownloads,
        remainingDownloads: Math.max(0, order.maxDownloads - order.downloadCount),
        createdAt: order.createdAt,
      }));

    if (matched.length === 0) {
      return res.status(404).json({
        error: "No paid orders found matching both that Email and Phone number.",
      });
    }

    return res.json({ orders: matched });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
