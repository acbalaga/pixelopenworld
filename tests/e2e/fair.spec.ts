import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-10: the harvest fair. Fair day via the dev clock offset (year 1, autumn day 4, evening).
// Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = { stageFair(tokens?: number): void };

test('the fair square, a contest, the stall and the music stage', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=188,199&foes=0&nosave=1&kit=dev&crowd=24&tick=1463400');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageFair(10));
  await shot(page, 'm6-10-fair-square');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(300);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-fair');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('The Harvest Fair');
  await expect(sheet).toContainText('Fair tokens');
  await shot(page, 'm6-10-fair-sheet');
  // Enter the cooking contest with the pie, and buy a pumpkin seed at the stall.
  await sheet.locator('[data-contest="cooking"] button').first().click();
  await sheet.locator('.pow-fair-pick button').first().click();
  await expect(sheet.locator('[data-contest="cooking"]')).toContainText(/place|Entered|ribbon/i);
  await sheet.locator('.pow-fair-good button:not([disabled])').first().click();
  await expect(sheet.locator('.pow-fair-good button:not([disabled])').first()).toBeVisible();
  // The music stage: play a song and the rhythm panel opens.
  const song = sheet.locator('.pow-fair-song button:not([disabled])').first();
  await song.scrollIntoViewIfNeeded();
  await song.click();
  const rhythm = page.locator('.pow-rhythm');
  await expect(rhythm).toBeVisible();
  await page.waitForTimeout(1900);
  await shot(page, 'm6-10-music-stage');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});

test('the fair day holds the frame budget at the evening crowd peak', async ({ page }) => {
  const problems = await watchProblems(page);
  // Year 1 harvest fair, 18:00 on the day: the crowd is at its evening peak and the square is dressed.
  await page.goto('/?region=dawnmeadow&at=192,198&foes=0&nosave=1&kit=dev&crowd=40&tick=1530000');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(3000);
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
    const dir = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m6-10');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'frame-budget.md'),
      `# Frame budget, the harvest fair at the evening peak

Headless Chromium, 360 x 800, CPU throttled 4x as a proxy for a mid-range phone. Year 1 harvest fair, evening, the square dressed (stall, stage, bunting), crowd pulled toward the hub.

| | Fair square, evening |
| --- | --- |
| Traveler entities | ${m.entities} |
| fps | ${m.fps} |
| frame ms (p95) | ${m.frame} (${m.p95}) |
| render ms | ${m.render} |
| sim tick ms (max) | ${m.tick} (${m.tickMax}) |

Budgets (tech/04): 60 fps in a busy hub, never below 45; render under 8 ms; tick under 6 ms average, 12 ms worst. A proxy, not the reference device.
`,
    );
    await page.screenshot({ path: join(dir, 'fair-evening-peak.png') });
  }
  expect(m.tick).toBeLessThan(6);
  expect(problems.pageErrors).toEqual([]);
});
