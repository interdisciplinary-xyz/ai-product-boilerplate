import { afterEach, describe, expect, it, vi } from 'vitest';

import { createExecutor, type GraphqlModule } from './executor';
import { graphqlHandler } from './handler';

const HELLO = 'query Hello($name: String!) { hello(name: $name) }';
const BOOM = 'mutation Boom { boom }';

const greetings: GraphqlModule = {
  documents: [HELLO, BOOM],
  mutations: {
    boom: () => {
      throw new Error('E11000 at db.internal');
    },
  },
  queries: { hello: (_, { name }) => `Hello ${String(name)}` },
  typeDefs: `
    extend type Query { hello(name: String!): String! }
    extend type Mutation { boom: Boolean }
  `,
};

const handle = graphqlHandler(createExecutor([greetings]));
const log = vi.spyOn(console, 'error').mockImplementation(() => {});
afterEach(() => log.mockClear());

const post = async (body: unknown, headers: Record<string, string> = {}) => {
  const response = await handle(
    new Request('http://a.test/graphql', {
      body: typeof body === 'string' ? body : JSON.stringify(body),
      headers: {
        'content-type': 'application/json',
        host: 'a.test',
        origin: 'http://a.test',
        ...headers,
      },
      method: 'POST',
    })
  );
  return { json: await response.json(), status: response.status };
};

describe('the GraphQL endpoint', () => {
  it('runs a document the app ships', async () => {
    expect(await post({ query: HELLO, variables: { name: 'Ann' } })).toEqual({
      json: { data: { hello: 'Hello Ann' } },
      status: 200,
    });
  });

  it.each([
    ['introspection', '{ __schema { types { name } } }'],
    ['a document that differs by one space', `${HELLO} `],
  ])('refuses %s', async (_, query) => {
    const { json, status } = await post({ query, variables: {} });
    expect(status).toBe(400);
    expect(json.errors[0].code).toBe('UNKNOWN_DOCUMENT');
  });

  it('refuses another site, and a content type a form can send', async () => {
    const body = { query: HELLO, variables: { name: 'x' } };
    expect((await post(body, { origin: 'http://evil.test' })).status).toBe(403);
    expect((await post(body, { 'content-type': 'text/plain' })).status).toBe(
      400
    );
  });

  it('refuses wrong variables, broken JSON and a huge body', async () => {
    expect((await post({ query: HELLO, variables: {} })).status).toBe(400);
    expect((await post('{')).status).toBe(400);
    expect((await post('x'.repeat(300 * 1024))).status).toBe(413);
  });

  it('reports a fault and does not show its text', async () => {
    const { json, status } = await post({ query: BOOM, variables: {} });
    expect(status).toBe(500);
    expect(JSON.stringify(json)).not.toContain('db.internal');
    expect(log).toHaveBeenCalledOnce();
  });

  it('fails at start when a document does not fit the schema', () => {
    expect(() =>
      createExecutor([{ ...greetings, documents: ['query Bad { nope }'] }])
    ).toThrow('Bad');
  });
});
