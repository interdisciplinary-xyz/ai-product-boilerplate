import { describe, expect, it } from 'vitest';

import { scrub } from './scrub';

describe('scrub', () => {
  it.each([
    ['mongodb+srv://ann:pw@host/db', 'pw'],
    ['no user ann.b+c@example.co.uk here', 'ann.b'],
    ['401 for sk-ant-api03-abcdefgh', 'abcdefgh'],
    ['bad eyJhbGci.eyJpZCI.c2lnbmF0', 'c2lnbmF0'],
    ['Authorization: Bearer abc.def', 'abc.def'],
    ['GET https://x.test/reset?token=s3cret', 's3cret'],
  ])('removes the secret from %s', (text, secret) => {
    expect(scrub(text)).not.toContain(secret);
  });

  it('stays fast on text made to be slow', () => {
    const started = performance.now();
    for (const text of ['a', 'mongodb://a', 'eyJ', 'sk-', 'Bearer ']) {
      scrub(text.repeat(50_000));
    }
    expect(performance.now() - started).toBeLessThan(500);
  });

  it('leaves an ordinary message alone', () => {
    expect(scrub('Timed out after 5000 ms')).toBe('Timed out after 5000 ms');
  });
});
