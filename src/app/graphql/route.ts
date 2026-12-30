import { createExecutor } from '@/lib/graphql/executor';
import { graphqlHandler } from '@/lib/graphql/handler';

import { GRAPHQL_MODULES } from './schema';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
/** Seconds. A model call is the longest thing that happens here. */
export const maxDuration = 120;

export const POST = graphqlHandler(createExecutor(GRAPHQL_MODULES));
