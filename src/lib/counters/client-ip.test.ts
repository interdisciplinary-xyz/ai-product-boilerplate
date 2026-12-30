import { afterEach, describe, expect, it, vi } from 'vitest';

import { clientIp } from './client-ip';

const headers = new Headers({
  'x-forwarded-for': '6.6.6.6, 10.0.0.9',
  'x-real-ip': '10.0.0.1',
});
afterEach(() => vi.unstubAllEnvs());

describe('clientIp', () => {
  it('believes no header by default', () => {
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('TRUST_PROXY_HEADERS', '');
    expect(clientIp(headers)).toBe('untrusted');
  });

  it('takes the entry the nearest proxy added, not the one the caller sent', () => {
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('TRUST_PROXY_HEADERS', 'true');
    expect(clientIp(headers)).toBe('10.0.0.9');
  });

  it("uses the platform's header on Vercel", () => {
    vi.stubEnv('VERCEL', '1');
    expect(clientIp(headers)).toBe('10.0.0.1');
  });
});
