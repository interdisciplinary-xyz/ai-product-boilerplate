# GraphQL

The browser talks to one endpoint, `POST /graphql`. It runs only the documents
in this repository, compared by exact text. These are trusted documents.

## Why not Payload's own endpoint

Payload can serve GraphQL for every collection. It answers any query anyone
writes, so each collection's access rules and a complexity limit are all that
stand between a stranger and the data. Here a stranger can only send what the
app already sends. Payload's endpoint is turned off in `src/payload.config.ts`.
The admin panel uses Payload's REST API, which stays on, behind the access rules
in `src/payload/access/access.ts`.

Turn Payload's endpoint on when other people's software needs to query your
data. Review every `access` rule first and set `maxComplexity`.

## Add an operation

1. The document, in the domain's `requests/<name>-documents.ts`. Give it a name.
2. A typed function that sends it, in `requests/<name>-requests.ts`.
3. The type (`extend type Mutation { … }`) and the resolver, in `graphql/`.

A new domain also adds its module to `src/app/graphql/schema.ts`.
`pnpm create:domain` does that.

Every document is checked against the schema when the server starts, and in
`src/app/graphql/schema.test.ts`. A typo fails the test.

## Answers

- A **mutation** answers `{ ok, code, field }`, plus its own data. `ok: false`
  is an answer, with HTTP 200.
- A **query** answers data, or `null` when the session has ended.
- A transport error has a code from `src/lib/graphql/protocol.ts` and an HTTP
  status. The browser client throws it.
