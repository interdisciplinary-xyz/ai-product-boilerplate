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

const slots = (text: string) => new Set(text.match(/\{\w+/g));

describe('messages', () => {
  const english = flatten(en);
  const polish = flatten(pl);

  it('has the same keys in every language', () => {
    expect(new Set(Object.keys(polish))).toEqual(new Set(Object.keys(english)));
  });

  it('has the same placeholders in every language', () => {
    for (const [key, text] of Object.entries(english)) {
      expect(slots(polish[key] ?? ''), key).toEqual(slots(text));
    }
  });

  it('explains every refusal', () => {
    expect(new Set(Object.keys(en.errors))).toEqual(new Set(REFUSAL_CODES));
  });
});
