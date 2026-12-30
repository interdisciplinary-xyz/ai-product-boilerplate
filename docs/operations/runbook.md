# Runbook

## First deployment

1. A MongoDB database that only this product uses, named in the URI. A replica
   set (Atlas has one) gives Payload transactions.
2. Set `MONGODB_URI`, `PAYLOAD_SECRET`, `SITE_URL`, `AI_PROVIDER=anthropic` and
   `ANTHROPIC_API_KEY`. `.env.example` explains each. Use secrets that no other
   environment has.
3. Not on Vercel? Set `TRUST_PROXY_HEADERS=true` if your proxy sets
   `X-Forwarded-For`. Otherwise all visitors share one sign-in limit.
4. Boot once with `PAYLOAD_ENSURE_INDEXES=true`, open `/health`, then remove it.
   Until the indexes exist, two accounts can take the same email.
5. Sign up in the app. Then, with the production environment loaded, run
   `pnpm make:operator <email>`.
6. Check `/health`, sign in, and use the main feature once.

The server allows 120 seconds for `/graphql`. Check that your host's plan does.

Do not start it with `next start -H 127.0.0.1`. Next then takes the language
rewrite for another host, and every page redirects to itself.

## When something is wrong

| You see                                  | Look at                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------- |
| "The environment is not usable" at start | The list under it names each variable                                           |
| Everyone is signed out at once           | `PAYLOAD_SECRET` changed, or `SITE_URL` is not the address in the browser       |
| `/health` answers 503                    | The database. Public pages stay up, and everybody looks signed out              |
| "FAILED" on a screen                     | The server log, by the operation in `[brackets]`                                |
| `no usable answer (max_tokens)`          | The input is long for `MAX_OUTPUT_TOKENS` in `src/lib/ai/provider.constants.ts` |
| `BAD_ORIGIN` from `/graphql`             | A proxy that does not pass on the `Host` or `X-Forwarded-Host` header           |
| AI spending                              | `AI usage` in `/admin`: one row per call                                        |

There is no error tracker yet. `src/lib/errors/report-error.ts` is the one place
to connect one.
