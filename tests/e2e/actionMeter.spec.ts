import { expect, test } from '@playwright/test';
import { diffFraction, shot, watchProblems } from './helpers';

// POW-M4-13: working a node shows the action meter over the avatar, the avatar works, the node is
// outlined. A tree needs an axe, so the dev kit gives one, which makes this a dev-tools spec. `?at=` stands the avatar next to an oak at tile 18,43.
test.use({ viewport: { width: 360, height: 800 } });

test('felling a tree shows the meter, the work frame and the node outline', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice&nosave=1&foes=0&kit=dev&at=19,43');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
  // A short press turns the avatar toward the tree without walking away from it.
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(60);
  await page.keyboard.up('KeyA');
  await page.waitForTimeout(150);
  const before = await shot(page, 'm4-13-before');
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(500);
  const during = await shot(page, 'm4-13-gather-tree');
  // The meter, the work pose and the outline change a visible share of the screen.
  expect(diffFraction(before, during)).toBeGreaterThan(0.002);
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

test('a press anywhere swings, and the chat and the walk stay out of it (POW-M12-15)', async ({
  page,
}) => {
  await page.goto('/?region=slice&nosave=1&foes=0&kit=dev&at=19,43');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(60);
  await page.keyboard.up('KeyA');
  await page.waitForTimeout(150);
  const read = () =>
    page.evaluate(() => {
      const p = (
        window as unknown as {
          __pow: { tile(): unknown; snapshot(): { tick: number; held: Record<string, number> } };
        }
      ).__pow;
      const s = p.snapshot();
      return { tick: s.tick, logs: s.held['item.oak_log'] ?? 0, tile: p.tile() };
    });
  /** How many ticks the tree takes, with a press at each of these places or none at all. */
  const fell = async (at: readonly (readonly [number, number])[]): Promise<number> => {
    const from = await read();
    await page.keyboard.press('KeyE');
    await page.waitForTimeout(150);
    for (const [x, y] of at) {
      await page.mouse.click(x, y);
      await page.waitForTimeout(100);
    }
    await expect
      .poll(async () => (await read()).logs, { intervals: [30] })
      .toBeGreaterThan(from.logs);
    const to = await read();
    expect(to.tile).toEqual(from.tile);
    return to.tick - from.tick;
  };
  const chat = await page
    .locator('.pow-chat-lines')
    .evaluate((e) =>
      ((r) => [r.x + r.width / 2, r.y + r.height / 2] as const)(e.getBoundingClientRect()),
    );
  const pressed = await fell([[60, 300], chat, [200, 560], [60, 300], [200, 560]]);
  await expect(page.locator('.pow-chat-sheet')).toBeHidden();
  await page.evaluate(() =>
    (window as unknown as { __pow: { nodes(w: string): void } }).__pow.nodes('ready'),
  );
  expect(pressed).toBeLessThan((await fell([])) / 1.5);
});
