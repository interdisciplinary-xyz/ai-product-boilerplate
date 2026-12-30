'use client';

import { useState } from 'react';

import type { RefusalCode } from '@/lib/errors/refusal';

type Answer = {
  code?: string | null;
  field?: string | null;
  ok: boolean;
};

type Problem = { code: RefusalCode; field: string | null };

/**
 * Every write from the browser goes through here, so every one of them shows
 * that it is running, shows why it was refused, and shows when it failed.
 *
 * `pending` stays true after a success: the caller is navigating away, and a
 * button that wakes up in between gets pressed twice. Call `reset` to stay.
 */
export const useSubmit = () => {
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const submit = async <T extends Answer>(
    send: () => Promise<T>,
    onSuccess: (answer: T) => void
  ) => {
    setPending(true);
    setProblem(null);
    try {
      const answer = await send();
      if (answer.ok) {
        onSuccess(answer);
        return;
      }
      setProblem({
        code: (answer.code as RefusalCode | null) ?? 'FAILED',
        field: answer.field ?? null,
      });
    } catch {
      // The server reported its own faults. What is left is the network.
      setProblem({ code: 'FAILED', field: null });
    }
    setPending(false);
  };

  return {
    pending,
    problem,
    reset: () => {
      setPending(false);
    },
    submit,
  };
};
