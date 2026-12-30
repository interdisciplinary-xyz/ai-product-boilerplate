import 'server-only';

import { headers } from 'next/headers';
import { cache } from 'react';

import { Refusal } from '@/lib/errors/refusal';
import { reportError } from '@/lib/errors/report-error';
import { payloadClient } from '@/lib/payload/client';

/** What the app knows about who is signed in. Never the whole document. */
export type SessionUser = {
  email: string;
  id: string;
  name: string;
  operator: boolean;
};

/**
 * Null when signed out, and when the database is down: public pages must stay
 * up, and nothing private renders for null. One lookup per request.
 */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  // Outside the try: Next throws from here to mark the page as dynamic.
  const requestHeaders = await headers();
  try {
    const payload = await payloadClient();
    const { user } = await payload.auth({ headers: requestHeaders });
    return user
      ? {
          email: user.email,
          id: String(user.id),
          name: user.name,
          operator: user.operator === true,
        }
      : null;
  } catch (error) {
    reportError(error, { operation: 'currentUser' });
    return null;
  }
});

/** For actions. Throws `SIGNED_OUT`. */
export const requireUser = async (): Promise<SessionUser> => {
  const user = await currentUser();
  if (!user) {
    throw new Refusal('SIGNED_OUT');
  }
  return user;
};
