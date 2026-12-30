import 'server-only';

import Anthropic, { AnthropicError, APIError } from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { costUsd } from './models';
import { type AiProvider, MAX_OUTPUT_TOKENS } from './provider.constants';

let client: Anthropic | undefined;

/**
 * Claude, answering in a fixed shape.
 *
 * - The person's text goes in the user turn inside a tag. Instructions stay in
 *   the system prompt, and the schema limits what an injected one could do.
 * - `fallbacks: 'default'`: when a safety classifier declines a request,
 *   Anthropic runs it on another model in the same call.
 * - Any stop reason but `end_turn` means the answer is missing or cut short.
 *   It was still paid for, so it returns with its cost and no data.
 */
export const anthropicProvider = (model: string): AiProvider => ({
  generate: async ({ schema, system, userText }) => {
    client ??= new Anthropic({ maxRetries: 1, timeout: 110_000 });
    const message = await client.beta.messages.create({
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      max_tokens: MAX_OUTPUT_TOKENS,
      messages: [
        { content: `<user_text>\n${userText}\n</user_text>`, role: 'user' },
      ],
      model,
      output_config: { effort: 'medium', format: betaZodOutputFormat(schema) },
      system,
    });

    // Each attempt is billed at the rate of the model that ran it.
    const { usage } = message;
    const attempts = (usage.iterations ?? []).flatMap((attempt) =>
      'model' in attempt && attempt.model
        ? [{ ...attempt, model: attempt.model as string }]
        : []
    );
    const billed =
      attempts.length > 0 ? attempts : [{ ...usage, model: message.model }];
    const total = { costUsd: 0, inputTokens: 0, outputTokens: 0 };
    for (const attempt of billed) {
      const input =
        attempt.input_tokens +
        (attempt.cache_creation_input_tokens ?? 0) +
        (attempt.cache_read_input_tokens ?? 0);
      total.inputTokens += input;
      total.outputTokens += attempt.output_tokens;
      total.costUsd += costUsd(attempt.model, {
        input,
        output: attempt.output_tokens,
      });
    }

    const base = { ...total, model: message.model };
    if (message.stop_reason !== 'end_turn') {
      return { ...base, data: null, outcome: message.stop_reason ?? 'unknown' };
    }
    const text = message.content
      .flatMap((block) => (block.type === 'text' ? [block.text] : []))
      .join('');
    const parsed = schema.safeParse(parseJson(text));
    return parsed.success
      ? { ...base, data: parsed.data, outcome: 'ok' }
      : { ...base, data: null, outcome: 'invalid_output' };
  },
});

const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/**
 * False only when the API itself answered with an error, or no request was
 * sent. After a timeout or a dropped connection the call may have been billed.
 */
export const mayHaveBeenCharged = (error: unknown): boolean => {
  if (error instanceof APIError) {
    return error.status === undefined;
  }
  return !(error instanceof AnthropicError);
};
