import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { watchProblems } from './helpers';

// Whisperwood's people (POW-M8-03C): each one stands at their day spot, on a phone. Screenshots
// go to docs/ops/evidence/pow-m8-03c1 when POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-03c1');
const PEOPLE = WHISPERWOOD.placements.filter((p) => p.kind.startsWith('npc.'));

test('there are nineteen people placed', () => {
  expect(PEOPLE).toHaveLength(19);
});

for (const p of PEOPLE) {
  test(`${p.kind} stands at their day spot`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=whisperwood&at=${p.x},${p.y + 2}&nosave=1&time=day&weather=clear&kit=dev`,
    );
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await page.waitForFunction(() => Boolean((window as never as { __pow?: unknown }).__pow));
    // The person is here, on screen: the avatar can be stood beside them.
    const here = await page.evaluate(
      (npc) => (window as never as { __pow: { standBy(n: string): boolean } }).__pow.standBy(npc),
      p.kind,
    );
    expect(here, p.kind).toBe(true);
    await page.waitForTimeout(400);
    // They have not been moved off their spot while on screen.
    const at = await page.evaluate(() =>
      (window as never as { __pow: { tile(): { x: number; y: number } | null } }).__pow.tile(),
    );
    expect(Math.abs(at!.x - p.x) + Math.abs(at!.y - p.y), p.kind).toBeLessThanOrEqual(2);
    // A short walk clears the first-run walking hint, which would cover the person.
    await page.keyboard.down('ArrowDown');
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowDown');
    // Then stand aside so the person is in full view for the shot.
    await page.evaluate(
      ([x, y]) =>
        (window as never as { __pow: { toTile(x: number, y: number): void } }).__pow.toTile(x, y),
      [p.x + 2, p.y + 2] as const,
    );
    await page.waitForTimeout(300);
    // The dev server's stats panel and scheme button do not ship; they step aside for the shot.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('#pow-dev-overlay, #pow-dev-scheme'))
        el.style.display = 'none';
    });
    const png = await page.screenshot();
    expect(png.length, p.kind).toBeGreaterThan(8_000);
    if (process.env.POW_EVIDENCE) {
      mkdirSync(DIR, { recursive: true });
      await page.screenshot({ path: join(DIR, `${p.kind.slice(4)}.png`) });
    }
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });
}
