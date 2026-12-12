import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  parseJsonSafe,
  saveOrderToLocal,
  triggerBrowserDownload,
} from "../utils/storage";
import { getNoteTypeMeta } from "../utils/noteTypes";
import NoteMetaBadges from "./NoteMetaBadges";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutModal({ note, onClose }) {
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [paidResult, setPaidResult] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!note) return null;

  const typeMeta = getNoteTypeMeta(note.noteType);

  function handleCopyOrderId() {
    if (!paidResult?.orderNumber) return;
    navigator.clipboard?.writeText(paidResult.orderNumber).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setStatusMessage("Creating your order...");

    try {
      const createRes = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          noteId: note._id,
          buyerName,
          buyerEmail,
          buyerPhone,
        }),
      });

      const createData = await parseJsonSafe(createRes);
      if (!createRes.ok) {
        throw new Error(createData.error || "Unable to initiate order.");
      }

      setStatusMessage("Loading Razorpay secure checkout...");
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error(
          "Could not load Razorpay Checkout. Please check your internet connection and try again."
        );
      }

      const options = {
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || "INR",
        name: "Sneha e-Medical Classes",
        description: note.title,
        image: "/assets/sneha-youtube-logo.jpg",
        order_id: createData.razorpayOrderId,
        prefill: {
          name: buyerName.trim(),
          email: buyerEmail.trim(),
          contact: buyerPhone.trim(),
        },
        notes: {
          orderNumber: createData.orderNumber,
        },
        theme: {
          color: typeMeta.hexColor || "#12365b",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setStatusMessage("");
          },
        },
        handler: async (response) => {
          try {
            setLoading(true);
            setStatusMessage("Verifying payment & unlocking file...");

            const verifyRes = await fetch("/api/orders/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await parseJsonSafe(verifyRes);
            if (!verifyRes.ok) {
              throw new Error(
                verifyData.error ||
                  `Payment captured but verification failed. Use Order ID ${createData.orderNumber} on the Find My Order page.`
              );
            }

            saveOrderToLocal({
              orderNumber: verifyData.orderNumber,
              noteTitle: verifyData.noteTitle || note.title,
              buyerEmail: buyerEmail.trim().toLowerCase(),
              buyerPhone: buyerPhone.trim(),
              amountInr: note.priceInr,
              createdAt: new Date().toISOString(),
            });

            setPaidResult(verifyData);
            setStatusMessage("");
            setLoading(false);

            if (verifyData.downloadUrl) {
              triggerBrowserDownload(verifyData.downloadUrl);
            }
          } catch (verifyErr) {
            setError(verifyErr.message);
            setLoading(false);
            setStatusMessage("");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setError(
          resp?.error?.description ||
            "Payment was declined or cancelled. Please try again."
        );
        setLoading(false);
        setStatusMessage("");
      });
      rzp.open();
    } catch (err) {
      setError(err.message || "Something went wrong starting checkout.");
      setLoading(false);
      setStatusMessage("");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-[#001a35bb] z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className={`bg-white rounded-t-[20px] sm:rounded-[15px] p-4 sm:p-6 w-full max-w-[445px] relative shadow-2xl border-2 ${typeMeta.cardBorder} max-h-[90dvh] overflow-y-auto`}
      >
        <div
          className={`${typeMeta.accentBar} text-white -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 mb-3 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 rounded-t-[18px] sm:rounded-t-[13px]`}
        >
          <div className="min-w-0">
            <span className="block text-[9.5px] tracking-[1.6px] uppercase opacity-90 font-bold">
              INSTANT {note.fileFormat === "zip" ? "ZIP BUNDLE" : "PDF"} CHECKOUT
            </span>
            <div className="text-[15px] sm:text-[17px] font-extrabold tracking-wide uppercase truncate">
              {typeMeta.defaultIcon} {typeMeta.label}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close checkout dialog"
            className="border-0 bg-white/20 hover:bg-white/30 rounded-full w-8 h-8 flex items-center justify-center text-white cursor-pointer disabled:opacity-50 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!paidResult ? (
          <>
            <h2
              id="checkout-modal-title"
              className="text-[18px] sm:text-[20px] font-bold text-navy mb-1.5"
            >
              {note.title}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-medmuted mb-2.5 pb-2.5 border-b border-[#e5eff8]">
              <span
                className={`font-bold px-2.5 py-0.5 rounded-full border ${typeMeta.badgeBg} ${typeMeta.badgeText} ${typeMeta.badgeBorder}`}
              >
                {typeMeta.shortLabel}
              </span>
              <span className="bg-[#f4f8fc] text-navy font-bold px-2 py-0.5 rounded-full">
                {note.pageCount}p · {note.fileFormat === "zip" ? "ZIP" : "PDF"}
              </span>
              <span className="ml-auto text-[19px] font-extrabold text-medgreen">
                ₹{note.priceInr}
              </span>
            </div>

            <NoteMetaBadges note={note} className="mb-2.5" />

            {note.description && (
              <div className="mb-3 p-2.5 rounded-lg bg-[#f8fbff] border border-[#dce9f5] text-[11.5px] leading-snug text-[#355370] line-clamp-2">
                {note.description}
              </div>
            )}

            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-[#fff1f4] border border-[#f8c7d4] text-[#9e1c40] text-[11.5px] leading-relaxed">
                {error}
              </div>
            )}

            <form onSubmit={handleCheckoutSubmit} className="space-y-2.5">
              <div>
                <label className="block text-[11.5px] font-bold text-navy mb-1">
                  Student Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3 py-2 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-navy mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full px-3 py-2 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-navy mb-1">
                  WhatsApp / Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full px-3 py-2 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                />
              </div>

              <div className="p-2.5 rounded-xl bg-[#fff8e1] border border-[#f5d46b] text-[#5e4200] text-[11px] leading-snug flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#b45309] shrink-0 mt-0.5" />
                <span>
                  <b>Important:</b> Do <b>not</b> close or refresh during
                  payment. After payment, copy your <b>Order ID</b> and your{" "}
                  <b>download starts automatically</b>.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full font-bold py-3 px-4 rounded-lg text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70 ${typeMeta.buttonClass}`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {statusMessage || "Processing..."}
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Pay ₹{note.priceInr} via UPI / Card →
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 flex items-center gap-2 text-[11px] text-medmuted bg-medpale p-2.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-medblue shrink-0" />
              <span>
                No account needed. Your notes unlock immediately after Razorpay
                payment and stay saved under your Order ID for up to 3
                re-downloads.
              </span>
            </div>
          </>
        ) : (
          <div className="text-center py-2">
            <div className="w-14 h-14 rounded-full bg-[#e5f7ee] text-medgreen mx-auto flex items-center justify-center mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="text-[10px] tracking-[2px] text-medgreen font-bold uppercase">
              PAYMENT SUCCESSFUL
            </span>
            <h2 className="text-[22px] font-bold text-navy mt-1 mb-1">
              Your Nursing Notes Are Ready!
            </h2>
            <p className="text-[13px] text-medmuted mb-4">
              {paidResult.noteTitle || note.title}
            </p>

            <div className="bg-medpale border border-[#d5e4f2] rounded-xl p-3.5 mb-4 text-left">
              <div className="text-[11px] text-medmuted">
                Save your Order ID (also saved to this browser):
              </div>
              <div className="flex items-center justify-between gap-2 mt-1">
                <div className="text-[18px] font-bold text-navy tracking-wide">
                  {paidResult.orderNumber}
                </div>
                <button
                  type="button"
                  onClick={handleCopyOrderId}
                  className="inline-flex items-center gap-1 bg-white hover:bg-[#eaf4fb] border border-[#cfe1f0] text-navy text-[11px] font-bold px-2.5 py-1.5 rounded-lg cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-medgreen" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-medblue" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <div className="text-[11px] text-medmuted mt-1.5">
                Downloads used: {paidResult.downloadCount} of{" "}
                {paidResult.maxDownloads} · Link valid for 15 minutes
              </div>
              {paidResult.invoiceSent && (
                <div className="text-[11px] text-medgreen font-bold mt-1">
                  ✓ Invoice &amp; Order ID emailed to {buyerEmail}
                </div>
              )}
            </div>

            <a
              href={paidResult.downloadUrl}
              className="w-full bg-medgreen hover:bg-[#126f40] text-white font-bold py-3.5 px-4 rounded-lg text-[14px] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download {note.fileFormat === "zip" ? "ZIP Bundle" : "PDF"} Now
            </a>

            <div className="mt-4 text-[12px] text-medmuted">
              Need it later on another device?{" "}
              <Link
                to="/recover"
                onClick={onClose}
                className="text-medblue font-bold underline"
              >
                Use Find My Order
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
