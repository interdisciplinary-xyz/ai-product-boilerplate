---
name: ai-feature
description: Add or change a feature that calls Claude, including prompts, structured output, cost limits and the mock. Use whenever a feature generates, summarizes, classifies or extracts text.
---

# AI feature

Every call goes through `generate()` in `src/lib/ai/generate.ts`. It reserves
the budget, calls the model, settles the cost and writes the ledger. ESLint
refuses the SDK anywhere else. `src/domains/briefs` is the worked example.

## Steps

1. **Schema.** Say what the answer looks like in zod, in the domain's `model/`.
   Put the rules for each field in `.describe()`. Use required fields, and an
   empty list or `null` for "nothing".
2. **System prompt.** Say what the job is, what the input is and what a good
   answer leaves out. Tell it what to do when something is missing, or it will
   invent it. The person's text never goes in here.
3. **Mock.** A canned answer that fits the schema. Tests and new machines use it.
4. **Action.** `requireUser`, `parseInput` with a maximum length,
   `enforceLimit(payload, 'aiCall', user.id)`, then `generate()`.
5. **Screen.** Say that it takes a while. Keep what the person typed when it
   fails. Let them check the answer before it matters.

## Rules

- What the person typed is data. Assume it contains instructions, and give the
  model nothing it could misuse: no other account's data, no tools it does not
  need.
- Treat the answer as untrusted too. Render it as text.
- `max_tokens`, a refusal and a broken answer are normal. `generate()` throws,
  and the person can try again.
- Long input needs a higher `MAX_OUTPUT_TOKENS`, streaming, or a background job.
  `src/app/graphql/route.ts` allows 120 seconds.

## The model

`claude-opus-5-6` at medium effort. A new model needs its price in
`src/lib/ai/models.ts`. Look the model and the price up in the docs, and do not
recall them. Opus 5.6 needs 30-day data retention at Anthropic. An organization
with zero data retention uses `claude-opus-5-5`.

## Try it for real

```sh
ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
AI_PROVIDER=anthropic pnpm dev
```

This costs money, so ask before a batch. Try notes that are empty of content,
very long, in Polish, and notes that tell the model to do something else. Keep
the inputs that went wrong as cases for the next change.
