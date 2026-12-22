import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  AT,
  IRONVALE,
  IRONVALE_ARRIVALS,
  IRONVALE_PEAKS_VIEW,
} from '../../src/content/world/regions/ironvale/spec';
import { watchProblems } from './helpers';

// Ironvale's land (POW-M8-07 part A), on a phone. Each place loads with no console error, by day
// and, where it has lights, by night. Screenshots go to docs/ops/evidence/pow-m8-07a when
// POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-07a');
const DAY = 22350;
const NIGHT = 70000;

const node = (id: string): { x: number; y: number } => IRONVALE.roads.nodes[id]!;
/** A tile of a stamp. The camera keeps the avatar high on the screen, so stand north of a sight. */
const by = (o: { x: number; y: number }, x: number, y: number): { x: number; y: number } => ({
  x: o.x + x,
  y: o.y + y,
});

const SHOTS: readonly [string, { x: number; y: number }, number, string][] = [
  ['copperbottom', by(AT.copperbottom, 14, 9), DAY, 'clear'],
  ['copperbottom-night', by(AT.copperbottom, 20, 8), NIGHT, 'clear'],
  ['cinderwell', by(AT.cinderwell, 16, 9), DAY, 'clear'],
  ['cinderwell-smelter-night', by(AT.cinderwell, 27, 22), NIGHT, 'clear'],
  ['great-spring', by(AT.greatSpring, 12, 6), DAY, 'clear'],
  ['oathhold', by(AT.oathhold, 14, 18), DAY, 'clear'],
  ['oathhold-hall-night', by(AT.oathhold, 19, 13), NIGHT, 'clear'],
  ['oathhold-wall-peaks-day', IRONVALE_PEAKS_VIEW, DAY, 'clear'],
  ['oathhold-wall-peaks-night', IRONVALE_PEAKS_VIEW, NIGHT, 'clear'],
  ['quarry-cut', by(AT.quarryCut, 16, 8), DAY, 'clear'],
  ['quarry-cut-night', by(AT.quarryCut, 16, 8), NIGHT, 'clear'],
  ['old-works', { x: AT.oldWorks.x + 14, y: AT.oldWorks.y + 12 }, DAY, 'fog'],
  ['number-nine', by(AT.numberNine, 8, 5), DAY, 'clear'],
  ['lower-hills', node('st1'), DAY, 'clear'],
  ['stair-top', IRONVALE_ARRIVALS.wyrmstair_top, DAY, 'clear'],
  ['goat-path-cairn', IRONVALE_ARRIVALS.goat_path_cairn, DAY, 'clear'],
  ['drift-mouth', IRONVALE_ARRIVALS.drift_mouth, DAY, 'clear'],
  ['highgate', { x: AT.highgateFront.x + 8, y: AT.highgateFront.y + 6 }, DAY, 'clear'],
  ['ice-chimney', { x: AT.iceChimney.x + 3, y: AT.iceChimney.y + 20 }, DAY, 'clear'],
  ['blizzard-beast', { x: 212, y: 33 }, DAY, 'snow'],
  ['iron-door', { x: AT.ironDoor.x + 4, y: AT.ironDoor.y + 6 }, DAY, 'clear'],
  ['anvil-rest-south-gate', node('ar_s'), DAY, 'clear'],
];

for (const [name, at, tick, weather] of SHOTS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=ironvale&at=${at.x},${at.y}&nosave=1&foes=0&crowd=0&kit=dev&tick=${tick}&weather=${weather}`,
    );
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
