import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { AT } from '../../src/content/world/regions/ironvale/spec';
import { ENTITY } from '../../src/content/balance/travelers';
import { watchProblems } from './helpers';

// Anvil Rest and its rail yards (POW-M8-07 part B), on a phone: each district by day and by night
// with no console error, and Stamp Square's frame cost with the Traveler cap reached. Screenshots
// and numbers go to docs/ops/evidence/pow-m8-07b when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-07b');
const EVIDENCE = process.env['POW_EVIDENCE'] === '1';
const TIMES = [
  ['day', 22350],
  ['night', 70000],
] as const;

const town = (x: number, y: number): string => `${AT.anvilRest.x + x},${AT.anvilRest.y + y}`;
const yard = (x: number, y: number): string => `${AT.railYards.x + x},${AT.railYards.y + y}`;

/** A spot to stand in each district. The camera keeps the avatar high, so most of it is south. */
const SPOTS: readonly [string, string][] = [
  ['stamp-square', town(46, 42)],
  ['square-fountain', town(55, 47)],
  ['stamp-mill', town(59, 36)],
  ['mill-wheel', town(69, 29)],
  ['great-forge', town(12, 21)],
  ['forge-chimney', town(17, 3)],
  ['forge-street', town(33, 21)],
  ['brass-union-works', town(72, 21)],
  ['rune-house', town(14, 33)],
  ['broken-pick', town(12, 57)],
  ['assay-row', town(37, 67)],
  ['assay-office', town(57, 67)],
  ['assay-court', town(74, 61)],
  ['mayors-house', town(36, 84)],
  ['house-plots', town(80, 84)],
  ['switch-tower', yard(60, 21)],
  ['switch-tower-foot', yard(57, 34)],
  ['cart-depot', yard(35, 35)],
  ['mines-platform', yard(20, 47)],
];

async function open(page: Page, at: string, tick: number): Promise<void> {
  await page.goto(
    `/?region=ironvale&at=${at}&nosave=1&foes=0&crowd=0&kit=dev&tick=${tick}&weather=clear`,
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
}

/** Hides what only the dev server draws, and a new character's walking hint. */
const tidy = (page: Page): Promise<unknown> =>
  page.addStyleTag({
    content: '#pow-dev-overlay, #pow-dev-scheme, .pow-notice-hint { display: none !important; }',
  });

async function picture(page: Page, name: string): Promise<void> {
  if (!EVIDENCE) return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: join(DIR, `${name}.png`) });
}

for (const [name, at] of SPOTS)
  test(`${name} loads on a phone by day and by night`, async ({ page }) => {
    const problems = await watchProblems(page);
    for (const [time, tick] of TIMES) {
      await open(page, at, tick);
      await tidy(page);
      await page.waitForTimeout(1200);
      await picture(page, `${name}-${time}`);
    }
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });

type Pow = {
  crowd(): { entities: number; online: number };
  stageCrowdIn(rect: { x: number; y: number; w: number; h: number }): number;
};

type Numbers = Record<string, number>;

/** Reads the overlay's own numbers, once every one of its 240 frames is from this throttle. */
async function read(page: Page, rate: number): Promise<Numbers> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate });
  await page.waitForTimeout(rate > 1 ? 10_000 : 5000);
  const text = await page.evaluate(
    () => document.getElementById('pow-dev-overlay')?.textContent ?? '',
  );
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const num = (re: RegExp): number => Number(re.exec(text)?.[1] ?? Number.NaN);
  return {
    fps: num(/(\d+) fps/),
    frame: num(/fps\s+frame ([\d.]+) ms/),
    frameP95: num(/p95 ([\d.]+)/),
    render: num(/render ([\d.]+) ms/),
    renderP95: num(/render [\d.]+ ms \(p95 ([\d.]+)/),
    tick: num(/tick ([\d.]+) ms/),
    draws: num(/draw calls (\d+)/),
  };
}

/** Opens a square at the Travelers' evening peak and stands them all in the part on screen. */
async function fill(page: Page, region: string, x: number, y: number): Promise<void> {
  const pow = <T>(f: (p: Pow | undefined) => T): Promise<T> =>
    page.evaluate(`(${f.toString()})(window.__pow)`) as Promise<T>;
  await page.goto(
    `/?region=${region}&at=${x},${y}&nosave=1&foes=0&kit=dev&tick=22350&weather=clear&localtime=20:00`,
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await expect
    .poll(() => pow((p) => p?.crowd().online ?? 0), { timeout: 30_000 })
    .toBeGreaterThanOrEqual(ENTITY.cap);
  await page.evaluate((r) => (window as unknown as { __pow: Pow }).__pow.stageCrowdIn(r), {
    x: x - 5,
    y: y - 3,
    w: 12,
    h: 18,
  });
  await expect
    .poll(() => pow((p) => p?.crowd().entities ?? 0), { timeout: 30_000 })
    .toBe(ENTITY.cap);
}

test('Stamp Square full of Travelers draws inside the frame budget', async ({ page }) => {
  const problems = await watchProblems(page);
  // Hearthford's square, the busiest screen already shipped, is the yardstick in the same run: a
  // container with no GPU draws every sprite on the CPU, so its own speed moves both together.
  await fill(page, 'dawnmeadow', 192, 193);
  const yardstick = await read(page, 1);
  const yardstick4 = await read(page, 4);
  await fill(page, 'ironvale', AT.anvilRest.x + 46, AT.anvilRest.y + 43);
  const full = await read(page, 1);
  const full4 = await read(page, 4);
  await tidy(page);
  await picture(page, 'stamp-square-crowd');
  if (EVIDENCE) {
    const cols = [full, yardstick, full4, yardstick4];
    const row = (label: string, f: (m: Numbers) => string): string =>
      `| ${label} | ${cols.map(f).join(' | ')} |`;
    writeFileSync(
      join(DIR, 'frame-budget.md'),
      [
        '# Frame budget, Stamp Square with the Traveler cap reached',
        '',
        `Headless Chromium with no GPU, 360 x 640 at 2x, all ${ENTITY.cap} promoted Travelers (\`ENTITY.cap\`) standing in the part of the square on screen. Hearthford's square, filled the same way in the same run, is the yardstick. Render is the cost of the render callback over the last 240 frames.`,
        '',
        '| | Stamp Square | Hearthford | Stamp Square, CPU 4x slower | Hearthford, CPU 4x slower |',
        '| --- | --- | --- | --- | --- |',
        row('fps', (m) => `${m['fps']}`),
        row('frame ms (p95)', (m) => `${m['frame']} (${m['frameP95']})`),
        row('render ms (p95)', (m) => `${m['render']} (${m['renderP95']})`),
        row('sim tick ms', (m) => `${m['tick']}`),
        row('draw calls', (m) => `${m['draws']}`),
        '',
      ].join('\n'),
    );
  }
  expect(full['renderP95']!).toBeLessThan(8);
  expect(full['draws']!).toBeLessThan(yardstick['draws']!);
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});
