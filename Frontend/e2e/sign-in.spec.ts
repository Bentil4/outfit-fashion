import { expect, Page, test } from '@playwright/test';
import { findViolations } from './axe';
import { mockAuthApi } from './auth-api-mock';

const wrongPassword = {
  status: 401,
  body: { code: 'invalid_credentials', message: 'That email, phone or password did not match.' },
};
const wrongCode = {
  status: 401,
  body: { code: 'invalid_code', message: 'That code is not right.' },
};

async function signInWithPassword(page: Page) {
  await page.getByLabel('Email or phone').fill('ama@example.com');
  await page.locator('#login-password').fill('correct horse');
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
});

test('an unauthenticated visitor is sent to sign in and returns to /admin afterwards', async ({
  page,
}) => {
  await mockAuthApi(page);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login\?redirect=%2Fadmin$/);
  await signInWithPassword(page);
  await expect(page).toHaveURL(/\/admin\/login\/verify/);
  await expect(page.getByText('Sent to WhatsApp on 024 *** 4567')).toBeVisible();
  await page.getByLabel('WhatsApp code').fill('123456');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Admin' })).toBeVisible();
});

test('an unauthenticated visit to an unknown admin URL is sent to sign in', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/admin/nope');
  await expect(page).toHaveURL(/\/admin\/login\?redirect=%2Fadmin%2Fnope$/);
});

test('the code step survives a reload with the masked phone shown', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/admin/login');
  await signInWithPassword(page);
  await expect(page).toHaveURL(/\/admin\/login\/verify/);
  await page.reload();
  await expect(page).toHaveURL(/\/admin\/login\/verify/);
  await expect(page.getByText('Sent to WhatsApp on 024 *** 4567')).toBeVisible();
});

test('the code step without pending state goes back to sign in', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/admin/login/verify');
  await expect(page).toHaveURL(/\/admin\/login$/);
});

test('a failed login shows the message, keeps the identifier and focuses the summary', async ({
  page,
}) => {
  await mockAuthApi(page, { loginReply: wrongPassword });
  await page.goto('/admin/login');
  await signInWithPassword(page);
  await expect(page.getByText(wrongPassword.body.message).first()).toBeVisible();
  await expect(page.getByLabel('Email or phone')).toHaveValue('ama@example.com');
  await expect(page.locator('app-error-summary section')).toBeFocused();
  expect(await findViolations(page)).toEqual([]);
});

test('a wrong code shows an inline alert and returns focus to the field', async ({ page }) => {
  await mockAuthApi(page, { verifyReply: wrongCode });
  await page.goto('/admin/login');
  await signInWithPassword(page);
  await page.getByLabel('WhatsApp code').fill('000000');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'That code is not right.' }),
  ).toBeVisible();
  await expect(page.getByLabel('WhatsApp code')).toBeFocused();
});

test('resend is disabled while the countdown runs', async ({ page }) => {
  await page.clock.install();
  await mockAuthApi(page);
  await page.goto('/admin/login');
  await signInWithPassword(page);
  const resend = page.getByRole('button', { name: 'Send a new code' });
  await expect(resend).toHaveAttribute('aria-disabled', 'true');
  await page.clock.runFor(31_000);
  await expect(resend).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByRole('status')).toHaveText('You can ask for a new code now.');
});

test('an unsafe redirect target is ignored after sign in', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/admin/login?redirect=https%3A%2F%2Fevil.example');
  await signInWithPassword(page);
  await page.getByLabel('WhatsApp code').fill('123456');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/\/admin$/);
});

test('user-initiated calls carry the activity header and background calls do not', async ({
  page,
}) => {
  const api = await mockAuthApi(page);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login/);
  await signInWithPassword(page);
  await expect(page).toHaveURL(/\/admin\/login\/verify/);
  const byPath = (suffix: string) => api.requests.find((r) => r.url().endsWith(suffix))!;
  expect(await byPath('/me').headerValue('x-user-activity')).toBeNull();
  expect(await byPath('/login').headerValue('x-user-activity')).toBe('1');
  expect(await byPath('/login').headerValue('x-requested-with')).toBe('XMLHttpRequest');
});

for (const path of ['/admin/login', '/admin/login/verify']) {
  test(`${path} passes axe at 320px`, async ({ page }) => {
    await mockAuthApi(page);
    await page.goto('/admin/login');
    if (path.endsWith('/verify')) {
      await signInWithPassword(page);
    }
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await findViolations(page)).toEqual([]);
  });
}
