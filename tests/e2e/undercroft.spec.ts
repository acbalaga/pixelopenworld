import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { UNDERCROFT_BUILT } from '../../src/content/world/dungeons/undercroft';
import { SHAFT } from '../../src/content/world/undercroftStairs';
import { watchProblems } from './helpers';

// The Undercroft (POW-M9-09), on a phone. A room of each depth, the boss rooms and the hall the lifts come
// to load with no console error. Screenshots go to docs/ops/evidence/pow-m9-09 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m9-09');
const DAY = 22350;
const [CELLARS, TAPROOTS, DIGGINGS, UNDERLAKE, HALFWAY] = UNDERCROFT_BUILT;
const [LODESTONE, LISTENING, WEIGHING, STRAIGHT, BOTTOM] = UNDERCROFT_BUILT.slice(5);

const SHOTS: readonly [string, { x: number; y: number }][] = [
  ['under-the-inn', CELLARS.regionTile('u11', { x: 13, y: 5 })],
  ['ring-road', CELLARS.regionTile('u10', { x: 11, y: 4 })],
  ['shy-roots', TAPROOTS.regionTile('t2', { x: 9, y: 10 })],
  ['taproots-bed', TAPROOTS.regionTile('t6', { x: 8, y: 13 })],
  ['the-tub', DIGGINGS.regionTile('o3', { x: 6, y: 8 })],
  ['first-water', UNDERLAKE.regionTile('l1', { x: 6, y: 11 })],
  ['the-deep-basin', UNDERLAKE.regionTile('l5', { x: 12, y: 13 })],
  ['the-street', HALFWAY.regionTile('s4', { x: 6, y: 5 })],
  ['the-pull', LODESTONE!.regionTile('m1', { x: 8, y: 4 })],
  ['the-lodestone', LODESTONE!.regionTile('m5', { x: 12, y: 13 })],
  ['listening', LISTENING!.regionTile('e1', { x: 6, y: 4 })],
  ['the-choir', LISTENING!.regionTile('e5', { x: 23, y: 10 })],
  ['the-beams', WEIGHING!.regionTile('w2', { x: 7, y: 6 })],
  ['the-weigher', WEIGHING!.regionTile('w5', { x: 13, y: 13 })],
  ['the-long-straight', STRAIGHT!.regionTile('c2', { x: 7, y: 3 })],
  ['the-bottom', BOTTOM!.regionTile('z2', { x: 12, y: 11 })],
  ['the-sleeper', BOTTOM!.regionTile('z6', { x: 16, y: 16 })],
  ['shaft-hall', { x: SHAFT.x + 10, y: SHAFT.y + 9 }],
];

for (const [name, at] of SHOTS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(`/?region=undercroft&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=${DAY}`);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    // Neither the dev server's stats panel and scheme button, which do not ship, nor a new
    // character's walking hint is what the shot is of.
    await page.addStyleTag({
      content: '#pow-dev-overlay, #pow-dev-scheme, .pow-notice-hint { display: none !important; }',
    });
    await page.waitForTimeout(1200);
    if (process.env['POW_EVIDENCE'] === '1') {
      mkdirSync(DIR, { recursive: true });
      await page.screenshot({ path: join(DIR, `${name}.png`) });
    }
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });
