import { WeeklySummaryResult } from '../types/wellness';

/**
 * Easily swap this base URL to your hosted serverless proxy before App Store / CapacitorJS submission.
 * Example: VITE_AI_API_BASE_URL=https://api.serenik.app
 */
const AI_API_BASE_URL = (import.meta.env.VITE_AI_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';

export interface ReflectionResponse {
  reply: string;
  questions: string[];
  isCrisis: boolean;
}

export async function requestJournalReflection(
  entry: string,
  moodContext?: string
): Promise<ReflectionResponse> {
  const response = await fetch(`${AI_API_BASE_URL}/api/reflect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entry, moodContext }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : 'Unable to reach the reflection service right now.'
    );
  }

  return {
    reply: typeof data?.reply === 'string' ? data.reply : '',
    questions: Array.isArray(data?.questions) ? data.questions : [],
    isCrisis: Boolean(data?.isCrisis),
  };
}

export interface WeeklySummaryPayload {
  moods: Array<{ date: string; score: number; label: string; tags: string[] }>;
  journals: Array<{ date: string; mode: string; snippet: string }>;
}

export async function requestWeeklySummary(
  payload: WeeklySummaryPayload
): Promise<Omit<WeeklySummaryResult, 'generatedAt'>> {
  const response = await fetch(`${AI_API_BASE_URL}/api/weekly-summary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : 'Unable to generate your weekly reflection right now.'
    );
  }

  return {
    summary: typeof data?.summary === 'string' ? data.summary : '',
    patterns: Array.isArray(data?.patterns) ? data.patterns : [],
    gentleSuggestion: typeof data?.gentleSuggestion === 'string' ? data.gentleSuggestion : '',
  };
}

export interface GeneratedLessonPayload {
  title: string;
  shortTitle: string;
  subtitle: string;
  category: string;
  summary: string;
  keyTakeaway: string;
  example: string;
  exercisePrompt: string;
  exercisePlaceholder: string;
}

export interface GenerateLessonResponse {
  isCrisis: boolean;
  lesson: GeneratedLessonPayload | null;
}

export async function requestCustomLesson(
  topic: string,
  focusContext?: string
): Promise<GenerateLessonResponse> {
  const response = await fetch(`${AI_API_BASE_URL}/api/generate-lesson`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, focusContext }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data?.error === 'string'
        ? data.error
        : 'Unable to generate your custom lesson right now. Your quota was not used.'
    );
  }

  return {
    isCrisis: Boolean(data?.isCrisis),
    lesson: data?.lesson ?? null,
  };
}
