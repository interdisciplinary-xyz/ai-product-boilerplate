import { describe, expect, it, vi } from 'vitest';

import { createExecutor } from '@/lib/graphql/executor';

import { GRAPHQL_MODULES } from './schema';

// The schema needs the resolvers' names, not a database.
vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));

describe('the app schema', () => {
  it('accepts every document the app ships', () => {
    expect(() => createExecutor(GRAPHQL_MODULES)).not.toThrow();
  });
});
