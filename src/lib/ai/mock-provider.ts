import type { AiProvider } from './provider.constants';

/** The caller's canned answer, so development and tests need no key. */
export const mockProvider: AiProvider = {
  generate: ({ mock, schema }) =>
    Promise.resolve({
      costUsd: 0.01,
      data: schema.parse(mock()),
      inputTokens: 500,
      model: 'mock',
      outcome: 'ok',
      outputTokens: 400,
    }),
};
