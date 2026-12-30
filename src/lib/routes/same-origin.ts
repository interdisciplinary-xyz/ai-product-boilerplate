/**
 * For a route handler that changes something: the request must come from our
 * own page. Next checks this for server actions and not for route handlers.
 * Every browser sends `Origin` on a POST, so a missing one is refused too.
 *
 * Hosts are compared, not full origins: behind a proxy that ends TLS the app
 * sees `http`.
 */
export const isSameOrigin = (headers: Headers): boolean => {
  const origin = headers.get('origin');
  const host =
    headers.get('x-forwarded-host')?.split(',')[0]?.trim() ??
    headers.get('host');
  if (!origin || !host) {
    return false;
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
};
