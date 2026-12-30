import { defineRouting } from 'next-intl/routing';

/** English has no prefix, Polish is under `/pl`. */
export const routing = defineRouting({
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  locales: ['en', 'pl'],
});

export type Locale = (typeof routing.locales)[number];
