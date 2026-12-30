import 'server-only';

import { unstable_rethrow } from 'next/navigation';

import { Refusal, type RefusalCode } from '@/lib/errors/refusal';
import { reportError } from '@/lib/errors/report-error';

export type ActionResult<T extends object = object> =
  ({ ok: true } & T) | { code: RefusalCode; field: string | null; ok: false };

/**
 * THE CATCH EVERY ACTION ENDS IN. A `Refusal` is an answer and is not reported.
 * Anything else is reported, and the caller hears only `FAILED`: a driver's own
 * text can name a host, a database or a person.
 */
export const runAction = async <T extends object = object>(
  operation: string,
  // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- an action with nothing to add returns nothing
  work: () => Promise<T | void>
): Promise<ActionResult<T>> => {
  try {
    return { ok: true, ...((await work()) as T) };
  } catch (error) {
    // Next's redirect() and notFound() work by throwing.
    unstable_rethrow(error);
    if (error instanceof Refusal) {
      return { code: error.code, field: error.field, ok: false };
    }
    reportError(error, { operation });
    return { code: 'FAILED', field: null, ok: false };
  }
};
