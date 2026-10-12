import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('under prefers-reduced-motion nothing animates or scrolls smoothly', async ({ page }) => {
  await page.goto('/__components');
  await expect(page.getByTestId('skeleton')).toBeVisible();
  await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.dataset['testid'] = 'motion-probe';
    probe.className = 'animate-pulse transition-all';
    document.body.appendChild(probe);
    const style = document.createElement('style');
    style.textContent = 'html { scroll-behavior: smooth }';
    document.head.appendChild(style);
  });
  const styles = await page.evaluate(() => {
    const probe = getComputedStyle(document.querySelector('[data-testid="motion-probe"]')!);
    return {
      animationName: probe.animationName,
      transitionDuration: parseFloat(probe.transitionDuration),
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });
  expect(styles.animationName).toBe('none');
  expect(styles.transitionDuration).toBeLessThan(0.001);
  expect(styles.scrollBehavior).toBe('auto');
});
