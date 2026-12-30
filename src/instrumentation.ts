import type { Instrumentation } from 'next';

/** Runs once per server start, before the first request. */
export const register = async () => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') {
    return;
  }
  const { envProblems } = await import('@/lib/env/env');
  const problems = envProblems(process.env);
  if (problems.length > 0) {
    throw new Error(
      `The environment is not usable:\n- ${problems.join('\n- ')}\nSee .env.example, or run \`pnpm setup\`.`
    );
  }
};

/** Errors nobody caught: a page, a layout, a route handler. */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  _request,
  { routePath }
) => {
  const { reportError } = await import('@/lib/errors/report-error');
  reportError(error, { operation: `render ${routePath}` });
};
