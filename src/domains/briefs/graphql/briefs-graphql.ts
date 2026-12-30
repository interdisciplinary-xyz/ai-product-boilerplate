import 'server-only';

import type { GraphqlModule } from '@/lib/graphql/executor';
import { currentUser } from '@/lib/session/session';

import { createBrief, deleteBrief } from '../actions/brief-actions';
import { loadBriefs } from '../data/load-briefs';
import * as documents from '../requests/brief-documents';

export const BRIEFS_GRAPHQL: GraphqlModule = {
  documents: Object.values(documents),
  mutations: {
    createBrief: (_, input) => createBrief(input),
    deleteBrief: (_, input) => deleteBrief(input),
  },
  queries: {
    briefs: async (_, { before }) => {
      const user = await currentUser();
      if (!user) {
        return null;
      }
      return loadBriefs(user.id, typeof before === 'string' ? before : null);
    },
  },
  typeDefs: `
    type BriefSummary { id: ID! title: String! summary: String! createdAt: String! }
    type BriefPage { items: [BriefSummary!]! next: String }
    type CreateBriefResult { ok: Boolean! code: String field: String id: ID }
    extend type Query { briefs(before: String): BriefPage }
    extend type Mutation {
      createBrief(notes: String!): CreateBriefResult!
      deleteBrief(id: ID!): Result!
    }
  `,
};
