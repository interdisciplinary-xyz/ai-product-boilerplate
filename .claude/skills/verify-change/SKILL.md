---
name: verify-change
description: Prove that a change works before calling it done, committing it or opening a pull request. Says which checks a given change needs and what counts as proof.
---

# Verify a change

## Always

`pnpm gate`: format, lint, types, unused code, secrets, domain rules, env, unit
tests, tool tests. The pre-push hook runs it too. `docs/engineering/quality.md`
says what each tool is for.

## Also, by what changed

| Changed                                      | Run                                                    |
| -------------------------------------------- | ------------------------------------------------------ |
| A screen, an action, a collection, messages  | Use it in `pnpm dev`, then `pnpm test:e2e`             |
| `src/lib`, `src/payload`                     | `pnpm test:coverage`, `pnpm build && pnpm test:e2e`    |
| `src/proxy.ts`, any config                   | `pnpm build && pnpm test:e2e`                          |
| Dependencies                                 | `pnpm build && pnpm test:e2e && pnpm audit`            |
| Devtools, anything imported by a client file | `pnpm build && pnpm check:not-shipped`                 |
| A collection's fields                        | `pnpm generate:types`, and commit the result           |
| `tools/domain`                               | Create a domain, run its gate and e2e, remove it again |
| A prompt or a schema for the model           | The `ai-feature` skill, "Try it for real"              |

For `tools/create-product`: create a product in a scratch folder, and run its gate, build and e2e.

`pnpm test:e2e` tests the LAST build. Run `pnpm build` first, or you are testing
old code. It needs MongoDB and `pnpm exec playwright install chromium` once.

## What counts as proof

- A command you ran after the last edit, and its result.
- For a bug: a test that failed before the fix and passes after it.
- For a screen: you looked at it, wide and at 390 px, in light and dark.

"It should work" is not proof. Say what you did not check.
