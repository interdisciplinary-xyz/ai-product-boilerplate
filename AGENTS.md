# Working in this repository

TypeScript, Next.js (App Router), React, Tailwind CSS, Payload CMS on MongoDB,
GraphQL. One app, no monorepo.

## Commands

| Command                            | What it does                                            |
| ---------------------------------- | ------------------------------------------------------- |
| `pnpm dev`                         | The app on port 3000. Needs MongoDB and `.env.local`    |
| `pnpm gate`                        | Every check that needs no database. Run before a commit |
| `pnpm test:coverage`               | Unit and integration tests, on a MongoDB of their own   |
| `pnpm build`, then `pnpm test:e2e` | The browser tests, against the last build               |
| `pnpm create:domain <plural>`      | A working feature area to start from                    |
| `pnpm generate:types`              | After changing a collection                             |
| `pnpm make:operator <email>`       | Opens `/admin` to an existing account                   |

## Rules

1. **Where code goes** is in `docs/engineering/architecture.md`. Domains talk
   through `@/domains/<name>` and `@/domains/<name>/server`, never deeper.
2. **Filter by owner** in every loader and action. Payload's Local API skips
   access rules.
3. **The browser reads and writes through `/graphql`**, with documents the app
   ships. Server components call loaders. No server actions.
4. **Say no with `throw new Refusal(CODE)`.** Every action ends in `runAction`.
   Every write in the browser goes through `useSubmit`.
5. **Models are called only by `generate()`** in `src/lib/ai/generate.ts`.
6. **All visible text** is in `src/messages`, in every language.
7. **Never read or print `.env.local`.** Never commit a secret.
8. **Done means shown.** Say what you ran and what you did not check. The
   `verify-change` skill says which checks a change needs.
9. **Pull requests** follow `docs/process/branches-and-releases.md`. A hook stops
   a wrong base.

Skills: `new-product`, `new-domain`, `ai-feature`, `verify-change`,
`security-audit`, `release`, `ai-harness`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
