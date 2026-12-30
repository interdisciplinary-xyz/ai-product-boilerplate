---
name: new-domain
description: Add a new area to the app with its own data, screens and GraphQL operations, or remove one. Use for "add invoices", "let people keep notes", or any feature that stores something new.
---

# New domain

## Create

```sh
pnpm create:domain time-entries --single time-entry
```

You get a collection, an owner-scoped loader, create and delete actions, the
GraphQL operations, a list, a form, a page, a menu item, messages in both
languages and an e2e test. It works at once: open `/time-entries`.

Leave `--single` out when the singular is the plural without its last `s`.

## Then make it real

Work in this order. Each step uses the one before it.

1. **Fields** in `src/payload/collections/<name>/`. Run `pnpm generate:types`.
2. **Schema** in `model/`. Limits live here, and the form uses the same ones.
3. **Loader** in `data/`. Keep the `owner` clause. Add an index for each new
   sort or filter.
4. **Actions** in `actions/`: `requireUser`, `parseInput`, `enforceLimit`, then
   the work. Refuse with `throw new Refusal(CODE)`.
5. **Operations**: the document in `requests/`, the type and the resolver in
   `graphql/`. A mistake fails `pnpm test`, not a visitor.
6. **Components**. Every write goes through `useSubmit`.
7. **Messages**. Rewrite the generated ones, and translate the Polish title.
8. **E2e**. Keep the test that a second account sees nothing.

A domain that needs another one declares it in `src/domains/domains.json`. If
that makes a cycle, compose the two in `src/app` instead.

## Remove

`pnpm remove:domain briefs` deletes the code and every registration. It does not
touch the database. Commit first.

## Done when

`pnpm gate` and `pnpm test:e2e` pass, and you have used the page yourself.
