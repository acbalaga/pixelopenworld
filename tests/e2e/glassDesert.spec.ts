import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { campGate, campOn } from '../../src/content/world/camps';
import {
  BURNING_GLASS_BUILT,
  HOUSE_OF_RULES_BUILT,
  HOURGLASS_BUILT,
  MIRROR_STAIR_BUILT,
} from '../../src/content/world/dungeons/glassDesert';
import { GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import { watchProblems } from './helpers';

// The Glass Desert (POW-M9-06), on a phone. Each place loads with no console error, by day, after dark
// and in a sandstorm. Screenshots go to docs/ops/evidence/pow-m9-06 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m9-06');
const DAY = 22350;
const MORNING = 6000;
const NIGHT = 70000;
const STONE = Object.fromEntries(GLASS_DESERT.waystones.map((w) => [w.id, w]));
/** Beside a Waystone. The camera keeps the avatar high on the screen. */
const by = (id: string): { x: number; y: number } => ({
  x: STONE[id]!.x,
  y: STONE[id]!.y + 2,
});
const GATE = campGate(campOn(0));

const SHOTS: readonly [string, { x: number; y: number }, number, string][] = [
  ['mirage', by('mirage'), DAY, 'clear'],
  ['mirage-night', by('mirage'), NIGHT, 'clear'],
  ['camp-gate', { x: GATE.x, y: GATE.y + 8 }, DAY, 'clear'],
  ['long-shadows', by('buried_tower'), MORNING, 'clear'],
  ['lantern-steps-night', by('lantern_steps'), NIGHT, 'clear'],
  ['saltcamp', by('saltcamp'), DAY, 'heat'],
  ['map-hall', by('map_hall'), DAY, 'clear'],
  ['mirror-stair', by('mirror_stair'), DAY, 'clear'],
  ['burning-glass', { x: 303, y: 92 }, DAY, 'clear'],
  ['sandstorm', { x: 200, y: 300 }, DAY, 'sandstorm'],
  ['drove-road', { x: 108, y: 376 }, DAY, 'clear'],
  // Inside the dungeons (POW-M9-07 part A).
  ['wax-rooms', BURNING_GLASS_BUILT.regionTile('g3', { x: 12, y: 9 }), DAY, 'clear'],
  ['long-hall', HOUSE_OF_RULES_BUILT.regionTile('h2', { x: 11, y: 11 }), DAY, 'clear'],
  ['hourglass-neck', HOURGLASS_BUILT.regionTile('s2', { x: 11, y: 10 }), DAY, 'clear'],
  ['mirror-gallery', MIRROR_STAIR_BUILT.regionTile('m2', { x: 1, y: 12 }), DAY, 'clear'],
  ['noon-room', MIRROR_STAIR_BUILT.regionTile('m6', { x: 13, y: 15 }), DAY, 'clear'],
];

for (const [name, at, tick, weather] of SHOTS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=glass_desert&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=${tick}&weather=${weather}`,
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
