import { GRAPHQL_PATH, operationName } from './protocol';

/**
 * Sends one of the app's own documents. A refusal is an answer and resolves
 * with `ok: false`. This throws only when there is no answer: the network, a
 * bad request, a fault on the server.
 */
export const request = async <T>(
  document: string,
  variables: Record<string, unknown> = {}
): Promise<T> => {
  const response = await fetch(GRAPHQL_PATH, {
    body: JSON.stringify({ query: document, variables }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  });
  const body = (await response.json().catch(() => null)) as {
    data?: T;
    errors?: { code?: string }[];
  } | null;
  if (!response.ok || !body?.data) {
    const code = body?.errors?.[0]?.code ?? response.status;
    throw new Error(`GraphQL ${operationName(document)}: ${code}`);
  }
  return body.data;
};
