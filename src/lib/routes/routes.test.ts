import { describe, expect, it } from 'vitest';

import { isClosedRoute } from './closed-routes';
import { isSameOrigin } from './same-origin';

describe('isSameOrigin', () => {
  const check = (headers: Record<string, string>) =>
    isSameOrigin(new Headers(headers));

  it('accepts our own page, also behind a proxy', () => {
    expect(check({ host: 'a.test', origin: 'https://a.test' })).toBe(true);
    expect(
      check({
        host: 'internal:3000',
        origin: 'https://a.test',
        'x-forwarded-host': 'a.test',
      })
    ).toBe(true);
  });

  it('refuses another site, a missing origin and nonsense', () => {
    expect(check({ host: 'a.test', origin: 'https://evil.test' })).toBe(false);
    expect(check({ host: 'a.test' })).toBe(false);
    expect(check({ host: 'a.test', origin: 'null' })).toBe(false);
  });
});

describe('isClosedRoute', () => {
  it('closes the bootstrap routes however they are spelled', () => {
    expect(isClosedRoute('/api/users/first-register')).toBe(true);
    expect(isClosedRoute('/API//users/First-Register/')).toBe(true);
    expect(isClosedRoute('/api/users/login')).toBe(false);
  });
});
