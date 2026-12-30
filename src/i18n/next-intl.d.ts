import type messages from '../messages/en.json';
import type { Locale } from './routing';

/** A key that is not in `en.json` is a type error. */
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
