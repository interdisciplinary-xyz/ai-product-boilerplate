import { randomUUID } from 'node:crypto';

import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'correct horse battery';

/** A fresh account per test, so tests can run at the same time. */
export const signUp = async (page: Page): Promise<string> => {
  const email = `e2e-${randomUUID()}@example.com`;
  await page.goto('/sign-up');
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).not.toHaveURL(/sign-up/);
  return email;
};
