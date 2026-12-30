import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import type messages from '../messages/en.json';
import { routing } from './routing';

/**
 * `next/root-params` is the successor of `requestLocale`. Its types exist only
 * after `next typegen`, and it does not work in route handlers yet.
 */
// eslint-disable-next-line @typescript-eslint/no-deprecated
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;
  const file = (await import(`../messages/${locale}.json`)) as {
    default: typeof messages;
  };
  return {
    locale,
    messages: file.default,
    timeZone: 'Europe/Warsaw',
  };
});
