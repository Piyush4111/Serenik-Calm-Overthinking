import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const CRISIS_PATTERNS = [
  /\b(kill\s+myself|end\s+my\s+life|want\s+to\s+die|suicide|suicidal|self[\s-]?harm|hurt\s+myself|cutting\s+myself|no\s+reason\s+to\s+live|better\s+off\s+dead|overdose)\b/i,
];

function containsCrisisLanguage(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

const app = express();
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json({ limit: '100kb' }));

app.post('/api/reflect', async (req: Request, res: Response) => {
  try {
    const rawEntry = typeof req.body?.entry === 'string' ? req.body.entry.trim() : '';
    const moodContext = typeof req.body?.moodContext === 'string' ? req.body.moodContext.trim().slice(0, 120) : '';

    if (!rawEntry) {
      res.status(400).json({ error: 'Please write a short reflection before asking for a response.' });
      return;
    }

    const entry = rawEntry.slice(0, 3000);

    // Immediate deterministic safety check before invoking the model
    if (containsCrisisLanguage(entry)) {
      res.json({
        reply:
          "It sounds like you are carrying something really heavy right now, and you don't have to face it alone. Please pause here and reach out to someone who can support you in real time—a trusted person or a free, confidential crisis helpline.",
        questions: [],
        isCrisis: true,
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'The AI reflection service is not configured yet. Please check your GEMINI_API_KEY secret.',
      });
      return;
    }

    const systemInstruction = `You are a calm, compassionate CBT-inspired self-reflection guide inside a private wellness journaling app called Serenik: Calm Overthinking.

Strict rules:
- You are NOT a doctor, therapist, or diagnostic tool. Never diagnose, label conditions clinically, prescribe, or give medical advice.
- Keep your tone warm, grounded, unhurried, and completely free of clichés or toxic positivity.
- Validate the user's feeling briefly in 1–2 sentences without exaggerating.
- Offer 1–2 gentle CBT-inspired reframing or curiosity questions (in the "questions" array) to help them examine assumptions, notice nuance, or consider a small compassionate next step.
- Set "isCrisis" to true ONLY if the message expresses severe distress, hopelessness with intent, thoughts of self-harm, suicide, or immediate danger to self or others. When isCrisis is true, respond briefly and warmly encouraging immediate real-world crisis support and leave "questions" empty.
- Keep "reply" concise (2–4 sentences, under 75 words).`;

    const promptInput = moodContext
      ? `Current mood context: ${moodContext}\n\nJournal entry:\n${entry}`
      : `Journal entry:\n${entry}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'A calm, concise 2-4 sentence reflection validating feelings without diagnosing.',
            },
            questions: {
              type: 'array',
              items: { type: 'string' },
              description: '1 to 2 gentle CBT-inspired reframing questions. Empty array if isCrisis is true.',
            },
            isCrisis: {
              type: 'boolean',
              description: 'True only if the entry expresses self-harm, suicidal ideation, or immediate severe crisis.',
            },
          },
          required: ['reply', 'questions', 'isCrisis'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Received an empty response from the reflection service. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      reply?: string;
      questions?: string[];
      isCrisis?: boolean;
    };

    res.json({
      reply: typeof parsed.reply === 'string' ? parsed.reply : '',
      questions: Array.isArray(parsed.questions) ? parsed.questions.slice(0, 2) : [],
      isCrisis: Boolean(parsed.isCrisis),
    });
  } catch (err: unknown) {
    console.error('Error in /api/reflect:', err);
    const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
    const message =
      status === 429
        ? 'The reflection service is momentarily busy. Please wait a moment and try again.'
        : 'Unable to generate a reflection right now. Your journal entry is still safely saved on your device.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

app.post('/api/weekly-summary', async (req: Request, res: Response) => {
  try {
    const moods = Array.isArray(req.body?.moods) ? req.body.moods.slice(0, 50) : [];
    const journals = Array.isArray(req.body?.journals) ? req.body.journals.slice(0, 30) : [];

    if (moods.length === 0 && journals.length === 0) {
      res.status(400).json({ error: 'Add a few mood check-ins or journal entries this week to generate a summary.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'The weekly reflection service is not configured yet. Please check your GEMINI_API_KEY secret.',
      });
      return;
    }

    const sanitizedMoods = moods.map((m: Record<string, unknown>) => ({
      date: typeof m.date === 'string' ? m.date.slice(0, 20) : '',
      score: typeof m.score === 'number' ? m.score : 3,
      label: typeof m.label === 'string' ? m.label.slice(0, 20) : '',
      tags: Array.isArray(m.tags) ? m.tags.slice(0, 6).map((t) => String(t).slice(0, 24)) : [],
    }));

    const sanitizedJournals = journals.map((j: Record<string, unknown>) => ({
      date: typeof j.date === 'string' ? j.date.slice(0, 20) : '',
      mode: typeof j.mode === 'string' ? j.mode.slice(0, 20) : '',
      snippet: typeof j.snippet === 'string' ? j.snippet.slice(0, 180) : '',
    }));

    const systemInstruction = `You are a gentle, observant wellness reflection assistant inside the app Serenik: Calm Overthinking.
You receive the past 7 days of mood check-in summaries and brief journal snippets.
Strict rules:
- Never diagnose conditions, use clinical labels, or give medical advice.
- Keep language calm, grounded, concrete, and encouraging without exaggerated praise.
- Highlight 2 to 3 clear patterns based strictly on the provided tags, scores, and snippets.
- Offer one tiny, realistic self-care or reflection suggestion for the upcoming week.
- Keep "summary" to 2–3 concise sentences.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: JSON.stringify({ moods: sanitizedMoods, journals: sanitizedJournals }),
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string', description: '2-3 calm sentences summarizing the past 7 days.' },
            patterns: {
              type: 'array',
              items: { type: 'string' },
              description: '2-3 concise observations based on tags, scores, and journal themes.',
            },
            gentleSuggestion: {
              type: 'string',
              description: 'One small, practical suggestion for the coming week.',
            },
          },
          required: ['summary', 'patterns', 'gentleSuggestion'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Received an empty summary. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      patterns: Array.isArray(parsed.patterns) ? parsed.patterns.slice(0, 4) : [],
      gentleSuggestion: typeof parsed.gentleSuggestion === 'string' ? parsed.gentleSuggestion : '',
    });
  } catch (err: unknown) {
    console.error('Error in /api/weekly-summary:', err);
    res.status(500).json({ error: 'Unable to create your weekly summary right now. Please try again shortly.' });
  }
});

app.post('/api/generate-lesson', async (req: Request, res: Response) => {
  try {
    const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const focusContext =
      typeof req.body?.focusContext === 'string' ? req.body.focusContext.trim().slice(0, 160) : '';

    if (!rawTopic || rawTopic.length < 3) {
      res.status(400).json({ error: 'Please describe a topic or situation you want a lesson on.' });
      return;
    }

    const topic = rawTopic.slice(0, 280);

    if (containsCrisisLanguage(topic)) {
      res.json({
        isCrisis: true,
        lesson: null,
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'The custom lesson service is not configured yet. Please check your GEMINI_API_KEY secret.',
      });
      return;
    }

    const systemInstruction = `You are an educational CBT-inspired lesson writer inside a calm, private wellness app called Serenik: Calm Overthinking.
Create ONE concise, practical, bite-sized lesson tailored to the user's topic.

Strict rules:
- Educational self-reflection only. Never diagnose, prescribe, treat, or sound like clinical therapy.
- Tone: calm, grounded, respectful, warm, and completely free of clichés or toxic positivity.
- Keep "summary" to 2–3 clear, readable sentences (under 75 words).
- Keep "keyTakeaway" to 1 memorable sentence (under 22 words).
- Provide a concrete, relatable "example" (2–3 sentences).
- Provide a short, actionable "exercisePrompt" and a helpful "exercisePlaceholder" for a brief written reframe.`;

    const promptInput = focusContext
      ? `User focus areas: ${focusContext}\n\nRequested custom lesson topic:\n${topic}`
      : `Requested custom lesson topic:\n${topic}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short clear lesson title (3–7 words).' },
            shortTitle: { type: 'string', description: 'Very concise label (2–4 words).' },
            subtitle: { type: 'string', description: 'One concise sentence explaining what this lesson covers.' },
            category: { type: 'string', description: 'Simple 1–3 word theme like Thought Loops, Focus, Calm, or Boundaries.' },
            summary: { type: 'string', description: '2–3 sentence CBT-inspired concept summary.' },
            keyTakeaway: { type: 'string', description: 'One grounded takeaway sentence.' },
            example: { type: 'string', description: '2–3 sentence relatable everyday example.' },
            exercisePrompt: { type: 'string', description: 'Short interactive thought-reframe or reflection prompt.' },
            exercisePlaceholder: { type: 'string', description: 'Example starting phrase for the text area.' },
            isCrisis: { type: 'boolean', description: 'True only if the topic indicates self-harm, suicide, or acute crisis.' },
          },
          required: [
            'title',
            'shortTitle',
            'subtitle',
            'category',
            'summary',
            'keyTakeaway',
            'example',
            'exercisePrompt',
            'exercisePlaceholder',
            'isCrisis',
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Received an empty lesson response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (parsed.isCrisis === true) {
      res.json({ isCrisis: true, lesson: null });
      return;
    }

    res.json({
      isCrisis: false,
      lesson: {
        title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : topic.slice(0, 60),
        shortTitle:
          typeof parsed.shortTitle === 'string' && parsed.shortTitle.trim()
            ? parsed.shortTitle.trim()
            : 'Custom Lesson',
        subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle.trim() : '',
        category: typeof parsed.category === 'string' && parsed.category.trim() ? parsed.category.trim() : 'Custom Guide',
        summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
        keyTakeaway: typeof parsed.keyTakeaway === 'string' ? parsed.keyTakeaway.trim() : '',
        example: typeof parsed.example === 'string' ? parsed.example.trim() : '',
        exercisePrompt: typeof parsed.exercisePrompt === 'string' ? parsed.exercisePrompt.trim() : '',
        exercisePlaceholder:
          typeof parsed.exercisePlaceholder === 'string'
            ? parsed.exercisePlaceholder.trim()
            : 'Write a brief thought here...',
      },
    });
  } catch (err: unknown) {
    console.error('Error in /api/generate-lesson:', err);
    const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
    const message =
      status === 429
        ? 'The lesson generator is momentarily busy. Please wait a moment and try again.'
        : 'Unable to generate your custom lesson right now. Your quota was not used.';
    res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serenik server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
