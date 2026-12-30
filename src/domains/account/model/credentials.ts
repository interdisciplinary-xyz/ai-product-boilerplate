import { z } from 'zod';

export const PASSWORD_MIN = 10;

const email = z.email().max(254).toLowerCase();
/** A cap, because hashing a very long password is slow on purpose. */
const password = z.string().max(200);

export const signInSchema = z.object({ email, password });

export const signUpSchema = z.object({
  email,
  name: z.string().trim().min(1).max(80),
  password: password.min(PASSWORD_MIN),
});

export const deleteAccountSchema = z.object({ password });
