import 'server-only';

import { parseInput } from '@/lib/actions/parse-input';
import { runAction } from '@/lib/actions/run-action';
import { enforceLimit } from '@/lib/counters/rate-limit';
import { Refusal } from '@/lib/errors/refusal';
import { payloadClient } from '@/lib/payload/client';
import { requireUser } from '@/lib/session/session';

import { create__Single__Schema, delete__Single__Schema } from '../model/__single__';

export const create__Single__ = (input: unknown) =>
  runAction('create__Single__', async () => {
    const user = await requireUser();
    const data = parseInput(create__Single__Schema, input);
    const payload = await payloadClient();
    await enforceLimit(payload, 'write', user.id);
    await payload.create({
      collection: '__plural__',
      data: { ...data, owner: user.id },
      depth: 0,
    });
  });

export const delete__Single__ = (input: unknown) =>
  runAction('delete__Single__', async () => {
    const user = await requireUser();
    const { id } = parseInput(delete__Single__Schema, input);
    const payload = await payloadClient();
    const { docs } = await payload.delete({
      collection: '__plural__',
      where: { and: [{ id: { equals: id } }, { owner: { equals: user.id } }] },
    });
    if (docs.length === 0) {
      throw new Refusal('NOT_FOUND');
    }
  });
