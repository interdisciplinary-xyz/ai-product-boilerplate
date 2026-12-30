/**
 * What each model costs, in USD per million tokens. A model without a row
 * cannot be used: the budget would have nothing to count with. The fallback
 * models are here because Anthropic can route a declined request to them.
 *
 * Prices: https://platform.claude.com/docs/en/about-claude/pricing
 */
const PRICES: Record<string, { input: number; output: number }> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-opus-4-8': { input: 5, output: 25 },
  'claude-opus-5': { input: 5, output: 25 },
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-opus-5-6': { input: 4, output: 20 },
  'claude-sonnet-5': { input: 2, output: 10 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-sonnet-5-6': { input: 2, output: 10 },
};

export const DEFAULT_MODEL = 'claude-opus-5-6';

export const isPricedModel = (model: string): boolean => model in PRICES;

const DEAREST = { input: 5, output: 25 };

/** An unlisted model is counted at the highest price here, never as free. */
export const costUsd = (
  model: string,
  tokens: { input: number; output: number }
): number => {
  const price = PRICES[model] ?? DEAREST;
  return (tokens.input * price.input + tokens.output * price.output) / 1e6;
};
