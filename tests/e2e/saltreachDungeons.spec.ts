import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  MERROW_BUILT,
  STACKS_BUILT,
  TIDEWELL_BUILT,
} from '../../src/content/world/dungeons/saltreach';
import { srMouthPortal } from '../../src/content/world/dungeons/saltreachMinis';
import { WYRMSTAIR_BUILT } from '../../src/content/world/dungeons/wyrmstair';
import { watchProblems } from './helpers';

// The Tidewell and the Wreck of the Merrow (POW-M8-06 part B1): each boss room draws with its boss
// in it, on a phone. The Tidewell is shown at a low tide (open sand) and at a high one (water).
// Screenshots go to docs/ops/evidence/pow-m8-06b1 when POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(240_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-06b1');
const DIR2 = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-06b2');

const ROOMS = [
  ['tidewell-t6-sea-hags-crab-low-tide', TIDEWELL_BUILT, 't6', 12, 12, 100],
  ['tidewell-t6-sea-hags-crab-high-tide', TIDEWELL_BUILT, 't6', 12, 12, 22350],
  ['merrow-m4-drowned-captain', MERROW_BUILT, 'm4', 12, 12, 100],
  ['stacks-k5-razorbeak-queen', STACKS_BUILT, 'k5', 14, 12, 100],
  ['wyrmstair-w4-old-coil', WYRMSTAIR_BUILT, 'w4', 15, 12, 100],
  ['wyrmstair-w1-feeding-pool', WYRMSTAIR_BUILT, 'w1', 14, 8, 100],
] as const;

test('each Saltreach boss room draws with its boss', async ({ page }) => {
  const problems = await watchProblems(page);
  for (const [name, built, room, x, y, tick] of ROOMS) {
    const t = built.regionTile(room, { x, y });
    await page.goto(
      `/?region=saltreach&at=${t.x},${t.y}&nosave=1&crowd=0&kit=dev&weather=clear&tick=${tick}`,
    );
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await page.waitForTimeout(1200);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('#pow-dev-overlay, #pow-dev-scheme'))
        el.style.display = 'none';
    });
    const png = await page.screenshot();
    expect(png.length, name).toBeGreaterThan(8_000);
    if (process.env['POW_EVIDENCE']) {
      const dir = name.startsWith('stacks') || name.startsWith('wyrm') ? DIR2 : DIR;
      mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: join(dir, `${name}.png`) });
    }
  }
  expect(problems.pageErrors).toEqual([]);
});

test('each mini-dungeon entrance draws in the open world', async ({ page }) => {
  const problems = await watchProblems(page);
  for (let n = 1; n <= 12; n++) {
    const name = `mini-sm${n}-entrance`;
    const t = srMouthPortal(`sm${n}`);
    await page.goto(
      `/?region=saltreach&at=${t.x},${t.y + 1}&nosave=1&crowd=0&kit=dev&weather=clear&tick=100`,
    );
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await page.waitForTimeout(900);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('#pow-dev-overlay, #pow-dev-scheme'))
        el.style.display = 'none';
    });
    const png = await page.screenshot();
    expect(png.length, name).toBeGreaterThan(8_000);
    if (process.env['POW_EVIDENCE']) {
      mkdirSync(DIR2, { recursive: true });
      await page.screenshot({ path: join(DIR2, `${name}.png`) });
    }
  }
  expect(problems.pageErrors).toEqual([]);
});
