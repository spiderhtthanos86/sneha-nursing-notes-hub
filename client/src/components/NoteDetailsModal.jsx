import {
  BookOpen,
  CheckCircle2,
  Eye,
  FileArchive,
  FileText,
  Layers,
  ShoppingBag,
  X,
} from "lucide-react";
import { getNoteTypeMeta } from "../utils/noteTypes";

export default function NoteDetailsModal({ note, onClose, onBuy }) {
  if (!note) return null;

  const typeMeta = getNoteTypeMeta(note.noteType);
  const breakdown = Array.isArray(note.contentsBreakdown)
    ? note.contentsBreakdown.filter((s) => s.title || (s.items && s.items.length > 0))
    : [];
  const highlights = Array.isArray(note.topicsCovered) ? note.topicsCovered : [];

  return (
    <div
      className="fixed inset-0 bg-[#001a35bb] z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-details-title"
        className="bg-white rounded-[15px] w-full max-w-[600px] relative shadow-2xl border border-[#dce8f3] max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Top Color Accent Strip */}
        <div className={`h-2 w-full ${typeMeta.accentBar}`} />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close note details"
          className="absolute right-4 top-5 border-0 bg-[#edf4fa] hover:bg-[#dceaf6] rounded-full w-8 h-8 flex items-center justify-center text-navy cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-7 overflow-y-auto space-y-5">
          {/* Header Badges */}
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-9 mb-2.5">
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border ${typeMeta.badgeBg} ${typeMeta.badgeText} ${typeMeta.badgeBorder}`}
              >
                {typeMeta.shortLabel}
              </span>
              <span className="bg-[#f4f8fc] text-navy border border-[#dce8f3] px-2.5 py-1 rounded-full text-[10px] font-bold uppercase inline-flex items-center gap-1">
                {note.fileFormat === "zip" ? (
                  <>
                    <FileArchive className="w-3 h-3 text-medblue" />
                    ZIP Bundle
                  </>
                ) : (
                  <>
                    <FileText className="w-3 h-3 text-medblue" />
                    PDF Notes
                  </>
                )}
              </span>
              <span className="bg-[#eaf5ff] text-medblue px-2.5 py-1 rounded-full text-[10px] font-bold">
                {note.pageCount} Pages
              </span>
            </div>

            <h2
              id="note-details-title"
              className="text-[22px] font-bold text-navy leading-snug"
            >
              {note.icon || typeMeta.defaultIcon} {note.title}
            </h2>

            <div className="flex flex-wrap gap-1.5 mt-2.5 text-[11px]">
              {note.courseName && (
                <span className="bg-[#f2f8fd] text-navy border border-[#d5e6f5] px-2.5 py-0.5 rounded font-bold">
                  Course: {note.courseName}
                </span>
              )}
              {note.semesterName && (
                <span className="bg-[#fff8e1] text-[#8a5800] border border-[#f5d46b] px-2.5 py-0.5 rounded font-bold">
                  {note.semesterName}
                </span>
              )}
              {note.subject && (
                <span className="bg-[#f2f8fd] text-medblue border border-[#dcebf7] px-2.5 py-0.5 rounded font-bold">
                  Subject: {note.subject}
                </span>
              )}
              {note.unitName && (
                <span className="bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] px-2.5 py-0.5 rounded font-bold">
                  {note.unitName}
                </span>
              )}
              {note.topicName && (
                <span className="bg-[#f0f9ff] text-[#0369a1] border border-[#bae6fd] px-2.5 py-0.5 rounded font-bold">
                  Topic: {note.topicName}
                </span>
              )}
            </div>
          </div>

          <p className="text-[13px] leading-[1.7] text-[#355370]">
            {note.description}
          </p>

          {/* What's Inside Hierarchical Breakdown */}
          <div className="bg-medpale border border-[#dce9f5] rounded-xl p-4 sm:p-5">
            <div className="flex items-center gap-2 text-navy font-bold text-[14px] mb-3">
              <Layers className="w-4 h-4 text-medblue" />
              What&apos;s Inside ({typeMeta.sectionHint})
            </div>

            {breakdown.length > 0 ? (
              <div className="space-y-3">
                {breakdown.map((section, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#e0eaf2] rounded-lg p-3.5"
                  >
                    {section.title && (
                      <div className="font-bold text-navy text-[13px] flex items-center gap-1.5 mb-2">
                        <BookOpen className="w-3.5 h-3.5 text-medpink shrink-0" />
                        {section.title}
                      </div>
                    )}
                    {Array.isArray(section.items) && section.items.length > 0 && (
                      <ul className="space-y-1 text-[12px] text-[#355370] pl-1">
                        {section.items.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-medgreen shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ) : highlights.length > 0 ? (
              <ul className="space-y-1.5 text-[12px] text-[#355370]">
                {highlights.map((topic, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-medgreen shrink-0 mt-0.5" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12px] text-medmuted">
                Updated exam-oriented notes as per INC nursing syllabus.
              </p>
            )}
          </div>
        </div>

        {/* Sticky Footer Actions */}
        <div className="p-4 sm:px-7 bg-[#f8fbff] border-t border-[#e0eaf2] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-medmuted">
              Instant {note.fileFormat === "zip" ? "ZIP" : "PDF"} Download
            </div>
            <div className="text-[22px] font-bold text-medgreen leading-tight">
              ₹{note.priceInr}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {note.samplePdfUrl && (
              <a
                href={note.samplePdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-[#cfe1f0] bg-white hover:bg-[#eaf4fb] text-navy font-bold text-[12px] px-4 py-3 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4 text-medblue" />
                Free Sample
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onBuy(note);
              }}
              className="inline-flex items-center gap-1.5 bg-navy hover:bg-[#0c2743] text-white font-bold text-[13px] px-5 py-3 rounded-lg transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-medgold" />
              Buy Now — ₹{note.priceInr}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
