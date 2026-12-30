import { z } from 'zod';

export const NOTES = { max: 8000, min: 20 } as const;

export const createBriefSchema = z.object({
  notes: z.string().trim().min(NOTES.min).max(NOTES.max),
});

export const deleteBriefSchema = z.object({ id: z.string() });

/** What the model must answer. The descriptions are part of the prompt. */
export const briefContentSchema = z.object({
  title: z.string().describe('A specific title of at most ten words'),
  summary: z.string().describe('Two or three sentences a stranger understands'),
  problem: z.string().describe('The problem, for whom, and what it costs them'),
  audience: z
    .string()
    .describe('Who this is for, as narrowly as the notes allow'),
  goals: z
    .array(z.string())
    .describe('Outcomes that can be checked, at most five'),
  risks: z
    .array(z.string())
    .describe('What could make this fail, at most five'),
  openQuestions: z
    .array(z.string())
    .describe('What the notes leave unanswered, at most seven'),
  nextSteps: z.array(z.string()).describe('Concrete actions, at most five'),
});

export type BriefContent = z.infer<typeof briefContentSchema>;

type BriefSummary = {
  createdAt: string;
  id: string;
  summary: string;
  title: string;
};

export type BriefPage = {
  items: BriefSummary[];
  /** Pass it back to get the next page. Null on the last one. */
  next: string | null;
};
