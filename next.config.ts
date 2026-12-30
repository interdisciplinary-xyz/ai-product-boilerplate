import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * Headers that are the same on every response. The Content-Security-Policy is
 * not here: it carries a per-request nonce, so `src/proxy.ts` sets it.
 */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), bluetooth=(), display-capture=(), browsing-topics=()',
  },
];

const nextConfig: NextConfig = {
  // The devtools bar's launcher takes the bottom-right corner.
  devIndicators: { position: 'bottom-left' },
  poweredByHeader: false,
  // Without it Turbopack can pick a sibling checkout as the workspace root.
  turbopack: { root: import.meta.dirname },
  headers: () =>
    Promise.resolve([{ source: '/(.*)', headers: securityHeaders }]),
};

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

export default withPayload(withNextIntl(nextConfig), {
  devBundleServerPackages: false,
});
