import 'server-only';

import { payloadClient } from '@/lib/payload/client';

import type { __Single__Item } from '../model/__single__';

const LIMIT = 50;

/** Newest first. The Local API skips access rules, so the owner is in the query. */
export const load__Plural__ = async (
  ownerId: string
): Promise<__Single__Item[]> => {
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: '__plural__',
    depth: 0,
    limit: LIMIT,
    pagination: false,
    sort: '-createdAt',
    where: { owner: { equals: ownerId } },
  });
  return docs.map(({ createdAt, id, title }) => ({ createdAt, id, title }));
};
