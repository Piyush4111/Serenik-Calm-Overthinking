import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ChevronRight, Loader2, RefreshCw } from 'lucide-react';
import { requestWeeklySummary } from '../../services/aiService';
import {
  JournalEntry,
  LessonProgressRecord,
  MoodEntry,
  QuizResultRecord,
  ThemeMode,
  WeeklySummaryResult,
} from '../../types/wellness';

interface InsightsTabProps {
  moodLogs: MoodEntry[];
  journalEntries: JournalEntry[];
  quizHistory: QuizResultRecord[];
  courseProgress: Record<string, LessonProgressRecord>;
  weeklySummary: WeeklySummaryResult | null;
  theme: ThemeMode;
  onSaveWeeklySummary: (summary: Omit<WeeklySummaryResult, 'generatedAt'>) => void;
  onOpenSettings: () => void;
  onOpenCrisis: () => void;
}

const SCORE_LABELS: Record<number, string> = {
  1: 'Awful',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Great',
};

export function InsightsTab({
  moodLogs,
  journalEntries,
  quizHistory,
  courseProgress,
  weeklySummary,
  theme,
  onSaveWeeklySummary,
  onOpenSettings,
  onOpenCrisis,
}: InsightsTabProps) {
  const [range, setRange] = useState<7 | 30>(7);
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const chartData = useMemo(() => {
    const days: Array<{ key: string; label: string; average: number | null; count: number }> = [];
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label =
        range === 7
          ? new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(d)
          : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(d);

      const matches = moodLogs.filter((m) => m.createdAt.slice(0, 10) === key);
      const average =
        matches.length > 0
          ? Number((matches.reduce((sum, item) => sum + item.score, 0) / matches.length).toFixed(2))
          : null;

      days.push({ key, label, average, count: matches.length });
    }
    return days;
  }, [moodLogs, range]);

  const hasChartData = chartData.some((d) => d.average !== null);

  const rangeStats = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - range);
    const inRange = moodLogs.filter((m) => new Date(m.createdAt) >= cutoff);

    const avg =
      inRange.length > 0
        ? (inRange.reduce((sum, m) => sum + m.score, 0) / inRange.length).toFixed(1)
        : '—';

    const tagCounts: Record<string, number> = {};
    for (const entry of inRange) {
      for (const tag of entry.tags) {
        tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
      }
    }
    const topTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const maxTagCount = topTags[0]?.[1] ?? 1;

    return { count: inRange.length, avg, topTags, maxTagCount };
  }, [moodLogs, range]);

  const completedLessonsCount = useMemo(
    () => Object.values(courseProgress).filter((p) => p.completed).length,
    [courseProgress]
  );

  const handleGenerateWeeklySummary = async () => {
    setSummaryError(null);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentMoods = moodLogs
      .filter((m) => new Date(m.createdAt) >= sevenDaysAgo)
      .map((m) => ({
        date: m.createdAt.slice(0, 10),
        score: m.score,
        label: m.label,
        tags: m.tags,
      }));

    const recentJournals = journalEntries
      .filter((j) => new Date(j.createdAt) >= sevenDaysAgo)
      .slice(0, 12)
      .map((j) => ({
        date: j.createdAt.slice(0, 10),
        mode: j.mode,
        snippet: `${j.title}: ${j.body}`.slice(0, 160),
      }));

    if (recentMoods.length === 0 && recentJournals.length === 0) {
      setSummaryError(
        'Log at least one mood check-in or journal entry from the past 7 days first.'
      );
      return;
    }

    setIsGenerating(true);
    try {
      const result = await requestWeeklySummary({
        moods: recentMoods,
        journals: recentJournals,
      });
      onSaveWeeklySummary(result);
    } catch (err) {
      setSummaryError(
        err instanceof Error
          ? err.message
          : 'Unable to generate your weekly reflection right now.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const accentColor = theme === 'dark' ? '#5AA6A3' : '#2F6F6D';
  const gridColor = theme === 'dark' ? '#253037' : '#ECEFF2';
  const tickColor = theme === 'dark' ? '#85949F' : '#687782';

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="pt-1 space-y-1">
        <h1 className="font-display text-[28px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3]">
          Insights
        </h1>
        <p className="text-sm text-[#52606B] dark:text-[#A3B1BA]">
          Gentle patterns across your moods, reflections, and progress.
        </p>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-3.5 text-center">
          <p className="text-2xl font-semibold tabular-nums text-[#172026] dark:text-[#ECF1F3]">
            {moodLogs.length}
          </p>
          <p className="text-[11px] text-[#687782] dark:text-[#85949F] mt-0.5">Check-ins</p>
        </div>
        <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-3.5 text-center">
          <p className="text-2xl font-semibold tabular-nums text-[#172026] dark:text-[#ECF1F3]">
            {completedLessonsCount}
          </p>
          <p className="text-[11px] text-[#687782] dark:text-[#85949F] mt-0.5">Lessons done</p>
        </div>
        <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-3.5 text-center">
          <p className="text-2xl font-semibold tabular-nums text-[#172026] dark:text-[#ECF1F3]">
            {quizHistory.length}
          </p>
          <p className="text-[11px] text-[#687782] dark:text-[#85949F] mt-0.5">Tests taken</p>
        </div>
      </div>

      {/* Mood Trend Chart */}
      <section className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#172026] dark:text-[#ECF1F3]">
              Mood trend
            </h2>
            <p className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
              Average: {rangeStats.avg} / 5 · {rangeStats.count} log{rangeStats.count === 1 ? '' : 's'}
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-[#F2F4F6] dark:bg-[#11171B] border border-[#E5E8EC] dark:border-[#263138]">
            {([7, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRange(days)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                  range === days
                    ? 'bg-[#FFFFFF] dark:bg-[#243138] text-[#172026] dark:text-[#ECF1F3]'
                    : 'text-[#687782] dark:text-[#85949F]'
                }`}
              >
                {days}d
              </button>
            ))}
          </div>
        </div>

        {hasChartData ? (
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accentColor} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={accentColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  interval={range === 30 ? 6 : 0}
                />
                <YAxis
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0].payload as { label: string; average: number | null; count: number };
                    if (row.average === null) return null;
                    const rounded = Math.round(row.average);
                    return (
                      <div className="rounded-xl border border-[#E5E8EC] dark:border-[#2E3A42] bg-[#FFFFFF] dark:bg-[#1B242A] px-3 py-2 shadow-sm text-xs">
                        <p className="font-semibold text-[#172026] dark:text-[#ECF1F3]">{row.label}</p>
                        <p className="text-[#2F6F6D] dark:text-[#7EC1BE] tabular-nums mt-0.5">
                          {SCORE_LABELS[rounded] ?? 'Okay'} ({row.average}/5)
                        </p>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="average"
                  stroke={accentColor}
                  strokeWidth={2.5}
                  fill="url(#moodGradient)"
                  connectNulls
                  dot={{ r: 3.5, fill: accentColor, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: accentColor }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-44 rounded-xl bg-[#F7F8FA] dark:bg-[#11171B] flex flex-col items-center justify-center px-6 text-center space-y-1">
            <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
              No mood logs in the last {range} days
            </p>
            <p className="text-xs text-[#687782] dark:text-[#85949F]">
              Add a quick check-in on the Today tab to see your curve take shape.
            </p>
          </div>
        )}
      </section>

      {/* Top Mood Tags */}
      <section className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-3">
        <h2 className="text-base font-semibold text-[#172026] dark:text-[#ECF1F3]">
          Top mood tags ({range}d)
        </h2>
        {rangeStats.topTags.length === 0 ? (
          <p className="text-xs text-[#687782] dark:text-[#85949F]">
            Tag your mood check-ins with contexts like Work, Sleep, or Focus to notice what stands out.
          </p>
        ) : (
          <div className="space-y-2.5">
            {rangeStats.topTags.map(([tag, count]) => (
              <div key={tag} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#172026] dark:text-[#ECF1F3]">{tag}</span>
                  <span className="tabular-nums text-[#687782] dark:text-[#85949F]">
                    {count} {count === 1 ? 'time' : 'times'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#ECEFF2] dark:bg-[#232E35] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3]"
                    style={{ width: `${Math.round((count / rangeStats.maxTagCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Weekly AI Summary */}
      <section className="rounded-2xl border border-[#DCE5E4] dark:border-[#263838] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#172026] dark:text-[#ECF1F3]">
            Weekly AI Reflection
          </h2>
          <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
            On-demand only. Summarizes the last 7 days of mood tags and brief journal titles/snippets.
          </p>
        </div>

        {weeklySummary && (
          <div className="rounded-xl bg-[#F2F7F6] dark:bg-[#142322] p-4 space-y-3">
            <p className="text-sm text-[#172026] dark:text-[#ECF1F3] leading-relaxed">
              {weeklySummary.summary}
            </p>
            {weeklySummary.patterns.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-[#DCE6E5] dark:border-[#243C3B]">
                <p className="text-xs font-semibold text-[#2F6F6D] dark:text-[#7EC1BE]">
                  Patterns noticed
                </p>
                <ul className="space-y-1">
                  {weeklySummary.patterns.map((p, idx) => (
                    <li key={idx} className="text-xs text-[#172026] dark:text-[#ECF1F3] leading-relaxed">
                      • {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {weeklySummary.gentleSuggestion && (
              <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] pt-2 border-t border-[#DCE6E5] dark:border-[#243C3B] leading-relaxed">
                <span className="font-semibold text-[#172026] dark:text-[#ECF1F3]">Next week: </span>
                {weeklySummary.gentleSuggestion}
              </p>
            )}
            <p className="text-[11px] text-[#687782] dark:text-[#85949F]">
              Generated {new Date(weeklySummary.generatedAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {summaryError && (
          <div className="rounded-xl border border-[#EBCBC6] dark:border-[#53342F] bg-[#FBF2F0] dark:bg-[#2C1E1C] p-3 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#8C3831] dark:text-[#F0BDB7] shrink-0 mt-0.5" />
            <p className="text-xs text-[#7A322C] dark:text-[#F0BDB7] leading-relaxed">{summaryError}</p>
          </div>
        )}

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleGenerateWeeklySummary}
          className="w-full min-h-[48px] rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Summarizing week...</span>
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>Generate Weekly Reflection</span>
            </>
          )}
        </button>
      </section>

      {/* Privacy & Support Shortcut */}
      <section className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] divide-y divide-[#ECEFF2] dark:divide-[#263138]">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] rounded-t-2xl transition-colors cursor-pointer"
        >
          <span className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
            Export data, reminders & privacy controls
          </span>
          <ChevronRight className="w-4 h-4 text-[#687782]" />
        </button>
        <button
          type="button"
          onClick={onOpenCrisis}
          className="w-full min-h-[54px] px-4 flex items-center justify-between text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] rounded-b-2xl transition-colors cursor-pointer"
        >
          <span className="text-sm font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
            Crisis Helplines & support
          </span>
          <ChevronRight className="w-4 h-4 text-[#687782]" />
        </button>
      </section>
    </div>
  );
}
