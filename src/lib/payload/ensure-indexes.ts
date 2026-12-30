/**
 * Whether this boot may create indexes. Building them on every cold start
 * costs seconds, so a deployment does it once, on purpose. A `unique` field
 * enforces nothing until its index exists.
 */
export const shouldEnsureIndexes = (): boolean =>
  process.env.NODE_ENV !== 'production' ||
  process.env.PAYLOAD_ENSURE_INDEXES === 'true';
