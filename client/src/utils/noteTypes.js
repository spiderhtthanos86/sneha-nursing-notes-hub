export const NOTE_TYPES = [
  {
    value: "topic",
    label: "Topic PDF",
    shortLabel: "TOPIC",
    defaultPrice: 11,
    defaultIcon: "📄",
    hexColor: "#0284c7",
    badgeBg: "bg-[#e0f2fe]",
    badgeText: "text-[#0369a1]",
    badgeBorder: "border-[#bae6fd]",
    cardBorder: "border-[#7dd3fc]",
    accentBar: "bg-[#0284c7]",
    buttonClass: "bg-[#0284c7] hover:bg-[#0369a1] text-white",
    cardRing: "ring-[#0284c7]/25",
  },
  {
    value: "unit",
    label: "1 Complete Unit",
    shortLabel: "COMPLETE UNIT",
    defaultPrice: 51,
    defaultIcon: "📘",
    hexColor: "#16a34a",
    badgeBg: "bg-[#dcfce7]",
    badgeText: "text-[#15803d]",
    badgeBorder: "border-[#bbf7d0]",
    cardBorder: "border-[#86efac]",
    accentBar: "bg-[#16a34a]",
    buttonClass: "bg-[#16a34a] hover:bg-[#15803d] text-white",
    cardRing: "ring-[#16a34a]/25",
  },
  {
    value: "subject",
    label: "Complete Subject",
    shortLabel: "COMPLETE SUBJECT",
    defaultPrice: 151,
    defaultIcon: "📚",
    hexColor: "#7c3aed",
    badgeBg: "bg-[#ede9fe]",
    badgeText: "text-[#6d28d9]",
    badgeBorder: "border-[#ddd6fe]",
    cardBorder: "border-[#c4b5fd]",
    accentBar: "bg-[#7c3aed]",
    buttonClass: "bg-[#7c3aed] hover:bg-[#6d28d9] text-white",
    cardRing: "ring-[#7c3aed]/25",
  },
  {
    value: "semester",
    label: "Complete Semester",
    shortLabel: "COMPLETE SEMESTER",
    defaultPrice: 799,
    defaultIcon: "🎓",
    hexColor: "#d97706",
    badgeBg: "bg-[#fef3c7]",
    badgeText: "text-[#b45309]",
    badgeBorder: "border-[#fde68a]",
    cardBorder: "border-[#fcd34d]",
    accentBar: "bg-[#d97706]",
    buttonClass: "bg-[#d97706] hover:bg-[#b45309] text-white",
    cardRing: "ring-[#d97706]/25",
  },
  {
    value: "course",
    label: "Complete Course",
    shortLabel: "COMPLETE COURSE",
    defaultPrice: 1999,
    defaultIcon: "🏥",
    hexColor: "#db2777",
    badgeBg: "bg-[#fce7f3]",
    badgeText: "text-[#be185d]",
    badgeBorder: "border-[#fbcfe8]",
    cardBorder: "border-[#f9a8d4]",
    accentBar: "bg-[#db2777]",
    buttonClass: "bg-[#db2777] hover:bg-[#be185d] text-white",
    cardRing: "ring-[#db2777]/25",
  },
];

export const NOTE_TYPE_MAP = Object.fromEntries(
  NOTE_TYPES.map((t) => [t.value, t])
);

export function getNoteTypeMeta(noteType) {
  return (
    NOTE_TYPE_MAP[String(noteType || "subject").toLowerCase()] ||
    NOTE_TYPE_MAP.subject
  );
}

export function formatMetadataLabel(label, value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const lowerLabel = label.toLowerCase();
  const prefixes =
    lowerLabel === "semester" ? ["semester", "sem"] : [lowerLabel];
  const pattern = new RegExp(
    `^(?:${prefixes.join("|")})(?=\\s*[:\\-]|\\s|$)`,
    "i"
  );
  if (pattern.test(trimmed)) {
    return trimmed;
  }
  return `${label}: ${trimmed}`;
}
