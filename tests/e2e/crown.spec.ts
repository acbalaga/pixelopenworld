import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { UNDER_SPOTS } from '../../src/content/world/drift';
import { CROWN } from '../../src/content/world/regions/crown/spec';
import { watchProblems } from './helpers';

// The Crown (POW-M9-08), on a phone. Each place loads with no console error, by day, after dark and in
// a storm. Screenshots go to docs/ops/evidence/pow-m9-08 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m9-08');
const DAY = 22350;
const NIGHT = 70000;
const STONE = Object.fromEntries(CROWN.waystones.map((w) => [w.id, w]));
/** Beside a Waystone. The camera keeps the avatar high on the screen. */
const by = (id: string): { x: number; y: number } => ({ x: STONE[id]!.x, y: STONE[id]!.y + 2 });
const STREET = UNDER_SPOTS[3]!.land;

const SHOTS: readonly [string, { x: number; y: number }, number, string][] = [
  ['cold-forge', by('cold_forge'), DAY, 'clear'],
  ['palace-steps', by('palace_steps'), DAY, 'clear'],
  ['drift-shore', { x: 94, y: 123 }, DAY, 'clear'],
  ['lodge-night', by('lodge'), NIGHT, 'clear'],
  ['lightning-house-storm', { x: 58, y: 80 }, DAY, 'storm'],
  ['lower-streets', STREET, DAY, 'clear'],
];

for (const [name, at, tick, weather] of SHOTS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=crown&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=${tick}&weather=${weather}`,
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
