import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-11: a day stall on Hearthford's market street. The sheet shows the license, the booked
// day, the stock with its prices and the clerk. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = { stageShop(): void };

test('a stall sheet without the license offers it, with it shows the stock', async ({ page }) => {
  const problems = await watchProblems(page);
  // The left day stall is at 196,206. Stand below it and face up.
  await page.goto('/?region=dawnmeadow&at=196,207&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(150);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-market .pow-part-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('Buy the license');
  await page.keyboard.press('Backquote');
  await shot(page, 'm6-11-license');
  await sheet.locator('.pow-part-sheet-close').click();
  await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageShop());
  await page.keyboard.press('KeyE');
  await expect(sheet).toContainText('On sale');
  await expect(sheet).toContainText('Rent for');
  await shot(page, 'm6-11-stall');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
