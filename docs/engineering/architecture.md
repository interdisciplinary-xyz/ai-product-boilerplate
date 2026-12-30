# Architecture

## The map

```
src/app        routes: pages, /graphql, /health, Payload's /admin and /api
src/domains    the product, one folder per area
src/lib        what every domain stands on; knows no domain
src/payload    collections, access rules, hooks
src/config     the name and the menu
src/i18n       languages and links that keep the language
src/messages   every visible word
src/proxy.ts   CSP nonce, language, closed routes
```

`src/app` puts domains together. When a screen needs two domains, the page
imports both. The domains do not import each other for it.

## A domain

```
briefs/
  model/        types, zod schemas, prompts. Runs anywhere
  data/         loaders. Server only
  actions/      writes. Server only
  requests/     GraphQL documents, and the functions the browser calls
  graphql/      types and resolvers. Server only
  components/   <name>/<name>.tsx, <name>.constants.ts for its types, index.ts
  index.ts      what others may import, safe for the browser
  server.ts     what others may import on the server
```

A folder appears when it has something in it. A domain needs `index.ts` or
`server.ts`, not both.

## The rules

`pnpm audit:domains` enforces these:

- `src/domains/domains.json` lists every domain and what it may import. The
  graph has no cycle. `ui` imports nothing.
- Another domain is reached through `@/domains/<name>` or
  `@/domains/<name>/server`. Your own is reached by a relative path.
- `src/lib`, `src/payload`, `src/config` and `src/i18n` import no domain.
- Files in `data`, `actions` and `graphql`, and `server.ts`, import
  `server-only`. A client component that pulls one in then fails the build.

## A write, from click to row

1. The form calls `useSubmit`, which calls a function in `requests/`.
2. `POST /graphql` checks the origin, the size and the document.
3. The resolver calls an action. `runAction` wraps it.
4. The action: who is it, is the input valid, too often, then the work.
5. A `Refusal` comes back as `{ ok: false, code }`, and the form shows
   `errors.<code>` in the person's language. Any other error is reported with
   its secrets removed, and the person sees `FAILED`.

A read for the first render skips all of this: the page calls a loader.

## Decisions

| Decision                           | Why                                                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| One app, no packages               | A package is worth it with two users or a hard boundary. Domains with an audit give the boundary                                      |
| Payload owns accounts and sessions | One identity for the app and `/admin`, and no outside service on day one                                                              |
| Trusted GraphQL documents          | See [graphql.md](graphql.md)                                                                                                          |
| Counters in MongoDB                | Rate limits and budgets hold across server instances with no extra service. For heavy traffic, move `src/lib/counters` to Redis       |
| Every page is dynamic              | A strict CSP needs a fresh nonce for each response. For a large public site, give the marketing pages their own policy and cache them |
| Budget reserved before the call    | Check-then-add lets parallel requests all pass                                                                                        |
| TypeScript 5.9, Vitest 4           | One major behind, until Payload and the rest are known to work with the next                                                          |
