export const NOTE_TYPES = [
  {
    value: "topic",
    label: "Topic PDF",
    shortLabel: "TOPIC",
    defaultPrice: 11,
    defaultIcon: "📄",
    sectionHint: "Key Subtopics & Diagrams",
    sectionPlaceholder: "e.g. Structure of the Heart",
    itemsPlaceholder:
      "4 Chambers & Heart Valves\nPericardium & Myocardial Layers\nLabeled Diagrams",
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
    sectionHint: "Topics Included in This Unit",
    sectionPlaceholder: "e.g. Unit 1: Cardiovascular System",
    itemsPlaceholder:
      "Structure & Function of Heart\nCardiac Cycle & ECG Basics\nBlood Vessels & Blood Pressure",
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
    sectionHint: "Units & Topics Included in This Subject",
    sectionPlaceholder: "e.g. Unit 1: Cell & Tissues",
    itemsPlaceholder:
      "Cell Organelles & Transport\nEpithelial & Connective Tissues\nMuscle & Nervous Tissue",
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
    sectionHint: "Subjects & Units Included in This Semester",
    sectionPlaceholder: "e.g. Anatomy & Physiology",
    itemsPlaceholder:
      "All Syllabus Units (1 to 10)\nImportant University Questions\nHandwritten Diagrams & Charts",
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
    sectionHint: "Semesters & Subjects Included in This Course",
    sectionPlaceholder: "e.g. Semester 1 & 2 Bundle",
    itemsPlaceholder:
      "Subject 1\nSubject 2\nSubject 3",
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
