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
    <div className="bg-[#eef6ff] border-2 border-[#b7daf7] rounded-[18px] overflow-hidden shadow-[0_10px_28px_#0d3b6618]">
      {/* Colored Header Banner */}
      <div className="bg-gradient-to-r from-[#0c3562] via-[#0e5a8a] to-[#0d7fa5] text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] tracking-[2px] text-[#ffd75e] font-bold uppercase">
            COURSE-WISE NOTES FINDER
          </span>
          <h2 className="text-[19px] sm:text-[23px] font-bold leading-snug mt-0.5">
            {!activeCourse
              ? "1. Select Your Nursing Course"
              : !activeTerm
                ? `2. Select Year / Semester in ${activeCourse.name}`
                : `3. Choose Subject in ${activeCourse.name} (${activeTerm.name})`}
          </h2>
        </div>

        {(activeCourse || selectedSubject !== "All") && (
          <div className="flex items-center gap-2">
            {activeTerm ? (
              <button
                type="button"
                onClick={() => onSelectSemester("All")}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/30 text-white text-[12px] font-bold px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All {activeCourse?.name} Terms
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetCourseFlow}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/30 text-white text-[12px] font-bold px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All 6 Courses
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6">
        {/* Clickable Breadcrumb Trail */}
        {activeCourse && (
          <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-bold mb-4 bg-[#dbeeff] border border-[#b4d8f8] rounded-lg px-3.5 py-2 text-navy">
            <button
              type="button"
              onClick={onResetCourseFlow}
              className="text-[#095591] hover:underline cursor-pointer"
            >
              All Courses
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#5b7f9e]" />
            <button
              type="button"
              onClick={() => onSelectSemester("All")}
              className={`cursor-pointer ${
                !activeTerm ? "text-navy" : "text-[#095591] hover:underline"
              }`}
            >
              {activeCourse.name}
            </button>
            {activeTerm && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#5b7f9e]" />
                <span
                  className={
                    selectedSubject && selectedSubject !== "All"
                      ? "text-[#095591]"
                      : "text-navy"
                  }
                >
                  {activeTerm.name}
                </span>
              </>
            )}
            {selectedSubject && selectedSubject !== "All" && (
              <>
                <ChevronRight className="w-3.5 h-3.5 text-[#5b7f9e]" />
                <span className="text-[#c01c58]">{selectedSubject}</span>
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
                className={`group ${course.cardBg} border-2 ${course.borderClass} rounded-[13px] overflow-hidden text-left shadow-[0_5px_16px_#12365b12] hover:shadow-[0_10px_24px_#12365b22] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col`}
              >
                <div className={`h-1.5 w-full ${course.accentBar}`} />
                <div className="aspect-[16/9] w-full bg-[#dfeefb] overflow-hidden">
                  <img
                    src={course.image}
                    alt={`${course.name} – ${course.fullName}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col">
                  <span className="text-[14px] sm:text-[17px] font-extrabold text-navy leading-tight mb-1">
                    {course.name}
                  </span>
                  <p className="text-[10.5px] sm:text-[12px] text-[#355370] leading-snug line-clamp-2 mb-2">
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

        {/* STEP 2: Vertical Up-to-Down List of Years / Semesters / Phases */}
        {activeCourse && !activeTerm && (
          <div className="space-y-4">
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border-2 ${activeCourse.borderClass} ${activeCourse.cardBg}`}
            >
              <div className="flex items-center gap-3">
                <img
                  src={activeCourse.image}
                  alt={activeCourse.name}
                  className="w-20 h-12 rounded-lg object-cover border border-[#b4d8f8] shrink-0"
                />
                <div>
                  <div className="font-extrabold text-navy text-[16px]">
                    {activeCourse.name}
                  </div>
                  <div className="text-[12px] text-[#355370]">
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

            <div className="flex flex-col gap-2.5">
              {activeCourse.terms.map((term, idx) => (
                <button
                  key={term.name}
                  type="button"
                  onClick={() => onSelectSemester(term.name)}
                  className={`w-full p-3.5 sm:px-4 rounded-xl border-2 ${activeCourse.borderClass} ${activeCourse.cardBg} text-left transition-all cursor-pointer shadow-xs hover:shadow-sm flex items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg ${activeCourse.accentBar} text-white font-extrabold text-[13px] flex items-center justify-center shrink-0`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[14px] sm:text-[15px] font-extrabold text-navy">
                        {term.name}
                      </div>
                      <div className="text-[11.5px] text-[#355370]">
                        {term.subjects.length}{" "}
                        {term.subjects.length === 1 ? "Subject" : "Subjects"} included
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-navy shrink-0">
                    Open
                    <ChevronRight className="w-4 h-4 text-medblue" />
                  </span>
                </button>
              ))}
            </div>

            {activeCourse.note && (
              <p className="text-[11.5px] text-[#4f3d00] bg-[#fff5d6] border border-[#f2d06b] rounded-lg px-3.5 py-2.5">
                <b>Note:</b> {activeCourse.note}
              </p>
            )}
          </div>
        )}

        {/* STEP 3: Vertical Up-to-Down List of Subjects Inside Selected Term */}
        {activeCourse && activeTerm && (
          <div className="space-y-4">
            <div
              className={`flex flex-wrap items-center justify-between gap-2.5 p-3.5 rounded-xl border-2 ${activeCourse.borderClass} ${activeCourse.cardBg}`}
            >
              <div className="flex items-center gap-2 text-[13px] font-bold text-navy">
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
                className="inline-flex items-center gap-1.5 bg-medgreen hover:bg-[#126f40] text-white font-bold text-[12px] px-3.5 py-2 rounded-lg cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                View All {activeTerm.name} Notes &amp; Packs →
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {activeTerm.subjects.map((subjectName, idx) => {
                const isSelected = selectedSubject === subjectName;
                return (
                  <button
                    key={subjectName}
                    type="button"
                    onClick={() =>
                      onSelectSubject(subjectName, { scrollToResults: true })
                    }
                    className={`w-full p-3 sm:px-4 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? "bg-navy text-white border-navy shadow-md"
                        : `${activeCourse.cardBg} text-navy ${activeCourse.borderClass}`
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg font-extrabold text-[12px] flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "bg-white/15 text-medgold"
                            : `${activeCourse.accentBar} text-white`
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="flex items-center gap-2 min-w-0">
                        <BookOpen
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? "text-medgold" : "text-medblue"
                          }`}
                        />
                        <span className="text-[13.5px] sm:text-[14px] font-bold leading-snug">
                          {subjectName}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[11.5px] font-bold shrink-0 ${
                        isSelected ? "text-medgold" : "text-[#095591]"
                      }`}
                    >
                      View Notes
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
