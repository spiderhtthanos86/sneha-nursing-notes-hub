const crypto = require("crypto");
const Razorpay = require("razorpay");

let razorpayInstance = null;

function getRazorpayClient() {
  if (razorpayInstance) return razorpayInstance;

  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured.");
  }

  razorpayInstance = new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
  });

  return razorpayInstance;
}

function timingSafeHexMatch(expectedHex, providedHex) {
  if (typeof providedHex !== "string" || expectedHex.length !== providedHex.length) {
    return false;
  }
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const providedBuf = Buffer.from(providedHex, "utf8");
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

/**
 * Verify Razorpay checkout signature using HMAC SHA-256.
 */
function verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new Error("RAZORPAY_KEY_SECRET is not configured.");
  }
  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return timingSafeHexMatch(expected, razorpaySignature);
}

/**
 * Verify Razorpay webhook signature against raw request payload.
 */
function verifyWebhookSignature(rawBody, signatureHeader) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.warn("RAZORPAY_WEBHOOK_SECRET is not configured.");
    return false;
  }
  if (!rawBody || typeof signatureHeader !== "string" || !signatureHeader) {
    return false;
  }
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  return timingSafeHexMatch(expected, signatureHeader);
}

module.exports = {
  getRazorpayClient,
  verifyPaymentSignature,
  verifyWebhookSignature,
};
