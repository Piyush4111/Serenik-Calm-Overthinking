import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Lock, Plus, Trash2 } from 'lucide-react';
import { GUIDED_COURSES } from '../../data/courses';
import { GuidedCourse, LessonProgressRecord, SubscriptionTier } from '../../types/wellness';

interface CoursesTabProps {
  customCourses: GuidedCourse[];
  courseProgress: Record<string, LessonProgressRecord>;
  subscriptionTier: SubscriptionTier;
  canGenerateCustomLesson: boolean;
  quotaStatusText: string;
  nextResetLabel: string;
  initialCourseId?: string | null;
  initialLessonId?: string | null;
  onClearInitialTarget?: () => void;
  onUpdateLesson: (lessonId: string, patch: Partial<LessonProgressRecord>) => void;
  onDeleteCustomCourse: (courseId: string) => void;
  onOpenCreateLesson: () => void;
  onOpenPaywall: () => void;
}

export function CoursesTab({
  customCourses,
  courseProgress,
  subscriptionTier,
  canGenerateCustomLesson,
  quotaStatusText,
  nextResetLabel,
  initialCourseId,
  initialLessonId,
  onClearInitialTarget,
  onUpdateLesson,
  onDeleteCustomCourse,
  onOpenCreateLesson,
  onOpenPaywall,
}: CoursesTabProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCourseId) {
      setSelectedCourseId(initialCourseId);
      setSelectedLessonId(initialLessonId ?? null);
      onClearInitialTarget?.();
    }
  }, [initialCourseId, initialLessonId, onClearInitialTarget]);

  const allCourses = useMemo(
    () => [...customCourses, ...GUIDED_COURSES],
    [customCourses]
  );

  const activeCourse: GuidedCourse | undefined = allCourses.find(
    (c) => c.id === selectedCourseId
  );
  const activeLesson = activeCourse?.lessons.find((l) => l.id === selectedLessonId);

  // Active lesson screen
  if (activeCourse && activeLesson) {
    const lessonIdx = activeCourse.lessons.findIndex((l) => l.id === activeLesson.id);
    const nextLesson = activeCourse.lessons[lessonIdx + 1];
    const progress = courseProgress[activeLesson.id] ?? { completed: false };
    const checkedSteps = progress.checkedSteps ?? [];
    const backTargetLabel = activeCourse.isCustom ? 'Courses' : 'Lessons';

    const toggleChecklistStep = (index: number) => {
      const updated = checkedSteps.includes(index)
        ? checkedSteps.filter((i) => i !== index)
        : [...checkedSteps, index];
      onUpdateLesson(activeLesson.id, { checkedSteps: updated });
    };

    return (
      <div className="space-y-5 animate-fade-in">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (activeCourse.isCustom && activeCourse.lessons.length === 1) {
                setSelectedLessonId(null);
                setSelectedCourseId(null);
              } else {
                setSelectedLessonId(null);
              }
            }}
            className="inline-flex items-center gap-1.5 min-h-[44px] -ml-1 px-1 text-sm font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backTargetLabel}</span>
          </button>
          <span className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
            {activeCourse.isCustom
              ? 'Custom lesson'
              : `Lesson ${lessonIdx + 1} of ${activeCourse.lessons.length}`}
          </span>
        </div>

        <article className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-5 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              {activeCourse.isCustom && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E7F1F0] dark:bg-[#1B3130] text-[#235452] dark:text-[#96D0CD]">
                  Custom
                </span>
              )}
              <p className="text-xs text-[#687782] dark:text-[#85949F]">
                {activeCourse.category} · {activeLesson.readTimeMinutes} min read
              </p>
            </div>
            <h1 className="font-display text-2xl leading-snug font-medium text-[#172026] dark:text-[#ECF1F3]">
              {activeLesson.title}
            </h1>
          </div>

          <p className="text-[15px] leading-relaxed text-[#172026] dark:text-[#ECF1F3]">
            {activeLesson.summary}
          </p>

          <div className="rounded-xl bg-[#E7F1F0] dark:bg-[#182B2A] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#235452] dark:text-[#96D0CD]">Key takeaway</p>
            <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3] leading-relaxed">
              {activeLesson.keyTakeaway}
            </p>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-[#ECEFF2] dark:border-[#263138]">
            <h2 className="text-xs font-semibold text-[#687782] dark:text-[#85949F] pt-3">
              Real-life example
            </h2>
            <p className="text-sm leading-relaxed text-[#52606B] dark:text-[#A3B1BA]">
              {activeLesson.example}
            </p>
          </div>

          {/* Interactive Exercise */}
          <div className="space-y-3 pt-4 border-t border-[#ECEFF2] dark:border-[#263138]">
            <h2 className="text-xs font-semibold text-[#2F6F6D] dark:text-[#7EC1BE]">
              Mini-exercise
            </h2>
            <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3] leading-snug">
              {activeLesson.exercise.prompt}
            </p>

            {activeLesson.exercise.type === 'text' ? (
              <textarea
                rows={4}
                value={progress.responseText ?? ''}
                onChange={(e) =>
                  onUpdateLesson(activeLesson.id, { responseText: e.target.value })
                }
                placeholder={activeLesson.exercise.placeholder ?? 'Write a brief thought here...'}
                className="w-full p-3.5 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D] dark:focus:border-[#5AA6A3] resize-none leading-relaxed"
              />
            ) : (
              <div className="space-y-2">
                {(activeLesson.exercise.steps ?? []).map((stepText, idx) => {
                  const checked = checkedSteps.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleChecklistStep(idx)}
                      className={`w-full min-h-[52px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                        checked
                          ? 'bg-[#E7F1F0] dark:bg-[#1B3130] border-[#2F6F6D] dark:border-[#5AA6A3]'
                          : 'bg-[#F7F8FA] dark:bg-[#11171B] border-[#E5E8EC] dark:border-[#263138]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center ${
                          checked
                            ? 'bg-[#2F6F6D] border-[#2F6F6D] text-white'
                            : 'border-[#C7D0D6] dark:border-[#3D4B54]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="text-sm text-[#172026] dark:text-[#ECF1F3] leading-snug">
                        {stepText}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </article>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => {
              const nextState = !progress.completed;
              onUpdateLesson(activeLesson.id, { completed: nextState });
              if (nextState && nextLesson) {
                setSelectedLessonId(nextLesson.id);
              }
            }}
            className={`w-full min-h-[52px] rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              progress.completed
                ? 'bg-[#E7F1F0] dark:bg-[#1B3130] text-[#22514F] dark:text-[#96D0CD] border border-[#2F6F6D]/30'
                : 'bg-[#2F6F6D] hover:bg-[#255A58] text-white'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {progress.completed
                ? 'Completed · Tap to undo'
                : nextLesson
                ? 'Mark complete & continue'
                : 'Mark lesson complete'}
            </span>
          </button>

          {progress.completed && nextLesson && (
            <button
              type="button"
              onClick={() => setSelectedLessonId(nextLesson.id)}
              className="w-full min-h-[48px] rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] text-sm font-medium text-[#172026] dark:text-[#ECF1F3] cursor-pointer"
            >
              Next lesson: {nextLesson.title}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Course overview screen
  if (activeCourse) {
    const completedCount = activeCourse.lessons.filter(
      (l) => courseProgress[l.id]?.completed
    ).length;
    const pct = Math.round((completedCount / activeCourse.lessons.length) * 100);

    return (
      <div className="space-y-5 animate-fade-in">
        <button
          type="button"
          onClick={() => setSelectedCourseId(null)}
          className="inline-flex items-center gap-1.5 min-h-[44px] -ml-1 px-1 text-sm font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All courses</span>
        </button>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            {activeCourse.isCustom && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E7F1F0] dark:bg-[#1B3130] text-[#235452] dark:text-[#96D0CD]">
                Custom
              </span>
            )}
            <p className="text-xs text-[#687782] dark:text-[#85949F]">
              {activeCourse.category} · {activeCourse.estimatedMinutes} min total
            </p>
          </div>
          <h1 className="font-display text-[26px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3]">
            {activeCourse.title}
          </h1>
          <p className="text-sm text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
            {activeCourse.subtitle}
          </p>
          <div className="pt-2 space-y-1.5">
            <div className="h-2 w-full rounded-full bg-[#ECEFF2] dark:bg-[#232E35] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
              {completedCount} of {activeCourse.lessons.length} lessons completed ({pct}%)
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] divide-y divide-[#ECEFF2] dark:divide-[#263138]">
          {activeCourse.lessons.map((lesson, idx) => {
            const done = Boolean(courseProgress[lesson.id]?.completed);
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setSelectedLessonId(lesson.id)}
                className="w-full min-h-[70px] p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] first:rounded-t-2xl last:rounded-b-2xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-semibold tabular-nums ${
                      done
                        ? 'bg-[#2F6F6D] border-[#2F6F6D] text-white'
                        : 'border-[#C7D0D6] dark:border-[#3D4B54] text-[#52606B] dark:text-[#A3B1BA]'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3] leading-snug">
                      {lesson.title}
                    </p>
                    <p className="text-xs text-[#687782] dark:text-[#85949F] mt-0.5">
                      {lesson.readTimeMinutes} min · {lesson.exercise.type === 'checklist' ? 'Checklist' : 'Reflection prompt'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 text-[#687782]" />
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Courses catalog
  const isTrial = subscriptionTier === 'trial';

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="pt-1 space-y-1">
        <h1 className="font-display text-[28px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3]">
          Courses
        </h1>
        <p className="text-sm text-[#52606B] dark:text-[#A3B1BA]">
          Short CBT-inspired lessons you can work through offline at your own pace.
        </p>
      </div>

      {/* Create Custom Lesson Card */}
      <section className="rounded-2xl border border-[#D4E2E0] dark:border-[#263C3B] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h2 className="text-[15px] font-semibold text-[#172026] dark:text-[#ECF1F3]">
              Create Custom Lesson
            </h2>
            <p
              className={`text-xs font-medium tabular-nums leading-snug ${
                canGenerateCustomLesson
                  ? 'text-[#2F6F6D] dark:text-[#7EC1BE]'
                  : 'text-[#8C3831] dark:text-[#F0BDB7]'
              }`}
            >
              {quotaStatusText}
            </p>
            {!isTrial && (
              <p className="text-[11px] text-[#687782] dark:text-[#85949F] tabular-nums">
                Resets {nextResetLabel}
              </p>
            )}
          </div>
          <span
            className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
              canGenerateCustomLesson
                ? 'bg-[#E7F1F0] dark:bg-[#1B3130] text-[#2F6F6D] dark:text-[#7EC1BE]'
                : 'bg-[#FBF2F0] dark:bg-[#2C1E1C] text-[#8C3831] dark:text-[#F0BDB7]'
            }`}
          >
            {canGenerateCustomLesson ? <Plus className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCreateLesson}
            className={`flex-1 min-h-[46px] rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              canGenerateCustomLesson
                ? 'bg-[#2F6F6D] hover:bg-[#255A58] text-white'
                : 'bg-[#F2F4F6] dark:bg-[#1E272D] text-[#52606B] dark:text-[#A3B1BA] border border-[#E5E8EC] dark:border-[#2C3740]'
            }`}
          >
            {canGenerateCustomLesson ? (
              <>
                <Plus className="w-4 h-4" />
                <span>Create Custom Lesson</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>View Quota & Details</span>
              </>
            )}
          </button>

          {!canGenerateCustomLesson && isTrial && (
            <button
              type="button"
              onClick={onOpenPaywall}
              className="shrink-0 min-h-[46px] px-4 rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Upgrade
            </button>
          )}
        </div>
      </section>

      {/* Saved Custom Lessons (Always accessible even when quota is 0) */}
      {customCourses.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-semibold text-[#52606B] dark:text-[#A3B1BA]">
              Your Custom Lessons
            </h2>
            <span className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
              {customCourses.length} saved
            </span>
          </div>

          <div className="space-y-2.5">
            {customCourses.map((course) => {
              const lesson = course.lessons[0];
              const done = lesson ? Boolean(courseProgress[lesson.id]?.completed) : false;
              return (
                <div
                  key={course.id}
                  className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        setSelectedLessonId(lesson?.id ?? null);
                      }}
                      className="flex-1 text-left space-y-1.5 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#E7F1F0] dark:bg-[#1B3130] text-[#235452] dark:text-[#96D0CD]">
                          Custom
                        </span>
                        <span className="text-xs text-[#687782] dark:text-[#85949F]">
                          {course.category}
                          {course.createdAt
                            ? ` · ${new Date(course.createdAt).toLocaleDateString()}`
                            : ''}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#172026] dark:text-[#ECF1F3] leading-snug">
                        {course.title}
                      </h3>
                      <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
                        {course.subtitle}
                      </p>
                      <p className="text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE] pt-1">
                        {done ? 'Completed · Tap to re-read' : 'Tap to read lesson'}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteCustomCourse(course.id)}
                      aria-label={`Delete custom lesson ${course.title}`}
                      className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-[#687782] hover:text-[#A4463F] hover:bg-[#FBF2F0] dark:hover:bg-[#2C1E1C] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Core Guided Courses */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#52606B] dark:text-[#A3B1BA] px-1">
          Core Guided Courses
        </h2>
        <div className="space-y-3">
          {GUIDED_COURSES.map((course) => {
            const completed = course.lessons.filter((l) => courseProgress[l.id]?.completed).length;
            const pct = Math.round((completed / course.lessons.length) * 100);
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedCourseId(course.id)}
                className="w-full rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 text-left space-y-3 hover:border-[#B9C5C4] dark:hover:border-[#3A4D4C] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[#687782] dark:text-[#85949F]">
                      {course.category} · {course.lessons.length} lessons · {course.estimatedMinutes} min
                    </p>
                    <h2 className="text-[15px] font-semibold text-[#172026] dark:text-[#ECF1F3] leading-snug">
                      {course.title}
                    </h2>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[#687782] mt-1" />
                </div>

                <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
                  {course.subtitle}
                </p>

                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-[#ECEFF2] dark:bg-[#232E35] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
                    {completed === course.lessons.length
                      ? 'Completed'
                      : `${completed} of ${course.lessons.length} completed`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
