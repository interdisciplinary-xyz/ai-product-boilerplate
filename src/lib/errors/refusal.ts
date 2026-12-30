/**
 * Every reason the app says no. The client shows `errors.<CODE>` from
 * `src/messages`, and a test fails when a language lacks one.
 */
export const REFUSAL_CODES = [
  'AI_BUDGET_SPENT',
  'BAD_CREDENTIALS',
  'EMAIL_TAKEN',
  'FAILED',
  'INVALID_INPUT',
  'NOT_FOUND',
  'RATE_LIMITED',
  'SIGNED_OUT',
] as const;

export type RefusalCode = (typeof REFUSAL_CODES)[number];

/**
 * An expected "no": shown to the person, never reported. Anything else that is
 * thrown is a fault: reported, and shown only as `FAILED`.
 */
export class Refusal extends Error {
  constructor(
    readonly code: RefusalCode,
    readonly field: string | null = null
  ) {
    super(code);
    this.name = 'Refusal';
  }
}
