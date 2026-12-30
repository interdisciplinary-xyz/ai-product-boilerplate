import { type NextRequest, NextResponse } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';

import { routing } from '@/i18n/routing';
import { contentSecurityPolicy } from '@/lib/csp/policy';
import { isClosedRoute } from '@/lib/routes/closed-routes';

const withLocale = createIntlMiddleware(routing);

/** Paths without a locale: Payload, GraphQL and the health check. */
const UNLOCALIZED = /^\/(?:admin|api|graphql|health)(?:\/|$)/;

/**
 * Three jobs: the CSP nonce, the locale, and closing Payload routes nobody
 * uses. It does NOT decide who may see what. Pages and actions do that
 * themselves, next to the data.
 */
export default function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (isClosedRoute(pathname)) {
    return new NextResponse(null, { status: 404 });
  }

  const nonce = btoa(crypto.randomUUID());
  const policy = contentSecurityPolicy({
    isDev: process.env.NODE_ENV === 'development',
    nonce,
  });
  // Next reads the nonce from the REQUEST's policy and puts it on its scripts.
  request.headers.set('Content-Security-Policy', policy);
  request.headers.set('x-nonce', nonce);

  const response = UNLOCALIZED.test(pathname)
    ? NextResponse.next({ request: { headers: request.headers } })
    : withLocale(request);
  response.headers.set('Content-Security-Policy', policy);
  return response;
}

export const config = {
  // Everything but build assets and files with an extension.
  matcher: [
    '/((?!_next/static|_next/image|.*\\.(?:ico|png|svg|txt|webp|xml)$).*)',
  ],
};
