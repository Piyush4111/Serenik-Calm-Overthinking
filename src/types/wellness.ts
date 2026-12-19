export type TabId = 'today' | 'tests' | 'courses' | 'journal' | 'insights';

export type ThemeMode = 'light' | 'dark';

export type MoodScore = 1 | 2 | 3 | 4 | 5;

export type MoodTag = 'Work' | 'Sleep' | 'Social' | 'Health' | 'Rumination' | 'Focus';

export interface MoodEntry {
  id: string;
  score: MoodScore;
  label: string;
  tags: MoodTag[];
  note: string;
  createdAt: string; // ISO string
}

export interface FocusAreaOption {
  id: string;
  title: string;
  subtitle: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  subscale: string;
  reverseScored?: boolean;
  weight?: number;
}

export interface QuizResultBand {
  minPercent: number;
  maxPercent: number;
  level: string;
  summary: string;
  nextStep: string;
}

export interface SelfTest {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  estimatedMinutes: number;
  category: string;
  questions: QuizQuestion[];
  resultBands: QuizResultBand[];
  subscaleLabels: Record<string, string>;
}

export interface QuizSubscaleScore {
  key: string;
  label: string;
  percent: number;
}

export interface QuizResultRecord {
  id: string;
  testId: string;
  testTitle: string;
  completedAt: string;
  overallPercent: number;
  level: string;
  summary: string;
  nextStep: string;
  subscales: QuizSubscaleScore[];
}

export interface CourseLessonExercise {
  type: 'text' | 'checklist';
  prompt: string;
  placeholder?: string;
  steps?: string[];
}

export interface CourseLesson {
  id: string;
  title: string;
  readTimeMinutes: number;
  summary: string;
  keyTakeaway: string;
  example: string;
  exercise: CourseLessonExercise;
}

export type SubscriptionTier = 'trial' | 'paid';

export interface CustomLessonUsageState {
  trialCustomLessonsUsed: number; // capped at 1
  weeklyCustomLessonsUsed: number; // capped at 5 per week
  weekResetDate: string; // ISO timestamp for next Monday 00:00 local time
}

export interface GuidedCourse {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  estimatedMinutes: number;
  lessons: CourseLesson[];
  isCustom?: boolean;
  createdAt?: string;
}

export interface LessonProgressRecord {
  completed: boolean;
  completedAt?: string;
  responseText?: string;
  checkedSteps?: number[];
}

export interface ThoughtRecordFields {
  situation: string;
  automaticThought: string;
  emotionName: string;
  emotionIntensity: number; // 0-10
  balancedReframe: string;
}

export interface JournalEntry {
  id: string;
  mode: 'free' | 'thought-record' | 'ai-coach';
  title: string;
  body: string;
  createdAt: string;
  thoughtRecord?: ThoughtRecordFields;
  aiReply?: string;
  aiQuestions?: string[];
  aiIsCrisis?: boolean;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // "HH:MM"
  frequency: 'daily' | 'weekdays';
}

export interface WeeklySummaryResult {
  summary: string;
  patterns: string[];
  gentleSuggestion: string;
  generatedAt: string;
}

export interface WellnessDataSnapshot {
  onboardingComplete: boolean;
  focusAreas: string[];
  moodLogs: MoodEntry[];
  favoriteAffirmationIds: string[];
  quizHistory: QuizResultRecord[];
  courseProgress: Record<string, LessonProgressRecord>;
  customCourses: GuidedCourse[];
  journalEntries: JournalEntry[];
  reminderSettings: ReminderSettings;
  weeklySummary: WeeklySummaryResult | null;
  theme: ThemeMode;
}
