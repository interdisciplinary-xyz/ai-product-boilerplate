import 'server-only';

import { cookies } from 'next/headers';
import {
  generateExpiredPayloadCookie,
  generatePayloadCookie,
  type Payload,
} from 'payload';

type Cookie = ReturnType<typeof generatePayloadCookie<never>>;

const write = async (cookie: Cookie | object) => {
  const { expires, name, sameSite, value, ...rest } = cookie as {
    expires?: string;
    httpOnly?: boolean;
    name: string;
    path?: string;
    sameSite?: string;
    secure?: boolean;
    value?: string;
  };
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
