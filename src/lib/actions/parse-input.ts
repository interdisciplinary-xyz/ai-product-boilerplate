import type { z } from 'zod';

import { Refusal } from '@/lib/errors/refusal';

/** The input, checked. Throws `INVALID_INPUT` naming the first bad field. */
export const parseInput = <T extends z.ZodType>(
  schema: T,
  input: unknown
): z.output<T> => {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    throw new Refusal('INVALID_INPUT', field ? String(field) : null);
  }
  return parsed.data;
};
