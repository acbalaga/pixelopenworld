import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M9-10A: each flask shows its own cloud, an elixir shows beside the pools, and the Bag says
// what one does. Dev server (`?kit=dev`). Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

interface Pow {
  giveItem(item: string, qty: number): void;
  useItem(item: string): void;
}

test('flasks break into their own clouds, and an elixir is drunk', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=224,213&foes=0&nosave=1&kit=dev&crowd=0&time=day');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  const use = (item: string): Promise<void> =>
    page.evaluate((id) => {
      const pow = (window as unknown as { __pow: Pow }).__pow;
      pow.giveItem(id, 2);
      pow.useItem(id);
    }, item);
  await use('item.elixir_quiet');
  for (const [kind, wait, gap] of [
    ['flash', 80, 600],
    ['frost', 150, 1000],
    // Tiers 7 and 8 (POW-M9-10B).
    ['sand', 150, 1000],
    ['storm', 80, 700],
    ['quiet', 200, 1000],
    ['glass', 700, 8500],
    ['fire', 700, 5500],
    ['smoke', 700, 0],
  ] as const) {
    await use(`item.flask_${kind}`);
    await page.waitForTimeout(wait);
    await shot(page, `flask-${kind}`);
    await page.waitForTimeout(gap);
  }
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
