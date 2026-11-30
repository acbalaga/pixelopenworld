import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-03: the reeve's pens south of the field, full (four hens, four sheep), the context button
// collecting what waits, the pen sheet, and an animal's card after petting. Dev server (`?at=`).
// Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(90_000);

test('a full pen: goods collected by the context button, the sheet, and a petted animal', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=224,213&foes=0&nosave=1&kit=dev&crowd=0&time=day');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Backquote');
  await page.evaluate(() =>
    (window as unknown as { __pow: { stagePens(): void } }).__pow.stagePens(),
  );
  await page.waitForTimeout(1200);
  await shot(page, 'm6-03-pens');
  // Face down into the pen and press the context button: the eggs waiting are collected.
  await page.keyboard.down('KeyS');
  await page.waitForTimeout(80);
  await page.keyboard.up('KeyS');
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyE');
  // Nothing waits now (the toast may queue behind a hint): the context button opens the sheet, and
  // it says so.
  await page.waitForTimeout(400);
  await page.keyboard.press('KeyE');
  await expect(page.locator('.pow-part-sheet-title')).toContainText('Pen 1', { timeout: 5000 });
  await expect(page.getByText('Nothing to collect yet.')).toBeVisible();
  await expect(page.getByText('4 of 4 hens.')).toBeVisible();
  await shot(page, 'm6-03-pen-sheet');
  await page.locator('[data-key="pet-0"]').click();
  await expect(page.locator('.pow-pen-card')).toContainText('the hen', { timeout: 5000 });
  await page.waitForTimeout(300);
  await shot(page, 'm6-03-pet-card');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
