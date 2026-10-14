import { expect, Page, test } from '@playwright/test';
import { findViolations } from './axe';
import { mockSignedInSession } from './session-api-mock';

const VIEWPORTS = [
  { name: 'phone', width: 320, height: 800 },
  { name: 'tablet', width: 768, height: 900 },
  { name: 'desktop', width: 1280, height: 900 },
];

const ACCESS_DENIED = 'You do not have access to this page.';

const nav = (page: Page) => page.getByRole('navigation', { name: 'Admin' });

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} ${viewport.width}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
    });

    test('the shell has no axe violations', async ({ page }) => {
      await mockSignedInSession(page, 'staff');
      await page.goto('/admin/orders');
      await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
      expect(await findViolations(page)).toEqual([]);
    });

    test('the access denied page has no axe violations', async ({ page }) => {
      await mockSignedInSession(page, 'staff');
      await page.goto('/admin/users');
      await expect(page.getByText(ACCESS_DENIED)).toBeVisible();
      expect(await findViolations(page)).toEqual([]);
    });
  });
}

test('staff cannot open admin-only URLs and see no Settings item', async ({ page }) => {
  await mockSignedInSession(page, 'staff');
  await page.goto('/admin/users');
  await expect(page).toHaveURL(/\/admin\/users$/);
  await expect(page.getByText(ACCESS_DENIED)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the admin home' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Settings' })).toHaveCount(0);
});

test('an admin opens an admin-only page and sees Settings', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockSignedInSession(page, 'admin');
  await page.goto('/admin/users');
  await expect(page.getByRole('heading', { level: 1, name: 'Users' })).toBeVisible();
  await expect(nav(page).getByRole('link', { name: 'Settings' })).toBeVisible();
});

test('the active item is marked on a nested route', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockSignedInSession(page, 'staff');
  await page.goto('/admin/orders/123');
  await expect(nav(page).locator('[aria-current="page"]')).toHaveText('Orders');
});

test('the tab bar sits at the bottom below 768px and becomes a left rail from it', async ({
  page,
}) => {
  await mockSignedInSession(page, 'staff');
  await page.setViewportSize({ width: 767, height: 900 });
  await page.goto('/admin/orders');
  const tabBar = await nav(page).boundingBox();
  expect(tabBar?.y).toBeGreaterThan(700);
  await page.setViewportSize({ width: 768, height: 900 });
  const rail = await nav(page).boundingBox();
  expect(rail?.x).toBe(0);
  expect(rail?.width).toBeLessThan(300);
});

test('keyboard only: Tab walks the skip link then the nav items and Enter opens one', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockSignedInSession(page, 'staff');
  await page.goto('/admin/orders');
  await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  const visited: string[] = [];
  for (let step = 0; step < 6 && !visited.includes('Products'); step++) {
    await page.keyboard.press('Tab');
    visited.push(await page.evaluate(() => document.activeElement?.textContent?.trim() ?? ''));
  }
  expect(visited).toEqual(['Skip to main content', 'Orders', 'Products']);
  await expect(nav(page).getByRole('link', { name: 'Products' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/admin\/products$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Products' })).toBeFocused();
});

test('choosing a link in the More sheet closes it and opens the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await mockSignedInSession(page, 'staff');
  await page.goto('/admin/orders');
  await page.getByRole('button', { name: 'More' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Stock' }).click();
  await expect(page).toHaveURL(/\/admin\/stock$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('the More sheet lists Stock, passes axe and signs out', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await mockSignedInSession(page, 'staff');
  await page.goto('/admin/orders');
  await page.getByRole('button', { name: 'More' }).click();
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('link', { name: 'Stock' })).toBeVisible();
  expect(await findViolations(page)).toEqual([]);
  await sheet.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('signing out lands on sign in and /admin then needs a new sign in', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await mockSignedInSession(page, 'admin');
  await page.goto('/admin/orders');
  await nav(page).getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login\?redirect=%2Fadmin$/);
});

test('the login page has no shell chrome', async ({ page }) => {
  await mockSignedInSession(page, 'staff');
  await page.goto('/admin/login');
  await expect(nav(page)).toHaveCount(0);
});
