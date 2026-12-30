import 'server-only';

import { getLocale } from 'next-intl/server';

import { redirect } from '@/i18n/navigation';
import { currentUser, type SessionUser } from '@/lib/session/session';

/**
 * Every signed-in PAGE starts with this. A check in a layout is not enough:
 * Next keeps layouts between navigations and does not run them again.
 */
export const requirePageUser = async (): Promise<SessionUser> => {
  const user = await currentUser();
  return user ?? redirect({ href: '/sign-in', locale: await getLocale() });
};
