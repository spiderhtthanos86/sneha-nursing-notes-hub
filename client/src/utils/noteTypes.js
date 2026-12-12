export const NOTE_TYPES = [
  {
    value: "topic",
    label: "Topic PDF",
    shortLabel: "TOPIC",
    defaultPrice: 11,
    defaultIcon: "📄",
    badgeBg: "bg-[#e0f2fe]",
    badgeText: "text-[#0369a1]",
    badgeBorder: "border-[#bae6fd]",
    accentBar: "bg-[#0284c7]",
    cardRing: "ring-[#0284c7]/25",
  },
  {
    value: "unit",
    label: "1 Complete Unit",
    shortLabel: "COMPLETE UNIT",
    defaultPrice: 51,
    defaultIcon: "📘",
    badgeBg: "bg-[#dcfce7]",
    badgeText: "text-[#15803d]",
    badgeBorder: "border-[#bbf7d0]",
    accentBar: "bg-[#16a34a]",
    cardRing: "ring-[#16a34a]/25",
  },
  {
    value: "subject",
    label: "Complete Subject",
    shortLabel: "COMPLETE SUBJECT",
    defaultPrice: 151,
    defaultIcon: "📚",
    badgeBg: "bg-[#ede9fe]",
    badgeText: "text-[#6d28d9]",
    badgeBorder: "border-[#ddd6fe]",
    accentBar: "bg-[#7c3aed]",
    cardRing: "ring-[#7c3aed]/25",
  },
  {
    value: "semester",
    label: "Complete Semester",
    shortLabel: "COMPLETE SEMESTER",
    defaultPrice: 799,
    defaultIcon: "🎓",
    badgeBg: "bg-[#fef3c7]",
    badgeText: "text-[#b45309]",
    badgeBorder: "border-[#fde68a]",
    accentBar: "bg-[#d97706]",
    cardRing: "ring-[#d97706]/25",
  },
  {
    value: "course",
    label: "Complete Course",
    shortLabel: "COMPLETE COURSE",
    defaultPrice: 1999,
    defaultIcon: "🏥",
    badgeBg: "bg-[#fce7f3]",
    badgeText: "text-[#be185d]",
    badgeBorder: "border-[#fbcfe8]",
    accentBar: "bg-[#db2777]",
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
