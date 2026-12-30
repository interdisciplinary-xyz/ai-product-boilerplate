const DATABASE = 'ai-product-boilerplate-e2e';

const port = Number(process.env.E2E_PORT || 3210);

export const E2E = {
  mongoUri:
    process.env.E2E_MONGODB_URI || `mongodb://127.0.0.1:27017/${DATABASE}`,
  // Not 127.0.0.1: `next start -H 127.0.0.1` sends every page into a redirect
  // loop, because Next takes the locale rewrite for another host.
  origin: `http://localhost:${port}`,
  port,
} as const;
