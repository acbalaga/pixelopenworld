import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-13: the house plots. The door offers the house to someone who does not own it, and a
// furnished house shows a visiting friend. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = { stageHouse(): string };

test('the door of an unowned house offers it', async ({ page }) => {
  const problems = await watchProblems(page);
  // House 1's door is on the south wall of the lot at 207,190. Stand below it and walk up.
  await page.goto('/?region=dawnmeadow&at=207,192&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await shot(page, 'm6-13-door');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyW');
  await expect(page.getByRole('button', { name: 'Buy the house' })).toBeVisible({ timeout: 5000 });
  await shot(page, 'm6-13-offer');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});

test('a furnished house with a friend calling', async ({ page }) => {
  const problems = await watchProblems(page);
  // House 1's floor is tiles 371..379 by 483..489 (POW-M7-19).
  await page.goto('/?region=dawnmeadow&at=374,485&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Backquote');
  const handle = await page.evaluate(() =>
    (window as unknown as { __pow: Pow }).__pow.stageHouse(),
  );
  expect(handle.length).toBeGreaterThan(0);
  await page.waitForTimeout(1800);
  await shot(page, 'm6-13-house-visitor');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
