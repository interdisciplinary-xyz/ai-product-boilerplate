import config from '@payload-config';
import type { MongooseAdapter } from '@payloadcms/db-mongodb';
import { createLocalReq, getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { enforceLimit, LIMITS } from '@/lib/counters/rate-limit';

let payload: Payload;

beforeAll(async () => {
  payload = await getPayload({ config });
});
afterAll(() => payload.destroy());

const signUp = (email: string) =>
  payload.create({
    collection: 'users',
    data: { email, name: 'Test', password: 'correct horse battery' },
  });

const record = (owner: string) =>
  payload.create({
    collection: 'ai-usage',
    data: {
      costUsd: 0.01,
      inputTokens: 1,
      model: 'mock',
      operation: 'test',
      outcome: 'ok',
      outputTokens: 1,
      owner,
    },
  });

describe('accounts', () => {
  it('lets one of two people who ask at once have the email', async () => {
    const results = await Promise.allSettled([
      signUp('twice@example.com'),
      signUp('twice@example.com'),
    ]);
    expect(results.filter(({ status }) => status === 'rejected')).toHaveLength(
      1
    );
  });

  it('deletes what an account owns and nobody else', async () => {
    const leaving = await signUp('leaving@example.com');
    const staying = await signUp('staying@example.com');
    await record(leaving.id);
    const kept = await record(staying.id);
    await payload.delete({ collection: 'users', id: leaving.id });
    const { docs } = await payload.find({ collection: 'ai-usage', depth: 0 });
    expect(docs.map(({ id }) => id)).toEqual([kept.id]);
  });

  it('does not let an account make itself an operator', async () => {
    const user = await signUp('climber@example.com');
    await expect(
      payload.update({
        collection: 'users',
        data: { operator: true },
        id: user.id,
        overrideAccess: false,
        user: { ...user, collection: 'users' },
      })
    ).rejects.toMatchObject({ status: 403 });
  });
});

describe('the first-user route', () => {
  it('creates nobody, although it skips access control', async () => {
    const req = await createLocalReq({}, payload);
    req.payloadAPI = 'REST';
    await expect(
      payload.create({
        collection: 'users',
        data: {
          email: 'stranger@example.com',
          name: 'Stranger',
          operator: true,
          password: 'correct horse battery',
        },
        overrideAccess: true,
        req,
      })
    ).rejects.toMatchObject({ status: 403 });
  });
});

describe('the counters', () => {
  it('are deleted by MongoDB once they expire', async () => {
    const indexes = await (payload.db as unknown as MongooseAdapter).connection
      .collection('counters')
      .indexes();
    expect(indexes).toContainEqual(
      expect.objectContaining({ expireAfterSeconds: 0, key: { expiresAt: 1 } })
    );
  });
});

describe('enforceLimit', () => {
  it('counts calls that arrive together', async () => {
    const { max } = LIMITS.signIn;
    const results = await Promise.allSettled(
      Array.from({ length: max + 5 }, () =>
        enforceLimit(payload, 'signIn', 'one address')
      )
    );
    const refused = results.filter(({ status }) => status === 'rejected');
    expect(refused).toHaveLength(5);
    await expect(
      enforceLimit(payload, 'signIn', 'another address')
    ).resolves.toBeUndefined();
  });
});
