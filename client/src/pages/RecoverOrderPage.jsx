import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  HelpCircle,
  Loader2,
  Search,
} from "lucide-react";
import { getSavedOrders } from "../utils/storage";

export default function RecoverOrderPage() {
  const [mode, setMode] = useState("orderId"); // "orderId" | "forgot"
  const [orderNumber, setOrderNumber] = useState("");
  const [identifier, setIdentifier] = useState("");

  const [lookupEmail, setLookupEmail] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [foundOrders, setFoundOrders] = useState([]);
  const [downloadingOrder, setDownloadingOrder] = useState("");

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    setRecentOrders(getSavedOrders());
  }, []);

  async function requestDownloadLink(targetOrderNumber, contactValue) {
    const res = await fetch("/api/orders/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber: targetOrderNumber.trim(),
        identifier: contactValue.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to recover your order.");
    }
    return data;
  }

  async function handleRecover(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const data = await requestDownloadLink(orderNumber, identifier);
      setResult(data);
    } catch (err) {
      setError(err.message || "Recovery request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFindByEmailPhone(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setFoundOrders([]);
    setLoading(true);

    try {
      const res = await fetch("/api/orders/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerEmail: lookupEmail.trim(),
          buyerPhone: lookupPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No matching paid orders found.");
      }
      setFoundOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Order lookup failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDownloadFoundOrder(order) {
    setError("");
    setResult(null);
    setDownloadingOrder(order.orderNumber);
    try {
      const data = await requestDownloadLink(order.orderNumber, lookupEmail);
      setResult(data);
      setFoundOrders((prev) =>
        prev.map((item) =>
          item.orderNumber === order.orderNumber
            ? {
                ...item,
                downloadCount: data.downloadCount,
                remainingDownloads: data.remainingDownloads,
              }
            : item
        )
      );
      if (data.downloadUrl) {
        const link = document.createElement("a");
        link.href = data.downloadUrl;
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloadingOrder("");
    }
  }

  function handleQuickFill(entry) {
    setMode("orderId");
    setOrderNumber(entry.orderNumber || "");
    setIdentifier(entry.buyerEmail || entry.buyerPhone || "");
    setError("");
    setResult(null);
  }

  return (
    <>
      <section className="hero-bg py-12">
        <div className="wrap relative z-10">
          <span className="inline-block border border-[#ffffff66] bg-[#ffffff16] rounded-full px-3.5 py-1.5 text-[10px] tracking-[1.7px] font-bold uppercase">
            GUEST ORDER RECOVERY
          </span>
          <h1 className="text-[32px] md:text-[44px] font-bold mt-3 mb-2">
            Find My Order &amp; <span className="text-medgold">Download Again</span>
          </h1>
          <p className="text-[#e2f2ff] text-[14px] max-w-[640px]">
            Enter your Order ID (for example, <b>SNH-2026-1234</b>) and Email
            or Phone—or switch to <b>Forgot Order ID?</b> to find your purchases
            using your checkout Email and Phone number.
          </p>
        </div>
      </section>

      <section className="py-12 bg-medpale">
        <div className="wrap max-w-[680px]">
          {recentOrders.length > 0 && (
            <div className="mb-6 bg-white border border-[#dce9f5] rounded-[13px] p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-medblue mb-2">
                Recent Orders Saved on This Device (Click to Auto-Fill)
              </div>
              <div className="flex flex-wrap gap-2">
                {recentOrders.map((item) => (
                  <button
                    key={item.orderNumber}
                    type="button"
                    onClick={() => handleQuickFill(item)}
                    className="text-left bg-[#f4f9fe] hover:bg-[#e5f1fc] border border-[#d2e4f4] rounded-lg px-3 py-2 text-[12px] cursor-pointer transition-colors"
                  >
                    <div className="font-bold text-navy">{item.orderNumber}</div>
                    <div className="text-[11px] text-medmuted truncate max-w-[200px]">
                      {item.noteTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-6 md:p-8 shadow-[0_7px_22px_#173d5b0b]">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-medpale rounded-xl mb-6 border border-[#dce9f5]">
              <button
                type="button"
                onClick={() => {
                  setMode("orderId");
                  setError("");
                  setResult(null);
                }}
                className={`py-2.5 px-3 rounded-lg text-[12px] sm:text-[13px] font-bold cursor-pointer transition-colors ${
                  mode === "orderId"
                    ? "bg-navy text-white shadow-sm"
                    : "text-navy hover:bg-white/70"
                }`}
              >
                Have Order ID
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setError("");
                  setResult(null);
                }}
                className={`py-2.5 px-3 rounded-lg text-[12px] sm:text-[13px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  mode === "forgot"
                    ? "bg-navy text-white shadow-sm"
                    : "text-navy hover:bg-white/70"
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Forgot Order ID?
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3.5 rounded-lg bg-[#fff1f4] border border-[#f8c7d4] text-[#9e1c40] text-[13px] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {mode === "orderId" ? (
              <>
                <h2 className="text-[22px] font-bold text-navy mb-1">
                  Recover Your Paid PDF Notes
                </h2>
                <p className="text-[13px] text-medmuted mb-5">
                  Each paid order includes up to 3 secure downloads across your
                  phone, tablet, or laptop.
                </p>

                <form onSubmit={handleRecover} className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1.5">
                      Order ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="e.g. SNH-2026-4821"
                      className="w-full px-3.5 py-3 border border-[#d5e3ef] rounded-lg text-[14px] uppercase focus:outline-none focus:border-medblue"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1.5">
                      Email Address or Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. you@gmail.com or 9876543210"
                      className="w-full px-3.5 py-3 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-navy hover:bg-[#0d2846] text-white font-bold py-3.5 px-5 rounded-lg text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying Order...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 text-medgold" />
                        Generate Fresh Download Link
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                <h2 className="text-[22px] font-bold text-navy mb-1">
                  Find Orders Without Order ID
                </h2>
                <p className="text-[13px] text-medmuted mb-5">
                  Enter <b>both</b> the Email address and Phone number you used
                  when paying to view your Order IDs and download again.
                </p>

                <form onSubmit={handleFindByEmailPhone} className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1.5">
                      Email Address Used at Checkout *
                    </label>
                    <input
                      type="email"
                      required
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full px-3.5 py-3 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1.5">
                      Phone / WhatsApp Number Used at Checkout *
                    </label>
                    <input
                      type="tel"
                      required
                      value={lookupPhone}
                      onChange={(e) => setLookupPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className="w-full px-3.5 py-3 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-navy hover:bg-[#0d2846] text-white font-bold py-3.5 px-5 rounded-lg text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Searching Paid Orders...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 text-medgold" />
                        Find My Paid Orders
                      </>
                    )}
                  </button>
                </form>

                {foundOrders.length > 0 && (
                  <div className="mt-6 space-y-3">
                    <div className="text-[12px] font-bold text-navy">
                      Found {foundOrders.length} paid{" "}
                      {foundOrders.length === 1 ? "order" : "orders"}:
                    </div>
                    {foundOrders.map((order) => (
                      <div
                        key={order.orderNumber}
                        className="p-4 rounded-xl border border-[#d5e4f2] bg-[#f8fbff] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-[12px] font-bold text-medblue">
                            Order ID: {order.orderNumber}
                          </div>
                          <div className="font-bold text-navy text-[15px]">
                            {order.noteTitle}
                          </div>
                          <div className="text-[11px] text-medmuted mt-0.5">
                            Paid ₹{order.amountInr} · Downloads left:{" "}
                            {order.remainingDownloads} of {order.maxDownloads}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={
                            order.remainingDownloads <= 0 ||
                            downloadingOrder === order.orderNumber
                          }
                          onClick={() => handleDownloadFoundOrder(order)}
                          className="bg-medgreen hover:bg-[#126f40] text-white font-bold text-[12px] px-4 py-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                        >
                          {downloadingOrder === order.orderNumber ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Preparing...
                            </>
                          ) : (
                            <>
                              <Download className="w-3.5 h-3.5" />
                              Download PDF
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {result && (
              <div className="mt-6 p-5 rounded-xl bg-[#f1fbf5] border border-[#bce8ce]">
                <div className="flex items-center gap-2 text-medgreen font-bold text-[14px] mb-1">
                  <CheckCircle2 className="w-5 h-5" />
                  Order Verified — {result.orderNumber}
                </div>
                <p className="text-navy font-bold text-[16px] mb-2">
                  {result.noteTitle}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-medmuted mb-4">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-medblue" />
                    Link expires in 15 minutes
                  </span>
                  <span>
                    Downloads used: {result.downloadCount} / {result.maxDownloads} (
                    {result.remainingDownloads} remaining)
                  </span>
                </div>
                <a
                  href={result.downloadUrl}
                  className="w-full bg-medgreen hover:bg-[#126f40] text-white font-bold py-3.5 px-4 rounded-lg text-[14px] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download PDF Now
                </a>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-[#e7f0f8] flex flex-wrap justify-between items-center gap-3 text-[12px] text-medmuted">
              <span>Need help with an order?</span>
              <Link to="/contact" className="text-medblue font-bold hover:underline">
                Contact Support →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
