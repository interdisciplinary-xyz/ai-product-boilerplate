# Code quality

Each tool is here because it found something real in this repository, or guards
something no other tool sees. One that repeats another costs time and trust.

## What runs

| Tool                                | What it catches                                                    | Where            |
| ----------------------------------- | ------------------------------------------------------------------ | ---------------- |
| Prettier                            | Formatting                                                         | commit, gate, CI |
| ESLint 10, typescript-eslint strict | Unsafe types, forgotten promises, deprecated APIs                  | commit, gate, CI |
| eslint-plugin-sonarjs, -regexp      | Functions too tangled to follow, regular expressions that can hang | commit, gate, CI |
| eslint-plugin-better-tailwindcss    | Classes that do not exist or cancel each other                     | commit, gate, CI |
| eslint-plugin-jsx-a11y, react-hooks | Inaccessible markup, broken hooks                                  | commit, gate, CI |
| eslint-plugin-playwright            | Browser tests that wait for the wrong thing or check nothing       | commit, gate, CI |
| Knip                                | Files, exports and dependencies nobody uses                        | gate, CI         |
| Secretlint                          | Keys and tokens, before they reach a commit                        | commit, gate, CI |
| `pnpm audit:domains`, `audit:env`   | This repository's own rules                                        | gate, CI         |
| Vitest, unit                        | Logic                                                              | gate, CI         |
| Vitest, integration                 | Money, limits and access against a real MongoDB                    | CI               |
| Vitest coverage                     | Shared code nobody tests. The floor is in `vitest.config.ts`       | CI               |
| Playwright with axe                 | The product in a browser, and its accessibility                    | CI               |
| CodeQL                              | Data that flows from a request to somewhere dangerous              | CI, weekly       |
| actionlint, zizmor                  | Broken or unsafe workflows                                         | CI               |
| `pnpm audit`, Dependabot            | Known vulnerabilities, old versions                                | CI, weekly       |

`pnpm test:coverage` runs the unit and integration tests together. The first
integration run downloads MongoDB, so the gate leaves them out and stays offline.

## Rules

- **A rule is an error or it is off.** Nobody reads warnings.
- **Turning a rule off needs a reason** next to it, in `eslint.config.mjs` or
  after `--` in the comment. An unused disable comment is an error.
- **The coverage floor goes up, never down.** It covers `src/lib` and
  `src/payload`. The domains are covered by the browser tests, which it does not
  count.
- **Actions are pinned to a commit.** A tag can be moved to other code.
- **A new package version waits three days** (`pnpm-workspace.yaml`), a week in Dependabot.

## Tried and left out

| Tool                   | Why                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| Biome, Oxlint          | Faster, but they do not replace the type-aware and Sonar rules, and lint takes seconds here |
| eslint-plugin-security | 74 reports, one of them real, and the regexp and Sonar plugins found that one too           |
| jscpd                  | 1% duplication, all of it page boilerplate                                                  |
| @vitest/eslint-plugin  | It needs TypeScript 6                                                                       |

`eslint-plugin-jsx-a11y` does not declare ESLint 10 yet. It was checked: 9 and 10
report the same on a file of planted mistakes. `package.json` allows it.
