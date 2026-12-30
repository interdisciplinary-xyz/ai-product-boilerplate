import { createHash } from 'node:crypto';

import type { Payload } from 'payload';

import { Refusal } from '@/lib/errors/refusal';

import { increment } from './counters';

const MINUTE = 60_000;

/** Every limit in the app, in one place. */
export const LIMITS = {
  /** Model calls. The budget limits the money, this limits the pace. */
  aiCall: { max: 20, windowMs: 60 * MINUTE },
  signIn: { max: 20, windowMs: 15 * MINUTE },
  signUp: { max: 20, windowMs: 60 * MINUTE },
  /** Any other write by a signed-in account. */
  write: { max: 200, windowMs: 60 * MINUTE },
} as const;

export type LimitName = keyof typeof LIMITS;

/** Counts this call and throws `RATE_LIMITED` once there were too many. */
export const enforceLimit = async (
  payload: Payload,
  name: LimitName,
  who: string
): Promise<void> => {
  const { max, windowMs } = LIMITS[name];
  const window = Math.floor(Date.now() / windowMs);
  // Hashed: `who` can be an IP address, which is personal data.
  const id = createHash('sha256').update(who).digest('hex').slice(0, 32);
  const count = await increment(
    payload,
    `limit:${name}:${id}:${window}`,
    new Date((window + 2) * windowMs)
  );
  if (count > max) {
    throw new Refusal('RATE_LIMITED');
  }
};
