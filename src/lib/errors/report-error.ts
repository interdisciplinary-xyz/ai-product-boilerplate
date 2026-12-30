import { scrub } from './scrub';

/**
 * THE ONE PLACE A FAULT IS REPORTED. It writes one scrubbed line to the server
 * log. To add an error tracker (Sentry, say), send from here and every caller
 * is covered.
 *
 * Only the name, message and stack are read: a library error can carry the
 * whole request, its Authorization header included.
 */
export const reportError = (
  error: unknown,
  { operation }: { operation: string }
): void => {
  const text =
    error instanceof Error
      ? (error.stack ?? `${error.name}: ${error.message}`)
      : `Thrown value of type ${typeof error}`;
  console.error(`[${operation}] ${scrub(text)}`);
};
