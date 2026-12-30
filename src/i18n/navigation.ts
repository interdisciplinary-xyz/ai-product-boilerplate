import { createNavigation } from 'next-intl/navigation';

import { routing } from './routing';

/** Use these instead of `next/link` and `next/navigation`: they keep the locale. */
export const { getPathname, Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
