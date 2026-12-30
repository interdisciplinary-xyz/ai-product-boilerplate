import { MongoClient } from 'mongodb';

import { E2E } from './environment';

/** Puts an account's AI use for this month at `usd`. See src/lib/ai/budget.ts. */
export const spend = async (email: string, usd: number): Promise<void> => {
  const client = await MongoClient.connect(E2E.mongoUri);
  try {
    const user = await client.db().collection('users').findOne({ email });
    if (!user) {
      throw new Error('No such account');
    }
    const month = new Date().toISOString().slice(0, 7);
    await client
      .db()
      .collection<{ _id: string }>('counters')
      .insertOne({
        _id: `ai:${user._id.toString()}:${month}`,
        value: usd * 1e6,
      } as {
        _id: string;
      });
  } finally {
    await client.close();
  }
};
