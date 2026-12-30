import 'server-only';

import type { GraphqlModule } from '@/lib/graphql/executor';

import {
  deleteAccount,
  signIn,
  signOut,
  signUp,
} from '../actions/account-actions';
import * as documents from '../requests/account-documents';

export const ACCOUNT_GRAPHQL: GraphqlModule = {
  documents: Object.values(documents),
  mutations: {
    deleteAccount: (_, input) => deleteAccount(input),
    signIn: (_, input) => signIn(input),
    signOut: () => signOut(),
    signUp: (_, input) => signUp(input),
  },
  typeDefs: `
    extend type Mutation {
      deleteAccount(password: String!): Result!
      signIn(email: String!, password: String!): Result!
      signOut: Result!
      signUp(email: String!, name: String!, password: String!): Result!
    }
  `,
};
