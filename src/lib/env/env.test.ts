import { describe, expect, it } from 'vitest';

import { envProblems } from './env';

const good = {
  MONGODB_URI: 'mongodb://127.0.0.1:27017/shop',
  PAYLOAD_SECRET: 'x'.repeat(32),
};

describe('envProblems', () => {
  it('accepts the two required values and defaults the rest', () => {
    expect(envProblems({ ...good, AI_MODEL: '' })).toEqual([]);
  });

  it('names what is missing', () => {
    expect(envProblems({})).toEqual([
      'MONGODB_URI is not set',
      'PAYLOAD_SECRET is not set',
    ]);
  });

  it('refuses a URI that does not name a database', () => {
    const problems = envProblems({
      ...good,
      MONGODB_URI: 'mongodb://user:hunter2@host:27017',
    });
    expect(problems).toHaveLength(1);
    expect(problems.join()).not.toContain('hunter2');
  });

  it('refuses the mock model in production, except on an e2e database', () => {
    const production = {
      ...good,
      AI_PROVIDER: 'mock',
      NODE_ENV: 'production',
      SITE_URL: 'https://a.test',
    };
    expect(envProblems(production)).toHaveLength(1);
    expect(
      envProblems({ ...production, MONGODB_URI: `${good.MONGODB_URI}-e2e` })
    ).toEqual([]);
  });

  it('needs an exact origin in production', () => {
    const production = {
      ...good,
      AI_PROVIDER: 'anthropic',
      NODE_ENV: 'production',
    };
    expect(envProblems(production)).toEqual([
      'SITE_URL is not set in production',
    ]);
    expect(
      envProblems({ ...production, SITE_URL: 'https://a.test/' })
    ).toHaveLength(1);
  });

  it('refuses a model it cannot price', () => {
    expect(envProblems({ ...good, AI_MODEL: 'claude-unknown' })).toHaveLength(
      1
    );
  });
});
