import { beforeEach, describe, expect, it, vi } from 'vitest';

import { currentUser, requireUser } from './session';

const auth = vi.hoisted(() => vi.fn<() => Promise<unknown>>());
vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
vi.mock('@/lib/payload/client', () => ({
  payloadClient: async () => ({ auth }),
}));

const user = {
  email: 'a@example.com',
  hash: 'never leaves',
  id: '1',
  name: 'Ada',
};

beforeEach(() => {
  auth.mockReset();
});

describe('the session', () => {
  it('knows four things about a person, and nothing else', async () => {
    auth.mockResolvedValue({ user });
    expect(await currentUser()).toEqual({
      email: 'a@example.com',
      id: '1',
      name: 'Ada',
      operator: false,
    });
  });

  it('treats a visitor as signed out when the database is down', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    auth.mockRejectedValue(new Error('no database'));
    expect(await currentUser()).toBeNull();
  });

  it('refuses an action without a person', async () => {
    auth.mockResolvedValue({ user: null });
    await expect(requireUser()).rejects.toMatchObject({ code: 'SIGNED_OUT' });
  });
});
