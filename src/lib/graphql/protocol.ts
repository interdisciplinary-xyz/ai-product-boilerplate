/** Shared by the endpoint and the browser client. */
export const GRAPHQL_PATH = '/graphql';

export type TransportCode =
  'BAD_ORIGIN' | 'BAD_REQUEST' | 'INTERNAL' | 'TOO_LARGE' | 'UNKNOWN_DOCUMENT';

/** `query Name` or `mutation Name`. Every document has a name. */
export const operationName = (document: string): string =>
  /\b(?:query|mutation)\s+(\w+)/.exec(document)?.[1] ?? 'anonymous';
