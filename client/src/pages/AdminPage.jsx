import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileArchive,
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
import {
  NOTE_TYPES,
  formatMetadataLabel,
  getNoteTypeMeta,
} from "../utils/noteTypes";
import {
  NURSING_COURSES,
  findCurriculumCourse,
  findCurriculumTerm,
} from "../utils/nursingCurriculum";
import { parseJsonSafe } from "../utils/storage";

const ADMIN_KEY_STORAGE = "sneha_admin_session_key_v1";

const ICON_OPTIONS = ["📄", "📘", "📚", "🎓", "🏥", "🫀", "🩺", "💊", "🤱", "👶"];

const EMPTY_FORM = {
  noteType: "subject",
  title: "",
  courseName: "",
  semesterName: "",
  subject: "",
  unitName: "",
  topicName: "",
  priceInr: "151",
  pageCount: "",
  icon: "📚",
  description: "",
  b2FileKey: "",
  sampleB2Key: "",
  fileFormat: "pdf",
  isActive: true,
};

async function uploadFileDirectToStorage(file, folder, noteType, adminKey, onProgress) {
  const isZip = file.name.toLowerCase().endsWith(".zip");
  const contentType = isZip ? "application/zip" : "application/pdf";

  const res = await fetch("/api/admin/upload-url", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-key": adminKey,
    },
    body: JSON.stringify({
      filename: file.name,
      folder,
      noteType,
      contentType,
    }),
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.error || "Could not prepare file upload.");
  }

  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", data.uploadUrl, true);
    xhr.setRequestHeader("Content-Type", data.contentType || contentType);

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
      reject(new Error("Network error during upload. Please try again."));
    };

    xhr.send(file);
  });

  return {
    fileKey: data.fileKey,
    fileFormat: data.fileFormat || (isZip ? "zip" : "pdf"),
  };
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
  const [notesTypeFilter, setNotesTypeFilter] = useState("all");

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
  const [customFields, setCustomFields] = useState({
    course: false,
    semester: false,
    subject: false,
  });
  const [paidFile, setPaidFile] = useState(null);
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
      const data = await parseJsonSafe(res);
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
      const data = await parseJsonSafe(res);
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
    setCustomFields({ course: false, semester: false, subject: false });
    setPaidFile(null);
    setSamplePdfFile(null);
    setFormError("");
    setSaveStatus("");
  }

  function handleSelectNoteType(newType) {
    const meta = getNoteTypeMeta(newType);
    setForm((prev) => ({
      ...prev,
      noteType: newType,
      priceInr: editingId ? prev.priceInr : String(meta.defaultPrice),
      icon: editingId ? prev.icon : meta.defaultIcon,
    }));
  }

  function handleEditClick(note) {
    const matchedCourse = findCurriculumCourse(note.courseName);
    const matchedTerm = findCurriculumTerm(matchedCourse, note.semesterName);
    const knownSubjects = matchedTerm
      ? [...matchedTerm.subjects, "All Subjects"]
      : ["All Subjects"];
    const matchedSubject = knownSubjects.find(
      (s) => s.toLowerCase() === String(note.subject || "").trim().toLowerCase()
    );

    setEditingId(note._id);
    setForm({
      noteType: note.noteType || "subject",
      title: note.title || "",
      courseName: matchedCourse ? matchedCourse.name : note.courseName || "",
      semesterName: matchedTerm
        ? matchedTerm.name
        : String(note.semesterName || "").trim().toLowerCase() === "all semesters"
          ? "All Semesters"
          : note.semesterName || "",
      subject: matchedSubject || note.subject || "",
      unitName: note.unitName || "",
      topicName: note.topicName || "",
      priceInr: String(note.priceInr || ""),
      pageCount: String(note.pageCount || ""),
      icon: note.icon || "📘",
      description: note.description || "",
      b2FileKey: note.b2FileKey || "",
      sampleB2Key: note.sampleB2Key || "",
      fileFormat: note.fileFormat || "pdf",
      isActive: note.isActive !== false,
    });
    setCustomFields({
      course: Boolean(note.courseName && !matchedCourse),
      semester: Boolean(
        note.semesterName &&
          String(note.semesterName).trim().toLowerCase() !== "all semesters" &&
          matchedCourse &&
          !matchedTerm
      ),
      subject: Boolean(note.subject && matchedTerm && !matchedSubject),
    });
    setPaidFile(null);
    setSamplePdfFile(null);
    setFormError("");
    setSuccessMsg("");
    setActiveTab("notes");
    window.scrollTo({ top: 180, behavior: "smooth" });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setSuccessMsg("");

    if (!editingId && !paidFile && !form.b2FileKey.trim()) {
      setFormError("Please select the full paid PDF or ZIP file from your device.");
      return;
    }

    setSaving(true);

    try {
      let finalFileKey = form.b2FileKey.trim();
      let finalFileFormat = form.fileFormat || "pdf";
      let finalSampleKey = form.sampleB2Key.trim();

      if (paidFile) {
        setSaveStatus("Uploading paid file...");
        setUploadProgress({ label: "Uploading Paid Notes File", percent: 0 });
        const uploaded = await uploadFileDirectToStorage(
          paidFile,
          "notes",
          form.noteType,
          adminKey,
          (pct) =>
            setUploadProgress({ label: "Uploading Paid Notes File", percent: pct })
        );
        finalFileKey = uploaded.fileKey;
        finalFileFormat = uploaded.fileFormat;
      }

      if (samplePdfFile) {
        setSaveStatus("Uploading 2-page free sample PDF...");
        setUploadProgress({ label: "Uploading Free Sample PDF", percent: 0 });
        const uploadedSample = await uploadFileDirectToStorage(
          samplePdfFile,
          "samples",
          form.noteType,
          adminKey,
          (pct) =>
            setUploadProgress({ label: "Uploading Free Sample PDF", percent: pct })
        );
        finalSampleKey = uploadedSample.fileKey;
      }

      setUploadProgress(null);
      setSaveStatus(
        editingId ? "Updating note details..." : "Publishing note to website..."
      );

      const payload = {
        noteType: form.noteType,
        title: form.title.trim(),
        courseName: form.courseName.trim(),
        semesterName: form.semesterName.trim(),
        subject: form.subject.trim(),
        unitName: form.unitName.trim(),
        topicName: form.topicName.trim(),
        priceInr: Number(form.priceInr),
        pageCount: Number(form.pageCount),
        icon: form.icon,
        description: form.description.trim(),
        b2FileKey: finalFileKey,
        fileFormat: finalFileFormat,
        sampleB2Key: finalSampleKey,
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

      const data = await parseJsonSafe(res);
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
      const data = await parseJsonSafe(res);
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
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error(data.error || "Delete failed.");
      setSuccessMsg(`Deleted "${note.title}" from catalog.`);
      if (editingId === note._id) resetForm();
      await fetchAdminNotes(adminKey);
    } catch (err) {
      setFormError(err.message);
    }
  }

  const visibleAdminNotes =
    notesTypeFilter === "all"
      ? notes
      : notes.filter((n) => (n.noteType || "subject") === notesTypeFilter);

  const selectedCurriculumCourse = !customFields.course
    ? findCurriculumCourse(form.courseName)
    : null;
  const selectedCurriculumTerm =
    selectedCurriculumCourse && !customFields.semester
      ? findCurriculumTerm(selectedCurriculumCourse, form.semesterName)
      : null;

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
            <p className="text-[#e2f2ff] text-[13px] max-w-[620px]">
              Upload Topic PDFs (₹11), Complete Units (₹51), Subjects (₹151),
              Semesters (₹799), or Courses—automatically organized in secure
              cloud storage.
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
        <div className="wrap max-w-[1000px]">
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
                notes.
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
                    placeholder="Enter your Admin Secret Key"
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
                            : "Upload & Publish Nursing Notes"}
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

                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Step 1: Note Type Color-Coded Selector */}
                      <div>
                        <label className="block text-[12px] font-bold text-navy mb-2">
                          1. Choose Note Type (Sets Color Tag, Default Price &amp; Cloud Folder) *
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                          {NOTE_TYPES.map((t) => {
                            const selected = form.noteType === t.value;
                            return (
                              <button
                                key={t.value}
                                type="button"
                                onClick={() => handleSelectNoteType(t.value)}
                                className={`p-3 rounded-xl border text-left relative overflow-hidden cursor-pointer transition-all ${
                                  selected
                                    ? `${t.badgeBg} ${t.badgeText} ${t.badgeBorder} ring-2 ${t.cardRing}`
                                    : "bg-white text-navy border-[#d5e3ef] hover:border-medblue"
                                }`}
                              >
                                <div
                                  className={`absolute top-0 left-0 right-0 h-1 ${t.accentBar}`}
                                />
                                <div className="text-[11px] font-bold mt-0.5">
                                  {t.defaultIcon} {t.label}
                                </div>
                                <div className="text-[12px] font-bold text-medgreen mt-1">
                                  ₹{t.defaultPrice}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Step 2: Core Metadata */}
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
                            placeholder={
                              form.noteType === "topic"
                                ? "e.g. Structure of the Heart (Anatomy)"
                                : form.noteType === "unit"
                                  ? "e.g. Cardiovascular System Complete Unit"
                                  : form.noteType === "semester"
                                    ? "e.g. B.Sc. Nursing Semester 1 Complete Pack"
                                    : "e.g. Anatomy & Physiology Complete Subject"
                            }
                            className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                          />
                        </div>

                        <div>
                          <label className="block text-[12px] font-bold text-navy mb-1">
                            Course
                          </label>
                          <select
                            value={
                              customFields.course
                                ? "__custom__"
                                : selectedCurriculumCourse
                                  ? selectedCurriculumCourse.name
                                  : ""
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === "__custom__") {
                                setCustomFields({
                                  course: true,
                                  semester: true,
                                  subject: true,
                                });
                                setForm((prev) => ({
                                  ...prev,
                                  courseName: "",
                                  semesterName: "",
                                  subject: "",
                                }));
                              } else {
                                setCustomFields({
                                  course: false,
                                  semester: false,
                                  subject: false,
                                });
                                setForm((prev) => ({
                                  ...prev,
                                  courseName: val,
                                  semesterName: "",
                                  subject: "",
                                }));
                              }
                            }}
                            className="w-full px-3.5 py-2.5 border border-[#d5e3ef] bg-white rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                          >
                            <option value="">-- Select Course --</option>
                            {NURSING_COURSES.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name} ({c.fullName})
                              </option>
                            ))}
                            <option value="__custom__">
                              Other / Custom Exam (NORCET, UP CNET...)
                            </option>
                          </select>
                          {customFields.course && (
                            <input
                              type="text"
                              value={form.courseName}
                              onChange={(e) =>
                                setForm({ ...form, courseName: e.target.value })
                              }
                              placeholder="Enter custom course or exam name..."
                              className="mt-2 w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                            />
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <label className="block text-[12px] font-bold text-navy mb-1">
                            Semester / Year
                          </label>
                          {selectedCurriculumCourse ? (
                            <>
                              <select
                                value={
                                  customFields.semester
                                    ? "__custom__"
                                    : selectedCurriculumTerm
                                      ? selectedCurriculumTerm.name
                                      : form.semesterName === "All Semesters"
                                        ? "All Semesters"
                                        : ""
                                }
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === "__custom__") {
                                    setCustomFields((p) => ({
                                      ...p,
                                      semester: true,
                                      subject: true,
                                    }));
                                    setForm((p) => ({
                                      ...p,
                                      semesterName: "",
                                      subject: "",
                                    }));
                                  } else {
                                    setCustomFields((p) => ({
                                      ...p,
                                      semester: false,
                                      subject: false,
                                    }));
                                    setForm((p) => ({
                                      ...p,
                                      semesterName: val,
                                      subject:
                                        val === "All Semesters"
                                          ? "All Subjects"
                                          : "",
                                    }));
                                  }
                                }}
                                className="w-full px-3.5 py-2.5 border border-[#d5e3ef] bg-white rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                              >
                                <option value="">-- Select Term --</option>
                                {selectedCurriculumCourse.terms.map((t) => (
                                  <option key={t.name} value={t.name}>
                                    {t.name}
                                  </option>
                                ))}
                                <option value="All Semesters">
                                  All Semesters / Full Course
                                </option>
                                <option value="__custom__">Other / Custom</option>
                              </select>
                              {customFields.semester && (
                                <input
                                  type="text"
                                  value={form.semesterName}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      semesterName: e.target.value,
                                    })
                                  }
                                  placeholder="e.g. Semester 1, 2nd Year"
                                  className="mt-2 w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                                />
                              )}
                            </>
                          ) : (
                            <input
                              type="text"
                              value={form.semesterName}
                              onChange={(e) =>
                                setForm({
                                  ...form,
                                  semesterName: e.target.value,
                                })
                              }
                              placeholder="e.g. Semester I, Year 1"
                              className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                            />
                          )}
                        </div>

                        <div>
                          <label className="block text-[12px] font-bold text-navy mb-1">
                            Subject *
                          </label>
                          {selectedCurriculumTerm ? (
                            <>
                              <select
                                required={!customFields.subject}
                                value={
                                  customFields.subject
                                    ? "__custom__"
                                    : form.subject
                                }
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === "__custom__") {
                                    setCustomFields((p) => ({
                                      ...p,
                                      subject: true,
                                    }));
                                    setForm((p) => ({ ...p, subject: "" }));
                                  } else {
                                    setCustomFields((p) => ({
                                      ...p,
                                      subject: false,
                                    }));
                                    setForm((p) => ({ ...p, subject: val }));
                                  }
                                }}
                                className="w-full px-3.5 py-2.5 border border-[#d5e3ef] bg-white rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                              >
                                <option value="">-- Select Subject --</option>
                                {selectedCurriculumTerm.subjects.map((sub) => (
                                  <option key={sub} value={sub}>
                                    {sub}
                                  </option>
                                ))}
                                <option value="All Subjects">
                                  All Subjects (Semester Pack)
                                </option>
                                <option value="__custom__">
                                  Other / Custom Subject
                                </option>
                              </select>
                              {customFields.subject && (
                                <input
                                  type="text"
                                  required
                                  value={form.subject}
                                  onChange={(e) =>
                                    setForm({
                                      ...form,
                                      subject: e.target.value,
                                    })
                                  }
                                  placeholder="Enter custom subject..."
                                  className="mt-2 w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                                />
                              )}
                            </>
                          ) : (
                            <input
                              type="text"
                              required
                              value={form.subject}
                              onChange={(e) =>
                                setForm({ ...form, subject: e.target.value })
                              }
                              placeholder="e.g. Applied Anatomy, All Subjects"
                              className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                            />
                          )}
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
                            placeholder="e.g. 51"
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
                            placeholder="e.g. 48"
                            className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                          />
                        </div>
                      </div>

                      {(form.noteType === "unit" || form.noteType === "topic") && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[12px] font-bold text-navy mb-1">
                              Unit Name (helps search)
                            </label>
                            <input
                              type="text"
                              value={form.unitName}
                              onChange={(e) =>
                                setForm({ ...form, unitName: e.target.value })
                              }
                              placeholder="e.g. Unit 3: Cardiovascular System"
                              className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px]"
                            />
                          </div>
                          {form.noteType === "topic" && (
                            <div>
                              <label className="block text-[12px] font-bold text-navy mb-1">
                                Topic Name (helps search)
                              </label>
                              <input
                                type="text"
                                value={form.topicName}
                                onChange={(e) =>
                                  setForm({ ...form, topicName: e.target.value })
                                }
                                placeholder="e.g. Structure of the Heart"
                                className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px]"
                              />
                            </div>
                          )}
                        </div>
                      )}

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
                          Short Description (shown in checkout details) *
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={form.description}
                          onChange={(e) =>
                            setForm({ ...form, description: e.target.value })
                          }
                          placeholder="Enter short description, syllabus, or topics included in this file..."
                          className="w-full px-3.5 py-2.5 border border-[#d5e3ef] rounded-lg text-[14px] focus:outline-none focus:border-medblue"
                        />
                      </div>

                      {/* Step 3: File Uploads (.pdf or .zip) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                        <div className="p-4 rounded-xl border-2 border-dashed border-[#b9d6ee] bg-[#f8fbff]">
                          <label className="block text-[12px] font-bold text-navy mb-1">
                            Full Paid Notes File (`.pdf` or `.zip`) {!editingId && "*"}
                          </label>
                          <p className="text-[11px] text-medmuted mb-2.5">
                            Stored privately under{" "}
                            <code>notes/{form.noteType}/</code>. Use{" "}
                            <b>.zip</b> for multi-PDF unit/semester/course
                            collections.
                          </p>
                          <input
                            type="file"
                            accept=".pdf,.zip,application/pdf,application/zip"
                            onChange={(e) =>
                              setPaidFile(e.target.files?.[0] || null)
                            }
                            className="block w-full text-[12px] text-navy file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-[12px] file:font-bold file:bg-navy file:text-white hover:file:bg-[#0d2846] cursor-pointer"
                          />
                          {paidFile ? (
                            <div className="mt-2 text-[11px] font-bold text-medgreen">
                              Selected: {paidFile.name} (
                              {(paidFile.size / (1024 * 1024)).toFixed(2)} MB)
                            </div>
                          ) : form.b2FileKey ? (
                            <div className="mt-2 text-[11px] text-medblue font-bold truncate">
                              Current file: {form.b2FileKey}
                            </div>
                          ) : null}
                        </div>

                        <div className="p-4 rounded-xl border-2 border-dashed border-[#d8e6f3] bg-[#fbfdff]">
                          <label className="block text-[12px] font-bold text-navy mb-1">
                            Free 2-Page Sample PDF (Optional `.pdf`)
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
                            <span className="text-medblue">
                              {uploadProgress.percent}%
                            </span>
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
                              Upload &amp; Publish Note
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
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div>
                        <h2 className="text-[20px] font-bold text-navy">
                          Your Listed Notes ({visibleAdminNotes.length})
                        </h2>
                        <p className="text-[12px] text-medmuted">
                          Filter by note type to edit prices, contents, or hide
                          notes.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setNotesTypeFilter("all")}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                            notesTypeFilter === "all"
                              ? "bg-navy text-white border-navy"
                              : "bg-white text-navy border-[#d5e3ef]"
                          }`}
                        >
                          All ({notes.length})
                        </button>
                        {NOTE_TYPES.map((t) => (
                          <button
                            key={t.value}
                            type="button"
                            onClick={() => setNotesTypeFilter(t.value)}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                              notesTypeFilter === t.value
                                ? `${t.badgeBg} ${t.badgeText} ${t.badgeBorder}`
                                : "bg-white text-navy border-[#d5e3ef]"
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {notesLoading ? (
                      <div className="py-8 text-center text-medmuted text-[13px]">
                        Loading notes...
                      </div>
                    ) : visibleAdminNotes.length === 0 ? (
                      <div className="py-8 text-center text-medmuted text-[13px]">
                        No notes found in this category yet.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {visibleAdminNotes.map((note) => {
                          const typeMeta = getNoteTypeMeta(note.noteType);
                          return (
                            <div
                              key={note._id}
                              className="border border-[#e2ecf5] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#fcfdff]"
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-11 h-11 rounded-lg bg-[#eaf5ff] flex items-center justify-center text-[22px] shrink-0">
                                  {note.icon || typeMeta.defaultIcon}
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeMeta.badgeBg} ${typeMeta.badgeText} ${typeMeta.badgeBorder}`}
                                    >
                                      {typeMeta.shortLabel}
                                    </span>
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
                                    {note.subject}
                                    {note.semesterName
                                      ? ` · ${formatMetadataLabel("Semester", note.semesterName)}`
                                      : note.semesterOrExam
                                      ? ` · ${note.semesterOrExam}`
                                      : ""}
                                    {note.unitName
                                      ? ` · ${formatMetadataLabel("Unit", note.unitName)}`
                                      : ""}{" "}
                                    ·{" "}
                                    <b className="text-medgreen">
                                      ₹{note.priceInr}
                                    </b>{" "}
                                    · {note.pageCount} pages
                                  </div>
                                  <div className="text-[11px] text-[#55708a] mt-1 inline-flex items-center gap-1">
                                    {note.fileFormat === "zip" ? (
                                      <FileArchive className="w-3 h-3" />
                                    ) : (
                                      <FileText className="w-3 h-3" />
                                    )}
                                    File: {note.b2FileKey}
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
                          );
                        })}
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
