import 'server-only';

/**
 * The developer tools, under `next dev` only. Both imports sit inside the
 * `NODE_ENV` branch, so a production build drops them.
 * `pnpm check:not-shipped` proves it.
 */
export const DevtoolsMount = async () => {
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }
  const [{ DevtoolsBarGate }, { default: DevtoolsBar }] = await Promise.all([
    import('@interdisciplinary/devtools-bar/next'),
    import('./devtools-bar'),
  ]);
  return (
    <DevtoolsBarGate mode='dev-only'>
      <DevtoolsBar />
    </DevtoolsBarGate>
  );
};
