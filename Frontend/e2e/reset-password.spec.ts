import { expect, Page, test } from '@playwright/test';
import { findViolations } from './axe';
import { FORGOT_CONFIRMATION, mockAuthApi } from './auth-api-mock';

const NEW_PASSWORD = 'a brand new passphrase';

async function requestCode(page: Page, identifier = 'ama@example.com') {
  await page.goto('/admin/login/forgot');
  await page.getByLabel('Email or phone').fill(identifier);
  await page.getByRole('button', { name: 'Send code' }).click();
}

async function fillReset(page: Page, confirmation = NEW_PASSWORD) {
  await page.getByLabel('WhatsApp code').fill('123456');
  await page.locator('#reset-new-password').fill(NEW_PASSWORD);
  await page.locator('#reset-confirm-password').fill(confirmation);
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
});

test('the sign-in page links to forgot password', async ({ page }) => {
  await mockAuthApi(page);
  await page.goto('/admin/login');
  await page.getByRole('link', { name: 'Forgot password?' }).click();
  await expect(page).toHaveURL(/\/admin\/login\/forgot$/);
});

test('forgot shows the same confirmation for a known and an unknown account', async ({ page }) => {
  await mockAuthApi(page);
  await requestCode(page, 'known@example.com');
  await expect(page.getByText(FORGOT_CONFIRMATION).first()).toBeVisible();
  await page.getByLabel('Email or phone').fill('0200000000');
  await page.getByRole('button', { name: 'Send code' }).click();
  await expect(page.getByText(FORGOT_CONFIRMATION).first()).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(FORGOT_CONFIRMATION);
});

test('a full reset returns to sign in with the success notice, announced politely', async ({
  page,
}) => {
  await mockAuthApi(page);
  await requestCode(page);
  await page.getByRole('link', { name: 'I have a code' }).click();
  await expect(page).toHaveURL(/\/admin\/login\/reset$/);
  await fillReset(page);
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  const message = 'Your password was changed. Sign in with the new password.';
  await expect(page.locator('app-banner').filter({ hasText: message })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(message);
});

test('the reset page survives a reload and goes back to forgot without an identifier', async ({
  page,
}) => {
  await mockAuthApi(page);
  await page.goto('/admin/login/reset');
  await expect(page).toHaveURL(/\/admin\/login\/forgot$/);
  await requestCode(page);
  await page.goto('/admin/login/reset');
  await page.reload();
  await expect(page).toHaveURL(/\/admin\/login\/reset$/);
});

test('a mismatched confirmation shows an inline error and keeps the data', async ({ page }) => {
  await mockAuthApi(page);
  await requestCode(page);
  await page.goto('/admin/login/reset');
  await fillReset(page, 'something different');
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByText('The two passwords do not match.').first()).toBeVisible();
  await expect(page.getByLabel('WhatsApp code')).toHaveValue('123456');
  await expect(page.locator('#reset-new-password')).toHaveValue(NEW_PASSWORD);
  expect(await findViolations(page)).toEqual([]);
});

test('a weak password names the rule and keeps the code and fields', async ({ page }) => {
  const message = 'The password must be at least 12 characters.';
  await mockAuthApi(page, {
    resetReply: { status: 400, body: { code: 'password_rule_violated', message } },
  });
  await requestCode(page);
  await page.goto('/admin/login/reset');
  await fillReset(page);
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.locator('#reset-new-password-error')).toHaveText(message);
  await expect(page.getByLabel('WhatsApp code')).toHaveValue('123456');
});

test('a wrong code shows the message on the code field', async ({ page }) => {
  await mockAuthApi(page, {
    resetReply: { status: 401, body: { code: 'invalid_code', message: 'That code is not right.' } },
  });
  await requestCode(page);
  await page.goto('/admin/login/reset');
  await fillReset(page);
  await page.getByRole('button', { name: 'Change password' }).click();
  await expect(page.locator('#reset-code-error')).toHaveText('That code is not right.');
});

test('resend is disabled while the countdown runs', async ({ page }) => {
  await page.clock.install();
  await mockAuthApi(page);
  await requestCode(page);
  await page.goto('/admin/login/reset');
  const resend = page.getByRole('button', { name: 'Send a new code' });
  await expect(resend).toHaveAttribute('aria-disabled', 'true');
  await page.clock.runFor(31_000);
  await expect(resend).not.toHaveAttribute('aria-disabled', 'true');
});

for (const path of ['/admin/login/forgot', '/admin/login/reset']) {
  test(`${path} passes axe at 320px`, async ({ page }) => {
    await mockAuthApi(page);
    await requestCode(page);
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await findViolations(page)).toEqual([]);
  });
}
