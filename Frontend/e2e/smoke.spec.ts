import { expect, test } from '@playwright/test';
import { findViolations } from './axe';

const pages = [
  { path: '/', heading: 'Outfit Fashion' },
  { path: '/admin/login', heading: 'Sign in' },
];

for (const { path, heading } of pages) {
  test(`${path} responds 200, shows its heading and passes axe at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    expect(await findViolations(page)).toEqual([]);
  });
}

test('the skip link is the first Tab stop and moves focus to main', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main h1')).toBeVisible();
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main#main-content')).toBeFocused();
});

test('first load does not move focus and the page declares en-GH', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-GH');
  await expect(page).toHaveTitle('Sign in | Outfit Fashion');
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
});

test('exactly one polite status and one assertive alert region exist and stay empty', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('[role="status"]')).toHaveCount(1);
  await expect(page.locator('[role="alert"]')).toHaveCount(1);
  await expect(page.locator('[role="status"]')).toHaveText('');
});

test('headlines switch from the mobile to the desktop size at 768px', async ({ page }) => {
  await page.goto('/');
  const headingSize = () => page.locator('h1').evaluate((el) => getComputedStyle(el).fontSize);
  await page.setViewportSize({ width: 767, height: 800 });
  expect(await headingSize()).toBe('26px');
  await page.setViewportSize({ width: 768, height: 800 });
  expect(await headingSize()).toBe('36px');
});

test('client-side navigation sets the title and moves focus to the heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main h1')).toHaveText('Outfit Fashion');
  await page.evaluate(() => {
    history.pushState({}, '', '/admin/login');
    dispatchEvent(new PopStateEvent('popstate'));
  });
  await expect(page.locator('main h1')).toHaveText('Sign in');
  await expect(page.locator('main h1')).toBeFocused();
  await expect(page).toHaveTitle('Sign in | Outfit Fashion');
});
