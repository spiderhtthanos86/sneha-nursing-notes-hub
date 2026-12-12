import { formatMetadataLabel } from "../utils/noteTypes";

export default function NoteMetaBadges({ note, className = "mb-3" }) {
  if (!note) return null;

  const hasAny =
    note.courseName ||
    note.semesterName ||
    note.semesterOrExam ||
    note.subject ||
    note.unitName ||
    note.topicName;

  if (!hasAny) return null;

  return (
    <div className={`flex flex-wrap gap-1.5 text-[11px] ${className}`}>
      {note.courseName && (
        <span className="bg-[#f2f8fd] text-navy border border-[#dcebf7] font-bold px-2.5 py-0.5 rounded-full">
          {formatMetadataLabel("Course", note.courseName)}
        </span>
      )}
      {note.semesterName ? (
        <span className="bg-[#fff5f8] text-medpink border border-[#fbd9e5] font-bold px-2.5 py-0.5 rounded-full">
          {formatMetadataLabel("Semester", note.semesterName)}
        </span>
      ) : note.semesterOrExam ? (
        <span className="bg-[#eaf5ff] text-medblue font-bold px-2.5 py-0.5 rounded-full">
          {note.semesterOrExam}
        </span>
      ) : null}
      {note.subject && (
        <span className="bg-[#eaf5ff] text-medblue font-bold px-2.5 py-0.5 rounded-full">
          {formatMetadataLabel("Subject", note.subject)}
        </span>
      )}
      {note.unitName && (
        <span className="bg-[#eefcf4] text-[#15803d] border border-[#bbf7d0] font-bold px-2.5 py-0.5 rounded-full">
          {formatMetadataLabel("Unit", note.unitName)}
        </span>
      )}
      {note.topicName && (
        <span className="bg-[#f5f3ff] text-[#6d28d9] border border-[#ddd6fe] font-bold px-2.5 py-0.5 rounded-full">
          {formatMetadataLabel("Topic", note.topicName)}
        </span>
      )}
    </div>
  );
}
