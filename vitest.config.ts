import path from 'node:path';

import { defineConfig } from 'vitest/config';

const from = (file: string) => path.resolve(import.meta.dirname, file);

const INTEGRATION = 'src/**/*.integration.test.ts';

export default defineConfig({
  resolve: {
    alias: {
      '@payload-config': from('src/payload.config.ts'),
      '@': from('src'),
      // It throws outside a React server build.
      'server-only': from('tools/vitest/server-only.ts'),
    },
  },
  test: {
    coverage: {
      exclude: ['**/*.test.ts'],
      include: ['src/lib/**', 'src/payload/**'],
      reporter: ['text'],
      // The floor for the code everything stands on. Raise it, never lower it.
      thresholds: { branches: 75, functions: 85, lines: 90, statements: 90 },
    },
    environment: 'node',
    projects: [
      {
        extends: true,
        test: {
          exclude: [INTEGRATION],
          include: ['src/**/*.test.ts'],
          name: 'unit',
          // It imports `next/navigation` without an extension, which Node refuses.
          server: { deps: { inline: ['next-intl'] } },
        },
      },
      {
        extends: true,
        test: {
          globalSetup: './tools/vitest/start-mongo.ts',
          hookTimeout: 60_000,
          include: [INTEGRATION],
          name: 'integration',
          setupFiles: './tools/vitest/use-own-database.ts',
        },
      },
    ],
    unstubEnvs: true,
  },
});
