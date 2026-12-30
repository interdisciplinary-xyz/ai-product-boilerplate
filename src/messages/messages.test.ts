import { describe, expect, it } from 'vitest';

import { REFUSAL_CODES } from '@/lib/errors/refusal';

import en from './en.json';
import pl from './pl.json';

const flatten = (value: object, prefix = ''): Record<string, string> =>
  Object.entries(value).reduce<Record<string, string>>(
    (out, [key, inner]) =>
      typeof inner === 'string'
        ? { ...out, [prefix + key]: inner }
        : { ...out, ...flatten(inner, `${prefix}${key}.`) },
    {}
  );

const slots = (text: string) => (text.match(/\{\w+/g) ?? []).sort();

describe('messages', () => {
  const english = flatten(en);
  const polish = flatten(pl);

  it('has the same keys in every language', () => {
    expect(Object.keys(polish).sort()).toEqual(Object.keys(english).sort());
  });

  it('has the same placeholders in every language', () => {
    for (const [key, text] of Object.entries(english)) {
      expect(slots(polish[key] ?? ''), key).toEqual(slots(text));
    }
  });

  it('explains every refusal', () => {
    expect(Object.keys(en.errors).sort()).toEqual([...REFUSAL_CODES].sort());
  });
});
