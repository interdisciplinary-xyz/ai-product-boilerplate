import type { ActionResult } from '@/lib/actions/run-action';
import { request } from '@/lib/graphql/client';

import type { BriefPage } from '../model/brief';
import { BRIEFS, CREATE_BRIEF, DELETE_BRIEF } from './brief-documents';

export const requestCreateBrief = async (variables: { notes: string }) =>
  (
    await request<{ createBrief: ActionResult<{ id: string }> }>(
      CREATE_BRIEF,
      variables
    )
  ).createBrief;

export const requestDeleteBrief = async (variables: { id: string }) =>
  (await request<{ deleteBrief: ActionResult }>(DELETE_BRIEF, variables))
    .deleteBrief;

/** Null when the session has ended. */
export const requestBriefs = async (variables: { before: string }) =>
  (await request<{ briefs: BriefPage | null }>(BRIEFS, variables)).briefs;
