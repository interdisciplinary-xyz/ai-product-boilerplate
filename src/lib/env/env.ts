import { z } from 'zod';

import { DEFAULT_MODEL, isPricedModel } from '@/lib/ai/models';

/** An empty line in `.env` means "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema);

const schema = z.object({
  AI_MODEL: optional(
    z
      .string()
      .refine(isPricedModel, 'has no price in src/lib/ai/models.ts')
      .default(DEFAULT_MODEL)
  ),
  AI_MONTHLY_BUDGET_USD: optional(z.coerce.number().positive().default(2)),
  AI_PROVIDER: optional(z.enum(['anthropic', 'mock']).default('mock')),
  MONGODB_URI: z
    .string({ error: 'is not set' })
    .regex(
      /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/,
      'must be a mongodb:// URI that names a database'
    ),
  PAYLOAD_SECRET: z
    .string({ error: 'is not set' })
    .min(32, 'must be at least 32 characters'),
  SITE_URL: optional(
    z
      .url('must be a URL')
      .refine(
        (url) => new URL(url).origin === url,
        'must be an origin: no path, no trailing slash'
      )
      .optional()
  ),
});

export type Env = z.infer<typeof schema>;

const databaseName = (uri: string) =>
  /^mongodb(?:\+srv)?:\/\/[^/]+\/([^/?]+)/.exec(uri)?.[1] ?? '';

/**
 * Everything wrong with the environment, by variable NAME. Never a value: the
 * list goes to a log.
 */
export const envProblems = (
  source: Record<string, string | undefined>
): string[] => {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    return parsed.error.issues.map(
      ({ message, path }) => `${path.join('.')} ${message}`
    );
  }
  const { AI_PROVIDER, MONGODB_URI } = parsed.data;
  const problems: string[] = [];
  // The e2e suite runs a production build, on a database that says so.
  const isE2e = databaseName(MONGODB_URI).endsWith('-e2e');
  if (source.NODE_ENV === 'production' && AI_PROVIDER === 'mock' && !isE2e) {
    problems.push('AI_PROVIDER is `mock` in production');
  }
  if (source.NODE_ENV === 'production' && !parsed.data.SITE_URL) {
    problems.push('SITE_URL is not set in production');
  }
  return problems;
};

/** Read when called, not when imported, so a build needs no secrets. */
export const env = (): Env => schema.parse(process.env);
