import type messages from '@/messages/en.json';

type NavigationItem = {
  href: string;
  label: keyof (typeof messages)['nav'];
};

/** The signed-in menu, in order. Labels are `nav.<label>` in `src/messages`. */
export const NAVIGATION: readonly NavigationItem[] = [
  { href: '/briefs', label: 'briefs' },
  // tools/domain: navigation
  { href: '/account', label: 'account' },
];

/** Where signing in leads. */
export const APP_HOME = NAVIGATION[0]?.href ?? '/account';
