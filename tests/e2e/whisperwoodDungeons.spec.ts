import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  GREYWATER_BUILT,
  HOLLOW_OAK_BUILT,
  SPINNERS_BUILT,
  WENDING_BUILT,
} from '../../src/content/world/dungeons/whisperwood';
import { watchProblems } from './helpers';

// Whisperwood's dungeons (POW-M8-03 part B): every boss room draws with its boss in it, on a
// phone. Screenshots go to docs/ops/evidence/pow-m8-03b when POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(180_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-03b');

// Name, dungeon, room, the tile the avatar stands on, how long to wait, and whether the room is
// dark (a lantern is worn to light it).
const ROOMS = [
  ['wending-w5-mothwife', WENDING_BUILT, 'w5', 11, 12, 900, true],
  ['spinners-s5-mother-gloom', SPINNERS_BUILT, 's5', 11, 12, 900, false],
  ['hollow-oak-h4-canopy-talon', HOLLOW_OAK_BUILT, 'h4', 11, 11, 900, false],
  ['greywater-g7-veiled-stag', GREYWATER_BUILT, 'g7', 12, 12, 300, false],
] as const;

test('every Whisperwood boss room draws with its boss', async ({ page }) => {
  const problems = await watchProblems(page);
  for (const [name, built, room, x, y, wait, dark] of ROOMS) {
    const t = built.regionTile(room, { x, y });
    await page.goto(
      `/?region=whisperwood&at=${t.x},${t.y}&nosave=1&time=day&weather=clear&kit=dev`,
    );
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    // The dev server's stats panel and scheme button do not ship; they step aside for the shot.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('#pow-dev-overlay, #pow-dev-scheme'))
        el.style.display = 'none';
    });
    if (dark)
      await page.evaluate(() =>
        (window as never as { __pow: { wear(i: string): void } }).__pow.wear('item.lantern'),
      );
    await page.waitForTimeout(wait);
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('#pow-dev-overlay, #pow-dev-scheme'))
        el.style.display = 'none';
    });
    // The avatar is still where it was put (a blow may push it a tile), not carried through a doorway.
    const at = await page.evaluate(() =>
      (window as never as { __pow: { tile(): { x: number; y: number } | null } }).__pow.tile(),
    );
    expect(Math.abs(at!.x - t.x) + Math.abs(at!.y - t.y), name).toBeLessThanOrEqual(3);
    const png = await page.screenshot();
    expect(png.length, name).toBeGreaterThan(8_000);
    if (process.env.POW_EVIDENCE) {
      mkdirSync(DIR, { recursive: true });
      await page.screenshot({ path: join(DIR, `${name}.png`) });
    }
  }
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});
