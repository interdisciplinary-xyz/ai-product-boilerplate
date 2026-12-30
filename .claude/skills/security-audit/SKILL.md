---
name: security-audit
description: Audit the app's security step by step, covering access rules, endpoints, sessions, secrets, prompt injection and dependencies. Use before a release or when asked whether something is safe to ship.
---

# Security audit

`docs/engineering/security.md` says what should hold. This checks that it does.

1. **Entrances.** List `src/app/**/route.ts`, the operations in each domain's
   `requests/`, and Payload's `/api` and `/admin`. Is there one nobody planned?
2. **Ownership.** For each loader and action, find the `owner` clause. Then take
   the id of one account's row and ask for it as another account: the page, the
   GraphQL operation and `/api/<collection>/<id>`.
3. **Access rules.** Read every `access` in `src/payload/collections`. A missing
   operation means Payload's default: any signed-in account.
4. **Privilege.** Can any request set `operator`? Try sign-up, `/api/users` and
   an update.
5. **Endpoint.** `/graphql` refuses another origin, no origin, an unknown
   document and a body over the limit. `e2e/surface.e2e.ts` covers these.
6. **Limits.** Everything that costs money or guesses a password calls
   `enforceLimit`. In production, `TRUST_PROXY_HEADERS` matches the host.
7. **Model.** The person's text is only in the user turn. The answer is shown as
   text. The prompt holds nobody else's data.
8. **Secrets.** `git log -p | rg -i "sk-ant|mongodb\+srv://[^ ]*@"` finds
   nothing. `pnpm build && pnpm check:not-shipped` passes.
9. **Headers.** The production response has a CSP with a nonce and without
   `unsafe-eval`.
10. **Dependencies.** `pnpm audit --prod`. Say whether the affected code runs.

Report what you showed, what you could not confirm, and what you did not check.
