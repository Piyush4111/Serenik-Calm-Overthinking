import { useCallback, useEffect, useState } from 'react';
import {
  GuidedCourse,
  JournalEntry,
  LessonProgressRecord,
  MoodEntry,
  MoodScore,
  MoodTag,
  QuizResultRecord,
  ReminderSettings,
  ThemeMode,
  WeeklySummaryResult,
  WellnessDataSnapshot,
} from '../types/wellness';

const KEYS = {
  onboardingComplete: 'onboarding_complete',
  theme: 'stillmind_theme',
  focusAreas: 'stillmind_focus_areas',
  moodLogs: 'stillmind_mood_logs',
  favorites: 'stillmind_favorite_affirmations',
  quizHistory: 'stillmind_quiz_history',
  courseProgress: 'stillmind_course_progress',
  customCourses: 'stillmind_custom_courses',
  journalEntries: 'stillmind_journal_entries',
  reminders: 'stillmind_reminders',
  weeklySummary: 'stillmind_weekly_summary',
} as const;

const DEFAULT_REMINDERS: ReminderSettings = {
  enabled: false,
  time: '20:30',
  frequency: 'daily',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private mode failure
  }
}

function readInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(KEYS.theme);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export const MOOD_OPTIONS: Array<{ score: MoodScore; label: string; short: string; color: string; darkColor: string }> = [
  { score: 1, label: 'Awful', short: 'Awful', color: '#B85C54', darkColor: '#D97B73' },
  { score: 2, label: 'Low', short: 'Low', color: '#C27E4F', darkColor: '#DCA070' },
  { score: 3, label: 'Okay', short: 'Okay', color: '#6E7D87', darkColor: '#98A8B3' },
  { score: 4, label: 'Good', short: 'Good', color: '#458074', darkColor: '#72B0A2' },
  { score: 5, label: 'Great', short: 'Great', color: '#2F6F6D', darkColor: '#5AA6A3' },
];

export const MOOD_TAGS: MoodTag[] = ['Work', 'Sleep', 'Social', 'Health', 'Rumination', 'Focus'];

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useWellnessStore() {
  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => {
    try {
      return localStorage.getItem(KEYS.onboardingComplete) === 'true';
    } catch {
      return false;
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [focusAreas, setFocusAreas] = useState<string[]>(() => readJSON<string[]>(KEYS.focusAreas, []));
  const [moodLogs, setMoodLogs] = useState<MoodEntry[]>(() => readJSON<MoodEntry[]>(KEYS.moodLogs, []));
  const [favoriteAffirmationIds, setFavoriteAffirmationIds] = useState<string[]>(() =>
    readJSON<string[]>(KEYS.favorites, [])
  );
  const [quizHistory, setQuizHistory] = useState<QuizResultRecord[]>(() =>
    readJSON<QuizResultRecord[]>(KEYS.quizHistory, [])
  );
  const [courseProgress, setCourseProgress] = useState<Record<string, LessonProgressRecord>>(() =>
    readJSON<Record<string, LessonProgressRecord>>(KEYS.courseProgress, {})
  );
  const [customCourses, setCustomCourses] = useState<GuidedCourse[]>(() =>
    readJSON<GuidedCourse[]>(KEYS.customCourses, [])
  );
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    readJSON<JournalEntry[]>(KEYS.journalEntries, [])
  );
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(() =>
    readJSON<ReminderSettings>(KEYS.reminders, DEFAULT_REMINDERS)
  );
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummaryResult | null>(() =>
    readJSON<WeeklySummaryResult | null>(KEYS.weeklySummary, null)
  );

  // Keep DOM .dark class synchronized with theme state
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const completeOnboarding = useCallback((selectedFocusAreas: string[]) => {
    setFocusAreas(selectedFocusAreas);
    setOnboardingComplete(true);
    writeJSON(KEYS.focusAreas, selectedFocusAreas);
    try {
      localStorage.setItem(KEYS.onboardingComplete, 'true');
    } catch {
      // Ignore storage error
    }
  }, []);

  const addMoodEntry = useCallback((score: MoodScore, tags: MoodTag[], note: string) => {
    const moodMeta = MOOD_OPTIONS.find((m) => m.score === score) ?? MOOD_OPTIONS[2];
    const next: MoodEntry = {
      id: makeId('mood'),
      score,
      label: moodMeta.label,
      tags,
      note: note.trim(),
      createdAt: new Date().toISOString(),
    };
    setMoodLogs((prev) => {
      const updated = [next, ...prev];
      writeJSON(KEYS.moodLogs, updated);
      return updated;
    });
    return next;
  }, []);

  const deleteMoodEntry = useCallback((id: string) => {
    setMoodLogs((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      writeJSON(KEYS.moodLogs, updated);
      return updated;
    });
  }, []);

  const toggleFavoriteAffirmation = useCallback((id: string) => {
    setFavoriteAffirmationIds((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      writeJSON(KEYS.favorites, updated);
      return updated;
    });
  }, []);

  const saveQuizResult = useCallback((result: Omit<QuizResultRecord, 'id' | 'completedAt'>) => {
    const record: QuizResultRecord = {
      ...result,
      id: makeId('quiz'),
      completedAt: new Date().toISOString(),
    };
    setQuizHistory((prev) => {
      const updated = [record, ...prev];
      writeJSON(KEYS.quizHistory, updated);
      return updated;
    });
    return record;
  }, []);

  const updateLessonProgress = useCallback(
    (lessonId: string, patch: Partial<LessonProgressRecord>) => {
      setCourseProgress((prev) => {
        const current = prev[lessonId] ?? { completed: false };
        const merged: LessonProgressRecord = {
          ...current,
          ...patch,
          completedAt:
            patch.completed === true
              ? new Date().toISOString()
              : patch.completed === false
              ? undefined
              : current.completedAt,
        };
        const updated = { ...prev, [lessonId]: merged };
        writeJSON(KEYS.courseProgress, updated);
        return updated;
      });
    },
    []
  );

  const addCustomCourse = useCallback((course: GuidedCourse) => {
    setCustomCourses((prev) => {
      const updated = [course, ...prev];
      writeJSON(KEYS.customCourses, updated);
      return updated;
    });
    return course;
  }, []);

  const deleteCustomCourse = useCallback((courseId: string) => {
    setCustomCourses((prev) => {
      const updated = prev.filter((item) => item.id !== courseId);
      writeJSON(KEYS.customCourses, updated);
      return updated;
    });
  }, []);

  const addJournalEntry = useCallback((entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    const record: JournalEntry = {
      ...entry,
      id: makeId('journal'),
      createdAt: new Date().toISOString(),
    };
    setJournalEntries((prev) => {
      const updated = [record, ...prev];
      writeJSON(KEYS.journalEntries, updated);
      return updated;
    });
    return record;
  }, []);

  const deleteJournalEntry = useCallback((id: string) => {
    setJournalEntries((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      writeJSON(KEYS.journalEntries, updated);
      return updated;
    });
  }, []);

  const updateReminderSettings = useCallback((next: ReminderSettings) => {
    setReminderSettings(next);
    writeJSON(KEYS.reminders, next);
  }, []);

  const saveWeeklySummary = useCallback((summary: Omit<WeeklySummaryResult, 'generatedAt'>) => {
    const record: WeeklySummaryResult = {
      ...summary,
      generatedAt: new Date().toISOString(),
    };
    setWeeklySummary(record);
    writeJSON(KEYS.weeklySummary, record);
    return record;
  }, []);

  const exportAllData = useCallback((): WellnessDataSnapshot => {
    return {
      onboardingComplete,
      focusAreas,
      moodLogs,
      favoriteAffirmationIds,
      quizHistory,
      courseProgress,
      customCourses,
      journalEntries,
      reminderSettings,
      weeklySummary,
      theme,
    };
  }, [
    onboardingComplete,
    focusAreas,
    moodLogs,
    favoriteAffirmationIds,
    quizHistory,
    courseProgress,
    customCourses,
    journalEntries,
    reminderSettings,
    weeklySummary,
    theme,
  ]);

  const deleteAllLocalData = useCallback(() => {
    Object.values(KEYS).forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore error
      }
    });
    setOnboardingComplete(false);
    setFocusAreas([]);
    setMoodLogs([]);
    setFavoriteAffirmationIds([]);
    setQuizHistory([]);
    setCourseProgress({});
    setCustomCourses([]);
    setJournalEntries([]);
    setReminderSettings(DEFAULT_REMINDERS);
    setWeeklySummary(null);
  }, []);

  return {
    onboardingComplete,
    theme,
    focusAreas,
    moodLogs,
    favoriteAffirmationIds,
    quizHistory,
    courseProgress,
    customCourses,
    journalEntries,
    reminderSettings,
    weeklySummary,
    toggleTheme,
    completeOnboarding,
    addMoodEntry,
    deleteMoodEntry,
    toggleFavoriteAffirmation,
    saveQuizResult,
    updateLessonProgress,
    addCustomCourse,
    deleteCustomCourse,
    addJournalEntry,
    deleteJournalEntry,
    updateReminderSettings,
    saveWeeklySummary,
    exportAllData,
    deleteAllLocalData,
  };
}
