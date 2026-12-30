import type { ActionResult } from '@/lib/actions/run-action';
import { request } from '@/lib/graphql/client';

import { CREATE___SINGLE__, DELETE___SINGLE__ } from './__single__-documents';

export const requestCreate__Single__ = async (variables: { title: string }) =>
  (
    await request<{ create__Single__: ActionResult }>(
      CREATE___SINGLE__,
      variables
    )
  ).create__Single__;

export const requestDelete__Single__ = async (variables: { id: string }) =>
  (
    await request<{ delete__Single__: ActionResult }>(
      DELETE___SINGLE__,
      variables
    )
  ).delete__Single__;
