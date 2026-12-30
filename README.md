# ai-product-boilerplate

Start a new AI product with accounts, an admin panel, a spending limit and tests
already working. TypeScript, Next.js, React, Tailwind CSS, Payload CMS, GraphQL.

![The example app: rough notes turned into a structured brief](docs/images/brief.png)

The example app, Clearbrief, turns rough notes into a brief with Claude. It runs
without an API key: until you connect one, a mock answers.

## Start a product

```sh
git clone https://github.com/interdisciplinary-xyz/ai-product-boilerplate.git
cd ai-product-boilerplate
nvm install && corepack enable
pnpm install
pnpm create:product ../my-product --name "My Product" --without-example
```

The command prints the next steps. In Claude Code, the `new-product` skill takes
you through the rest: the wording, the look and the first feature.

## Run the example

You need MongoDB on port 27017.

```sh
pnpm setup:env
pnpm dev
```

Open http://localhost:3000 and create an account. To open `/admin`, run
`pnpm make:operator <your email>`.

To have Claude write the briefs, set `AI_PROVIDER=anthropic` in `.env.local` and
sign in:

```sh
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

The model is Claude Opus 5.6. It needs 30-day data retention at Anthropic. If
your organization has zero data retention, set `AI_MODEL=claude-opus-5-5`.

## What you get

- **Accounts** with sign-up, sign-in, sessions that end on the server, and
  deletion that takes the data along. Payload keeps them, so `/admin` shares them.
- **AI calls with a limit.** Structured answers checked by a schema, a monthly
  budget per account that is reserved before each call, and a ledger.
- **GraphQL** that runs only the documents the app ships.
- **A strict base**: a CSP with a nonce, same-origin checks, rate limits, no
  start with a broken environment.
- **English and Polish**, light and dark, checked for accessibility.
- **Generators**: `pnpm create:domain invoices` adds a working area with its own
  collection, screens, operations and tests. `pnpm remove:domain` takes one out.
- **A Claude Code team**: six agents, seven skills, and hooks that hold them to
  the rules. See [AGENTS.md](AGENTS.md).

## What you do not get yet

Email (so no password reset), payments, file uploads, background jobs, an error
tracker and a rich-text editor. For the editor, add
`@payloadcms/richtext-lexical` and set `editor` in `src/payload.config.ts`. [Security](docs/engineering/security.md) lists the known limits.

## Read more

- [Architecture](docs/engineering/architecture.md): where code goes, and why
- [GraphQL](docs/engineering/graphql.md): adding an operation
- [Runbook](docs/operations/runbook.md): the first deployment, and trouble
- [Branches and releases](docs/process/branches-and-releases.md)

MIT licensed.
