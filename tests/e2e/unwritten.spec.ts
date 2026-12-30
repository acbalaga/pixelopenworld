import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import { watchProblems } from './helpers';

// The Unwritten (POW-M11-02), on a phone: each landing loads with no console error, and land made on the
// way keeps up with somebody crossing it at speed. Its ways are shut, so a player's build has no way in;
// the dev server opens it by its name. Screenshots go to docs/ops/evidence/pow-m11 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m11');

for (const way of FAR_WAYS)
  test(`the land past ${way.id} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    const at = farLanding(way);
    await page.goto(`/?region=unwritten&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=22350`);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    await page.waitForTimeout(1500);
    if (process.env['POW_EVIDENCE'] === '1') {
      mkdirSync(DIR, { recursive: true });
      await page.screenshot({ path: join(DIR, `${way.id}.png`) });
    }
    expect(problems.pageErrors).toEqual([]);
    expect(problems.csp).toEqual([]);
  });

test('land made on the way keeps up with somebody crossing it at speed', async ({ page }) => {
  const problems = await watchProblems(page);
  const at = farLanding(FAR_WAYS[0]!);
  await page.goto(`/?region=unwritten&at=${at.x},${at.y}&nosave=1&fly=1`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.evaluate(() => {
    const w = window as unknown as { __long: number[] };
    w.__long = [];
    let last = 0;
    const loop = (t: number): void => {
      if (last) w.__long.push(t - last);
      last = t;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(15_000);
  await page.keyboard.up('KeyA');
  const frames = await page.evaluate(() => (window as unknown as { __long: number[] }).__long);
  frames.sort((a, b) => a - b);
  // The land is made off the game's thread, so no frame waits for it.
  expect(frames[Math.floor(frames.length * 0.95)], 'p95 frame').toBeLessThan(50);
  expect(problems.pageErrors).toEqual([]);
});
