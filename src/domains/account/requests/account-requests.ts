import type { ActionResult } from '@/lib/actions/run-action';
import { request } from '@/lib/graphql/client';

import {
  DELETE_ACCOUNT,
  SIGN_IN,
  SIGN_OUT,
  SIGN_UP,
} from './account-documents';

export const requestSignUp = async (variables: {
  email: string;
  name: string;
  password: string;
}) => (await request<{ signUp: ActionResult }>(SIGN_UP, variables)).signUp;

export const requestSignIn = async (variables: {
  email: string;
  password: string;
}) => (await request<{ signIn: ActionResult }>(SIGN_IN, variables)).signIn;

export const requestSignOut = async () =>
  (await request<{ signOut: ActionResult }>(SIGN_OUT)).signOut;

export const requestDeleteAccount = async (variables: { password: string }) =>
  (await request<{ deleteAccount: ActionResult }>(DELETE_ACCOUNT, variables))
    .deleteAccount;
