import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { mongooseAdapter } from '@payloadcms/db-mongodb';
import { buildConfig } from 'payload';

import { PRODUCT } from './config/product';
import { ensureCounterExpiry } from './lib/counters/counters';
import { shouldEnsureIndexes } from './lib/payload/ensure-indexes';
import { AiUsage } from './payload/collections/ai-usage/ai-usage';
import { Briefs } from './payload/collections/briefs/briefs';
import { Users } from './payload/collections/users/users';

const dirname = path.dirname(fileURLToPath(import.meta.url));

/** Payload refuses a session cookie sent from an origin that is not listed. */
const trustedOrigins = process.env.SITE_URL ? [process.env.SITE_URL] : [];

export default buildConfig({
  admin: {
    // Gravatar would get a hash of every operator's email.
    avatar: 'default',
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ` · ${PRODUCT.name}` },
    user: Users.slug,
  },
  collections: [
    Users,
    AiUsage,
    Briefs,
    // tools/domain: collections
  ],
  // Two products on localhost must not sign each other out.
  cookiePrefix: PRODUCT.slug,
  cors: trustedOrigins,
  csrf: trustedOrigins,
  db: mongooseAdapter({
    autoPluralization: false,
    connectOptions: {
      autoIndex: shouldEnsureIndexes(),
      serverSelectionTimeoutMS: 5000,
    },
    ensureIndexes: shouldEnsureIndexes(),
    url: process.env.MONGODB_URI ?? '',
  }),
  // The app has its own endpoint, `/graphql`, which runs only the documents it
  // ships. Payload's would answer any query. See docs/engineering/graphql.md.
  graphQL: { disable: true },
  onInit: async (payload) => {
    if (shouldEnsureIndexes()) {
      await ensureCounterExpiry(payload);
    }
  },
  secret: process.env.PAYLOAD_SECRET ?? '',
  serverURL: process.env.SITE_URL ?? '',
  telemetry: false,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
});
