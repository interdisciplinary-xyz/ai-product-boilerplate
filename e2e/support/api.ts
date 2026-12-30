import type { APIResponse, Page } from '@playwright/test';

import { E2E } from './environment';

/**
 * Asks Payload's REST API as the account signed in on `page`. Payload ignores
 * the session cookie without an origin, and the test would then only show what
 * a signed-out visitor gets.
 */
export const apiGet = (page: Page, path: string): Promise<APIResponse> =>
  page.request.get(path, { headers: { origin: E2E.origin } });
