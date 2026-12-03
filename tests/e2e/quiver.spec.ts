import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-32: a bow in hand shows the arrows left beside its technique button, and a shot spends
// one. Dev server (`?kit=dev`). Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(90_000);

test('the HUD shows the quiver count beside the bow button, and a shot spends one', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=224,213&foes=0&nosave=1&kit=dev&crowd=0&time=day');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.keyboard.press('Backquote');
  await page.evaluate(() =>
    (window as unknown as { __pow: { stageBow(): void } }).__pow.stageBow(),
  );
  await page.waitForTimeout(800);
  await shot(page, 'm6-32-quiver-hud');
  // Fire once. The second screenshot shows 49 (the first shows 50); the sim tests assert the spend.
  await page.keyboard.press('Digit1');
  await page.waitForTimeout(900);
  await shot(page, 'm6-32-quiver-hud-after-shot');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
