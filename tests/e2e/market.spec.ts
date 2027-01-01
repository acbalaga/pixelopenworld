import { expect, test, type Locator } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M5-10: the market terminal on Hearthford's market street, an item with its sparkline and
// Traveler listings, and a listing sheet. Dev server (`?at=`, `?kit=dev`). Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(240_000);

test('the terminal shows prices, a sparkline and sellers, and lists from the bag', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  // Just south of the terminal at the east end of the market street.
  await page.goto('/?region=dawnmeadow&at=200,209&seed=3&foes=0&nosave=1&kit=dev&localtime=20:30');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(3000);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(150);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-market .pow-part-sheet');
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Backquote');
  await shot(page, 'm5-10-terminal');
  // The long list is found in by name (POW-M12-14).
  await sheet.getByRole('searchbox').fill('copper in');
  const copper = sheet
    .locator('.pow-market-pick')
    .filter({ hasText: /copper ingot/i })
    .first();
  await copper.scrollIntoViewIfNeeded();
  await copper.click();
  await expect(sheet).toContainText('For sale');
  await sheet.locator('.pow-market-spark').scrollIntoViewIfNeeded();
  await expect(sheet.locator('.pow-market-spark')).toBeVisible();
  await shot(page, 'm5-10-item');
  await sheet.getByRole('button', { name: 'Sell' }).click();
  const pick = sheet.locator('.pow-market-pick').first();
  if (await pick.isVisible().catch(() => false)) {
    await pick.click();
    await expect(sheet).toContainText('Fee');
    // The form asks how many and at what price, each with its own stepper (POW-M8-28).
    await expect(sheet).toContainText('How many');
    await sheet
      .locator('.pow-market-price')
      .filter({ hasText: 'Price each' })
      .scrollIntoViewIfNeeded();
    await shot(page, 'm5-10-listing');
  }
  expect(problems.pageErrors).toEqual([]);
});

// POW-M9-32: iOS zooms in on, or slides the page to, whatever is tapped twice unless it says not to, and
// the market was left off the screen. No browser here does that, so this asks what each thing says.
test('a double tap leaves the market where it is', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=200,209&seed=3&foes=0&nosave=1&kit=dev&localtime=20:30');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(3000);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(150);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-market .pow-part-sheet');
  await expect(sheet).toBeVisible();
  // `auto` is the one answer that lets the browser take a double tap for itself.
  const takes = (): Promise<string[]> =>
    page.evaluate(() =>
      [...document.querySelectorAll('body, body *')]
        .filter((e) => getComputedStyle(e).touchAction === 'auto')
        .map((e) => `${e.tagName}.${e.getAttribute('class') ?? ''}`),
    );
  const twice = async (at: Locator): Promise<void> => {
    const box = (await at.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await page.waitForTimeout(400);
    await expect(sheet).toBeVisible();
    expect(await takes()).toEqual([]);
    expect(await page.evaluate(() => [window.scrollX, window.scrollY])).toEqual([0, 0]);
  };
  await twice(sheet.locator('.pow-market-pick .pow-icon').first());
  for (const tab of ['Sell', 'Browse'])
    await twice(sheet.getByRole('button', { name: tab, exact: true }));
  await twice(sheet.locator('.pow-market-pick .pow-icon').nth(2));
  expect(problems.pageErrors).toEqual([]);
});
