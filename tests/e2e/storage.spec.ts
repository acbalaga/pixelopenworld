import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M7-15: filtered storage. With a pantry and a seed box in the inn room, raw meat put away at
// the square chest lands in the pantry and turnip seeds in the seed box. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = {
  stageStorage(): boolean;
  storage(): Record<string, Record<string, number>>;
};

test('food put away goes to the pantry, a seed to the seed box', async ({ page }) => {
  const problems = await watchProblems(page);
  // The square chest is at 173,214, by the inn stair house. Stand below it.
  await page.goto('/?region=dawnmeadow&at=173,215&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  expect(
    await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageStorage()),
  ).toBe(true);
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-storage');
  await expect(sheet).toBeVisible();
  const pantry = sheet.locator('[data-part="pantry"]');
  const seeds = sheet.locator('[data-part="seeds"]');
  await expect(pantry).toBeVisible();
  await expect(seeds).toBeVisible();
  await shot(page, 'm7-15-storage-before');

  await sheet.getByRole('button', { name: 'Store Raw Meat' }).first().click();
  await expect(pantry).toContainText('Raw Meat');
  await sheet.getByRole('button', { name: 'Store Turnip Seeds' }).first().click();
  await expect(seeds).toContainText('Turnip Seeds');
  const held = await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.storage());
  expect(held.pantry?.['item.raw_meat']).toBeGreaterThan(0);
  expect(held.seeds?.['item.seed_turnip']).toBeGreaterThan(0);
  expect(held.general?.['item.raw_meat']).toBeUndefined();
  await shot(page, 'm7-15-storage-after');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
