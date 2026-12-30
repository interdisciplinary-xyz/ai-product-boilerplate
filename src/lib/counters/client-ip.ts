/**
 * The caller's address, only from a header somebody trustworthy wrote. Anyone
 * can send `X-Forwarded-For`; the RIGHTMOST entry is the one the nearest proxy
 * added. With no trusted proxy all callers share one bucket, which is strict
 * but cannot be forged.
 */
export const clientIp = (headers: Headers): string => {
  if (process.env.VERCEL === '1') {
    return headers.get('x-real-ip') ?? 'unknown';
  }
  if (process.env.TRUST_PROXY_HEADERS === 'true') {
    return (
      headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'
    );
  }
  return 'untrusted';
};
