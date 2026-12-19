import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Loader2,
  MessageSquare,
  Search,
  Trash2,
} from 'lucide-react';
import { requestJournalReflection } from '../../services/aiService';
import { JournalEntry, MoodEntry } from '../../types/wellness';

interface JournalTabProps {
  entries: JournalEntry[];
  latestMood: MoodEntry | null;
  onAddEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onDeleteEntry: (id: string) => void;
  onCrisisDetected: () => void;
}

type EditorMode = 'free' | 'thought-record' | 'ai-coach';
type HistoryFilter = 'all' | EditorMode;

function formatGroupDate(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

const MODE_LABELS: Record<EditorMode, string> = {
  free: 'Free write',
  'thought-record': 'Thought record',
  'ai-coach': 'AI coach',
};

export function JournalTab({
  entries,
  latestMood,
  onAddEntry,
  onDeleteEntry,
  onCrisisDetected,
}: JournalTabProps) {
  const [mode, setMode] = useState<EditorMode>('free');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  // Thought record fields
  const [situation, setSituation] = useState('');
  const [automaticThought, setAutomaticThought] = useState('');
  const [emotionName, setEmotionName] = useState('');
  const [emotionIntensity, setEmotionIntensity] = useState<number>(6);
  const [balancedReframe, setBalancedReframe] = useState('');

  // AI coach state
  const [isReflecting, setIsReflecting] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [latestAiPreview, setLatestAiPreview] = useState<{
    reply: string;
    questions: string[];
    isCrisis: boolean;
  } | null>(null);

  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');

  const flashSaved = (msg: string) => {
    setSavedFeedback(msg);
    window.setTimeout(() => setSavedFeedback(null), 2800);
  };

  const resetFreeFields = () => {
    setTitle('');
    setBody('');
  };

  const resetThoughtFields = () => {
    setSituation('');
    setAutomaticThought('');
    setEmotionName('');
    setEmotionIntensity(6);
    setBalancedReframe('');
  };

  const handleSaveFreeWrite = () => {
    if (!body.trim()) return;
    onAddEntry({
      mode: 'free',
      title: title.trim() || 'Untitled reflection',
      body: body.trim(),
    });
    resetFreeFields();
    flashSaved('Entry saved on your device.');
  };

  const handleSaveThoughtRecord = () => {
    if (!situation.trim() && !automaticThought.trim()) return;
    const summaryBody = [
      situation.trim() && `Situation: ${situation.trim()}`,
      automaticThought.trim() && `Thought: ${automaticThought.trim()}`,
      emotionName.trim() && `Emotion: ${emotionName.trim()} (${emotionIntensity}/10)`,
      balancedReframe.trim() && `Balanced view: ${balancedReframe.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    onAddEntry({
      mode: 'thought-record',
      title: emotionName.trim() ? `Thought record · ${emotionName.trim()}` : 'CBT Thought Record',
      body: summaryBody,
      thoughtRecord: {
        situation: situation.trim(),
        automaticThought: automaticThought.trim(),
        emotionName: emotionName.trim(),
        emotionIntensity,
        balancedReframe: balancedReframe.trim(),
      },
    });
    resetThoughtFields();
    flashSaved('Thought record saved.');
  };

  const handleAskAiCoach = async () => {
    if (!body.trim() || isReflecting) return;
    setAiError(null);
    setIsReflecting(true);
    setLatestAiPreview(null);

    const moodContext = latestMood
      ? `${latestMood.label}${latestMood.tags.length ? ` (${latestMood.tags.join(', ')})` : ''}`
      : undefined;

    try {
      const response = await requestJournalReflection(body.trim(), moodContext);
      setLatestAiPreview(response);

      onAddEntry({
        mode: 'ai-coach',
        title: title.trim() || 'AI Reflection Session',
        body: body.trim(),
        aiReply: response.reply,
        aiQuestions: response.questions,
        aiIsCrisis: response.isCrisis,
      });

      resetFreeFields();
      flashSaved('Entry and reflection saved.');

      if (response.isCrisis) {
        onCrisisDetected();
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Unable to reach the reflection service right now.'
      );
    } finally {
      setIsReflecting(false);
    }
  };

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = entries.filter((entry) => {
      if (historyFilter !== 'all' && entry.mode !== historyFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.body.toLowerCase().includes(q) ||
        (entry.aiReply ?? '').toLowerCase().includes(q)
      );
    });

    const groups: Array<{ dateLabel: string; items: JournalEntry[] }> = [];
    for (const item of filtered) {
      const label = formatGroupDate(item.createdAt);
      const existing = groups.find((g) => g.dateLabel === label);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.push({ dateLabel: label, items: [item] });
      }
    }
    return groups;
  }, [entries, searchQuery, historyFilter]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="pt-1 space-y-1">
        <h1 className="font-display text-[28px] leading-tight font-medium text-[#172026] dark:text-[#ECF1F3]">
          Journal
        </h1>
        <p className="text-sm text-[#52606B] dark:text-[#A3B1BA]">
          Write privately, reframe a tough thought, or invite gentle reflection.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#EAECEF] dark:bg-[#171F24] border border-[#E5E8EC] dark:border-[#263138]">
        {(
          [
            { id: 'free', label: 'Free Write' },
            { id: 'thought-record', label: 'Thought Record' },
            { id: 'ai-coach', label: 'AI Coach' },
          ] as Array<{ id: EditorMode; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setMode(tab.id);
              setAiError(null);
            }}
            className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              mode === tab.id
                ? 'bg-[#FFFFFF] dark:bg-[#243138] text-[#172026] dark:text-[#ECF1F3]'
                : 'text-[#52606B] dark:text-[#A3B1BA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Editor Card */}
      <section className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-4">
        {savedFeedback && (
          <div className="flex items-center gap-2 text-xs font-medium text-[#2F6F6D] dark:text-[#7EC1BE] bg-[#E7F1F0] dark:bg-[#1B3130] px-3 py-2 rounded-xl">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{savedFeedback}</span>
          </div>
        )}

        {(mode === 'free' || mode === 'ai-coach') && (
          <>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (optional)"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm font-medium text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D] dark:focus:border-[#5AA6A3]"
            />

            <textarea
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                mode === 'ai-coach'
                  ? 'Share what is on your mind. Ask for a gentle CBT-inspired perspective and 1–2 reframing questions...'
                  : 'Write freely about what happened today, how you feel, or what you want to let go of...'
              }
              className="w-full p-3.5 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D] dark:focus:border-[#5AA6A3] resize-none leading-relaxed"
            />

            {mode === 'ai-coach' && (
              <p className="text-xs text-[#687782] dark:text-[#85949F] leading-relaxed">
                Your note is sent only when you tap below to receive a calm, non-clinical reflection. For urgent support, use Crisis Helplines in Settings.
              </p>
            )}

            {aiError && (
              <div className="rounded-xl border border-[#EBCBC6] dark:border-[#53342F] bg-[#FBF2F0] dark:bg-[#2C1E1C] p-3 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-[#8C3831] dark:text-[#F0BDB7] shrink-0 mt-0.5" />
                <p className="text-xs text-[#7A322C] dark:text-[#F0BDB7] leading-relaxed">{aiError}</p>
              </div>
            )}

            {mode === 'free' ? (
              <button
                type="button"
                disabled={!body.trim()}
                onClick={handleSaveFreeWrite}
                className="w-full min-h-[48px] rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:bg-[#B7C7C6] dark:disabled:bg-[#263636] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Save entry
              </button>
            ) : (
              <button
                type="button"
                disabled={!body.trim() || isReflecting}
                onClick={handleAskAiCoach}
                className="w-full min-h-[48px] rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:bg-[#B7C7C6] dark:disabled:bg-[#263636] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {isReflecting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Reflecting...</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4" />
                    <span>Get AI Reflection</span>
                  </>
                )}
              </button>
            )}

            {mode === 'ai-coach' && latestAiPreview && (
              <div className="rounded-xl bg-[#F2F7F6] dark:bg-[#142322] border border-[#D4E2E0] dark:border-[#243C3B] p-4 space-y-3 animate-fade-in">
                <p className="text-xs font-semibold text-[#2F6F6D] dark:text-[#7EC1BE]">
                  Reflection response
                </p>
                <p className="text-sm leading-relaxed text-[#172026] dark:text-[#ECF1F3]">
                  {latestAiPreview.reply}
                </p>
                {latestAiPreview.questions.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-[#D4E2E0] dark:border-[#243C3B]">
                    <p className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                      Gentle questions to sit with:
                    </p>
                    <ul className="space-y-1.5">
                      {latestAiPreview.questions.map((q, idx) => (
                        <li key={idx} className="text-sm text-[#172026] dark:text-[#ECF1F3] leading-snug">
                          • {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {latestAiPreview.isCrisis && (
                  <button
                    type="button"
                    onClick={onCrisisDetected}
                    className="w-full min-h-[44px] rounded-xl bg-[#2F6F6D] text-white text-xs font-semibold cursor-pointer"
                  >
                    Open Crisis Helplines
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {mode === 'thought-record' && (
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                1. Situation (what happened?)
              </label>
              <textarea
                rows={2}
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="e.g., My message went unanswered all afternoon."
                className="w-full p-3 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] resize-none focus:outline-none focus:border-[#2F6F6D]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                2. Automatic thought
              </label>
              <textarea
                rows={2}
                value={automaticThought}
                onChange={(e) => setAutomaticThought(e.target.value)}
                placeholder="e.g., They must be upset with me."
                className="w-full p-3 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] resize-none focus:outline-none focus:border-[#2F6F6D]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                  3. Emotion & intensity ({emotionIntensity}/10)
                </label>
                <input
                  type="text"
                  value={emotionName}
                  onChange={(e) => setEmotionName(e.target.value)}
                  placeholder="e.g., Anxious, frustrated, uneasy"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D]"
                />
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={emotionIntensity}
                  onChange={(e) => setEmotionIntensity(Number(e.target.value))}
                  aria-label="Emotion intensity from 0 to 10"
                  className="w-full accent-[#2F6F6D] h-6 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-[#687782] dark:text-[#85949F] tabular-nums">
                  <span>0 · Mild</span>
                  <span>5 · Moderate</span>
                  <span>10 · Intense</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#52606B] dark:text-[#A3B1BA]">
                4. Balanced reframe
              </label>
              <textarea
                rows={2}
                value={balancedReframe}
                onChange={(e) => setBalancedReframe(e.target.value)}
                placeholder="e.g., They often have back-to-back meetings; silence doesn't confirm anger."
                className="w-full p-3 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#F7F8FA] dark:bg-[#11171B] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] resize-none focus:outline-none focus:border-[#2F6F6D]"
              />
            </div>

            <button
              type="button"
              disabled={!situation.trim() && !automaticThought.trim()}
              onClick={handleSaveThoughtRecord}
              className="w-full min-h-[48px] rounded-xl bg-[#2F6F6D] hover:bg-[#255A58] disabled:bg-[#B7C7C6] dark:disabled:bg-[#263636] text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Save thought record
            </button>
          </div>
        )}
      </section>

      {/* Search & Saved Entries */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-semibold text-[#52606B] dark:text-[#A3B1BA]">
            Past entries
          </h2>
          <span className="text-xs text-[#687782] dark:text-[#85949F] tabular-nums">
            {entries.length} total
          </span>
        </div>

        {entries.length > 0 && (
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#687782] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search entries..."
                className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] text-sm text-[#172026] dark:text-[#ECF1F3] placeholder:text-[#85949F] focus:outline-none focus:border-[#2F6F6D]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'free', label: 'Free write' },
                  { id: 'thought-record', label: 'Thought record' },
                  { id: 'ai-coach', label: 'AI coach' },
                ] as Array<{ id: HistoryFilter; label: string }>
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setHistoryFilter(filter.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    historyFilter === filter.id
                      ? 'bg-[#2F6F6D] border-[#2F6F6D] text-white'
                      : 'bg-[#FFFFFF] dark:bg-[#171F24] border-[#E5E8EC] dark:border-[#263138] text-[#52606B] dark:text-[#A3B1BA]'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D3DCE2] dark:border-[#2C3942] bg-[#FFFFFF]/60 dark:bg-[#171F24]/50 p-8 text-center space-y-2">
            <BookOpen className="w-6 h-6 text-[#687782] mx-auto" />
            <p className="text-sm font-medium text-[#172026] dark:text-[#ECF1F3]">
              Your journal is quiet for now
            </p>
            <p className="text-xs text-[#687782] dark:text-[#85949F]">
              Everything you write stays privately on this device.
            </p>
          </div>
        ) : filteredGroups.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-6 text-center">
            <p className="text-sm text-[#52606B] dark:text-[#A3B1BA]">
              No entries match your search or filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGroups.map((group) => (
              <div key={group.dateLabel} className="space-y-2">
                <p className="text-xs font-semibold text-[#687782] dark:text-[#85949F] px-1">
                  {group.dateLabel}
                </p>
                <div className="space-y-2.5">
                  {group.items.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-2xl border border-[#E5E8EC] dark:border-[#263138] bg-[#FFFFFF] dark:bg-[#171F24] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs text-[#687782] dark:text-[#85949F]">
                            {MODE_LABELS[entry.mode]} ·{' '}
                            {new Date(entry.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          <h3 className="text-sm font-semibold text-[#172026] dark:text-[#ECF1F3] mt-0.5">
                            {entry.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          aria-label={`Delete entry ${entry.title}`}
                          className="min-h-[44px] min-w-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-[#687782] hover:text-[#A4463F] hover:bg-[#FBF2F0] dark:hover:bg-[#2C1E1C] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-sm text-[#52606B] dark:text-[#A3B1BA] whitespace-pre-line leading-relaxed">
                        {entry.body}
                      </p>

                      {entry.aiReply && (
                        <div className="rounded-xl bg-[#F2F7F6] dark:bg-[#142322] p-3.5 space-y-2">
                          <p className="text-xs font-semibold text-[#2F6F6D] dark:text-[#7EC1BE]">
                            Reflection
                          </p>
                          <p className="text-xs text-[#172026] dark:text-[#ECF1F3] leading-relaxed">
                            {entry.aiReply}
                          </p>
                          {entry.aiQuestions && entry.aiQuestions.length > 0 && (
                            <ul className="space-y-1 pt-1 border-t border-[#DCE6E5] dark:border-[#243C3B]">
                              {entry.aiQuestions.map((q, idx) => (
                                <li key={idx} className="text-xs text-[#52606B] dark:text-[#A3B1BA]">
                                  • {q}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
