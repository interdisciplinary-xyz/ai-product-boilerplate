---
name: new-product
description: Start a new product from this boilerplate. Use when someone wants a new app, a new repo from the template, or has just created a copy and needs to make the copy their own.
---

# New product

## 1. Create the copy

From the boilerplate:

```sh
pnpm create:product ../my-product --name "My Product" --without-example
```

`--without-example` leaves out the `briefs` domain. Keep the example when the
new product also turns text into something with a model: it is the pattern.

Then, in the new folder: `pnpm install`, `pnpm setup:env`,
`pnpm generate:types`, `pnpm gate`, `pnpm dev`.

## 2. Settle these with the person

Ask only what the conversation has not answered.

1. Who is it for, and what can they do in the first version?
2. Which languages? English and Polish are set up.
3. Does it call a model? What may one account spend per month?
4. What personal data does it hold, and when is it deleted?

The product-planner agent writes the answers to `docs/product/`.

## 3. Make it theirs

| What                   | Where                                                   |
| ---------------------- | ------------------------------------------------------- |
| Name and slug          | `src/config/product.ts`                                 |
| Start page and wording | `home` in `src/messages/en.json` and `pl.json`          |
| Colours and font       | `src/app/[locale]/globals.css`, `layout.tsx` next to it |
| Icon                   | `src/app/icon.svg`                                      |
| Menu, and first page   | `src/config/navigation.ts`                              |
| Languages              | `src/i18n/routing.ts` and one file in `src/messages`    |

Check both colour schemes at `/design-system`.

## 4. Build the first domain

Use the `new-domain` skill.

## 5. Finish

- [ ] `README.md` says what it does in its first sentence.
- [ ] No "Clearbrief" is left: `rg -i clearbrief`.
- [ ] `pnpm gate`, `pnpm build`, `pnpm check:not-shipped`, `pnpm test:e2e` pass.
- [ ] Someone other than the author has read the start page.

Create the GitHub repository and deploy only when the person asks for it.
`docs/operations/runbook.md` has the first deployment.
