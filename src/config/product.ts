/**
 * What this product is called. `pnpm create:product` rewrites these values;
 * nothing else in `src/` spells the name out.
 *
 * `slug` also names the session cookie and the browser storage keys, so two
 * products on localhost do not sign each other out.
 */
export const PRODUCT = {
  name: 'Clearbrief',
  slug: 'ai-product-boilerplate',
} as const;
