import { Page } from '@playwright/test';

export type SessionRole = 'admin' | 'staff';

export async function mockSignedInSession(page: Page, role: SessionRole): Promise<void> {
  let signedIn = true;
  await page.route('**/api/v1/auth/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/logout')) {
      signedIn = false;
      return route.fulfill({ status: 204 });
    }
    if (path.endsWith('/me') && signedIn) {
      return route.fulfill({ status: 200, json: { id: 'u1', name: 'Ama', role } });
    }
    const body = { code: 'not_signed_in', message: 'Sign in to continue.' };
    return route.fulfill({ status: 401, json: body });
  });
}
