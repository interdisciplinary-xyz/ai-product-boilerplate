import 'server-only';

import {
  buildASTSchema,
  type DocumentNode,
  execute,
  type GraphQLFieldResolver,
  type GraphQLSchema,
  parse,
  validate,
} from 'graphql';

import { reportError } from '@/lib/errors/report-error';

import { operationName, type TransportCode } from './protocol';

/**
 * `any` for the arguments: GraphQL has already checked them against
 * `typeDefs`, which TypeScript cannot see. Actions parse them again with zod.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Resolver = GraphQLFieldResolver<unknown, unknown, any>;

/** What a domain contributes: its documents, its types and its resolvers. */
export type GraphqlModule = {
  documents: readonly string[];
  mutations?: Record<string, Resolver>;
  queries?: Record<string, Resolver>;
  typeDefs: string;
};

export type ExecuteResult =
  { code: TransportCode; ok: false } | { data: unknown; ok: true };

const BASE = `
  type Query { ok: Boolean! }
  type Mutation { ok: Boolean! }
  "On ok: false, code is a RefusalCode and field the input it is about."
  type Result { ok: Boolean! code: String field: String }
`;

const attach = (
  schema: GraphQLSchema,
  typeName: 'Mutation' | 'Query',
  resolvers: Record<string, Resolver> = {}
) => {
  const fields = schema.getType(typeName);
  for (const [name, resolve] of Object.entries(resolvers)) {
    const field =
      fields && 'getFields' in fields ? fields.getFields()[name] : undefined;
    if (!field) {
      throw new Error(`${typeName}.${name} has a resolver but no type`);
    }
    (field as { resolve?: Resolver }).resolve = resolve;
  }
};

/**
 * TRUSTED DOCUMENTS. The endpoint runs the documents the app ships, compared
 * by exact text, and nothing else. So there is no introspection, no depth
 * limit to tune, and no query an attacker can write.
 *
 * Documents are parsed and validated once, at start: a typo fails the boot and
 * the unit test, not a visitor.
 */
export const createExecutor = (modules: readonly GraphqlModule[]) => {
  const schema = buildASTSchema(
    parse([BASE, ...modules.map(({ typeDefs }) => typeDefs)].join('\n'))
  );
  const documents = new Map<string, DocumentNode>();
  for (const { documents: texts, mutations, queries } of modules) {
    attach(schema, 'Mutation', mutations);
    attach(schema, 'Query', queries);
    for (const text of texts) {
      const document = parse(text);
      const errors = validate(schema, document);
      if (errors.length > 0) {
        throw new Error(`${operationName(text)}: ${errors[0]?.message}`);
      }
      documents.set(text, document);
    }
  }

  return async (
    query: string,
    variables: Record<string, unknown>
  ): Promise<ExecuteResult> => {
    const document = documents.get(query);
    if (!document) {
      return { code: 'UNKNOWN_DOCUMENT', ok: false };
    }
    const { data, errors } = await execute({
      document,
      schema,
      variableValues: variables,
    });
    if (errors?.length) {
      // No `data` key: the variables did not fit the types, nothing ran.
      if (data === undefined) {
        return { code: 'BAD_REQUEST', ok: false };
      }
      for (const { originalError } of errors) {
        reportError(originalError ?? new Error('GraphQL execution error'), {
          operation: `graphql ${operationName(query)}`,
        });
      }
      return { code: 'INTERNAL', ok: false };
    }
    return { data, ok: true };
  };
};

export type Executor = ReturnType<typeof createExecutor>;
