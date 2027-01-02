import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { shot, watchProblems } from './helpers';

// POW-M6-08: the homestead. The deed's four posts, a built-out land, the Homestead page in the
// Chronicle, and the frame budget with every cap filled. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(240_000);

type Pow = { stageHomestead(full: boolean): void };

const start = async (page: import('@playwright/test').Page): Promise<void> => {
  await page.goto(
    '/?region=dawnmeadow&at=300,166&weather=clear&seed=3&foes=0&nosave=1&kit=dev&crowd=0&localtime=12:00',
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(2500);
};

test('the land is built out and the Chronicle lists it, with a build button that works', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await start(page);
  await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageHomestead(false));
  await page.waitForTimeout(2500);
  await shot(page, 'm6-08-homestead-land');
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  await page.locator('[data-key="page-home"]').click();
  const hs = page.locator('.pow-homestead');
  await expect(hs).toBeVisible();
  await hs.scrollIntoViewIfNeeded();
  await shot(page, 'm6-08-homestead-page');
  // A tap on what stands opens its card. Its raise button pays and lifts the tier.
  await hs.locator('[data-key^="open-"]').first().click();
  await hs.locator('[data-key^="raise-"]').click();
  await expect(hs.locator('.pow-card-title').first()).toContainText('Tier 2');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});

test('the frame budget with every cap filled, the CPU throttled 4x as a phone proxy', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await start(page);
  await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageHomestead(true));
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(4000);
  await shot(page, 'm6-08-homestead-full');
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
  };
  if (process.env.POW_EVIDENCE) {
    const dir = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m6-08');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'frame-budget.md'),
      `# Frame budget, a fully built homestead

Headless Chromium, 360 x 800, CPU throttled 4x as a proxy for a mid-range phone. All 24 plots, 4 pens, 2 workshop stations, the storehouse, the stable and the Waystone built, the avatar standing on the land.

| | Full homestead |
| --- | --- |
| fps | ${m.fps} |
| frame ms (p95) | ${m.frame} (${m.p95}) |
| render ms | ${m.render} |
| sim tick ms (max) | ${m.tick} (${m.tickMax}) |

Budgets (tech/04): 60 fps in a busy hub, never below 45; render under 8 ms; tick under 6 ms average, 12 ms worst. A proxy, not the reference device.
`,
    );
    await page.screenshot({ path: join(dir, 'homestead-full.png') });
  }
  expect(m.tick).toBeLessThan(6);
  expect(m.render).toBeLessThan(8);
  expect(problems.pageErrors).toEqual([]);
});
