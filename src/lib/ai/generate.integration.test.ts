import config from '@payload-config';
import { getPayload, type Payload } from 'payload';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { z } from 'zod';

import { spentUsd } from './budget';
import { generate } from './generate';
import type { Generated, GenerateRequest } from './provider.constants';

const answer = vi.hoisted(() => vi.fn<() => Promise<unknown>>());
const charged = vi.hoisted(() => vi.fn<() => boolean>());
vi.mock('./anthropic-provider', () => ({
  anthropicProvider: () => ({ generate: answer }),
  mayHaveBeenCharged: charged,
}));

const request: GenerateRequest<{ title: string }> = {
  mock: () => ({ title: 'x' }),
  operation: 'test',
  schema: z.object({ title: z.string() }),
  system: 'Write a title.',
  userText: 'Some notes.',
};

const generated = (
  overrides: Partial<Generated<unknown>> = {}
): Generated<unknown> => ({
  costUsd: 0.05,
  data: { title: 'Reorder' },
  inputTokens: 10,
  model: 'claude-opus-5-6',
  outcome: 'ok',
  outputTokens: 20,
  ...overrides,
});

let payload: Payload;
let userId: string;
let count = 0;

beforeAll(async () => {
  payload = await getPayload({ config });
});
afterAll(() => payload.destroy());

beforeEach(async () => {
  vi.stubEnv('AI_PROVIDER', 'anthropic');
  vi.stubEnv('AI_MONTHLY_BUDGET_USD', '1');
  answer.mockReset();
  charged.mockReset();
  count += 1;
  const user = await payload.create({
    collection: 'users',
    data: {
      email: `ai-${count}@example.com`,
      name: 'Test',
      password: 'correct horse battery',
    },
  });
  userId = user.id;
});

const ledger = async () =>
  (
    await payload.find({
      collection: 'ai-usage',
      where: { owner: { equals: userId } },
    })
  ).docs;

describe('generate', () => {
  it('charges what the call cost and writes it down', async () => {
    answer.mockResolvedValue(generated());
    expect(await generate(payload, userId, request)).toEqual({
      title: 'Reorder',
    });
    expect(await spentUsd(payload, userId)).toBeCloseTo(0.05);
    expect(await ledger()).toMatchObject([
      { costUsd: 0.05, operation: 'test', outcome: 'ok' },
    ]);
  });

  it('never lets calls started together pass the budget', async () => {
    // Each reserves about $0.32 of the $1, so three fit.
    answer.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return generated({ costUsd: 0.3 });
    });
    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => generate(payload, userId, request))
    );
    const refused = results.filter(({ status }) => status === 'rejected');
    expect(refused).toHaveLength(7);
    expect(refused[0]).toMatchObject({ reason: { code: 'AI_BUDGET_SPENT' } });
    expect(answer).toHaveBeenCalledTimes(3);
    expect(await spentUsd(payload, userId)).toBeCloseTo(0.9);
  });

  it('charges for an answer nobody can use', async () => {
    answer.mockResolvedValue(generated({ data: null, outcome: 'refusal' }));
    await expect(generate(payload, userId, request)).rejects.toThrow('refusal');
    expect(await spentUsd(payload, userId)).toBeCloseTo(0.05);
    expect(await ledger()).toMatchObject([{ outcome: 'refusal' }]);
  });

  it.each([
    ['gives the money back when nothing was billed', false, 0],
    ['keeps the reservation when a call may have been billed', true, 0.32],
  ])('%s', async (_, billed, expected) => {
    answer.mockRejectedValue(new Error('down'));
    charged.mockReturnValue(billed);
    await expect(generate(payload, userId, request)).rejects.toThrow('down');
    expect(await spentUsd(payload, userId)).toBeCloseTo(expected);
  });

  it('answers from the mock without a key', async () => {
    vi.stubEnv('AI_PROVIDER', 'mock');
    expect(await generate(payload, userId, request)).toEqual({ title: 'x' });
    expect(answer).not.toHaveBeenCalled();
  });
});
