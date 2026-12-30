import path from 'node:path';

import { defineConfig } from 'vitest/config';

const from = (file: string) => path.resolve(import.meta.dirname, file);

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
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // It imports `next/navigation` without an extension, which Node refuses.
    server: { deps: { inline: ['next-intl'] } },
    unstubEnvs: true,
  },
});
