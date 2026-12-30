import type { Payload } from 'payload';

import { addWithin, adjust, readCounter } from '@/lib/counters/counters';

const MICRO = 1_000_000;

/** Whole millionths of a dollar, so MongoDB adds integers and not floats. */
const toMicro = (usd: number) => Math.ceil(usd * MICRO);

const month = (now: Date) => now.toISOString().slice(0, 7);

const keyOf = (userId: string, now: Date) => `ai:${userId}:${month(now)}`;

/** A counter outlives its month by a little, then MongoDB deletes it. */
const expiry = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 2, 1));

export type Reservation = {
  settle: (actualUsd: number) => Promise<void>;
};

/**
 * Takes the most a call can cost BEFORE it is made, and gives back the rest
 * after. Checking first and adding later would let ten calls started together
 * all pass. Null when the budget has no room.
 */
export const reserve = async (
  payload: Payload,
  userId: string,
  { limitUsd, worstCaseUsd }: { limitUsd: number; worstCaseUsd: number }
): Promise<Reservation | null> => {
  const now = new Date();
  const key = keyOf(userId, now);
  const reserved = toMicro(worstCaseUsd);
  const taken = await addWithin(payload, key, {
    amount: reserved,
    expiresAt: expiry(now),
    limit: toMicro(limitUsd),
  });
  if (!taken) {
    return null;
  }
  return {
    settle: (actualUsd) => adjust(payload, key, toMicro(actualUsd) - reserved),
  };
};

/** What this account has spent this month, open reservations included. */
export const spentUsd = async (
  payload: Payload,
  userId: string
): Promise<number> =>
  (await readCounter(payload, keyOf(userId, new Date()))) / MICRO;
