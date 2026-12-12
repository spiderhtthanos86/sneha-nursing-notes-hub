import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Eye,
  FileArchive,
  FileText,
  HelpCircle,
  Info,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import CheckoutModal from "../components/CheckoutModal";
import NoteDetailsModal from "../components/NoteDetailsModal";
import CourseBrowser from "../components/CourseBrowser";
import {
  NOTE_TYPES,
  formatMetadataLabel,
  getNoteTypeMeta,
} from "../utils/noteTypes";
import { NURSING_COURSES, findCurriculumCourse } from "../utils/nursingCurriculum";
import { isSafeHttpUrl, parseJsonSafe } from "../utils/storage";
import { SOCIAL_LINKS } from "../utils/socialLinks";
import SocialIcon from "../components/SocialIcon";

const GALLERY_ITEMS = [
  {
    src: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1000&q=80",
    alt: "Healthcare learning",
    caption: "Medical learning",
  },
  {
    src: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=700&q=80",
    alt: "Healthcare books",
    caption: "Study resources",
  },
  {
    src: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=700&q=80",
    alt: "Laboratory",
    caption: "Laboratory science",
  },
  {
    src: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=700&q=80",
    alt: "Students learning",
    caption: "Student learning",
  },
  {
    src: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=700&q=80",
    alt: "Clinical training",
    caption: "Clinical excellence",
  },
];

const FAQS = [
  {
    q: "How do I receive my PDF notes after payment?",
    a: "Immediately after your Razorpay UPI, Card, or NetBanking payment succeeds, a secure 15-minute direct download button appears right on your screen and starts downloading automatically.",
  },
  {
    q: "Do I need to create an account or log in?",
    a: "No! Nursing Notes Hub works with zero-login guest checkout. You only enter your Name, Email, and WhatsApp/Phone number so we can generate your unique Order ID (SNH-2026-XXXX).",
  },
  {
    q: "What if I close the page or want to download again on my phone/laptop?",
    a: "Click 'Download Again / Find Order' in the top bar anytime. Enter your Order ID and Email or Phone to generate a fresh 15-minute download link (up to 3 downloads per paid order).",
  },
  {
    q: "Can I preview the quality before buying?",
    a: "Yes! Every note card includes a 'Free Sample' button that opens a 2-page sample PDF preview in a new tab before you purchase.",
  },
];

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [notes, setNotes] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [availableSemesters, setAvailableSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [selectedNote, setSelectedNote] = useState(null);
  const [detailsNote, setDetailsNote] = useState(null);
  const [youtubeVideos, setYoutubeVideos] = useState([]);

  const selectedNoteType = searchParams.get("type") || "all";
  const selectedCourse = searchParams.get("course") || "All";
  const selectedSemester = searchParams.get("semester") || "All";
  const selectedSubject = searchParams.get("subject") || "All";
  const searchQuery = searchParams.get("q") || "";
  const [searchInput, setSearchInput] = useState(searchQuery);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  function updateFilterParams(updates, { replace = false } = {}) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, val] of Object.entries(updates)) {
          const str = String(val || "").trim();
          if (!str || str === "all" || str === "All") {
            next.delete(key);
          } else {
            next.set(key, str);
          }
        }
        return next;
      },
      { preventScrollReset: true, replace }
    );
  }

  useEffect(() => {
    if (searchInput === searchQuery) return;
    const timer = setTimeout(() => {
      updateFilterParams({ q: searchInput }, { replace: true });
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput, searchQuery]);

  const hasActiveFilter =
    selectedNoteType !== "all" ||
    selectedCourse !== "All" ||
    selectedSemester !== "All" ||
    selectedSubject !== "All" ||
    Boolean(searchQuery.trim());

  function resetAllFilters() {
    setSearchInput("");
    setSearchParams(new URLSearchParams(), { preventScrollReset: true });
  }

  function scrollToNotesResults() {
    setTimeout(() => {
      const el = document.getElementById("notes-results");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  const courseDropdownOptions = [
    ...new Set([
      ...NURSING_COURSES.map((c) => c.name),
      ...availableCourses,
    ]),
  ];

  const activeCurriculumCourse = findCurriculumCourse(selectedCourse);
  const semesterDropdownOptions = [
    ...new Set([
      ...(activeCurriculumCourse
        ? activeCurriculumCourse.terms.map((t) => t.name)
        : []),
      ...availableSemesters,
    ]),
  ];

  useEffect(() => {
    fetch("/api/youtube")
      .then((r) => (r.ok ? r.json() : { videos: [] }))
      .then((d) => {
        if (Array.isArray(d.videos)) setYoutubeVideos(d.videos);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadNotes() {
      setLoading(true);
      setFetchError("");
      try {
        const params = new URLSearchParams();
        if (selectedNoteType !== "all") params.set("noteType", selectedNoteType);
        if (selectedCourse !== "All") params.set("course", selectedCourse);
        if (selectedSemester !== "All") params.set("semester", selectedSemester);
        if (selectedSubject !== "All") params.set("subject", selectedSubject);
        if (searchQuery.trim()) params.set("search", searchQuery.trim());

        const res = await fetch(`/api/notes?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await parseJsonSafe(res);

        if (!res.ok) {
          throw new Error(data.error || "Unable to load notes catalog.");
        }

        setNotes(Array.isArray(data.notes) ? data.notes : []);
        if (data.facets) {
          setAvailableCourses(
            Array.isArray(data.facets.courses) ? data.facets.courses : []
          );
          setAvailableSemesters(
            Array.isArray(data.facets.semesters) ? data.facets.semesters : []
          );
        }
      } catch (err) {
        if (err.name === "AbortError") return;
        setNotes([]);
        setFetchError(err.message || "Unable to load notes catalog.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setHasLoadedOnce(true);
        }
      }
    }

    loadNotes();

    return () => {
      controller.abort();
    };
  }, [
    selectedNoteType,
    selectedCourse,
    selectedSemester,
    selectedSubject,
    searchQuery,
  ]);

  return (
    <>
      {/* HERO SECTION matching original index.html */}
      <section className="hero-bg" id="home">
        <div className="wrap md:min-h-[440px] grid grid-cols-1 md:grid-cols-[1.1fr_.9fr] items-center gap-4 md:gap-6 relative z-10">
          <div className="py-8 md:py-14">
            <span className="inline-block border border-[#ffffff66] bg-[#ffffff16] rounded-full px-3.5 py-1.5 text-[10px] tracking-[1.7px] font-bold uppercase">
              NURSING &amp; MEDICAL EDUCATION
            </span>
            <h1 className="text-[36px] sm:text-[56px] lg:text-[68px] leading-[1.06] tracking-[-1.5px] md:tracking-[-2px] font-bold my-3.5 md:my-4">
              Study Smart.
              <br />
              <span className="text-medgold">Achieve More.</span>
            </h1>
            <p className="max-w-[560px] text-[#e2f2ff] leading-[1.65] text-[14px] md:text-[15px]">
              Your learning destination for exam-focused nursing PDF notes, free
              2-page previews, instant Razorpay UPI delivery, and video lectures.
            </p>
            <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3 sm:flex-wrap mt-5 md:mt-6">
              <a
                href="#notes"
                className="col-span-2 sm:col-auto text-center rounded-lg px-5 py-3.5 font-bold text-[13.5px] bg-medgold text-[#16385c] hover:brightness-95 transition"
              >
                Explore Notes →
              </a>
              <a
                href="https://www.youtube.com/@snehaemedicalclasses"
                target="_blank"
                rel="noreferrer"
                className="text-center rounded-lg px-3.5 sm:px-5 py-3 font-bold text-[12.5px] sm:text-[13px] border border-[#ffffff8c] text-white bg-[#ffffff12] hover:bg-[#ffffff22] transition"
              >
                ▶ YouTube
              </a>
              <Link
                to="/recover"
                className="text-center rounded-lg px-3.5 sm:px-4 py-3 font-bold text-[12.5px] sm:text-[13px] border border-[#ffffff50] text-[#e8f4ff] hover:bg-[#ffffff16] transition"
              >
                Find My Order
              </Link>
            </div>
          </div>

          <div className="h-[235px] md:h-[350px] grid place-items-center relative mb-4 md:mb-0">
            <div className="hero-circle">
              <span className="text-[64px] md:text-[90px] leading-none">⚕</span>
              <small className="block text-[8px] md:text-[10px] tracking-[2px] font-bold -mt-6 md:-mt-10">
                MEDICAL EDUCATION
              </small>
            </div>
            <div className="hero-float hero-float-left">
              <span className="block text-medpink text-[10px] mb-1.5">
                ✦ STUDY LIBRARY
              </span>
              Anatomy • Physiology
              <br />
              MSN • OBG • Pharma
            </div>
            <div className="hero-float hero-float-right">
              <span className="block text-medpink text-[10px] mb-1.5">
                ♡ INSTANT PDF DELIVERY
              </span>
              No login • 3x Re-download
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <div className="bg-navy-deep py-3.5 px-3 text-[#eaf6ff] text-[12px] font-bold">
        <div className="wrap flex justify-around gap-3 flex-wrap">
          <span>✦ Quality Nursing Notes</span>
          <span>✦ Instant Razorpay UPI Delivery</span>
          <span>✦ Free 2-Page Sample Preview</span>
          <span>✦ 3x Order ID Re-download</span>
        </div>
      </div>

      {/* YOUTUBE BANNER & LATEST VIDEOS */}
      <section className="yt-banner py-12 border-t border-[#1e5794]" id="youtube">
        <div className="wrap flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-[70px] h-[52px] bg-[#f12c40] rounded-[14px] grid place-items-center text-[26px] shrink-0">
            ▶
          </div>
          <div>
            <span className="text-[10px] tracking-[2px] text-[#ffdf72] font-bold uppercase">
              WATCH • LEARN • REVISE
            </span>
            <h2 className="text-[26px] md:text-[29px] font-bold my-1.5">
              Continue learning on YouTube
            </h2>
            <p className="text-[#e0efff] text-[13px] leading-[1.6] max-w-[600px]">
              Visit Sneha e-Medical Classes for nursing lectures, exam
              preparation and subject-wise playlists.
            </p>
          </div>
          <a
            href="https://www.youtube.com/@snehaemedicalclasses"
            target="_blank"
            rel="noreferrer"
            className="md:ml-auto whitespace-nowrap rounded-lg px-5 py-3.5 font-bold text-[13px] bg-[#f12c40] text-white hover:brightness-95 transition"
          >
            Subscribe on YouTube ↗
          </a>
        </div>

        {youtubeVideos.length > 0 && (
          <div className="wrap mt-8">
            <div className="text-[11px] tracking-[1.8px] uppercase font-bold text-[#ffdf72] mb-3.5">
              LATEST LECTURES &amp; SHORTS FROM OUR CHANNEL
            </div>
            <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3.5 pb-2 -mx-1 px-1 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:overflow-visible sm:mx-0 sm:px-0">
              {youtubeVideos.map((video) => (
                <a
                  key={video.id}
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-[255px] w-[78%] sm:w-auto shrink-0 snap-start bg-white text-navy rounded-[13px] overflow-hidden border border-[#ffffff2b] shadow-lg hover:-translate-y-0.5 transition-transform flex flex-col"
                >
                  <div className="relative aspect-video bg-[#082d5a] overflow-hidden">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <span className="w-11 h-8 rounded-lg bg-[#f12c40] text-white grid place-items-center text-[14px] shadow-md">
                        ▶
                      </span>
                    </span>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col">
                    <h3 className="text-[13px] font-bold text-navy leading-snug line-clamp-2 mb-2">
                      {video.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between text-[11px] text-medmuted">
                      <span>
                        {video.publishedAt &&
                        !Number.isNaN(Date.parse(video.publishedAt))
                          ? new Date(video.publishedAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Latest video"}
                      </span>
                      <span className="text-[#f12c40] font-bold">
                        Watch ↗
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3-STEP COURSE -> YEAR/SEMESTER -> SUBJECT BROWSER (Right below YouTube Channel) */}
      <section
        id="course-finder"
        className="py-10 md:py-12 bg-gradient-to-br from-[#d9eeff] via-[#e4f5f7] to-[#d6ebff] border-y border-[#b5d8f6]"
      >
        <div className="wrap">
          <div className="text-center mx-auto mb-6 max-w-[720px]">
            <span className="inline-block bg-navy text-medgold text-[10px] tracking-[1.8px] font-bold uppercase px-3 py-1 rounded-full">
              INSTANT PDF NOTES STORE
            </span>
            <h2 className="text-[28px] sm:text-[34px] font-extrabold text-navy mt-2.5 mb-2 leading-tight">
              Buy Subject Notes <span className="text-medpink">at ₹151</span>
            </h2>
            <p className="text-[#2b4d6d] text-[13.5px] sm:text-[14.5px] leading-[1.6]">
              Select your Nursing Course, Year/Semester &amp; Subject to
              preview free samples and buy exam-ready PDF notes —{" "}
              <b>Topic PDFs ₹11</b> · <b>1 Unit ₹51</b> ·{" "}
              <b>Complete Subject ₹151</b> · <b>Semester ₹799</b>.
            </p>
          </div>

          <CourseBrowser
            selectedCourse={selectedCourse}
            selectedSemester={selectedSemester}
            selectedSubject={selectedSubject}
            onSelectCourse={(courseName) =>
              updateFilterParams({
                course: courseName,
                semester: "All",
                subject: "All",
              })
            }
            onSelectSemester={(semName) =>
              updateFilterParams({
                semester: semName,
                subject: "All",
              })
            }
            onSelectSubject={(subjectName, opts = {}) => {
              updateFilterParams({
                subject: subjectName,
                q: "",
              });
              if (opts.scrollToResults) {
                scrollToNotesResults();
              }
            }}
            onResetCourseFlow={() =>
              updateFilterParams({
                course: "All",
                semester: "All",
                subject: "All",
              })
            }
          />
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="services" className="py-14 md:py-16">
        <div className="wrap">
          <div className="text-center mx-auto mb-9 max-w-[650px]">
            <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
              LEARN WITHOUT LIMITS
            </span>
            <h2 className="text-[30px] md:text-[34px] font-bold text-navy my-2.5">
              Everything you need to{" "}
              <span className="text-medpink">move forward</span>
            </h2>
            <p className="text-medmuted leading-[1.7] text-[14px]">
              Explore structured study resources crafted for nursing and medical
              students across India.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="p-6 border border-[#e1ebf3] rounded-[13px] bg-gradient-to-br from-white to-[#f5faff]">
              <div className="w-12 h-12 rounded-[14px] bg-[#e4f3ff] grid place-items-center text-[24px] mb-3.5">
                ▤
              </div>
              <h3 className="text-[16px] font-bold text-navy mb-2">
                Digital PDF Notes
              </h3>
              <p className="text-[12px] leading-[1.6] text-medmuted">
                Subject-wise high-yield notes with instant download right after
                checkout.
              </p>
            </article>

            <article className="p-6 border border-[#e1ebf3] rounded-[13px] bg-gradient-to-br from-white to-[#f5faff]">
              <div className="w-12 h-12 rounded-[14px] bg-[#e4f3ff] grid place-items-center text-[24px] mb-3.5">
                ✎
              </div>
              <h3 className="text-[16px] font-bold text-navy mb-2">
                Exam Preparation
              </h3>
              <p className="text-[12px] leading-[1.6] text-medmuted">
                University question patterns and NORCET-ready bullet points for
                fast revision.
              </p>
            </article>

            <article className="p-6 border border-[#e1ebf3] rounded-[13px] bg-gradient-to-br from-white to-[#f5faff]">
              <div className="w-12 h-12 rounded-[14px] bg-[#e4f3ff] grid place-items-center text-[24px] mb-3.5">
                ▣
              </div>
              <h3 className="text-[16px] font-bold text-navy mb-2">
                Courses &amp; Subjects
              </h3>
              <p className="text-[12px] leading-[1.6] text-medmuted">
                Tailored for B.Sc. Nursing, GNM, Post Basic, and competitive
                nursing exams.
              </p>
            </article>

            <article className="p-6 border border-[#e1ebf3] rounded-[13px] bg-gradient-to-br from-white to-[#f5faff]">
              <div className="w-12 h-12 rounded-[14px] bg-[#e4f3ff] grid place-items-center text-[24px] mb-3.5">
                ▶
              </div>
              <h3 className="text-[16px] font-bold text-navy mb-2">
                Video Lectures
              </h3>
              <p className="text-[12px] leading-[1.6] text-medmuted">
                Pair your PDF notes with concept lectures on Sneha e-Medical
                Classes YouTube.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* STOREFRONT NOTES SECTION */}
      <section className="bg-medpale py-14 md:py-16" id="notes">
        <div className="wrap">
          <div className="text-center mx-auto mb-8 max-w-[680px]">
            <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
              YOUR STUDY DESK
            </span>
            <h2 className="text-[30px] md:text-[34px] font-bold text-navy my-2.5">
              Explore Nursing <span className="text-medpink">Notes</span>
            </h2>
            <p className="text-medmuted leading-[1.7] text-[14px]">
              Preview a free 2-page sample, pay securely via Razorpay UPI/Card,
              and download your PDF immediately — no login required.
            </p>
          </div>

          {fetchError && (
            <div className="mb-5 p-3.5 rounded-xl bg-[#fff1f4] border border-[#f8c7d4] text-[#9e1c40] text-[12px]">
              Unable to load notes right now: {fetchError}
            </div>
          )}

          <div id="notes-results" className="scroll-mt-24" />

          {/* Color-Coded Note Type & Pricing Quick Cards (fits 100% inside screen) */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5 mb-4 sm:mb-6">
            <button
              type="button"
              onClick={() => updateFilterParams({ type: "all" })}
              className={`p-2 sm:p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedNoteType === "all"
                  ? "bg-navy text-white border-navy shadow-md"
                  : "bg-white text-navy border-[#d5e3ef] hover:border-medblue"
              }`}
            >
              <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-80 truncate">
                Browse All
              </div>
              <div className="text-[12px] sm:text-[14px] font-bold mt-0.5 truncate">
                All Notes
              </div>
              <div className="text-[10px] sm:text-[11px] opacity-80 mt-0.5 truncate">
                Full Catalog
              </div>
            </button>

            {NOTE_TYPES.map((t) => {
              const active = selectedNoteType === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() =>
                    updateFilterParams({ type: active ? "all" : t.value })
                  }
                  className={`p-2 sm:p-3 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                    active
                      ? `${t.badgeBg} ${t.badgeText} ${t.badgeBorder} ring-2 ${t.cardRing} shadow-sm`
                      : "bg-white text-navy border-[#d5e3ef] hover:border-medblue"
                  }`}
                >
                  <div
                    className={`absolute top-0 left-0 right-0 h-1 ${t.accentBar}`}
                  />
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-80 mt-0.5 truncate">
                    {t.defaultIcon} {t.shortLabel}
                  </div>
                  <div className="text-[11.5px] sm:text-[13px] font-bold mt-0.5 leading-tight truncate">
                    {t.label}
                  </div>
                  <div className="text-[10.5px] sm:text-[12px] font-bold text-medgreen mt-0.5 sm:mt-1 truncate">
                    {t.value === "course"
                      ? "Full Bundle"
                      : `From ₹${t.defaultPrice}`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search Bar & Dynamic Course / Semester Filters */}
          <div className="bg-white border border-[#dce9f5] rounded-xl p-3 sm:p-4 mb-5 shadow-[0_4px_14px_#173d5b08]">
            <div className="grid grid-cols-2 md:grid-cols-[1.5fr_.75fr_.75fr] gap-2 sm:gap-3">
              <div className="relative col-span-2 md:col-span-1">
                <Search className="w-4 h-4 text-medmuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search type, course, semester, subject, unit or topic..."
                  className="w-full pl-10 pr-3 py-2 border border-[#d5e3ef] bg-[#fbfdff] rounded-lg text-[13px] focus:outline-none focus:border-medblue"
                />
              </div>

              <select
                value={selectedCourse}
                onChange={(e) =>
                  updateFilterParams({
                    course: e.target.value,
                    semester: "All",
                    subject: "All",
                  })
                }
                aria-label="Filter by course"
                className="w-full px-2.5 sm:px-3 py-2 border border-[#d5e3ef] bg-[#fbfdff] rounded-lg text-[12px] sm:text-[13px] font-bold text-navy focus:outline-none focus:border-medblue"
              >
                <option value="All">All Courses</option>
                {courseDropdownOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={selectedSemester}
                onChange={(e) =>
                  updateFilterParams({
                    semester: e.target.value,
                    subject: "All",
                  })
                }
                aria-label="Filter by semester"
                className="w-full px-2.5 sm:px-3 py-2 border border-[#d5e3ef] bg-[#fbfdff] rounded-lg text-[12px] sm:text-[13px] font-bold text-navy focus:outline-none focus:border-medblue"
              >
                <option value="All">All Semesters</option>
                {semesterDropdownOptions.map((sem) => (
                  <option key={sem} value={sem}>
                    {formatMetadataLabel("Semester", sem)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 mt-3 pt-2.5 border-t border-[#edf4fa] text-[12px] font-bold text-medmuted">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  {loading
                    ? "Loading..."
                    : `${notes.length} ${notes.length === 1 ? "note" : "notes"} found`}
                </span>
                {selectedSubject !== "All" && (
                  <button
                    type="button"
                    onClick={() => updateFilterParams({ subject: "All" })}
                    className="inline-flex items-center gap-1 bg-[#eaf5ff] text-medblue border border-[#cfe3f5] px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer hover:bg-[#dceeff]"
                  >
                    Subject: {selectedSubject}
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-medpink hover:underline cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Note Cards Grid */}
          {loading && (!hasLoadedOnce || notes.length === 0) ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="bg-white border border-[#e0eaf2] rounded-[13px] h-[210px] animate-pulse p-3.5"
                >
                  <div className="h-[34px] bg-[#eaf4fc] rounded-lg mb-3" />
                  <div className="h-4 bg-[#eaf4fc] rounded w-3/4 mb-2" />
                  <div className="h-3 bg-[#f1f6fb] rounded w-full mb-2" />
                  <div className="h-3 bg-[#f1f6fb] rounded w-5/6" />
                </div>
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="bg-white border border-[#e0eaf2] rounded-[13px] p-10 text-center">
              {!hasActiveFilter ? (
                <>
                  <p className="text-navy font-bold text-[16px] mb-1">
                    Nursing PDF notes are being added shortly.
                  </p>
                  <p className="text-medmuted text-[13px]">
                    Please check back soon or watch our latest YouTube lectures
                    above.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-navy font-bold text-[16px] mb-1">
                    No nursing notes matched your filter.
                  </p>
                  <p className="text-medmuted text-[13px] mb-4">
                    Try clearing your search or selecting &ldquo;All Notes&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="bg-navy text-white font-bold text-[12px] px-4 py-2.5 rounded-lg cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </>
              )}
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 transition-opacity ${
                loading ? "opacity-60 pointer-events-none" : "opacity-100"
              }`}
            >
              {notes.map((note) => {
                const typeMeta = getNoteTypeMeta(note.noteType);
                const hasSafeSample = isSafeHttpUrl(note.samplePdfUrl);
                const hasSafeCover = isSafeHttpUrl(note.coverImageUrl);
                return (
                <article
                  key={note._id || note.slug}
                  className={`bg-white border-2 ${typeMeta.cardBorder} rounded-[13px] overflow-hidden shadow-[0_5px_16px_#173d5b0b] flex flex-col hover:shadow-[0_10px_24px_#173d5b18] transition-shadow`}
                >
                  {/* Colored Note Type Banner with Bold Type Text */}
                  <div
                    className={`${typeMeta.accentBar} text-white px-3 py-2 flex items-center justify-between gap-2`}
                  >
                    <span className="text-[12px] sm:text-[13px] font-extrabold tracking-wide uppercase truncate">
                      {typeMeta.defaultIcon} {typeMeta.label}
                    </span>
                    <span className="bg-white/20 text-white px-2 py-0.5 rounded-full text-[9.5px] font-bold inline-flex items-center gap-1 shrink-0">
                      {note.fileFormat === "zip" ? (
                        <FileArchive className="w-3 h-3" />
                      ) : (
                        <FileText className="w-3 h-3" />
                      )}
                      {note.pageCount}p · {note.fileFormat === "zip" ? "ZIP" : "PDF"}
                    </span>
                  </div>

                  {/* Optional Uploaded Cover Thumbnail (compact) */}
                  {hasSafeCover && (
                    <div className="h-[72px] overflow-hidden bg-[#f2f8fd]">
                      <img
                        src={note.coverImageUrl}
                        alt={note.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Compact Card Body */}
                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col">
                    <div className="flex flex-wrap gap-1 mb-1.5">
                      {note.subject && (
                        <span className="bg-[#f2f8fd] text-medblue border border-[#dcebf7] px-1.5 py-0.5 rounded text-[9.5px] font-bold">
                          {note.subject}
                        </span>
                      )}
                      {note.semesterName ? (
                        <span className="bg-[#fff5f8] text-medpink border border-[#fbd9e5] px-1.5 py-0.5 rounded text-[9.5px] font-bold">
                          {formatMetadataLabel("Semester", note.semesterName)}
                        </span>
                      ) : note.semesterOrExam ? (
                        <span className="bg-[#fff5f8] text-medpink border border-[#fbd9e5] px-1.5 py-0.5 rounded text-[9.5px] font-bold">
                          {note.semesterOrExam}
                        </span>
                      ) : null}
                      {note.unitName && (
                        <span className="bg-[#eefcf4] text-[#15803d] border border-[#bbf7d0] px-1.5 py-0.5 rounded text-[9.5px] font-bold">
                          {formatMetadataLabel("Unit", note.unitName)}
                        </span>
                      )}
                      {note.topicName && (
                        <span className="bg-[#f5f3ff] text-[#6d28d9] border border-[#ddd6fe] px-1.5 py-0.5 rounded text-[9.5px] font-bold">
                          {formatMetadataLabel("Topic", note.topicName)}
                        </span>
                      )}
                    </div>

                    <h3 className="text-[14px] font-bold text-navy leading-snug mb-1 line-clamp-2">
                      {note.title}
                    </h3>
                    <p className="text-[11.5px] leading-[1.45] text-medmuted mb-2.5 line-clamp-2">
                      {note.description}
                    </p>

                    <div className="mt-auto pt-2 border-t border-[#edf4fa] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[18px] font-bold text-medgreen">
                          ₹{note.priceInr}
                        </span>
                        <span className="bg-[#eaf5ff] text-medblue px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wide uppercase">
                          Instant {note.fileFormat === "zip" ? "ZIP" : "PDF"}
                        </span>
                      </div>

                      {hasSafeSample ? (
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailsNote(note)}
                            className="inline-flex items-center justify-center gap-1 border border-[#cfe1f0] bg-[#f7fbff] hover:bg-[#eaf4fb] text-navy font-bold text-[11px] py-2 px-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <Info className="w-3 h-3 text-medblue shrink-0" />
                            Details
                          </button>
                          <a
                            href={note.samplePdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-1 border border-[#cfe1f0] bg-[#f7fbff] hover:bg-[#eaf4fb] text-navy font-bold text-[11px] py-2 px-1.5 rounded-lg transition-colors"
                          >
                            <Eye className="w-3 h-3 text-medblue shrink-0" />
                            Sample
                          </a>
                          <button
                            type="button"
                            onClick={() => setSelectedNote(note)}
                            className={`inline-flex items-center justify-center gap-1 font-bold text-[11px] py-2 px-1.5 rounded-lg transition-colors cursor-pointer ${typeMeta.buttonClass}`}
                          >
                            <ShoppingBag className="w-3 h-3 shrink-0" />
                            Buy ₹{note.priceInr}
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailsNote(note)}
                            className="inline-flex items-center justify-center gap-1 border border-[#cfe1f0] bg-[#f7fbff] hover:bg-[#eaf4fb] text-navy font-bold text-[11px] py-2 px-2 rounded-lg transition-colors cursor-pointer"
                          >
                            <Info className="w-3.5 h-3.5 text-medblue" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedNote(note)}
                            className={`inline-flex items-center justify-center gap-1 font-bold text-[11px] py-2 px-2 rounded-lg transition-colors cursor-pointer ${typeMeta.buttonClass}`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Buy — ₹{note.priceInr}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* COURSES WE SUPPORT */}
      <section id="courses" className="py-14 md:py-16">
        <div className="wrap grid grid-cols-1 md:grid-cols-2 items-center gap-10">
          <div>
            <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
              STUDY PATHWAYS
            </span>
            <h2 className="text-[30px] md:text-[34px] font-bold text-navy my-2.5">
              Courses we <span className="text-medpink">support</span>
            </h2>
            <p className="text-medmuted leading-[1.7] text-[14px] mb-3">
              Browse structured learning material designed for nursing degree,
              diploma, and competitive recruitment exams.
            </p>
            <a
              href="#notes"
              className="text-medblue font-bold text-[13px] hover:underline"
            >
              Browse available notes →
            </a>
          </div>

          <div className="flex gap-2.5 flex-wrap">
            {courseDropdownOptions.map((course) => (
              <a
                key={course}
                href="#course-finder"
                onClick={() =>
                  updateFilterParams({
                    course,
                    semester: "All",
                    subject: "All",
                  })
                }
                className="px-4 py-3 border border-[#dce9f3] hover:border-medblue rounded-[9px] bg-[#f8fbfe] hover:bg-[#eaf4fb] text-[12px] font-bold text-[#244d70] transition-colors"
              >
                {course}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* LEARNING GALLERY */}
      <section id="gallery" className="py-14 md:py-16 bg-[#fbfdff]">
        <div className="wrap">
          <div className="text-center mx-auto mb-9 max-w-[620px]">
            <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
              A GLIMPSE OF LEARNING
            </span>
            <h2 className="text-[30px] md:text-[34px] font-bold text-navy my-2.5">
              Learning <span className="text-medpink">Gallery</span>
            </h2>
            <p className="text-medmuted leading-[1.7] text-[14px]">
              Medical education, study resources and nursing practice.
            </p>
          </div>

          <div className="gallery-grid">
            {GALLERY_ITEMS.map((item) => (
              <figure key={item.caption}>
                <img src={item.src} alt={item.alt} loading="lazy" />
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT PREVIEW */}
      <section id="about" className="py-14 md:py-16">
        <div className="wrap grid grid-cols-1 md:grid-cols-[160px_1fr] gap-6 md:gap-9 items-center max-w-[900px] mx-auto">
          <div className="w-[120px] h-[120px] md:w-[150px] md:h-[150px] rounded-[30px] bg-[#fff2c7] grid place-items-center overflow-hidden">
            <img
              src="/assets/sneha-youtube-logo.jpg"
              alt="Sneha e-Medical Classes logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
              ABOUT US · SNEHA DIXIT
            </span>
            <h2 className="text-[28px] md:text-[32px] font-bold text-navy my-2">
              Helping students learn with{" "}
              <span className="text-medpink">clarity.</span>
            </h2>
            <p className="text-medmuted text-[14px] leading-[1.7] mb-3">
              Hi, I&apos;m <b>Sneha Dixit</b>, welcoming you to{" "}
              <b>Sneha e-Medical Classes</b>. I am dedicated to providing
              abundant medical and nursing study materials—explaining complex
              medical and nursing concepts in the simplest form, paired with
              structured PDF notes for B.Sc. Nursing, GNM, and entrance exams.
            </p>
            <div className="flex flex-wrap gap-2 mb-3.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-colors ${item.pillClass}`}
                >
                  <SocialIcon id={item.id} className="w-3.5 h-3.5 shrink-0" />
                  {item.label} ↗
                </a>
              ))}
            </div>
            <Link
              to="/about"
              className="text-medblue font-bold text-[13px] hover:underline"
            >
              Read more about our mission →
            </Link>
          </div>
        </div>
      </section>

      {/* TRUST & FAQ SECTION */}
      <section id="faq" className="py-14 md:py-16 bg-medpale">
        <div className="wrap">
          <div className="text-center mx-auto mb-9 max-w-[660px]">
            <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
              SAFE &amp; INSTANT DELIVERY
            </span>
            <h2 className="text-[28px] md:text-[34px] font-bold text-navy my-2">
              Trust &amp; <span className="text-medpink">FAQ</span>
            </h2>
            <p className="text-medmuted text-[14px] leading-[1.7]">
              Everything you need to know about instant UPI checkout, private
              PDF links, and re-downloads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="bg-white border border-[#e0eaf2] rounded-[13px] p-5 shadow-[0_6px_18px_#173d5b08]"
              >
                <h3 className="text-[15px] font-bold text-navy flex items-start gap-2 mb-2">
                  <HelpCircle className="w-4 h-4 text-medblue shrink-0 mt-0.5" />
                  {item.q}
                </h3>
                <p className="text-[13px] text-medmuted leading-[1.6]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 bg-white border border-[#dce9f5] rounded-[13px] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#e5f7ee] text-medgreen flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-navy text-[14px]">
                  Already purchased a PDF earlier?
                </div>
                <div className="text-[12px] text-medmuted">
                  Recover your download link anytime using your Order ID &amp;
                  Email or Phone.
                </div>
              </div>
            </div>
            <Link
              to="/recover"
              className="bg-navy text-white font-bold text-[12px] px-4 py-2.5 rounded-lg whitespace-nowrap hover:bg-[#0d2846] transition-colors"
            >
              Go to Order Recovery →
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="py-12 bg-white" id="contact">
        <div className="wrap">
          <div className="bg-medpale border border-[#e0ebf3] rounded-[15px] p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
            <div>
              <span className="text-[10px] tracking-[2px] text-medblue font-bold uppercase">
                WE ARE HERE TO HELP
              </span>
              <h2 className="text-[24px] md:text-[27px] font-bold text-navy my-2">
                Need help choosing or downloading your notes?
              </h2>
              <p className="text-[13px] text-medmuted max-w-[600px]">
                Reach our student support desk for order recovery, syllabus
                guidance, or technical download help.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="bg-medgreen hover:bg-[#126f40] text-white font-bold text-[13px] px-5 py-3.5 rounded-lg transition-colors"
              >
                Contact Student Support →
              </Link>
              <Link
                to="/recover"
                className="bg-white border border-[#cfe1f0] text-navy font-bold text-[13px] px-5 py-3.5 rounded-lg hover:bg-[#eaf4fb] transition-colors"
              >
                Find My Order
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* NOTE DETAILS MODAL */}
      <NoteDetailsModal
        note={detailsNote}
        onClose={() => setDetailsNote(null)}
        onBuy={(noteToBuy) => {
          setDetailsNote(null);
          setSelectedNote(noteToBuy);
        }}
      />

      {/* GUEST CHECKOUT MODAL */}
      <CheckoutModal
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
      />
    </>
  );
}
