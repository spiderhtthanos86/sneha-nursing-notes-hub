import { ArrowLeft, BookOpen, ChevronRight, Layers, Sparkles } from "lucide-react";
import {
  NURSING_COURSES,
  findCurriculumCourse,
  findCurriculumTerm,
} from "../utils/nursingCurriculum";

export default function CourseBrowser({
  selectedCourse,
  selectedSemester,
  selectedSubject,
  onSelectCourse,
  onSelectSemester,
  onSelectSubject,
  onResetCourseFlow,
}) {
  const activeCourse = findCurriculumCourse(selectedCourse);
  const activeTerm = findCurriculumTerm(activeCourse, selectedSemester);

  return (
    <div className="bg-white border border-[#dce9f5] rounded-[16px] p-4 sm:p-6 mb-6 shadow-[0_6px_20px_#173d5b0a]">
      {/* Header & Stepper Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#edf4fa]">
        <div>
          <span className="text-[10px] tracking-[1.8px] text-medblue font-bold uppercase">
            COURSE-WISE NOTES FINDER
          </span>
          <h3 className="text-[17px] sm:text-[20px] font-bold text-navy leading-snug">
            {!activeCourse
              ? "1. Select Your Nursing Course"
              : !activeTerm
                ? `2. Select Year / Semester in ${activeCourse.name}`
                : `3. Choose Subject in ${activeCourse.name} (${activeTerm.name})`}
          </h3>
        </div>

        {(activeCourse || selectedSubject !== "All") && (
          <div className="flex items-center gap-2">
            {activeTerm ? (
              <button
                type="button"
                onClick={() => onSelectSemester("All")}
                className="inline-flex items-center gap-1 bg-[#eaf4fb] hover:bg-[#d8ecfb] text-navy text-[11.5px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All {activeCourse?.name} Terms
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetCourseFlow}
                className="inline-flex items-center gap-1 bg-[#eaf4fb] hover:bg-[#d8ecfb] text-navy text-[11.5px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All 6 Courses
              </button>
            )}
          </div>
        )}
      </div>

      {/* Clickable Breadcrumb Trail */}
      {activeCourse && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-bold mb-4 bg-[#f7fbff] border border-[#e0edf8] rounded-lg px-3 py-2">
          <button
            type="button"
            onClick={onResetCourseFlow}
            className="text-medblue hover:underline cursor-pointer"
          >
            All Courses
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-medmuted" />
          <button
            type="button"
            onClick={() => onSelectSemester("All")}
            className={`cursor-pointer ${
              !activeTerm ? "text-navy" : "text-medblue hover:underline"
            }`}
          >
            {activeCourse.name}
          </button>
          {activeTerm && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-medmuted" />
              <span
                className={
                  selectedSubject && selectedSubject !== "All"
                    ? "text-medblue"
                    : "text-navy"
                }
              >
                {activeTerm.name}
              </span>
            </>
          )}
          {selectedSubject && selectedSubject !== "All" && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-medmuted" />
              <span className="text-medpink">{selectedSubject}</span>
            </>
          )}
        </div>
      )}

      {/* STEP 1: 6 Rectangular Course Boxes with Banner Images */}
      {!activeCourse && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
          {NURSING_COURSES.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => onSelectCourse(course.name)}
              className={`group bg-white border-2 ${course.borderClass} rounded-[13px] overflow-hidden text-left shadow-[0_4px_14px_#173d5b08] hover:shadow-[0_10px_24px_#173d5b1a] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col`}
            >
              <div className={`h-1.5 w-full ${course.accentBar}`} />
              <div className="aspect-[16/9] w-full bg-[#f2f8fd] overflow-hidden">
                <img
                  src={course.image}
                  alt={`${course.name} – ${course.fullName}`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                  <span className="text-[14px] sm:text-[17px] font-extrabold text-navy leading-tight">
                    {course.name}
                  </span>
                </div>
                <p className="text-[10.5px] sm:text-[12px] text-medmuted leading-snug line-clamp-2 mb-2">
                  {course.fullName}
                </p>
                <span
                  className={`mt-auto inline-block self-start text-[9.5px] sm:text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${course.badgeClass}`}
                >
                  {course.structureBadge}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* STEP 2: Year / Semester / Phase Selection */}
      {activeCourse && !activeTerm && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#f7fbff] border border-[#dce9f5]">
            <div className="flex items-center gap-3">
              <img
                src={activeCourse.image}
                alt={activeCourse.name}
                className="w-20 h-12 rounded-lg object-cover border border-[#cfe1f0] shrink-0"
              />
              <div>
                <div className="font-extrabold text-navy text-[16px]">
                  {activeCourse.name}
                </div>
                <div className="text-[12px] text-medmuted">
                  {activeCourse.fullName} · {activeCourse.structureBadge}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectSubject("All", { scrollToResults: true })}
              className="inline-flex items-center justify-center gap-1.5 bg-navy hover:bg-[#0d2846] text-white font-bold text-[12px] px-4 py-2.5 rounded-lg cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-medgold" />
              View Complete {activeCourse.name} Notes →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {activeCourse.terms.map((term) => (
              <button
                key={term.name}
                type="button"
                onClick={() => onSelectSemester(term.name)}
                className={`p-3.5 rounded-xl border-2 ${activeCourse.borderClass} bg-white hover:bg-[#f4faff] text-left transition-all cursor-pointer shadow-xs hover:shadow-sm`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[14px] sm:text-[15px] font-extrabold text-navy">
                    {term.name}
                  </span>
                  <ChevronRight className="w-4 h-4 text-medblue shrink-0" />
                </div>
                <div className="text-[11px] text-medmuted mt-1">
                  {term.subjects.length}{" "}
                  {term.subjects.length === 1 ? "Subject" : "Subjects"}
                </div>
              </button>
            ))}
          </div>

          {activeCourse.note && (
            <p className="text-[11.5px] text-medmuted bg-[#fffcf0] border border-[#f5e3a3] rounded-lg px-3 py-2">
              <b>Note:</b> {activeCourse.note}
            </p>
          )}
        </div>
      )}

      {/* STEP 3: Subject Selection inside Chosen Year / Semester / Phase */}
      {activeCourse && activeTerm && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-xl bg-[#f7fbff] border border-[#dce9f5]">
            <div className="flex items-center gap-2 text-[12.5px] font-bold text-navy">
              <Layers className="w-4 h-4 text-medblue" />
              <span>
                {activeCourse.name} · {activeTerm.name} (
                {activeTerm.subjects.length}{" "}
                {activeTerm.subjects.length === 1 ? "Subject" : "Subjects"})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSelectSubject("All", { scrollToResults: true })}
              className="inline-flex items-center gap-1.5 bg-medgreen hover:bg-[#126f40] text-white font-bold text-[11.5px] px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              View All {activeTerm.name} Notes &amp; Packs →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeTerm.subjects.map((subjectName) => {
              const isSelected = selectedSubject === subjectName;
              return (
                <button
                  key={subjectName}
                  type="button"
                  onClick={() =>
                    onSelectSubject(subjectName, { scrollToResults: true })
                  }
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? "bg-navy text-white border-navy shadow-md"
                      : "bg-[#fbfdff] hover:bg-[#eaf5ff] text-navy border-[#d5e4f2] hover:border-medblue"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-white/15 text-medgold"
                          : "bg-[#eaf5ff] text-medblue"
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <span className="text-[13px] font-bold leading-snug">
                      {subjectName}
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? "text-medgold" : "text-medmuted"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
