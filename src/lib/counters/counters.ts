import type { MongooseAdapter } from '@payloadcms/db-mongodb';
import type { Payload } from 'payload';

type CounterDoc = { _id: string; expiresAt: Date; value: number };

const DUPLICATE_KEY = 11000;

/**
 * Atomic counters in the app's own MongoDB: rate limits and AI budgets. In
 * memory they would reset with every serverless instance, and two requests
 * could both pass a read-then-write check.
 *
 * The key is `_id`, which MongoDB keeps unique with no index to forget.
 */
const counters = (payload: Payload) =>
  (payload.db as unknown as MongooseAdapter).connection.collection<CounterDoc>(
    'counters'
  );

/** Adds one and returns the new count. */
export const increment = async (
  payload: Payload,
  key: string,
  expiresAt: Date
): Promise<number> => {
  const add = () =>
    counters(payload).findOneAndUpdate(
      { _id: key },
      { $inc: { value: 1 }, $setOnInsert: { expiresAt } },
      { returnDocument: 'after', upsert: true }
    );
  try {
    return (await add())?.value ?? 1;
  } catch (error) {
    // Two first requests at once: one inserts, the other finds it there.
    if ((error as { code?: number }).code === DUPLICATE_KEY) {
      return (await add())?.value ?? 1;
    }
    throw error;
  }
};

/** Adds `amount` only if the total stays within `limit`. False: nothing was added. */
export const addWithin = async (
  payload: Payload,
  key: string,
  {
    amount,
    expiresAt,
    limit,
  }: { amount: number; expiresAt: Date; limit: number }
): Promise<boolean> => {
  try {
    await counters(payload).updateOne(
      { _id: key },
      { $setOnInsert: { expiresAt, value: 0 } },
      { upsert: true }
    );
  } catch (error) {
    if ((error as { code?: number }).code !== DUPLICATE_KEY) {
      throw error;
    }
  }
  const added = await counters(payload).findOneAndUpdate(
    { _id: key, value: { $lte: limit - amount } },
    { $inc: { value: amount } }
  );
  return added !== null;
};

/** Corrects a counter by a known difference, up or down. */
export const adjust = async (
  payload: Payload,
  key: string,
  difference: number
): Promise<void> => {
  await counters(payload).updateOne(
    { _id: key },
    { $inc: { value: difference } }
  );
};

export const readCounter = async (
  payload: Payload,
  key: string
): Promise<number> =>
  (await counters(payload).findOne({ _id: key }))?.value ?? 0;

/** Lets MongoDB delete old counters. Without it they only take up room. */
export const ensureCounterExpiry = async (payload: Payload): Promise<void> => {
  await counters(payload).createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 },
    undefined
  );
};
