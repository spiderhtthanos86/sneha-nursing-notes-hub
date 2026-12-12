const nodemailer = require("nodemailer");
const Order = require("../models/Order");
const Note = require("../models/Note");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const user = (process.env.GMAIL_USER || "").trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "").trim();

  if (!user || !pass) {
    return null;
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  return transporter;
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildInvoiceHtml(order, note) {
  const siteUrl = (
    process.env.CLIENT_URL || "https://sneha-nursing-notes-hub.vercel.app"
  ).replace(/\/+$/, "");
  const recoverUrl = `${siteUrl}/recover`;
  const formattedDate = new Date(order.createdAt || Date.now()).toLocaleString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background:#f2f8fd;font-family:Arial,Helvetica,sans-serif;color:#193754;">
  <div style="max-width:600px;margin:24px auto;background:#ffffff;border:1px solid #dce9f5;border-radius:14px;overflow:hidden;">
    <div style="background:linear-gradient(120deg,#092f61,#0879bb);padding:24px 28px;color:#ffffff;">
      <div style="font-size:11px;letter-spacing:2px;font-weight:bold;color:#ffd75e;text-transform:uppercase;">
        SNEHA E-MEDICAL CLASSES · NURSING NOTES HUB
      </div>
      <h1 style="margin:8px 0 4px;font-size:22px;">Payment Receipt &amp; Invoice</h1>
      <p style="margin:0;font-size:13px;color:#e2f2ff;">Thank you for your purchase! Save this Order ID for future PDF re-downloads.</p>
    </div>

    <div style="padding:24px 28px;">
      <div style="background:#f2f8fd;border:1px solid #d5e4f2;border-radius:10px;padding:16px;margin-bottom:20px;">
        <div style="font-size:11px;color:#6d8092;text-transform:uppercase;font-weight:bold;">Your Order ID</div>
        <div style="font-size:22px;font-weight:bold;color:#12365b;letter-spacing:1px;margin-top:4px;">${escapeHtml(order.orderNumber)}</div>
        <div style="font-size:12px;color:#16834c;font-weight:bold;margin-top:4px;">Status: PAID · Up to ${order.maxDownloads || 3} downloads included</div>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:20px;">
        <tr>
          <td style="padding:6px 0;color:#6d8092;width:40%;">Student Name:</td>
          <td style="padding:6px 0;font-weight:bold;color:#12365b;">${escapeHtml(order.buyerName)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6d8092;">Email Address:</td>
          <td style="padding:6px 0;">${escapeHtml(order.buyerEmail)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6d8092;">Phone / WhatsApp:</td>
          <td style="padding:6px 0;">${escapeHtml(order.buyerPhone)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6d8092;">Payment Date:</td>
          <td style="padding:6px 0;">${escapeHtml(formattedDate)} IST</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6d8092;">Razorpay Payment ID:</td>
          <td style="padding:6px 0;">${escapeHtml(order.razorpayPaymentId || "Verified")}</td>
        </tr>
      </table>

      <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #e0eaf2;border-radius:8px;overflow:hidden;margin-bottom:22px;">
        <thead>
          <tr style="background:#eaf4fb;color:#12365b;text-align:left;">
            <th style="padding:10px 12px;">Nursing PDF Note</th>
            <th style="padding:10px 12px;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding:12px;border-top:1px solid #e0eaf2;">
              <strong style="color:#12365b;">${escapeHtml(note?.title || "Digital Nursing PDF Notes")}</strong><br />
              <span style="font-size:11px;color:#6d8092;">${escapeHtml(note?.subject || "")}${note?.semesterOrExam ? ` · ${escapeHtml(note.semesterOrExam)}` : ""}</span>
            </td>
            <td style="padding:12px;border-top:1px solid #e0eaf2;text-align:right;font-weight:bold;color:#16834c;">
              ₹${Number(order.amountInr || 0)}
            </td>
          </tr>
          <tr style="background:#f8fbfe;">
            <td style="padding:10px 12px;border-top:1px solid #e0eaf2;font-weight:bold;color:#12365b;">Total Paid (INR)</td>
            <td style="padding:10px 12px;border-top:1px solid #e0eaf2;text-align:right;font-weight:bold;color:#12365b;">₹${Number(order.amountInr || 0)}</td>
          </tr>
        </tbody>
      </table>

      <div style="text-align:center;margin:24px 0;">
        <a href="${recoverUrl}" style="display:inline-block;background:#16834c;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:13px 24px;border-radius:8px;">
          Download PDF Again Anytime →
        </a>
        <p style="font-size:11px;color:#6d8092;margin-top:10px;">
          Use your Order ID (<b>${escapeHtml(order.orderNumber)}</b>) and your Email/Phone at ${escapeHtml(recoverUrl)}
        </p>
      </div>
    </div>

    <div style="background:#082d5a;color:#b9d9f7;padding:16px 28px;font-size:11px;text-align:center;">
      Sneha e-Medical Classes · Nursing Notes Hub<br />
      Support: snehamedicalstudyhub@gmail.com · +91-94549-47065
    </div>
  </div>
</body>
</html>`;
}

/**
 * Send the order invoice email at most once per paid order.
 * Safe no-op if GMAIL_USER / GMAIL_APP_PASSWORD are not configured yet.
 */
async function sendInvoiceOnce(orderId, prefetchedNote = null) {
  const smtp = getTransporter();
  if (!smtp) {
    return { sent: false, reason: "Email credentials not configured" };
  }

  const claimedOrder = await Order.findOneAndUpdate(
    { _id: orderId, status: "PAID", invoiceSentAt: null },
    { $set: { invoiceSentAt: new Date() } },
    { new: true }
  );

  if (!claimedOrder) {
    return { sent: false, reason: "Already sent or order not paid" };
  }

  try {
    const note = prefetchedNote || (await Note.findById(claimedOrder.noteId).lean());
    const sender = (process.env.GMAIL_USER || "").trim();

    await smtp.sendMail({
      from: `"Sneha e-Medical Classes" <${sender}>`,
      to: claimedOrder.buyerEmail,
      subject: `Invoice & Order ID ${claimedOrder.orderNumber} – ${note?.title || "Nursing PDF Notes"}`,
      html: buildInvoiceHtml(claimedOrder, note),
    });

    return { sent: true };
  } catch (err) {
    console.error("Invoice email failed:", err.message);
    await Order.findByIdAndUpdate(claimedOrder._id, {
      $set: { invoiceSentAt: null },
    }).catch(() => {});
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendInvoiceOnce };
