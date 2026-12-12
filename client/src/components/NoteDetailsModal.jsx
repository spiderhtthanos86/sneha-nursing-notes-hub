import { Eye, FileArchive, FileText, ShoppingBag, X } from "lucide-react";
import { getNoteTypeMeta } from "../utils/noteTypes";
import { isSafeHttpUrl } from "../utils/storage";
import NoteMetaBadges from "./NoteMetaBadges";

export default function NoteDetailsModal({ note, onClose, onBuy }) {
  if (!note) return null;

  const typeMeta = getNoteTypeMeta(note.noteType);
  const isZip = note.fileFormat === "zip";
  const hasSafeSample = isSafeHttpUrl(note.samplePdfUrl);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0d243b]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="note-details-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`bg-white rounded-t-[20px] sm:rounded-[16px] max-w-[520px] w-full p-5 sm:p-6 shadow-[0_24px_60px_#0d243b44] relative border-2 ${typeMeta.cardBorder} max-h-[90dvh] overflow-y-auto`}>
        <div
          className={`${typeMeta.accentBar} text-white -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-4 px-5 sm:px-6 py-3 flex items-center justify-between gap-2 rounded-t-[18px] sm:rounded-t-[14px]`}
        >
          <div className="min-w-0">
            <span className="block text-[9.5px] tracking-[1.5px] uppercase opacity-90 font-bold">
              NOTE DETAILS
            </span>
            <div className="text-[16px] sm:text-[18px] font-extrabold tracking-wide uppercase truncate">
              {typeMeta.defaultIcon} {typeMeta.label}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details modal"
            className="text-white bg-white/20 hover:bg-white/30 p-1.5 rounded-full cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] mb-2">
          <span
            className={`font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${typeMeta.badgeBg} ${typeMeta.badgeText} ${typeMeta.badgeBorder}`}
          >
            {typeMeta.shortLabel}
          </span>
          <span className="bg-[#f4f8fc] text-navy font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
            {isZip ? (
              <FileArchive className="w-3 h-3 text-medblue" />
            ) : (
              <FileText className="w-3 h-3 text-medblue" />
            )}
            {note.pageCount} Pages · {isZip ? "ZIP Bundle" : "PDF"}
          </span>
        </div>

        <h2
          id="note-details-title"
          className="text-[20px] sm:text-[22px] font-bold text-navy leading-snug mb-3"
        >
          {note.title}
        </h2>

        <NoteMetaBadges note={note} className="mb-4 pb-3 border-b border-[#e5eff8]" />

        <div className="mb-5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-medblue mb-1.5">
            Description
          </div>
          <div className="p-3.5 rounded-xl bg-[#f8fbff] border border-[#dce9f5] text-[13px] leading-relaxed text-[#2c4760] whitespace-pre-line">
            {note.description || "No description provided."}
          </div>
        </div>

        <div className="flex items-center justify-between bg-medpale border border-[#dce9f5] rounded-xl px-4 py-3 mb-4">
          <span className="text-[12px] font-bold text-medmuted">Price</span>
          <span className="text-[22px] font-bold text-medgreen">
            ₹{note.priceInr}
          </span>
        </div>

        <div className={`grid gap-2.5 ${hasSafeSample ? "grid-cols-2" : "grid-cols-1"}`}>
          {hasSafeSample && (
            <a
              href={note.samplePdfUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 border border-[#cfe1f0] bg-[#f7fbff] hover:bg-[#eaf4fb] text-navy font-bold text-[13px] py-3 px-4 rounded-lg transition-colors"
            >
              <Eye className="w-4 h-4 text-medblue" />
              Free Sample
            </a>
          )}
          <button
            type="button"
            onClick={() => onBuy(note)}
            className={`inline-flex items-center justify-center gap-2 font-bold text-[13px] py-3 px-4 rounded-lg transition-colors cursor-pointer ${typeMeta.buttonClass}`}
          >
            <ShoppingBag className="w-4 h-4" />
            Buy / Checkout — ₹{note.priceInr}
          </button>
        </div>
      </div>
    </div>
  );
}
