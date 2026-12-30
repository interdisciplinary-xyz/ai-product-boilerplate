import 'server-only';

import type { Payload } from 'payload';

import { env } from '@/lib/env/env';
import { Refusal } from '@/lib/errors/refusal';
import { reportError } from '@/lib/errors/report-error';

import { anthropicProvider, mayHaveBeenCharged } from './anthropic-provider';
import { reserve } from './budget';
import { mockProvider } from './mock-provider';
import { costUsd } from './models';
import { type GenerateRequest, MAX_OUTPUT_TOKENS } from './provider.constants';

/**
 * THE ONLY WAY THE APP CALLS A MODEL. In order: reserve the budget, call,
 * settle the real cost, write the ledger. The ledger records tokens and money,
 * never the text.
 *
 * Throws `AI_BUDGET_SPENT` before the call, or an ordinary error when the
 * model gave nothing usable.
 */
export const generate = async <T>(
  payload: Payload,
  userId: string,
  request: GenerateRequest<T>
): Promise<T> => {
  const { AI_MODEL, AI_MONTHLY_BUDGET_USD, AI_PROVIDER } = env();
  const provider =
    AI_PROVIDER === 'mock' ? mockProvider : anthropicProvider(AI_MODEL);

  const reservation = await reserve(payload, userId, {
    limitUsd: AI_MONTHLY_BUDGET_USD,
    worstCaseUsd: costUsd(AI_MODEL, {
      // One token per character is more than any real text needs.
      input: request.system.length + request.userText.length,
      output: MAX_OUTPUT_TOKENS,
    }),
  });
  if (!reservation) {
    throw new Refusal('AI_BUDGET_SPENT');
  }

  let result;
  try {
    result = await provider.generate(request);
  } catch (error) {
    // When in doubt the reservation stays: a budget may be too strict for a
    // month, but it must not be too loose.
    if (!mayHaveBeenCharged(error)) {
      await reservation.settle(0);
    }
    throw error;
  }

  const { data, ...usage } = result;
  // The answer is paid for. A failed write must not lose it.
  await Promise.all([
    reservation.settle(usage.costUsd),
    payload.create({
      collection: 'ai-usage',
      data: { ...usage, operation: request.operation, owner: userId },
    }),
  ]).catch((error: unknown) => {
    reportError(error, { operation: 'recordAiUsage' });
  });

  if (data === null) {
    throw new Error(
      `${request.operation}: no usable answer (${usage.outcome})`
    );
  }
  return data;
};
