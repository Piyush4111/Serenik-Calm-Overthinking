import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
  CloudRain,
  Frown,
  Heart,
  Meh,
  RefreshCw,
  Smile,
  Sun,
  Timer,
} from 'lucide-react';
import { AFFIRMATIONS } from '../../data/affirmations';
import { GUIDED_COURSES } from '../../data/courses';
import { MOOD_OPTIONS, MOOD_TAGS } from '../../store/useWellnessStore';
import { LessonProgressRecord, MoodEntry, MoodScore, MoodTag } from '../../types/wellness';

interface TodayTabProps {
  moodLogs: MoodEntry[];
  favoriteAffirmationIds: string[];
  courseProgress: Record<string, LessonProgressRecord>;
  focusAreas: string[];
  onSaveMood: (score: MoodScore, tags: MoodTag[], note: string) => void;
  onToggleFavoriteAffirmation: (id: string) => void;
  onOpenUrgeTimer: () => void;
  onContinueCourse: (courseId: string, lessonId?: string) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getDailyIndex(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return dayOfYear % AFFIRMATIONS.length;
}

const MOOD_ICONS: Record<MoodScore, typeof Frown> = {
  1: CloudRain,
  2: Frown,
  3: Meh,
  4: Smile,
  5: Sun,
};

export function TodayTab({
  moodLogs,
  favoriteAffirmationIds,
  courseProgress,
  focusAreas,
  onSaveMood,
  onToggleFavoriteAffirmation,
  onOpenUrgeTimer,
  onContinueCourse,
}: TodayTabProps) {
  const [affIndex, setAffIndex] = useState<number>(() => getDailyIndex());
  const [selectedScore, setSelectedScore] = useState<MoodScore | null>(null);
  const [selectedTags, setSelectedTags] = useState<MoodTag[]>([]);
  const [note, setNote] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [washFailed, setWashFailed] = useState<boolean>(false);

  const affirmation = AFFIRMATIONS[affIndex];
  const isFavorited = favoriteAffirmationIds.includes(affirmation.id);

  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }).format(new Date()),
    []
  );

  // Pick the most relevant or in-progress course to continue
  const recommendedCourseData = useMemo(() => {
    const withProgress = GUIDED_COURSES.map((course) => {
      const completedCount = course.lessons.filter((l) => courseProgress[l.id]?.completed).length;
      const nextLesson = course.lessons.find((l) => !courseProgress[l.id]?.completed) ?? course.lessons[0];
      return { course, completedCount, total: course.lessons.length, nextLesson };
    });

    const inProgress = withProgress.find((c) => c.completedCount > 0 && c.completedCount < c.total);
    if (inProgress) return inProgress;

    if (focusAreas.includes('focus')) {
      return withProgress.find((c) => c.course.id === 'procrastination-paralysis') ?? withProgress[0];
    }
    if (focusAreas.includes('perfectionism')) {
      return withProgress.find((c) => c.course.id === 'letting-go-perfectionism') ?? withProgress[0];
    }
    if (focusAreas.includes('boundaries')) {
      return withProgress.find((c) => c.course.id === 'calm-firm-boundaries') ?? withProgress[0];
    }
    return withProgress[0];
  }, [courseProgress, focusAreas]);

  const latestMoodToday = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    return moodLogs.find((m) => m.createdAt.slice(0, 10) === todayKey) ?? null;
  }, [moodLogs]);

  const handleShuffle = () => {
    setAffIndex((prev) => {
      let next = Math.floor(Math.random() * AFFIRMATIONS.length);
      if (next === prev) next = (prev + 1) % AFFIRMATIONS.length;
      return next;
    });
  };

  const toggleTag = (tag: MoodTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const handleSaveCheckIn = () => {
    if (!selectedScore) return;
    onSaveMood(selectedScore, selectedTags, note);
    setSelectedScore(null);
    setSelectedTags([]);
    setNote('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3200);
  };

  const coursePct = Math.round(
    (recommendedCourseData.completedCount / recommendedCourseData.total) * 100
  );

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Greeting */}
      <div className="pt-1">
        <p className="text-xs font-medium text-[#687782] dark:text-[#85949F]">{dateLabel}</p>
        <h1 className="font-display text-[28px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3] mt-1">
          {getGreeting()}
        </h1>
      </div>

      {/* Daily Affirmation Card */}
      <section className="relative overflow-hidden rounded-2xl border border-[#DCE5E4] dark:border-[#263838] bg-[#FFFFFF] dark:bg-[#171F24] p-5">
        {!washFailed && (
          <img
            src="/src/assets/images/stillmind_breathing_wash_1797674331841.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setWashFailed(true)}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30 dark:opacity-10"
          />
        )}
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
              <span>Daily reflection</span>
              <span aria-hidden="true">·</span>
              <span>{affirmation.theme}</span>
            </div>
            <div className="flex items-center gap-1 -mr-2">
              <button
                type="button"
                onClick={handleShuffle}
                aria-label="Show another reflection"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onToggleFavoriteAffirmation(affirmation.id)}
                aria-label={isFavorited ? 'Remove from saved reflections' : 'Save reflection'}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 transition-colors ${
                    isFavorited ? 'fill-[#B85C54] text-[#B85C54]' : ''
                  }`}
                />
              </button>
            </div>
          </div>

          <p className="font-display text-[21px] leading-[1.35] font-normal text-[#172026] dark:text-[#ECF1F3] pr-1">
            “{affirmation.text}”
          </p>

          {favoriteAffirmationIds.length > 0 && (
            <p className="flex items-center gap-1.5 text-xs text-[#52606B] dark:text-[#A3B1BA] tabular-nums">
              <Bookmark className="w-3.5 h-3.5" />
              <span>{favoriteAffirmationIds.length} saved</span>
            </p>
          )}
        </div>
      </section>

      {/* Quick Mood Check-In */}
      <section className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#172026] dark:text-[#ECF1F3]">
              How are you landing today?
            </h2>
            <p className="text-xs text-[#687782] dark:text-[#85949F] mt-0.5">
              {latestMoodToday
                ? `Last check-in today: ${latestMoodToday.label}${latestMoodToday.tags.length ? ` · ${latestMoodToday.tags.join(', ')}` : ''}`
                : 'Quick mood check-in saved privately on your device'}
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE] shrink-0 pt-0.5">
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {MOOD_OPTIONS.map((mood) => {
            const Icon = MOOD_ICONS[mood.score];
            const isActive = selectedScore === mood.score;
            return (
              <button
                key={mood.score}
                type="button"
                onClick={() => setSelectedScore(mood.score)}
                className={`min-h-[64px] rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#2F6F6D] dark:border-[#5AA6A3] bg-[#E7F1F0] dark:bg-[#1B3130]'
                    : 'border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] hover:border-[#C7D0D6] dark:hover:border-[#3A4852]'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  style={{ color: isActive ? '#2F6F6D' : mood.color }}
                />
                <span
                  className={`text-[11px] font-medium ${
                    isActive
                      ? 'text-[#172026] dark:text-[#ECF1F3]'
                      : 'text-[#52606B] dark:text-[#A3B1BA]'
                  }`}
                >
                  {mood.short}
                </span>
              </button>
            );
          })}
        </div>

        {selectedScore !== null && (
          <div className="space-y-4 pt-1 animate-fade-in">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                Context tags (optional)
              </p>
              <div className="flex flex-wrap gap-2">
                {MOOD_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#2F6F6D] border-[#2F6F6D] text-white'
                          : 'bg-[#F7F8FA] dark:bg-[#11171B] border-[#E5E8EC] dark:border-[#263138] text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mood-note-input" className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                One-line note (optional)
              </label>
              <input
                id="mood-note-input"
                type="text"
                maxLength={140}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What shaped your mood just now?"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D] dark:focus:border-[#5AA6A3]"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveCheckIn}
              className="w-full min-h-[48px] rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Save check-in
            </button>
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-[#52606B] dark:text-[#A3B1BA] px-1">
          Quick actions
        </h2>

        <button
          type="button"
          onClick={onOpenUrgeTimer}
          className="w-full rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 flex items-center justify-between gap-4 text-left hover:border-[#B9C5C4] dark:hover:border-[#3A4D4C] transition-colors cursor-pointer min-h-[76px]"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="shrink-0 w-11 h-11 rounded-2xl bg-[#E7F1F0] dark:bg-[#1B3130] flex items-center justify-center text-[#2F6F6D] dark:text-[#7EC1BE]">
              <Timer className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">
                Urge-Surfing Timer
              </p>
              <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-0.5 leading-snug">
                5, 10, or 15 min guided breathing pause before acting on a loop
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0 text-[#687782]" />
        </button>

        <button
          type="button"
          onClick={() =>
            onContinueCourse(recommendedCourseData.course.id, recommendedCourseData.nextLesson.id)
          }
          className="w-full rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 text-left space-y-3 hover:border-[#B9C5C4] dark:hover:border-[#3A4D4C] transition-colors cursor-pointer"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-[#687782] dark:text-[#85949F]">
                Continue course · {recommendedCourseData.course.category}
              </p>
              <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3] mt-0.5">
                {recommendedCourseData.course.title}
              </p>
              <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] mt-1 truncate">
                Next: {recommendedCourseData.nextLesson.title}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0 text-[#687782] mt-1" />
          </div>

          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-[#ECEFF2] dark:bg-[#232E35] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3] transition-all duration-300"
                style={{ width: `${Math.max(coursePct, 4)}%` }}
              />
            </div>
            <p className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
              {recommendedCourseData.completedCount} of {recommendedCourseData.total} lessons completed
            </p>
          </div>
        </button>
      </section>
    </div>
  );
}
