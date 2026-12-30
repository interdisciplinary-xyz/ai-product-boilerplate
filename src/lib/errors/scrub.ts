/** What must not reach a log or an error tracker, whoever wrote the message. */
const RULES: readonly (readonly [RegExp, string])[] = [
  [/\b(mongodb(?:\+srv)?|https?):\/\/[^\s/@]{1,300}@/gi, '$1://[credentials]@'],
  [/[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63})+/g, '[email]'],
  [/\b(?:sk|pk|rk|whsec)[-_][\w-]{8,}/g, '[key]'],
  [/\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[token]'],
  [/\b(Bearer|JWT)\s+\S+/gi, '$1 [token]'],
  [/(https?:\/\/[^\s?#]+)[?#]\S+/gi, '$1'],
];

/** A message can carry a whole request body. This much is plenty to debug with. */
const MAX_LENGTH = 10_000;

/** The patterns are bounded, so a crafted message cannot make this slow. */
export const scrub = (text: string): string =>
  RULES.reduce(
    (out, [pattern, safe]) => out.replace(pattern, safe),
    text.slice(0, MAX_LENGTH)
  );
