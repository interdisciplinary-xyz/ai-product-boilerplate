import 'server-only';

import { ACCOUNT_GRAPHQL } from '@/domains/account/server';
import { BRIEFS_GRAPHQL } from '@/domains/briefs/server';
import type { GraphqlModule } from '@/lib/graphql/executor';

/** Every domain that answers the browser. */
export const GRAPHQL_MODULES: readonly GraphqlModule[] = [
  ACCOUNT_GRAPHQL,
  BRIEFS_GRAPHQL,
  // tools/domain: graphql modules
];
