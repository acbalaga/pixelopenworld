import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { shot, watchProblems } from './helpers';

// POW-M5-30 and POW-M6-21: the Pit's ring with the arch to the hall, the "Next" board, and a bout in
// the hall with the ledges full. Dev server (`window.__pow`, `?at=`, `?localtime=`). Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(240_000);

interface Pow {
  crowd(): { entities: number };
  stagePit(): number;
}

const stage = (page: import('@playwright/test').Page): Promise<number> =>
  page.evaluate(() => (window as unknown as { __pow?: Pow }).__pow?.stagePit() ?? 0);

test('the ring shows the arch to the hall, and the Next board lists who waits', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  // The arch is in the north rim, 7 tiles from the ring's west edge (190, 32).
  await page.goto(
    '/?region=dawnmeadow&at=195,34&weather=clear&seed=3&foes=0&nosave=1&kit=dev&localtime=20:30',
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect
    .poll(() => stage(page), { timeout: 120_000, intervals: [1500] })
    .toBeGreaterThanOrEqual(2);
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(2000);
  await shot(page, 'm6-21-ring');
  // The Next board is just north, at the rim.
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(200);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-pit .pow-part-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('Waiting for a duel');
  await shot(page, 'm5-30-next');
  expect(problems.pageErrors).toEqual([]);
});

test('a bout in the hall is fought and watched from the full ledges', async ({ page }) => {
  const problems = await watchProblems(page);
  // Just inside the arch: floor tile (5, 9) of the hall, whose floor starts at (371, 499).
  await page.goto(
    '/?region=dawnmeadow&at=376,508&weather=clear&seed=3&foes=0&nosave=1&kit=dev&localtime=20:30',
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect
    .poll(() => stage(page), { timeout: 120_000, intervals: [1500] })
    .toBeGreaterThanOrEqual(8);
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(6000);
  await shot(page, 'm6-21-hall');
  // The frame budget with the two fighters and the full ledges, the CPU throttled 4x as a phone proxy.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.waitForTimeout(12_000);
  const text = await page.evaluate(
    () => document.getElementById('pow-dev-overlay')?.textContent ?? '',
  );
  const num = (re: RegExp): number => Number(re.exec(text)?.[1] ?? Number.NaN);
  const m = {
    fps: num(/(\d+) fps/),
    frame: num(/fps\s+frame ([\d.]+) ms/),
    p95: num(/p95 ([\d.]+)/),
    render: num(/render ([\d.]+) ms/),
    tick: num(/tick ([\d.]+) ms/),
    tickMax: num(/tick [\d.]+ ms \(max ([\d.]+)/),
    entities: num(/crowd: \d+ online, (\d+) entities/),
  };
  if (process.env.POW_EVIDENCE) {
    const dir = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m6-21');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'frame-budget.md'),
      `# Frame budget, the Pit hall with a bout and full ledges

Headless Chromium, 360 x 800, CPU throttled 4x as a proxy for a mid-range phone. Two fighters on the floor and sixteen spectators on the ledges, promoted.

| | Hall, bout under way |
| --- | --- |
| Traveler entities | ${m.entities} |
| fps | ${m.fps} |
| frame ms (p95) | ${m.frame} (${m.p95}) |
| render ms | ${m.render} |
| sim tick ms (max) | ${m.tick} (${m.tickMax}) |

Budgets (tech/04): 60 fps in a busy hub, never below 45; render under 8 ms; tick under 6 ms average, 12 ms worst. A proxy, not the reference device.
`,
    );
    await page.screenshot({ path: join(dir, 'hall-bout.png') });
  }
  expect(m.tick).toBeLessThan(6);
  expect(problems.pageErrors).toEqual([]);
});
