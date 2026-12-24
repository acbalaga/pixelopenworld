import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { GULPER_WALLOW } from '../../src/content/regions/sunken_mire/roamers';
import { AT, SUNKEN_MIRE_STONES } from '../../src/content/world/regions/sunken_mire/spec';
import { watchProblems } from './helpers';

// Sunken Mire (POW-M9-02), on a phone. Each place loads with no console error, by day and after
// dark, when the bad water has come up over the low ground. Screenshots go to
// docs/ops/evidence/pow-m9-02 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m9-02');
const DAY = 22350;
const NIGHT = 70000;
const S = SUNKEN_MIRE_STONES;
/** Beside a Waystone. The camera keeps the avatar high on the screen. */
const by = (o: { x: number; y: number }): { x: number; y: number } => ({ x: o.x, y: o.y + 2 });

const SHOTS: readonly [string, { x: number; y: number }, number, string][] = [
  ['stiltwater', by(S.lamp_deck), DAY, 'clear'],
  ['stiltwater-night', by(S.lamp_deck), NIGHT, 'rain'],
  ['lowlight', by(S.lowlight), DAY, 'clear'],
  ['peatcut', by(S.peatcut), DAY, 'clear'],
  ['halfway-house', { x: S.halfway_house.x, y: S.halfway_house.y }, DAY, 'fog'],
  ['weir', by(S.weir_steps), DAY, 'clear'],
  ['bell-tower-night', by(S.bell_tower), NIGHT, 'clear'],
  ['straight-ruins', { x: AT.rows.x + 6, y: AT.rows.y + 6 }, DAY, 'clear'],
  ['quaking-bog', { x: GULPER_WALLOW.x, y: GULPER_WALLOW.y - 4 }, DAY, 'clear'],
];

for (const [name, at, tick, weather] of SHOTS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=sunken_mire&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=${tick}&weather=${weather}`,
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
