# Security

What holds, and the place that makes it hold.

| Promise                                       | Enforced by                                                                                                                              |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| An account sees only its own rows             | The `owner` clause in each loader and action. For `/api` and `/admin`: `src/payload/access/access.ts`                                    |
| Nobody becomes an operator by asking          | Field access and a hook in `src/payload/collections/users/users.ts`; the bootstrap routes answer 404 (`src/lib/routes/closed-routes.ts`) |
| Signing out ends the session                  | Server-side sessions (`useSessions`)                                                                                                     |
| Another site cannot act for a visitor         | `src/lib/routes/same-origin.ts`, a `SameSite=Lax` cookie, JSON only                                                                      |
| A stranger cannot write a query               | Trusted documents, `src/lib/graphql/executor.ts`                                                                                         |
| Passwords cannot be guessed quickly           | Five tries lock an account for ten minutes; `src/lib/counters/rate-limit.ts` limits an address                                           |
| One account cannot spend more than its budget | The reservation in `src/lib/ai/budget.ts`                                                                                                |
| Injected script does not run                  | The nonce policy in `src/lib/csp/policy.ts`                                                                                              |
| Errors do not leak                            | `runAction` hides the text from people, `src/lib/errors/scrub.ts` cleans the log                                                         |
| Deleting an account deletes its data          | `src/payload/hooks/delete-owned-rows.ts`, for every collection with an `owner`                                                           |
| The app does not start half-configured        | `src/instrumentation.ts`                                                                                                                 |

## Known limits

- **No email.** So there is no address check and no password reset. Both of
  Payload's reset routes are closed. Add an email adapter before real people
  depend on their account, then open them.
- **Sign-up says when an email is taken.** With email you can answer the same
  either way and send the difference.
- **The budget can be passed by one call.** A reservation covers one attempt. If
  a safety refusal moves the request to a fallback model, the second attempt is
  counted, but only afterwards.
- **`style-src` allows inline styles.** Payload's admin needs it.
- **Backups and logs** keep deleted data for as long as you keep them.
