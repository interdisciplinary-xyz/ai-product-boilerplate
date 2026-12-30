/** What must not reach a log or an error tracker, whoever wrote the message. */
const RULES: readonly (readonly [RegExp, string])[] = [
  [/\b(mongodb(?:\+srv)?|https?):\/\/[^\s/@]+@/gi, '$1://[credentials]@'],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]'],
  [/\b(?:sk|pk|rk|whsec)[-_][\w-]{8,}/g, '[key]'],
  [/\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[token]'],
  [/\b(Bearer|JWT)\s+\S+/gi, '$1 [token]'],
  [/(https?:\/\/[^\s?#]+)[?#]\S+/gi, '$1'],
];

export const scrub = (text: string): string =>
  RULES.reduce((out, [pattern, safe]) => out.replace(pattern, safe), text);
