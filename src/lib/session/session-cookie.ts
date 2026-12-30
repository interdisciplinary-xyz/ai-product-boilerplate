import 'server-only';

import { cookies } from 'next/headers';
import {
  generateExpiredPayloadCookie,
  generatePayloadCookie,
  type Payload,
} from 'payload';

type Cookie = {
  expires?: string;
  httpOnly?: boolean;
  name: string;
  path?: string;
  sameSite?: string;
  secure?: boolean;
  value?: string;
};

const write = async (cookie: unknown) => {
  // Payload's own type is a string or an object, whatever was asked for.
  const { expires, name, sameSite, value, ...rest } = cookie as Cookie;
  (await cookies()).set(name, value ?? '', {
    ...rest,
    expires: expires ? new Date(expires) : undefined,
    sameSite: sameSite?.toLowerCase() as 'lax' | 'none' | 'strict' | undefined,
  });
};

/** The cookie Payload itself would set, so `/admin` shares the session. */
export const setSessionCookie = (payload: Payload, token: string) =>
  write(
    generatePayloadCookie({
      collectionAuthConfig: payload.collections.users.config.auth,
      cookiePrefix: payload.config.cookiePrefix,
      returnCookieAsObject: true,
      token,
    })
  );

export const clearSessionCookie = (payload: Payload) =>
  write(
    generateExpiredPayloadCookie({
      collectionAuthConfig: payload.collections.users.config.auth,
      cookiePrefix: payload.config.cookiePrefix,
      returnCookieAsObject: true,
    })
  );
