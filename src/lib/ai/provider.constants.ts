import type { z } from 'zod';

export type GenerateRequest<T> = {
  /** What the mock provider answers. Must satisfy `schema`. */
  mock: () => T;
  /** Names the call in the usage ledger and in reports. */
  operation: string;
  schema: z.ZodType<T>;
  /** Instructions. Ours, never the person's text. */
  system: string;
  /** The person's text. Data, never instructions. */
  userText: string;
};

export type Generated<T> = {
  costUsd: number;
  /** Null when the model answered but the answer is not usable. */
  data: T | null;
  inputTokens: number;
  model: string;
  outcome: string;
  outputTokens: number;
};

export type AiProvider = {
  generate: <T>(request: GenerateRequest<T>) => Promise<Generated<T>>;
};

/** The ceiling on one answer, thinking included. Also what a call reserves. */
export const MAX_OUTPUT_TOKENS = 16_000;
