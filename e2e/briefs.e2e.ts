import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

import { signUp } from './support/account';
import { apiGet } from './support/api';
import { spend } from './support/spend';

const NOTES =
  'Shop owners forget to reorder\nThey notice when the shelf is empty.';

const writeBrief = async (page: Page, notes = NOTES) => {
  await page.goto('/briefs/new');
  await page.getByLabel('Your notes').fill(notes);
  await page.getByRole('button', { name: 'Write the brief' }).click();
  await expect(page).toHaveURL(/\/briefs\/[a-f\d]{24}$/);
};

test('turns notes into a brief, lists it and deletes it @mobile', async ({
  page,
}) => {
  await signUp(page);
  await writeBrief(page);
  const title = 'Shop owners forget to reorder';
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);

  await page.goto('/briefs');
  await page.getByRole('link', { name: title }).click();
  await page.getByRole('button', { name: 'Delete brief' }).click();
  await expect(page.getByText('No briefs yet')).toBeVisible();
});

test("one account cannot open another's brief", async ({ browser, page }) => {
  await signUp(page);
  await writeBrief(page);
  const url = page.url();
  const id = url.split('/').at(-1);

  const stranger = await (await browser.newContext()).newPage();
  await signUp(stranger);
  await stranger.goto(url);
  await expect(
    stranger.getByRole('heading', { name: 'Page not found' })
  ).toBeVisible();
  // The same question over Payload's REST API.
  expect((await apiGet(page, `/api/briefs/${id}`)).status()).toBe(200);
  expect((await apiGet(stranger, `/api/briefs/${id}`)).status()).toBe(404);
});

test('shows older briefs, and what they cost', async ({ page }) => {
  test.slow();
  await signUp(page);
  for (let count = 1; count <= 11; count += 1) {
    await writeBrief(page, `Brief number ${count} of the long list`);
  }
  await page.goto('/briefs');
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Brief number' })
  ).toHaveCount(10);
  await page.getByRole('button', { name: 'Show older briefs' }).click();
  await expect(
    page.getByRole('listitem').filter({ hasText: 'Brief number' })
  ).toHaveCount(11);

  await page.goto('/account');
  await expect(page.getByText('$0.11 of $2.00')).toBeVisible();
});

test('refuses a call the budget has no room for', async ({ page }) => {
  const email = await signUp(page);
  await spend(email, 1.9);
  await page.goto('/briefs/new');
  await page.getByLabel('Your notes').fill(NOTES);
  await page.getByRole('button', { name: 'Write the brief' }).click();
  await expect(page.locator('form').getByRole('alert')).toContainText(
    'budget for this month is used up'
  );
  await page.goto('/briefs');
  await expect(page.getByText('No briefs yet')).toBeVisible();
});
