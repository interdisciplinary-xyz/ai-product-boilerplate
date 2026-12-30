import { z } from 'zod';

export const TITLE_MAX = 120;

export const create__Single__Schema = z.object({
  title: z.string().trim().min(1).max(TITLE_MAX),
});

export const delete__Single__Schema = z.object({ id: z.string() });

export type __Single__Item = { createdAt: string; id: string; title: string };
