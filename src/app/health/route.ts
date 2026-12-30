import { reportError } from '@/lib/errors/report-error';
import { payloadClient } from '@/lib/payload/client';

export const dynamic = 'force-dynamic';

/** For an uptime check: 200 when the database answers. Says nothing else. */
export const GET = async (): Promise<Response> => {
  try {
    const payload = await payloadClient();
    await payload.count({ collection: 'users' });
    return Response.json({ ok: true });
  } catch (error) {
    reportError(error, { operation: 'health' });
    return Response.json({ ok: false }, { status: 503 });
  }
};
