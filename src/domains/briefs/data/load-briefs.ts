import 'server-only';

import type { Where } from 'payload';

import { payloadClient } from '@/lib/payload/client';
import type { Brief } from '@/payload-types';

import type { BriefPage } from '../model/brief';

const PAGE_SIZE = 10;

const isObjectId = (id: string) => /^[a-f\d]{24}$/i.test(id);

/** Newest first. The Local API skips access rules, so the owner is in the query. */
export const loadBriefs = async (
  ownerId: string,
  before: string | null = null
): Promise<BriefPage> => {
  const payload = await payloadClient();
  const where: Where = { owner: { equals: ownerId } };
  if (before && !Number.isNaN(Date.parse(before))) {
    where.createdAt = { less_than: before };
  }
  const { docs } = await payload.find({
    collection: 'briefs',
    depth: 0,
    limit: PAGE_SIZE + 1,
    pagination: false,
    select: { createdAt: true, summary: true, title: true },
    sort: '-createdAt',
    where,
  });
  const items = docs
    .slice(0, PAGE_SIZE)
    .map(({ createdAt, id, summary, title }) => ({
      createdAt,
      id,
      summary,
      title,
    }));
  return {
    items,
    next: docs.length > PAGE_SIZE ? (items.at(-1)?.createdAt ?? null) : null,
  };
};

/** Null when it does not exist and when it is somebody else's. */
export const loadBrief = async (
  ownerId: string,
  id: string
): Promise<Brief | null> => {
  if (!isObjectId(id)) {
    return null;
  }
  const payload = await payloadClient();
  const { docs } = await payload.find({
    collection: 'briefs',
    depth: 0,
    limit: 1,
    pagination: false,
    where: { and: [{ id: { equals: id } }, { owner: { equals: ownerId } }] },
  });
  return docs[0] ?? null;
};
