import 'server-only';

import { parseInput } from '@/lib/actions/parse-input';
import { runAction } from '@/lib/actions/run-action';
import { generate } from '@/lib/ai/generate';
import { enforceLimit } from '@/lib/counters/rate-limit';
import { Refusal } from '@/lib/errors/refusal';
import { payloadClient } from '@/lib/payload/client';
import { requireUser } from '@/lib/session/session';

import { loadBrief } from '../data/load-briefs';
import {
  briefContentSchema,
  createBriefSchema,
  deleteBriefSchema,
} from '../model/brief';
import { BRIEF_SYSTEM, mockBrief } from '../model/prompt';

/** The order every action keeps: who, what, how often, then the work. */
export const createBrief = (input: unknown) =>
  runAction('createBrief', async () => {
    const user = await requireUser();
    const { notes } = parseInput(createBriefSchema, input);
    const payload = await payloadClient();
    await enforceLimit(payload, 'aiCall', user.id);
    const content = await generate(payload, user.id, {
      mock: () => mockBrief(notes),
      operation: 'createBrief',
      schema: briefContentSchema,
      system: BRIEF_SYSTEM,
      userText: notes,
    });
    const { id } = await payload.create({
      collection: 'briefs',
      data: { ...content, notes, owner: user.id },
      depth: 0,
    });
    return { id };
  });

export const deleteBrief = (input: unknown) =>
  runAction('deleteBrief', async () => {
    const user = await requireUser();
    const { id } = parseInput(deleteBriefSchema, input);
    const brief = await loadBrief(user.id, id);
    if (!brief) {
      throw new Refusal('NOT_FOUND');
    }
    const payload = await payloadClient();
    await payload.delete({ collection: 'briefs', id: brief.id });
  });
