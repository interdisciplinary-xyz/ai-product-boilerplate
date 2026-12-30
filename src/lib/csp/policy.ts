/**
 * The Content-Security-Policy. A nonce plus `strict-dynamic` admits Next's own
 * scripts and what they load, and nothing else. A new third-party origin goes
 * in the narrowest directive that needs it.
 */
export const contentSecurityPolicy = ({
  isDev,
  nonce,
}: {
  isDev: boolean;
  nonce: string;
}): string =>
  [
    "default-src 'self'",
    // Turbopack's hot reload evaluates code. Never in a deployed build.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    // next/font and Payload's admin write style attributes, which no nonce reaches.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
