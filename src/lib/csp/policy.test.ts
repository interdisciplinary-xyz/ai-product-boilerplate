import { describe, expect, it } from 'vitest';

import { contentSecurityPolicy } from './policy';

describe('contentSecurityPolicy', () => {
  it('lets a deployed page run only scripts with the nonce', () => {
    const policy = contentSecurityPolicy({ isDev: false, nonce: 'abc' });
    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic';");
    expect(policy).not.toContain('unsafe-eval');
  });

  it('allows eval in development, for hot reload', () => {
    expect(contentSecurityPolicy({ isDev: true, nonce: 'abc' })).toContain(
      "'unsafe-eval'"
    );
  });
});
