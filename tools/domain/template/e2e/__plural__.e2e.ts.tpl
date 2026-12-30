import { expect, test } from '@playwright/test';

import { signUp } from './support/account';
import { apiGet } from './support/api';

test('creates and deletes in __plural__', async ({ page }) => {
  await signUp(page);
  await page.goto('/__plural__');
  await page.getByRole('textbox').fill('First one');
  await page.locator('form').getByRole('button').click();
  const row = page.getByRole('listitem').filter({ hasText: 'First one' });
  await expect(row).toBeVisible();
  await row.getByRole('button').click();
  await expect(row).toHaveCount(0);
});

test('keeps __plural__ private to their owner', async ({ browser, page }) => {
  await signUp(page);
  await page.goto('/__plural__');
  await page.getByRole('textbox').fill('Only mine');
  await page.locator('form').getByRole('button').click();
  await expect(page.getByText('Only mine')).toBeVisible();

  const stranger = await (await browser.newContext()).newPage();
  await signUp(stranger);
  await stranger.goto('/__plural__');
  await expect(stranger.locator('form')).toBeVisible();
  await expect(stranger.getByText('Only mine')).toHaveCount(0);
  const own = await (await apiGet(page, '/api/__plural__')).json();
  expect(own.docs).toHaveLength(1);
  const theirs = await (await apiGet(stranger, '/api/__plural__')).json();
  expect(theirs.docs).toEqual([]);
});
