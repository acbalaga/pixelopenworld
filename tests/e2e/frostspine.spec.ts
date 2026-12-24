import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { FROST_BURROW } from '../../src/content/regions/frostspine/roamers';
import { AT, FROSTSPINE_STONES } from '../../src/content/world/regions/frostspine/spec';
import { SLED_RUNS } from '../../src/content/world/sledRuns';
import { watchProblems } from './helpers';

// Frostspine (POW-M9-04), on a phone. Each place loads with no console error, by day, after dark and
// in a blizzard. Screenshots go to docs/ops/evidence/pow-m9-04 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m9-04');
const DAY = 22350;
const NIGHT = 70000;
const S = FROSTSPINE_STONES;
const RUN = SLED_RUNS[0]!;
/** Beside a Waystone. The camera keeps the avatar high on the screen. */
const by = (o: { x: number; y: number }): { x: number; y: number } => ({ x: o.x, y: o.y + 2 });

const SHOTS: readonly [string, { x: number; y: number }, number, string][] = [
  ['highhearth', by(S.hearth_court), DAY, 'clear'],
  ['highhearth-night', by(S.hearth_court), NIGHT, 'snow'],
  ['snowline', by(S.snowline), DAY, 'clear'],
  ['base-camp', by(S.base_camp), DAY, 'fog'],
  ['bell-court', by(S.bell_court), DAY, 'clear'],
  ['frozen-beacon-blizzard', by(S.frozen_beacon), DAY, 'blizzard'],
  ['guides-wall', { x: AT.guidesWall.x + 5, y: AT.guidesWall.y + 23 }, DAY, 'clear'],
  ['sled-run', { x: RUN.x + 12, y: RUN.y - 2 }, DAY, 'clear'],
  ['avalanche-valley', { x: FROST_BURROW.x, y: FROST_BURROW.y - 6 }, DAY, 'snow'],
];

for (const [name, at, tick, weather] of SHOTS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=frostspine&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=${tick}&weather=${weather}`,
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
