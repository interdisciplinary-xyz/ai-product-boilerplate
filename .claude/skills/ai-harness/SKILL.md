---
name: ai-harness
description: The standard for this repo's agents, skills, hooks and tools. Use before adding or changing anything in .claude or tools, or when an agent keeps getting something wrong.
---

# The harness

## Where a rule goes

Take the first that fits. A rule nobody enforces is a wish.

1. **A check that fails**: a type, an ESLint rule, a test, an audit in `tools/`.
2. **A hook** that stops the action: `.claude/hooks/`, with its rule in
   `tools/harness/` so that it can be tested.
3. **A skill**, for steps that need judgement.
4. **One line in `AGENTS.md`**, for what every session must know. It is always
   loaded, so it stays short.

When an agent gets something wrong twice, move the rule up this list. Do not
write it in capitals.

## Who owns what

| Agent             | Owns                                                                  |
| ----------------- | --------------------------------------------------------------------- |
| feature-engineer  | `src/domains`, `src/app`, `src/payload`, `src/messages`, `src/config` |
| platform-engineer | `src/lib`, `src/i18n`, `tools`, `scripts`, `.github`, `.claude`       |
| qa-engineer       | `e2e`                                                                 |
| product-planner   | `docs/product`                                                        |
| reviewer          | Nothing. Read-only.                                                   |
| security-auditor  | Nothing. Read-only.                                                   |

A path has one owner. Add an agent only for work that needs other tools, other
knowledge or a fresh pair of eyes. A job title is not a reason.

## An agent

- `description` is at most 300 characters and says when to use it.
- `tools` is always listed. Without the list an agent gets every tool.
- A read-only agent has no Edit or Write, and the read-only hook on Bash.
- `model` follows the cost of a mistake nobody notices.
- The report always has "Not verified".

## A skill

The `description` holds the words a person would use. The body has steps, not
background. It names real commands and real paths.

`pnpm test:tools` checks all of this, and that every path and `pnpm` command
that an agent, a skill or a doc names exists.
