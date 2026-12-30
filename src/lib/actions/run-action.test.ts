import { redirect } from 'next/navigation';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Refusal } from '@/lib/errors/refusal';

import { runAction } from './run-action';

const log = vi.spyOn(console, 'error').mockImplementation(() => {});
afterEach(() => log.mockClear());

describe('runAction', () => {
  it('spreads what the work returned', async () => {
    expect(await runAction('x', async () => ({ id: '1' }))).toEqual({
      id: '1',
      ok: true,
    });
  });

  it('answers a refusal and does not report it', async () => {
    const result = await runAction('x', async () => {
      throw new Refusal('INVALID_INPUT', 'email');
    });
    expect(result).toEqual({
      code: 'INVALID_INPUT',
      field: 'email',
      ok: false,
    });
    expect(log).not.toHaveBeenCalled();
  });

  it('reports a fault and hides its text', async () => {
    const result = await runAction('saveThing', async () => {
      throw new Error('E11000 at db.internal');
    });
    expect(result).toEqual({ code: 'FAILED', field: null, ok: false });
    expect(log).toHaveBeenCalledOnce();
    expect(log.mock.calls[0]?.[0]).toContain('[saveThing]');
  });

  it("lets Next's redirect through", async () => {
    await expect(
      runAction('x', async () => redirect('/somewhere'))
    ).rejects.toThrow('NEXT_REDIRECT');
  });
});
