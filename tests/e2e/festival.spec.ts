import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { dayStartTick } from '../../src/sim/fairDay';
import { shot, watchProblems } from './helpers';

// POW-M6-10: the harvest fair. The square dressed on fair day, the Chronicle's Fair page, and the
// frame budget with the crowd at the evening peak. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(240_000);

/** Autumn day 4 (day 17 of the world clock), most of the way to evening. */
const FAIR_EVENING = dayStartTick(17) + 60_000;

const start = async (
  page: import('@playwright/test').Page,
  at: string,
  tick: number,
): Promise<void> => {
  await page.goto(
    `/?region=dawnmeadow&at=${at}&weather=clear&seed=3&foes=0&nosave=1&kit=dev&tick=${tick}`,
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(3000);
};

test('the square is dressed on fair day and the Chronicle shows the fair', async ({ page }) => {
  const problems = await watchProblems(page);
  await start(page, '192,193', FAIR_EVENING);
  await shot(page, 'm6-10-fair-square');
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  await page.locator('[data-key="page-fair"]').click();
  await expect(page.locator('.pow-fair').first()).toBeVisible();
  await page.locator('.pow-fair').first().scrollIntoViewIfNeeded();
  await shot(page, 'm6-10-fair-page');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});

test('an ordinary day has no fair', async ({ page }) => {
  const problems = await watchProblems(page);
  await start(page, '192,193', dayStartTick(20) + 20_000);
  await shot(page, 'm6-10-square-ordinary');
  expect(problems.pageErrors).toEqual([]);
});

test('the frame budget on fair day with the crowd, the CPU throttled 4x as a phone proxy', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await start(page, '192,193', FAIR_EVENING);
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(4000);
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
    const dir = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m6-10');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'frame-budget.md'),
      `# Frame budget, the harvest fair at the evening peak

Headless Chromium, 360 x 800, CPU throttled 4x as a proxy for a mid-range phone. Fair day, the square dressed, the Travelers crowd at the evening peak, the avatar standing in the square.

| | Fair day |
| --- | --- |
| fps | ${m.fps} |
| frame ms (p95) | ${m.frame} (${m.p95}) |
| render ms | ${m.render} |
| sim tick ms (max) | ${m.tick} (${m.tickMax}) |

Budgets (tech/04): 60 fps in a busy hub, never below 45; render under 8 ms; tick under 6 ms average, 12 ms worst. A proxy, not the reference device.
`,
    );
    await page.screenshot({ path: join(dir, 'fair-square.png') });
  }
  expect(m.tick).toBeLessThan(6);
  expect(m.render).toBeLessThan(8);
  expect(problems.pageErrors).toEqual([]);
});
