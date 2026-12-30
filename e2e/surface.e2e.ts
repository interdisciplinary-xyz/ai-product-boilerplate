import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { NAVIGATION } from '../src/config/navigation';
import { signUp } from './support/account';
import { apiGet } from './support/api';

const SIGNED_IN = NAVIGATION.map(({ href }) => href);

test('pages load with no CSP violation and no console error', async ({
  page,
}) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(message.text());
    }
  });
  page.on('pageerror', (error) => problems.push(error.message));
  await signUp(page);
  for (const path of ['/', '/pl', ...SIGNED_IN]) {
    await page.goto(path);
    // The menu works only once React runs, so by then every script has loaded.
    await expect(
      page.getByRole('navigation', { name: /language|język/i })
    ).toBeVisible();
    await page.waitForFunction(() => document.readyState === 'complete');
  }
  expect(problems).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no accessibility violation in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    const check = async (path: string) => {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id }) => `${path} ${id}`)).toEqual([]);
    };
    for (const path of ['/', '/sign-in', '/sign-up']) {
      await check(path);
    }
    await signUp(page);
    for (const path of SIGNED_IN) {
      await check(path);
    }
  });
}

test('speaks Polish under /pl and marks the language', async ({ page }) => {
  await page.goto('/pl/sign-in');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.getByRole('heading', { name: 'Logowanie' })).toBeVisible();
});

test('closes the routes that would hand out an operator account', async ({
  request,
}) => {
  for (const path of [
    '/api/users/first-register',
    '/API/users//first-register/',
    '/admin/create-first-user',
  ]) {
    const response = await request.post(path, {
      data: { email: 'x@example.com', name: 'x', password: 'x'.repeat(12) },
      maxRedirects: 0,
    });
    expect(response.ok(), path).toBe(false);
  }
  const created = await request.post('/api/users', {
    data: {
      email: 'y@example.com',
      name: 'y',
      operator: true,
      password: 'x'.repeat(12),
    },
  });
  expect(created.status()).toBe(403);
});

test('keeps an ordinary account out of the admin panel', async ({ page }) => {
  await signUp(page);
  await page.goto('/admin');
  await expect(page.getByRole('link', { name: 'Ai Usages' })).toHaveCount(0);
  const own = await (await apiGet(page, '/api/users')).json();
  expect(own.docs).toHaveLength(1);
  expect((await apiGet(page, '/api/ai-usage')).status()).toBe(403);
});

test('GraphQL runs only the documents the app ships', async ({ request }) => {
  const send = (origin?: string) =>
    request.post('/graphql', {
      data: { query: '{ __schema { types { name } } }', variables: {} },
      headers: origin ? { origin } : {},
    });
  const own = await send(new URL(test.info().project.use.baseURL ?? '').origin);
  expect(own.status()).toBe(400);
  expect(await own.json()).toEqual({ errors: [{ code: 'UNKNOWN_DOCUMENT' }] });
  expect((await send('https://evil.example')).status()).toBe(403);
  expect((await send()).status()).toBe(403);
});

test('development pages do not exist in production', async ({ request }) => {
  expect((await request.get('/design-system')).status()).toBe(404);
});

test('sends a strict policy with a fresh nonce', async ({ request }) => {
  const policy = async () =>
    (await request.get('/')).headers()['content-security-policy'] ?? '';
  const first = await policy();
  expect(first).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic';/);
  expect(await policy()).not.toBe(first);
});
