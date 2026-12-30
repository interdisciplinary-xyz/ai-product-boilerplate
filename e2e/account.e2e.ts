import { expect, type Page, test } from '@playwright/test';

import { PASSWORD, signUp } from './support/account';

const signInAs = async (page: Page, email: string, password: string) => {
  await page.goto('/sign-in');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
};

test('signs up, out and in again @mobile', async ({ page }) => {
  const email = await signUp(page);
  await page.goto('/account');
  await expect(page.getByText(email)).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/');
  await page.goto('/account');
  await expect(page).toHaveURL('/sign-in');

  await signInAs(page, email, PASSWORD);
  await expect(page).not.toHaveURL(/sign-in/);
});

test('says no to a wrong password and to a taken email', async ({
  browser,
  page,
}) => {
  const email = await signUp(page);
  const other = await (await browser.newContext()).newPage();
  await signInAs(other, email, 'not the password');
  await expect(other.getByRole('main').getByRole('alert')).toContainText(
    'do not match'
  );

  await other.goto('/sign-up');
  await other.getByLabel('Name').fill('Copy');
  await other.getByLabel('Email').fill(email);
  await other.getByLabel('Password').fill(PASSWORD);
  await other.getByRole('button', { name: 'Create account' }).click();
  await expect(other.getByRole('main').getByRole('alert')).toContainText(
    'already an account'
  );
});

test('a signed-out session cookie stops working', async ({
  browser,
  context,
  page,
}) => {
  await signUp(page);
  const cookies = await context.cookies();
  await page.goto('/account');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/');

  const thief = await browser.newContext();
  await thief.addCookies(cookies);
  const stolen = await thief.newPage();
  await stolen.goto('/account');
  await expect(stolen).toHaveURL('/sign-in');
});

test('deletes the account only with the password', async ({ page }) => {
  const email = await signUp(page);
  await page.goto('/account');
  await page.getByLabel('Password').fill('wrong password');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await expect(page.locator('form').getByRole('alert')).toContainText(
    'do not match'
  );
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await expect(page).toHaveURL('/');

  await signInAs(page, email, PASSWORD);
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'do not match'
  );
});
