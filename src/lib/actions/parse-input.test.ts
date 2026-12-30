import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { parseInput } from './parse-input';

const schema = z.object({ title: z.string().trim().min(1) });

describe('parseInput', () => {
  it('returns what the schema made of the input', () => {
    expect(parseInput(schema, { extra: 1, title: ' Hello ' })).toEqual({
      title: 'Hello',
    });
  });

  it.each([
    ['names the first bad field', { title: '' }, 'title'],
    ['names none when the whole input is wrong', 'text', null],
  ])('%s', (_, input, field) => {
    expect(() => parseInput(schema, input)).toThrow(
      expect.objectContaining({ code: 'INVALID_INPUT', field })
    );
  });
});
