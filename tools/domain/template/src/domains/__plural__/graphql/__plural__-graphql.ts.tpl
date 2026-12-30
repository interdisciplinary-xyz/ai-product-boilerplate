import 'server-only';

import type { GraphqlModule } from '@/lib/graphql/executor';

import { create__Single__, delete__Single__ } from '../actions/__single__-actions';
import * as documents from '../requests/__single__-documents';

export const __PLURAL___GRAPHQL: GraphqlModule = {
  documents: Object.values(documents),
  mutations: {
    create__Single__: (_, input) => create__Single__(input),
    delete__Single__: (_, input) => delete__Single__(input),
  },
  typeDefs: `
    extend type Mutation {
      create__Single__(title: String!): Result!
      delete__Single__(id: ID!): Result!
    }
  `,
};
