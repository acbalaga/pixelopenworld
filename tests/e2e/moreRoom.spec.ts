import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M7-19: more room at home. The inn room is now a 6 by 5 floor and each house 9 by 7. Rooms
// grew right and down, so the floor's top left tile did not move. iPhone 13 portrait viewport
// (390 by 664) on Chromium. Dev server (`?at=`).
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 390, height: 664 } });
test.setTimeout(120_000);

type Pow = { furnishRoom(full: boolean): void; stageHouse(): string };
const pow = (page: import('@playwright/test').Page) => ({
  furnish: (full: boolean): Promise<void> =>
    page.evaluate((f) => (window as unknown as { __pow: Pow }).__pow.furnishRoom(f), full),
  house: (): Promise<string> =>
    page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageHouse()),
});

async function open(page: import('@playwright/test').Page, at: string): Promise<void> {
  await page.goto(`/?region=dawnmeadow&at=${at}&foes=0&nosave=1&kit=dev&crowd=0`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
}

/** True while the Bag tab leads with a room panel, that is, while the avatar is in a home. */
async function inRoom(page: import('@playwright/test').Page): Promise<boolean> {
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(400);
  const n = await page.locator('.pow-room').count();
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(200);
  return n > 0;
}

test('the bigger inn room, furnished, and its door both ways', async ({ page }) => {
  const problems = await watchProblems(page);
  // The floor is tiles 355..360 by 483..487; the door is under tile 356 on the bottom row.
  await open(page, '357,485');
  await page.keyboard.press('Backquote');
  await pow(page).furnish(false);
  await page.waitForTimeout(600);
  await shot(page, 'm7-19-inn-empty');
  // The M6 layout, placed for the 4 by 4 floor, stands where it stood.
  await pow(page).furnish(true);
  await page.waitForTimeout(800);
  await shot(page, 'm7-19-inn-furnished');
  await page.keyboard.press('Backquote');
  expect(await inRoom(page)).toBe(true);
  // Out through the door, down the stairs to the yard.
  await page.goto('/?region=dawnmeadow&at=356,485&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.keyboard.down('KeyS');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyS');
  await page.waitForTimeout(800);
  expect(await inRoom(page)).toBe(false);
  await shot(page, 'm7-19-inn-out');
  // And back in by the stair door.
  await open(page, '182,215');
  // The stair door takes a coin: the inn room is not the player's home.
  await page.evaluate(() =>
    (window as unknown as { __pow: { giveCoin(n: number): void } }).__pow.giveCoin(5),
  );
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(800);
  expect(await inRoom(page)).toBe(true);
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});

test('the bigger house, furnished, and its door out', async ({ page }) => {
  const problems = await watchProblems(page);
  // House 1's floor is tiles 371..379 by 483..489; the door is under tile 374 on the bottom row.
  await open(page, '375,486');
  await page.keyboard.press('Backquote');
  expect((await pow(page).house()).length).toBeGreaterThan(0);
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(1500);
  await shot(page, 'm7-19-house-furnished');
  expect(await inRoom(page)).toBe(true);
  await page.goto('/?region=dawnmeadow&at=374,487&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.keyboard.down('KeyS');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyS');
  await page.waitForTimeout(800);
  expect(await inRoom(page)).toBe(false);
  await shot(page, 'm7-19-house-out');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
