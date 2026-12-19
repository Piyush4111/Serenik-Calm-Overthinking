import { useState } from 'react';
import { ArrowLeft, ChevronRight, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { LIKERT_OPTIONS, SELF_TESTS } from '../../data/tests';
import { QuizResultRecord, SelfTest } from '../../types/wellness';

interface TestsTabProps {
  quizHistory: QuizResultRecord[];
  onSaveResult: (result: Omit<QuizResultRecord, 'id' | 'completedAt'>) => QuizResultRecord;
}

function computeQuizResult(test: SelfTest, answers: Record<string, number>): Omit<QuizResultRecord, 'id' | 'completedAt'> {
  let weightedSum = 0;
  let weightedMax = 0;

  const subscaleTotals: Record<string, { sum: number; max: number }> = {};

  for (const q of test.questions) {
    const raw = answers[q.id] ?? 3;
    const adjusted = q.reverseScored ? 6 - raw : raw;
    const weight = q.weight ?? 1;

    // Normalize 1..5 to 0..4 scale before weighting so 1 = 0%, 5 = 100%
    const score = (adjusted - 1) * weight;
    const maxScore = 4 * weight;

    weightedSum += score;
    weightedMax += maxScore;

    if (!subscaleTotals[q.subscale]) {
      subscaleTotals[q.subscale] = { sum: 0, max: 0 };
    }
    subscaleTotals[q.subscale].sum += score;
    subscaleTotals[q.subscale].max += maxScore;
  }

  const overallPercent = Math.round((weightedSum / Math.max(weightedMax, 1)) * 100);
  const band =
    test.resultBands.find((b) => overallPercent >= b.minPercent && overallPercent <= b.maxPercent) ??
    test.resultBands[test.resultBands.length - 1];

  const subscales = Object.entries(subscaleTotals).map(([key, totals]) => ({
    key,
    label: test.subscaleLabels[key] ?? key,
    percent: Math.round((totals.sum / Math.max(totals.max, 1)) * 100),
  }));

  return {
    testId: test.id,
    testTitle: test.title,
    overallPercent,
    level: band.level,
    summary: band.summary,
    nextStep: band.nextStep,
    subscales,
  };
}

export function TestsTab({ quizHistory, onSaveResult }: TestsTabProps) {
  const [activeTest, setActiveTest] = useState<SelfTest | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [viewedResult, setViewedResult] = useState<QuizResultRecord | null>(null);

  const startTest = (test: SelfTest) => {
    setActiveTest(test);
    setQuestionIndex(0);
    setAnswers({});
    setViewedResult(null);
  };

  const handleSelectAnswer = (value: number) => {
    if (!activeTest) return;
    const currentQ = activeTest.questions[questionIndex];
    const nextAnswers = { ...answers, [currentQ.id]: value };
    setAnswers(nextAnswers);

    if (questionIndex < activeTest.questions.length - 1) {
      window.setTimeout(() => setQuestionIndex((idx) => idx + 1), 160);
    } else {
      const computed = computeQuizResult(activeTest, nextAnswers);
      const saved = onSaveResult(computed);
      setViewedResult(saved);
      setActiveTest(null);
    }
  };

  // Result view
  if (viewedResult) {
    return (
      <div className="space-y-5 animate-fade-in">
        <button
          type="button"
          onClick={() => setViewedResult(null)}
          className="inline-flex items-center gap-1.5 min-h-[44px] -ml-1 px-1 text-sm font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to tests</span>
        </button>

        <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-xs text-[#687782] dark:text-[#85949F]">
              {viewedResult.testTitle} · {new Date(viewedResult.completedAt).toLocaleDateString()}
            </p>
            <h1 className="font-display text-2xl font-medium text-[#172026] dark:text-[#ECF1F3]">
              {viewedResult.level}
            </h1>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-semibold tabular-nums text-[#2F6F6D] dark:text-[#7EC1BE]">
              {viewedResult.overallPercent}
            </span>
            <span className="text-sm text-[#687782] dark:text-[#85949F]">/ 100 pattern index</span>
          </div>

          <p className="text-sm leading-relaxed text-[#172026] dark:text-[#ECF1F3]">
            {viewedResult.summary}
          </p>

          <div className="pt-3 border-t border-[#ECEFF2] dark:border-[#263138] space-y-3">
            <h2 className="text-xs font-semibold text-[#687782] dark:text-[#85949F]">
              Pattern breakdown
            </h2>
            {viewedResult.subscales.map((sub) => (
              <div key={sub.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#172026] dark:text-[#ECF1F3]">{sub.label}</span>
                  <span className="tabular-nums text-[#52606B] dark:text-[#A3B1BA]">{sub.percent}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#ECEFF2] dark:bg-[#232E35] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3] transition-all duration-300"
                    style={{ width: `${Math.max(sub.percent, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#F7F8FA] dark:bg-[#11171B] border border-[#E5E8EC] dark:border-[#263138] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#2F6F6D] dark:text-[#7EC1BE]">Suggested reflection step</p>
            <p className="text-sm text-[#172026] dark:text-[#ECF1F3] leading-relaxed">
              {viewedResult.nextStep}
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#131A1E] border border-[#E5E8EC] dark:border-[#263138] p-4 flex gap-3">
          <ShieldAlert className="w-4 h-4 text-[#52606B] dark:text-[#A3B1BA] shrink-0 mt-0.5" />
          <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
            This score is strictly for personal self-reflection—not a clinical diagnosis, medical evaluation, or treatment recommendation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setViewedResult(null)}
          className="w-full min-h-[48px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Done
        </button>
      </div>
    );
  }

  // Active quiz view
  if (activeTest) {
    const q = activeTest.questions[questionIndex];
    const progressPct = Math.round(((questionIndex + 1) / activeTest.questions.length) * 100);
    const currentValue = answers[q.id];

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                if (questionIndex > 0) {
                  setQuestionIndex((i) => i - 1);
                } else {
                  setActiveTest(null);
                }
              }}
              className="inline-flex items-center gap-1.5 min-h-[44px] -ml-1 px-1 text-sm font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{questionIndex > 0 ? 'Previous' : 'Exit'}</span>
            </button>
            <span className="text-xs font-medium text-[#687782] dark:text-[#85949F] tabular-nums">
              {questionIndex + 1} / {activeTest.questions.length}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-[#ECEFF2] dark:bg-[#232E35] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2F6F6D] dark:bg-[#5AA6A3] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-xs text-[#687782] dark:text-[#85949F]">{activeTest.title}</p>
        </div>

        <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-5 space-y-6">
          <h2 className="font-display text-[22px] leading-[1.35] font-medium text-[#172026] dark:text-[#ECF1F3]">
            {q.text}
          </h2>

          <div className="space-y-2.5">
            {LIKERT_OPTIONS.map((opt) => {
              const selected = currentValue === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectAnswer(opt.value)}
                  className={`w-full min-h-[52px] px-4 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#E7F1F0] dark:bg-[#1B3130] border-[#2F6F6D] dark:border-[#5AA6A3] text-[#172026] dark:text-[#ECF1F3]'
                      : 'bg-[#F7F8FA] dark:bg-[#11171B] border-[#E5E8EC] dark:border-[#263138] text-[#172026] dark:text-[#ECF1F3] hover:border-[#B9C5C4] dark:hover:border-[#3A4D4C]'
                  }`}
                >
                  <span className="text-sm font-medium">{opt.label}</span>
                  <span className="text-xs tabular-nums text-[#687782] dark:text-[#85949F]">
                    {opt.value}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Catalog view
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="pt-1 space-y-1">
        <h1 className="font-display text-[28px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3]">
          Self-Tests
        </h1>
        <p className="text-sm text-[#52606B] dark:text-[#A3B1BA]">
          Private, offline reflection quizzes to spot habits—not clinical diagnoses.
        </p>
      </div>

      <div className="space-y-3">
        {SELF_TESTS.map((test) => {
          const latest = quizHistory.find((r) => r.testId === test.id);
          return (
            <button
              key={test.id}
              type="button"
              onClick={() => startTest(test)}
              className="w-full rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 text-left space-y-2.5 hover:border-[#B9C5C4] dark:hover:border-[#3A4D4C] transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-[#687782] dark:text-[#85949F]">
                    {test.category} · {test.questions.length} questions · {test.estimatedMinutes} min
                  </p>
                  <h2 className="text-[15px] font-semibold text-[#172026] dark:text-[#ECF1F3] leading-snug">
                    {test.title}
                  </h2>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 text-[#687782] mt-1" />
              </div>
              <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
                {test.description}
              </p>
              {latest && (
                <div className="pt-2 border-t border-[#ECEFF2] dark:border-[#263138] flex items-center justify-between text-xs">
                  <span className="font-medium text-[#2F6F6D] dark:text-[#7EC1BE]">
                    Last result: {latest.level}
                  </span>
                  <span className="tabular-nums text-[#687782] dark:text-[#85949F]">
                    {latest.overallPercent}/100
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Past Results History */}
      {quizHistory.length > 0 && (
        <section className="space-y-2.5 pt-2">
          <h2 className="text-sm font-semibold text-[#52606B] dark:text-[#A3B1BA] px-1">
            Recent history
          </h2>
          <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] divide-y divide-[#ECEFF2] dark:divide-[#263138]">
            {quizHistory.slice(0, 6).map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => setViewedResult(record)}
                className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1D272D] first:rounded-t-2xl last:rounded-b-2xl transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ClipboardCheck className="w-4 h-4 text-[#2F6F6D] dark:text-[#7EC1BE] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3] truncate">
                      {record.testTitle}
                    </p>
                    <p className="text-xs text-[#687782] dark:text-[#85949F]">
                      {record.level} · {new Date(record.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums text-[#2F6F6D] dark:text-[#7EC1BE] shrink-0">
                  {record.overallPercent}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
