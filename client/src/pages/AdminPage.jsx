import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  IndianRupee,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Phone,
  PlusCircle,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  UploadCloud,
  Users,
} from "lucide-react";

const ADMIN_KEY_STORAGE = "sneha_admin_session_key_v1";

const SUBJECT_OPTIONS = [
  "Anatomy & Physiology",
  "Medical-Surgical Nursing",
  "Pharmacology",
  "OBG",
  "Pediatrics",
  "Community Health",
  "Microbiology",
  "Fundamentals of Nursing",
];

const ICON_OPTIONS = ["🫀", "🩺", "💊", "🤱", "🧫", "📘", "⚕️", "🧠", "🦴", "👶"];

const EMPTY_FORM = {
  title: "",
  subject: "Anatomy & Physiology",
  semesterOrExam: "",
  priceInr: "",
  pageCount: "",
  icon: "📘",
  description: "",
  topicsText: "",
  b2FileKey: "",
  sampleB2Key: "",
  isActive: true,
};

async function uploadPdfDirectToStorage(file, folder, adminKey, onProgress) {
  const res = await fetch("/api/admin/upload-url", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": adminKey,
    },
    body: JSON.stringify({
      filename: file.name,
      folder,
      contentType: "application/pdf",
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Could not prepare file upload.");
  }

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", data.uploadUrl, true);
    xhr.setRequestHeader("Content-Type", "application/pdf");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === "function") {
        const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === "function") onProgress(100);
        resolve();
      } else {
        reject(
          new Error(
            `Direct upload to storage failed (HTTP ${xhr.status}). Please try again.`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error during PDF upload. Please try again."));
    };

    xhr.send(file);
  });

  return data.fileKey;
}

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState(
    () => sessionStorage.getItem(ADMIN_KEY_STORAGE) || ""
  );
  const [keyInput, setKeyInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("notes"); // "notes" | "orders"
  const [orders, setOrders] = useState([]);
  const [orderSummary, setOrderSummary] = useState({
    totalPaidOrders: 0,
    totalRevenueInr: 0,
  });
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [orderSearch, setOrderSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [paidPdfFile, setPaidPdfFile] = useState(null);
  const [samplePdfFile, setSamplePdfFile] = useState(null);

  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [uploadProgress, setUploadProgress] = useState(null);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function fetchAdminNotes(keyToUse) {
    setNotesLoading(true);
    try {
      const res = await fetch("/api/admin/notes", {
        headers: { "x-admin-key": keyToUse },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Invalid Admin Secret Key.");
      }
      setNotes(Array.isArray(data.notes) ? data.notes : []);
      setAuthenticated(true);
      sessionStorage.setItem(ADMIN_KEY_STORAGE, keyToUse);
      setAdminKey(keyToUse);
      setAuthError("");
      fetchAdminOrders(keyToUse);
    } catch (err) {
      setAuthenticated(false);
      sessionStorage.removeItem(ADMIN_KEY_STORAGE);
      setAuthError(err.message);
    } finally {
      setNotesLoading(false);
    }
  }

  async function fetchAdminOrders(keyToUse = adminKey) {
    if (!keyToUse) return;
    setOrdersLoading(true);
    setOrdersError("");
    try {
      const res = await fetch("/api/admin/orders?status=PAID", {
        headers: { "x-admin-key": keyToUse },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not load student orders.");
      }
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setOrderSummary(
        data.summary || { totalPaidOrders: 0, totalRevenueInr: 0 }
      );
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    if (adminKey) {
      setAuthLoading(true);
      fetchAdminNotes(adminKey).finally(() => setAuthLoading(false));
    }
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    await fetchAdminNotes(keyInput.trim());
    setAuthLoading(false);
  }

  function handleLogout() {
    sessionStorage.removeItem(ADMIN_KEY_STORAGE);
    setAdminKey("");
    setKeyInput("");
    setAuthenticated(false);
    setNotes([]);
    setOrders([]);
    setOrderSummary({ totalPaidOrders: 0, totalRevenueInr: 0 });
    setActiveTab("notes");
    resetForm();
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPaidPdfFile(null);
    setSamplePdfFile(null);
    setFormError("");
    setSaveStatus("");
  }

  function handleEditClick(note) {
    setEditingId(note._id);
    setForm({
      title: note.title || "",
      subject: note.subject || "Anatomy & Physiology",
      semesterOrExam: note.semesterOrExam || "",
      priceInr: String(note.priceInr || ""),
      pageCount: String(note.pageCount || ""),
      icon: note.icon || "📘",
      description: note.description || "",
      topicsText: Array.isArray(note.topicsCovered)
        ? note.topicsCovered.join("\n")
        : "",
      b2FileKey: note.b2FileKey || "",
      sampleB2Key: note.sampleB2Key || "",
      isActive: note.isActive !== false,
    });
    setPaidPdfFile(null);
    setSamplePdfFile(null);
    setFormError("");
    setSuccessMsg("");
    window.scrollTo({ top: 180, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!editingId && !paidPdfFile && !form.b2FileKey.trim()) {
      setFormError("Please select the full paid PDF file from your device.");
      return;
    }

    setSaving(true);

    try {
      let finalB2Key = form.b2FileKey.trim();
      let finalSampleB2Key = form.sampleB2Key.trim();

      if (paidPdfFile) {
        setSaveStatus("Uploading paid PDF...");
        setUploadProgress({ label: "Uploading Paid PDF", percent: 0 });
        finalB2Key = await uploadPdfDirectToStorage(
          paidPdfFile,
          "notes",
          adminKey,
          (pct) => setUploadProgress({ label: "Uploading Paid PDF", percent: pct })
        );
      }

      if (samplePdfFile) {
        setSaveStatus("Uploading 2-page free sample PDF...");
        setUploadProgress({ label: "Uploading Free Sample PDF", percent: 0 });
        finalSampleB2Key = await uploadPdfDirectToStorage(
          samplePdfFile,
          "samples",
          adminKey,
          (pct) =>
            setUploadProgress({ label: "Uploading Free Sample PDF", percent: pct })
        );
      }

      setUploadProgress(null);

      setSaveStatus(
        editingId ? "Updating note details..." : "Publishing note to website..."
      );

      const payload = {
        title: form.title.trim(),
        subject: form.subject.trim(),
        semesterOrExam: form.semesterOrExam.trim(),
        priceInr: Number(form.priceInr),
        pageCount: Number(form.pageCount),
        icon: form.icon,
        description: form.description.trim(),
        topicsCovered: form.topicsText
          .split(/\r?\n/)
          .map((t) => t.trim())
          .filter(Boolean),
        b2FileKey: finalB2Key,
        sampleB2Key: finalSampleB2Key,
        isActive: form.isActive,
      };

      const url = editingId
        ? `/api/admin/notes/${editingId}`
        : "/api/admin/notes";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save note.");
      }

      setSuccessMsg(
        editingId
          ? `"${data.note.title}" updated successfully!`
          : `"${data.note.title}" is now live on your storefront!`
      );
      resetForm();
      await fetchAdminNotes(adminKey);
    } catch (err) {
      setFormError(err.message || "Error saving note.");
    } finally {
      setSaving(false);
      setSaveStatus("");
      setUploadProgress(null);
    }
  }

  async function handleToggleActive(note) {
    setFormError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/admin/notes/${note._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ isActive: !note.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed.");
      await fetchAdminNotes(adminKey);
    } catch (err) {
      setFormError(err.message);
    }
  }

  async function handleDelete(note) {
    const confirmed = window.confirm(
      `Delete "${note.title}" from the website catalog? (Existing student orders stay safe.)`
    );
    if (!confirmed) return;

    setFormError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/admin/notes/${note._id}`, {
        method: "DELETE",
        headers: { "x-admin-key": adminKey },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed.");
      setSuccessMsg(`Deleted "${note.title}" from catalog.`);
      if (editingId === note._id) resetForm();
      await fetchAdminNotes(adminKey);
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <>
      <section className="hero-bg py-10">
        <div className="wrap relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block border border-[#ffffff66] bg-[#ffffff16] rounded-full px-3.5 py-1.5 text-[10px] tracking-[1.7px] font-bold uppercase">
              OWNER DASHBOARD
            </span>
            <h1 className="text-[30px] md:text-[40px] font-bold mt-2.5 mb-1">
              Manage <span className="text-medgold">Nursing Notes</span>
            </h1>
            <p className="text-[#e2f2ff] text-[13px] max-w-[600px]">
              Upload paid PDFs and optional 2-page free samples directly from
              your device, set prices in INR, and edit or hide notes anytime.
            </p>
          </div>
          {authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="self-start sm:self-center inline-flex items-center gap-2 bg-[#ffffff1a] hover:bg-[#ffffff2b] border border-[#ffffff60] text-white px-4 py-2.5 rounded-lg text-[12px] font-bold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Lock Admin Panel
            </button>
          )}
        </div>
      </section>

      <section className="py-12 bg-medpale min-h-[60vh]">
        <div className="wrap max-w-[980px]">
          {!authenticated ? (
            <div className="max-w-[440px] mx-auto bg-white border border-[#e0eaf2] rounded-[15px] p-6 md:p-8 shadow-[0_7px_22px_#173d5b0b]">
              <div className="w-12 h-12 rounded-xl bg-[#eaf5ff] text-medblue flex items-center justify-center mb-4">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-[22px] font-bold text-navy mb-1">
                Admin Sign In
              </h2>
              <p className="text-[13px] text-medmuted mb-5">
                Enter your <b>Admin Secret Key</b> to upload and manage nursing
                PDF notes.
              </p>

              {authError && (
                <div className="mb-4 p-3 rounded-lg bg-[#fff1f4] border border-[#f8c7d4] text-[#9e1c40] text-[12px]">
                  {authError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-bold text-navy mb-1.5">
                    Admin Secret Key *
                  </label>
                  <input
                    type="password"
                    required
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="Paste your ADMIN_SECRET_KEY"
                    className="w-full px-3.5 py-3 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-navy hover:bg-[#0d2846] text-white font-bold py-3.5 rounded-lg text-[14px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {authLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Unlock Admin Dashboard →"
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Admin Section Tabs */}
              <div className="flex flex-wrap gap-2 bg-white p-2 rounded-xl border border-[#e0eaf2] shadow-[0_4px_14px_#173d5b08]">
                <button
                  type="button"
                  onClick={() => setActiveTab("notes")}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-[13px] font-bold cursor-pointer transition-colors ${
                    activeTab === "notes"
                      ? "bg-navy text-white"
                      : "text-navy hover:bg-medpale"
                  }`}
                >
                  <UploadCloud className="w-4 h-4" />
                  Notes &amp; Upload ({notes.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("orders");
                    fetchAdminOrders(adminKey);
                  }}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-[13px] font-bold cursor-pointer transition-colors ${
                    activeTab === "orders"
                      ? "bg-navy text-white"
                      : "text-navy hover:bg-medpale"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Paid Student Orders ({orderSummary.totalPaidOrders})
                </button>
              </div>

              {activeTab === "orders" ? (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-5 shadow-[0_7px_22px_#173d5b0b] flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#eaf5ff] text-medblue flex items-center justify-center shrink-0">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-medmuted">
                          Total Paid Orders
                        </div>
                        <div className="text-[26px] font-bold text-navy">
                          {orderSummary.totalPaidOrders}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-5 shadow-[0_7px_22px_#173d5b0b] flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-[#e5f7ee] text-medgreen flex items-center justify-center shrink-0">
                        <IndianRupee className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-medmuted">
                          Total Revenue
                        </div>
                        <div className="text-[26px] font-bold text-medgreen">
                          ₹{orderSummary.totalRevenueInr.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Student Orders List */}
                  <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-6 md:p-8 shadow-[0_7px_22px_#173d5b0b]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div>
                        <h2 className="text-[20px] font-bold text-navy">
                          Paid Student Details
                        </h2>
                        <p className="text-[12px] text-medmuted">
                          Every student who completed payment, along with their
                          Order ID, contact details, and download count.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => fetchAdminOrders(adminKey)}
                        disabled={ordersLoading}
                        className="self-start inline-flex items-center gap-1.5 bg-[#eaf4fb] hover:bg-[#d8ecfb] text-navy font-bold text-[12px] px-3.5 py-2 rounded-lg cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${ordersLoading ? "animate-spin" : ""}`}
                        />
                        Refresh
                      </button>
                    </div>

                    <div className="relative mb-5">
                      <Search className="w-4 h-4 text-medmuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        placeholder="Search by student name, email, phone, Order ID (SNH-...), or note title..."
                        className="w-full pl-10 pr-4 py-2.5 border border-[#d5e3ef] rounded-lg text-[13px] focus:outline-none focus:border-medblue"
                      />
                    </div>

                    {ordersError && (
                      <div className="mb-4 p-3 rounded-lg bg-[#fff1f4] border border-[#f8c7d4] text-[#9e1c40] text-[12px]">
                        {ordersError}
                      </div>
                    )}

                    {ordersLoading ? (
                      <div className="py-10 text-center text-medmuted text-[13px]">
                        Loading student orders...
                      </div>
                    ) : (
                      (() => {
                        const q = orderSearch.trim().toLowerCase();
                        const filteredOrders = orders.filter((o) => {
                          if (!q) return true;
                          return (
                            (o.orderNumber || "").toLowerCase().includes(q) ||
                            (o.buyerName || "").toLowerCase().includes(q) ||
                            (o.buyerEmail || "").toLowerCase().includes(q) ||
                            (o.buyerPhone || "").toLowerCase().includes(q) ||
                            (o.noteTitle || "").toLowerCase().includes(q)
                          );
                        });

                        if (filteredOrders.length === 0) {
                          return (
                            <div className="py-10 text-center text-medmuted text-[13px]">
                              {orders.length === 0
                                ? "No paid student orders yet."
                                : "No student orders matched your search."}
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-3">
                            {filteredOrders.map((order) => (
                              <div
                                key={order._id}
                                className="border border-[#e2ecf5] rounded-xl p-4 bg-[#fcfdff] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                              >
                                <div className="space-y-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="bg-navy text-white text-[11px] font-bold px-2.5 py-0.5 rounded">
                                      {order.orderNumber}
                                    </span>
                                    <span className="font-bold text-navy text-[15px]">
                                      {order.buyerName}
                                    </span>
                                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#e5f7ee] text-medgreen">
                                      PAID ₹{order.amountInr}
                                    </span>
                                    {order.invoiceSentAt && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#eaf5ff] text-medblue">
                                        Invoice Emailed ✓
                                      </span>
                                    )}
                                  </div>

                                  <div className="text-[13px] font-bold text-[#244d70]">
                                    Note: {order.noteTitle}
                                  </div>

                                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-medmuted pt-0.5">
                                    <span className="inline-flex items-center gap-1">
                                      <Mail className="w-3.5 h-3.5 text-medblue" />
                                      {order.buyerEmail}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                      <Phone className="w-3.5 h-3.5 text-medgreen" />
                                      {order.buyerPhone}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-[11px] text-medmuted lg:text-right space-y-0.5 shrink-0">
                                  <div>
                                    {new Date(order.createdAt).toLocaleString(
                                      "en-IN",
                                      {
                                        timeZone: "Asia/Kolkata",
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                      }
                                    )}
                                  </div>
                                  <div>
                                    Downloads: <b>{order.downloadCount}</b> /{" "}
                                    {order.maxDownloads}
                                  </div>
                                  {order.razorpayPaymentId && (
                                    <div className="text-[10px]">
                                      Pay ID: {order.razorpayPaymentId}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()
                    )}
                  </div>
                </div>
              ) : (
              <>
              {/* Upload / Edit Form */}
              <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-6 md:p-8 shadow-[0_7px_22px_#173d5b0b]">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#edf4fa]">
                  <div>
                    <span className="text-[10px] tracking-[2px] text-medpink font-bold uppercase">
                      {editingId ? "EDITING EXISTING NOTE" : "ADD NEW NOTE"}
                    </span>
                    <h2 className="text-[22px] font-bold text-navy mt-0.5">
                      {editingId
                        ? "Update Note Details"
                        : "Upload & Publish Nursing PDF"}
                    </h2>
                  </div>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-[12px] font-bold text-medblue bg-[#eaf5ff] px-3.5 py-2 rounded-lg cursor-pointer"
                    >
                      + Switch to Add New Note
                    </button>
                  )}
                </div>

                {formError && (
                  <div className="mb-4 p-3.5 rounded-lg bg-[#fff1f4] border border-[#f8c7d4] text-[#9e1c40] text-[13px]">
                    {formError}
                  </div>
                )}

                {successMsg && (
                  <div className="mb-4 p-3.5 rounded-lg bg-[#f1fbf5] border border-[#bce8ce] text-medgreen text-[13px] font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        Note Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) =>
                          setForm({ ...form, title: e.target.value })
                        }
                        placeholder="e.g. Anatomy & Physiology Unit 1–5 Notes"
                        className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        Subject *
                      </label>
                      <select
                        value={
                          SUBJECT_OPTIONS.includes(form.subject)
                            ? form.subject
                            : "__custom"
                        }
                        onChange={(e) => {
                          if (e.target.value === "__custom") {
                            setForm({ ...form, subject: "" });
                          } else {
                            setForm({ ...form, subject: e.target.value });
                          }
                        }}
                        className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] bg-white focus:outline-none focus:border-medblue"
                      >
                        {SUBJECT_OPTIONS.map((subj) => (
                          <option key={subj} value={subj}>
                            {subj}
                          </option>
                        ))}
                        <option value="__custom">Other (Custom Subject)</option>
                      </select>
                      {!SUBJECT_OPTIONS.includes(form.subject) && (
                        <input
                          type="text"
                          required
                          value={form.subject}
                          onChange={(e) =>
                            setForm({ ...form, subject: e.target.value })
                          }
                          placeholder="Type custom subject name"
                          className="mt-2 w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        Course / Semester / Exam *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.semesterOrExam}
                        onChange={(e) =>
                          setForm({ ...form, semesterOrExam: e.target.value })
                        }
                        placeholder="e.g. B.Sc. Nursing 1st Year / GNM"
                        className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        Price in INR (₹) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={form.priceInr}
                        onChange={(e) =>
                          setForm({ ...form, priceInr: e.target.value })
                        }
                        placeholder="e.g. 199"
                        className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                      />
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        Total Pages *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={form.pageCount}
                        onChange={(e) =>
                          setForm({ ...form, pageCount: e.target.value })
                        }
                        placeholder="e.g. 148"
                        className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1.5">
                      Card Icon
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ICON_OPTIONS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setForm({ ...form, icon: emoji })}
                          className={`w-10 h-10 rounded-lg border text-[20px] flex items-center justify-center cursor-pointer ${
                            form.icon === emoji
                              ? "border-medblue bg-[#eaf5ff] ring-2 ring-medblue/30"
                              : "border-[#d5e3ef] bg-white hover:bg-medpale"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1">
                      Short Description *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Concise, exam-oriented notes covering important university questions and diagrams..."
                      className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-navy mb-1">
                      Topics Covered (write one topic per line)
                    </label>
                    <textarea
                      rows={4}
                      value={form.topicsText}
                      onChange={(e) =>
                        setForm({ ...form, topicsText: e.target.value })
                      }
                      placeholder={"Cell Structure & Tissues\nCardiovascular System\nNervous System & Special Senses"}
                      className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                    />
                  </div>

                  {/* PDF Uploads */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-xl border-2 border-dashed border-[#b9d6ee] bg-[#f8fbff]">
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        1. Full Paid PDF File {!editingId && "*"}
                      </label>
                      <p className="text-[11px] text-medmuted mb-2.5">
                        Stored privately in secure cloud storage. Students only
                        get a 15-min link after Razorpay payment.
                      </p>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) =>
                          setPaidPdfFile(e.target.files?.[0] || null)
                        }
                        className="block w-full text-[12px] text-navy file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-[12px] file:font-bold file:bg-navy file:text-white hover:file:bg-[#0d2846] cursor-pointer"
                      />
                      {paidPdfFile ? (
                        <div className="mt-2 text-[11px] font-bold text-medgreen">
                          Selected: {paidPdfFile.name} (
                          {(paidPdfFile.size / (1024 * 1024)).toFixed(2)} MB)
                        </div>
                      ) : form.b2FileKey ? (
                        <div className="mt-2 text-[11px] text-medblue font-bold truncate">
                          Current file: {form.b2FileKey}
                        </div>
                      ) : null}
                    </div>

                    <div className="p-4 rounded-xl border-2 border-dashed border-[#d8e6f3] bg-[#fbfdff]">
                      <label className="block text-[12px] font-bold text-navy mb-1">
                        2. Free 2-Page Sample PDF (Optional)
                      </label>
                      <p className="text-[11px] text-medmuted mb-2.5">
                        Lets students preview 2 sample pages before buying.
                      </p>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) =>
                          setSamplePdfFile(e.target.files?.[0] || null)
                        }
                        className="block w-full text-[12px] text-navy file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-[12px] file:font-bold file:bg-[#eaf4fb] file:text-navy hover:file:bg-[#d8ecfb] cursor-pointer"
                      />
                      {samplePdfFile ? (
                        <div className="mt-2 text-[11px] font-bold text-medgreen">
                          Selected sample: {samplePdfFile.name}
                        </div>
                      ) : form.sampleB2Key ? (
                        <div className="mt-2 text-[11px] text-medblue font-bold truncate">
                          Current sample: {form.sampleB2Key}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {uploadProgress && (
                    <div className="p-3.5 rounded-xl bg-[#f4f9fe] border border-[#cde2f5]">
                      <div className="flex justify-between items-center text-[12px] font-bold text-navy mb-1.5">
                        <span>{uploadProgress.label}</span>
                        <span className="text-medblue">{uploadProgress.percent}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-[#dcebf7] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-medgreen transition-all duration-150 rounded-full"
                          style={{ width: `${uploadProgress.percent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-medgreen hover:bg-[#126f40] text-white font-bold py-3.5 px-6 rounded-lg text-[14px] inline-flex items-center gap-2 cursor-pointer disabled:opacity-70"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {saveStatus || "Saving..."}
                        </>
                      ) : editingId ? (
                        <>
                          <UploadCloud className="w-4 h-4" />
                          Save Changes
                        </>
                      ) : (
                        <>
                          <PlusCircle className="w-4 h-4" />
                          Upload PDF &amp; Publish Note
                        </>
                      )}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForm}
                        disabled={saving}
                        className="bg-[#edf4fa] hover:bg-[#dceaf6] text-navy font-bold py-3.5 px-5 rounded-lg text-[13px] cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Existing Notes List */}
              <div className="bg-white border border-[#e0eaf2] rounded-[15px] p-6 md:p-8 shadow-[0_7px_22px_#173d5b0b]">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-[20px] font-bold text-navy">
                      Your Listed Notes ({notes.length})
                    </h2>
                    <p className="text-[12px] text-medmuted">
                      Edit prices, hide notes temporarily, or delete the starter
                      sample notes once your real PDFs are published.
                    </p>
                  </div>
                </div>

                {notesLoading ? (
                  <div className="py-8 text-center text-medmuted text-[13px]">
                    Loading notes...
                  </div>
                ) : notes.length === 0 ? (
                  <div className="py-8 text-center text-medmuted text-[13px]">
                    No notes in database yet. Use the form above to publish your
                    first nursing PDF!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notes.map((note) => (
                      <div
                        key={note._id}
                        className="border border-[#e2ecf5] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#fcfdff]"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-lg bg-[#eaf5ff] flex items-center justify-center text-[22px] shrink-0">
                            {note.icon || "📘"}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-bold text-navy text-[15px]">
                                {note.title}
                              </h3>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  note.isActive
                                    ? "bg-[#e5f7ee] text-medgreen"
                                    : "bg-[#f1f5f9] text-medmuted"
                                }`}
                              >
                                {note.isActive ? "Live" : "Hidden"}
                              </span>
                            </div>
                            <div className="text-[12px] text-medmuted mt-0.5">
                              {note.subject} · {note.semesterOrExam} ·{" "}
                              <b className="text-medgreen">₹{note.priceInr}</b>{" "}
                              · {note.pageCount} pages
                            </div>
                            <div className="text-[11px] text-[#55708a] mt-1 inline-flex items-center gap-1">
                              <FileText className="w-3 h-3" />
                              PDF File: {note.b2FileKey}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditClick(note)}
                            className="inline-flex items-center gap-1 bg-[#eaf4fb] hover:bg-[#d8ecfb] text-navy font-bold text-[12px] px-3 py-2 rounded-lg cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(note)}
                            className="inline-flex items-center gap-1 bg-[#f4f7fa] hover:bg-[#e5edf5] text-navy font-bold text-[12px] px-3 py-2 rounded-lg cursor-pointer"
                          >
                            {note.isActive ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" />
                                Hide
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" />
                                Show
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(note)}
                            className="inline-flex items-center gap-1 bg-[#fff1f4] hover:bg-[#ffe1e8] text-[#a31d41] font-bold text-[12px] px-3 py-2 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              </>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
