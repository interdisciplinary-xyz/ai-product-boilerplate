import 'server-only';

import { z } from 'zod';

import { isSameOrigin } from '@/lib/routes/same-origin';

import type { Executor } from './executor';
import type { TransportCode } from './protocol';

const MAX_BYTES = 256 * 1024;

const STATUS: Record<TransportCode, number> = {
  BAD_ORIGIN: 403,
  BAD_REQUEST: 400,
  INTERNAL: 500,
  TOO_LARGE: 413,
  UNKNOWN_DOCUMENT: 400,
};

const requestSchema = z.strictObject({
  query: z.string(),
  variables: z.record(z.string(), z.unknown()),
});

const HEADERS = { 'Cache-Control': 'private, no-store' };

const fail = (code: TransportCode) =>
  Response.json(
    { errors: [{ code }] },
    { headers: HEADERS, status: STATUS[code] }
  );

/** Reads at most `MAX_BYTES`, whatever `Content-Length` claims. */
const readBody = async (request: Request): Promise<string | null> => {
  const reader = request.body?.getReader();
  if (!reader) {
    return '';
  }
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      return text + decoder.decode();
    }
    bytes += value.byteLength;
    if (bytes > MAX_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
};

/**
 * The HTTP side. The origin is checked before the body is read. A cross-site
 * form cannot send JSON, so any other content type is refused.
 */
export const graphqlHandler =
  (run: Executor) =>
  async (request: Request): Promise<Response> => {
    if (!isSameOrigin(request.headers)) {
      return fail('BAD_ORIGIN');
    }
    if (!request.headers.get('content-type')?.startsWith('application/json')) {
      return fail('BAD_REQUEST');
    }
    const body = await readBody(request);
    if (body === null) {
      return fail('TOO_LARGE');
    }
    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      return fail('BAD_REQUEST');
    }
    const parsed = requestSchema.safeParse(json);
    if (!parsed.success) {
      return fail('BAD_REQUEST');
    }
    const result = await run(parsed.data.query, parsed.data.variables);
    return result.ok
      ? Response.json({ data: result.data }, { headers: HEADERS })
      : fail(result.code);
  };
