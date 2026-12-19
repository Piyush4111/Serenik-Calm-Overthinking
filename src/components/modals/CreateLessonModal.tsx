import { useState } from 'react';
import { AlertCircle, CalendarClock, Loader2, Lock, Plus, X } from 'lucide-react';
import { requestCustomLesson } from '../../services/aiService';
import { GuidedCourse, SubscriptionTier } from '../../types/wellness';

interface CreateLessonModalProps {
  open: boolean;
  onClose: () => void;
  subscriptionTier: SubscriptionTier;
  remainingCustomLessons: number;
  maxCustomLessons: number;
  canGenerateCustomLesson: boolean;
  quotaStatusText: string;
  nextResetLabel: string;
  focusAreas: string[];
  onLessonCreated: (course: GuidedCourse) => void;
  onOpenPaywall: () => void;
  onCrisisDetected: () => void;
}

const TOPIC_SUGGESTIONS = [
  'Sunday evening work dread',
  'Overthinking short text replies',
  'Starting an overwhelming project',
  'Saying no to extra favors calmly',
];

export function CreateLessonModal({
  open,
  onClose,
  subscriptionTier,
  remainingCustomLessons,
  canGenerateCustomLesson,
  quotaStatusText,
  nextResetLabel,
  focusAreas,
  onLessonCreated,
  onOpenPaywall,
  onCrisisDetected,
}: CreateLessonModalProps) {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const isTrial = subscriptionTier === 'trial';
  const isLocked = !canGenerateCustomLesson;

  const handleClose = () => {
    if (isGenerating) return;
    setError(null);
    onClose();
  };

  const handleGenerate = async () => {
    if (isLocked || !topic.trim() || isGenerating) return;
    setError(null);
    setIsGenerating(true);

    try {
      const response = await requestCustomLesson(
        topic.trim(),
        focusAreas.length > 0 ? focusAreas.join(', ') : undefined
      );

      if (response.isCrisis) {
        onClose();
        onCrisisDetected();
        return;
      }

      if (!response.lesson) {
        throw new Error('Could not build the lesson from that response. Your quota was not used.');
      }

      const nowIso = new Date().toISOString();
      const courseId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const lessonId = `${courseId}-l1`;
      const payload = response.lesson;

      const newCourse: GuidedCourse = {
        id: courseId,
        title: payload.title,
        shortTitle: payload.shortTitle,
        subtitle: payload.subtitle || topic.trim(),
        category: payload.category || 'Custom Guide',
        estimatedMinutes: 4,
        isCustom: true,
        createdAt: nowIso,
        lessons: [
          {
            id: lessonId,
            title: payload.title,
            readTimeMinutes: 4,
            summary: payload.summary,
            keyTakeaway: payload.keyTakeaway,
            example: payload.example,
            exercise: {
              type: 'text',
              prompt: payload.exercisePrompt,
              placeholder: payload.exercisePlaceholder,
            },
          },
        ],
      };

      setTopic('');
      onLessonCreated(newCourse);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate your custom lesson right now. Your quota was not used.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-lesson-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-[#FFFFFF] dark:bg-[#171F24] border-t border-[#E5E8EC] dark:border-[#263138] animate-sheet-up pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with exact remaining quota */}
        <div className="sticky top-0 z-10 bg-[#FFFFFF]/95 dark:bg-[#171F24]/95 backdrop-blur-md px-5 pt-3 pb-3.5 border-b border-[#E5E8EC] dark:border-[#263138]">
          <div className="w-10 h-1 bg-[#D2D8DE] dark:bg-[#36434C] rounded-full mx-auto mb-3" />
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <h2
                id="create-lesson-title"
                className="font-display text-xl font-medium text-[#172026] dark:text-[#ECF1F3]"
              >
                Create Custom Lesson
              </h2>
              <p
                className={`text-xs font-medium tabular-nums leading-snug ${
                  isLocked
                    ? 'text-[#8C3831] dark:text-[#F0BDB7]'
                    : 'text-[#2F6F6D] dark:text-[#7EC1BE]'
                }`}
              >
                {quotaStatusText}
              </p>
              {!isTrial && (
                <p className="text-[11px] text-[#687782] dark:text-[#85949F] tabular-nums">
                  Next reset: {nextResetLabel}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close create custom lesson"
              className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-full text-[#52606B] dark:text-[#A3B1BA] hover:bg-[#F1F3F5] dark:hover:bg-[#222C33] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {/* Locked state notice */}
          {isLocked && isTrial && (
            <div className="rounded-2xl border border-[#DCE5E4] dark:border-[#2A3D3C] bg-[#F4F8F7] dark:bg-[#13201F] p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#2F6F6D] dark:text-[#7EC1BE] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">
                    Trial custom lesson used
                  </p>
                  <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
                    Your free trial includes 1 custom lesson total. Continue with a paid subscription to unlock 5 new custom lessons every week. Saved custom lessons remain readable anytime.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPaywall();
                }}
                className="w-full min-h-[46px] rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Continue with Serenik Plus
              </button>
            </div>
          )}

          {isLocked && !isTrial && (
            <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] p-4 flex items-start gap-3">
              <CalendarClock className="w-4 h-4 text-[#2F6F6D] dark:text-[#7EC1BE] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3]">
                  Weekly limit reached
                </p>
                <p className="text-xs text-[#52606B] dark:text-[#A3B1BA] leading-relaxed">
                  You have used all 5 custom lessons for this week. Your allowance resets on{' '}
                  <span className="font-semibold text-[#172026] dark:text-[#ECF1F3]">
                    {nextResetLabel}
                  </span>
                  . You can still re-read every saved custom lesson anytime.
                </p>
              </div>
            </div>
          )}

          {/* Topic Input */}
          <div className={`space-y-3 ${isLocked ? 'opacity-60' : ''}`}>
            <label
              htmlFor="custom-lesson-topic"
              className="block text-sm font-medium text-[#172026] dark:text-[#ECF1F3]"
            >
              What pattern or situation would you like a lesson on?
            </label>
            <textarea
              id="custom-lesson-topic"
              rows={3}
              maxLength={280}
              disabled={isLocked || isGenerating}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Feeling tense before Monday meetings and rehearsing answers all weekend..."
              className="w-full p-3.5 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D] dark:focus:border-[#5AA6A3] resize-none leading-relaxed disabled:cursor-not-allowed"
            />

            {!isLocked && (
              <div className="space-y-2">
                <p className="text-xs text-[#687782] dark:text-[#85949F]">Quick ideas</p>
                <div className="flex flex-wrap gap-2">
                  {TOPIC_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setTopic(suggestion)}
                      className="min-h-[38px] px-3 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-xs font-medium text-[#52606B] dark:text-[#A3B1BA] hover:text-[#172026] dark:hover:text-[#ECF1F3] transition-colors cursor-pointer text-left"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-[#EBCBC6] dark:border-[#53342F] bg-[#FBF2F0] dark:bg-[#2C1E1C] p-3 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#8C3831] dark:text-[#F0BDB7] shrink-0 mt-0.5" />
              <p className="text-xs text-[#7A322C] dark:text-[#F0BDB7] leading-relaxed">{error}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={isLocked || topic.trim().length < 3 || isGenerating}
              onClick={handleGenerate}
              className="w-full min-h-[52px] rounded-2xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:bg-[#C6D1D1] dark:disabled:bg-[#243131] disabled:text-[#5B6B6B] dark:disabled:text-[#7E9090] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating your lesson...</span>
                </>
              ) : isLocked ? (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Generate Lesson (0 remaining)</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>
                    Generate Lesson ({remainingCustomLessons} left)
                  </span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-[#687782] dark:text-[#85949F]">
              Saved permanently on your device for offline reading. Educational only—not therapy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
