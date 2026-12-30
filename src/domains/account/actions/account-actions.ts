import 'server-only';

import { headers } from 'next/headers';
import { createLocalReq, logoutOperation, type Payload } from 'payload';

import { parseInput } from '@/lib/actions/parse-input';
import { runAction } from '@/lib/actions/run-action';
import { clientIp } from '@/lib/counters/client-ip';
import { enforceLimit } from '@/lib/counters/rate-limit';
import { Refusal } from '@/lib/errors/refusal';
import { payloadClient } from '@/lib/payload/client';
import { requireUser } from '@/lib/session/session';
import {
  clearSessionCookie,
  setSessionCookie,
} from '@/lib/session/session-cookie';

import {
  deleteAccountSchema,
  signInSchema,
  signUpSchema,
} from '../model/credentials';

/**
 * Payload's errors are told apart by their shape. A production build can hold
 * two copies of `payload`, and `instanceof` is false across them.
 */
const isRefusedLogin = (error: unknown) =>
  (error as { status?: number } | null)?.status === 401;

const isInvalidField = (error: unknown, field: string) =>
  (
    error as { data?: { errors?: { path?: string }[] } } | null
  )?.data?.errors?.some(({ path }) => path === field) === true;

/** A locked account answers like a wrong password: the lock is not news. */
const logIn = async (
  payload: Payload,
  data: { email: string; password: string }
) => {
  try {
    const { token } = await payload.login({ collection: 'users', data });
    if (!token) {
      throw new Error('Login gave no token');
    }
    return token;
  } catch (error) {
    if (isRefusedLogin(error)) {
      throw new Refusal('BAD_CREDENTIALS');
    }
    throw error;
  }
};

export const signUp = (input: unknown) =>
  runAction('signUp', async () => {
    const data = parseInput(signUpSchema, input);
    const payload = await payloadClient();
    await enforceLimit(payload, 'signUp', clientIp(await headers()));
    try {
      await payload.create({ collection: 'users', data });
    } catch (error) {
      if (isInvalidField(error, 'email')) {
        throw new Refusal('EMAIL_TAKEN', 'email');
      }
      throw error;
    }
    await setSessionCookie(payload, await logIn(payload, data));
  });

export const signIn = (input: unknown) =>
  runAction('signIn', async () => {
    const data = parseInput(signInSchema, input);
    const payload = await payloadClient();
    await enforceLimit(payload, 'signIn', clientIp(await headers()));
    await setSessionCookie(payload, await logIn(payload, data));
  });

export const signOut = () =>
  runAction('signOut', async () => {
    const payload = await payloadClient();
    const { user } = await payload.auth({ headers: await headers() });
    if (user) {
      await logoutOperation({
        collection: payload.collections.users,
        req: await createLocalReq({ user }, payload),
      });
    }
    await clearSessionCookie(payload);
  });

/** Asks for the password: an open laptop must not be enough. */
export const deleteAccount = (input: unknown) =>
  runAction('deleteAccount', async () => {
    const user = await requireUser();
    const { password } = parseInput(deleteAccountSchema, input);
    const payload = await payloadClient();
    await enforceLimit(payload, 'signIn', user.id);
    await logIn(payload, { email: user.email, password });
    // The collection's hook deletes everything the account owns.
    await payload.delete({ collection: 'users', id: user.id });
    await clearSessionCookie(payload);
  });
