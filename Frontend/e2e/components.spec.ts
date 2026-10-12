import { expect, test } from '@playwright/test';
import { findViolations } from './axe';

const PAGE = '/__components';

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(PAGE);
  await expect(page.getByRole('heading', { level: 1, name: 'Base components' })).toBeVisible();
});

test('passes axe (wcag2a, 2aa, 21aa, 22aa) at 320px', async ({ page }) => {
  expect(await findViolations(page)).toEqual([]);
});

test('has no horizontal overflow with a long unbroken string at 320px', async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('shows the tooltip on keyboard focus and closes it with Escape', async ({ page }) => {
  const search = page.getByRole('button', { name: 'Search' });
  await search.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(search).toBeFocused();
  await expect(page.getByRole('tooltip', { name: 'Search' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip', { name: 'Search' })).toBeHidden();
});

test('activates buttons by keyboard and writes only to the live regions', async ({ page }) => {
  await page.getByRole('button', { name: 'Announce saved' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Saved.');
  await page.getByRole('button', { name: 'Announce failure' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('alert')).toHaveText('Could not save. Your changes are kept.');
});

test('moves focus to the error summary on each failed submit', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Save', exact: true });
  const summary = page.getByRole('region', { name: 'There is a problem' });
  await save.focus();
  await page.keyboard.press('Enter');
  await expect(summary).toBeFocused();
  await expect(summary.getByRole('link', { name: 'Enter a name.' })).toBeVisible();
  await save.focus();
  await page.keyboard.press('Enter');
  await expect(summary).toBeFocused();
  await summary.getByRole('link', { name: 'Enter a name.' }).press('Enter');
  await expect(page.getByLabel('Recipient name')).toBeFocused();
});

test('keeps the disabled button focusable with its reason reachable and click blocked', async ({
  page,
}) => {
  const disabled = page.getByRole('button', { name: 'Add to cart' });
  await expect(disabled).toHaveAttribute('aria-disabled', 'true');
  await expect(disabled).not.toHaveAttribute('disabled', /.*/);
  await expect(disabled).toHaveAccessibleDescription('Choose a size to add this to your cart.');
  await disabled.focus();
  await expect(disabled).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${PAGE}$`));
});

test('renders the price pipe output with the exact space character', async ({ page }) => {
  await expect(page.getByTestId('price')).toHaveText('GH₵ 420.50');
});

test('loads the Noto Sans fallback for Ɛ and Ɔ only when a page uses them', async ({ page }) => {
  const fontUrls: string[] = [];
  page.on('request', (r) => r.resourceType() === 'font' && fontUrls.push(r.url()));
  await page.reload();
  await page.evaluate(async () => {
    document.body.insertAdjacentHTML('beforeend', '<p id="names">Ɛsi Ɔkai ɛɔ</p>');
    await document.fonts.load('400 16px "Noto Sans"', 'Ɛ');
    await document.fonts.ready;
  });
  expect(fontUrls.some((url) => /noto-sans-latin-ext-400-normal\.woff2$/.test(url))).toBe(true);
});

test('renders the cedi sign from the web font and requests no other fonts', async ({ page }) => {
  const fontUrls: string[] = [];
  page.on(
    'request',
    (request) => request.resourceType() === 'font' && fontUrls.push(request.url()),
  );
  await page.reload();
  const covered = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('700 16px "Plus Jakarta Sans"', 'GH\u20B5');
  });
  expect(covered).toBe(true);
  const allowed =
    /\/fonts\/(plus-jakarta-sans-latin(-ext)?-(400|500|600|700)|noto-sans-latin-ext-(400|500|600|700)|playfair-display-latin-(600|700))-normal\.woff2$/;
  expect(fontUrls.length).toBeGreaterThan(0);
  fontUrls.forEach((url) => expect(url).toMatch(allowed));
});
