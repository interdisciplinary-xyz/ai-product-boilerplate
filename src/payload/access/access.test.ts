import type { AccessArgs } from 'payload';
import { describe, expect, it } from 'vitest';

import { isOperator, ownerOrOperator, selfOrOperator } from './access';

const as = (user: object | null) =>
  ({ req: { user } }) as unknown as AccessArgs;

describe('collection access', () => {
  it('gives a signed-out visitor nothing', () => {
    expect(ownerOrOperator(as(null))).toBe(false);
    expect(selfOrOperator(as(null))).toBe(false);
    expect(isOperator(as(null))).toBe(false);
  });

  it('limits an account to its own rows', () => {
    const user = { id: 'u1', operator: false };
    expect(ownerOrOperator(as(user))).toEqual({ owner: { equals: 'u1' } });
    expect(selfOrOperator(as(user))).toEqual({ id: { equals: 'u1' } });
    expect(isOperator(as(user))).toBe(false);
  });

  it('opens everything to an operator', () => {
    const user = { id: 'u2', operator: true };
    expect(ownerOrOperator(as(user))).toBe(true);
    expect(isOperator(as(user))).toBe(true);
  });
});
