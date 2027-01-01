import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import { farChunk } from '../../src/sim/world/far';
import { outpostOfCell } from '../../src/sim/world/far/outposts';
import { cutOff, menuPage, shot, watchProblems } from './helpers';

// The Unwritten (POW-M11-02), on a phone: each landing loads with no console error, and land made on the
// way keeps up with somebody crossing it at speed. The dev server opens it by its name. Walking out and
// back is in regionCross.spec.ts. Screenshots go to docs/ops/evidence/pow-m11 when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m11');

for (const way of FAR_WAYS)
  test(`the land past ${way.id} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    const at = farLanding(way);
    await page.goto(`/?region=unwritten&at=${at.x},${at.y}&nosave=1&crowd=0&kit=dev&tick=22350`);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    await page.waitForTimeout(1500);
    if (process.env['POW_EVIDENCE'] === '1') {
      mkdirSync(DIR, { recursive: true });
      await page.screenshot({ path: join(DIR, `${way.id}.png`) });
    }
    expect(problems.pageErrors).toEqual([]);
    expect(problems.csp).toEqual([]);
  });

test('land made on the way keeps up with somebody crossing it at speed', async ({ page }) => {
  const problems = await watchProblems(page);
  const at = farLanding(FAR_WAYS[0]!);
  await page.goto(`/?region=unwritten&at=${at.x},${at.y}&nosave=1&fly=1`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.evaluate(() => {
    const w = window as unknown as { __long: number[] };
    w.__long = [];
    let last = 0;
    const loop = (t: number): void => {
      if (last) w.__long.push(t - last);
      last = t;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(15_000);
  await page.keyboard.up('KeyA');
  const frames = await page.evaluate(() => (window as unknown as { __long: number[] }).__long);
  frames.sort((a, b) => a - b);
  // The land is made off the game's thread, so no frame waits for it.
  expect(frames[Math.floor(frames.length * 0.95)], 'p95 frame').toBeLessThan(50);
  expect(problems.pageErrors).toEqual([]);
});

/** An outpost with nothing living beside its Waystone. */
const outpost = Array.from({ length: 256 }, (_, k) => outpostOfCell((k % 16) - 8, (k >> 4) - 8))
  .flatMap((o) => o ?? [])
  .find(
    (o) =>
      !farChunk(o.cx, o.cy).objects.some(
        (p) =>
          p.kind.startsWith('spawner.') &&
          Math.max(Math.abs(p.x + o.cx * 32 - o.x), Math.abs(p.y + o.cy * 32 - o.y)) <= 8,
      ),
  )!;

type Pow = { stageOutpost(): void; stageCaravans(): void };
const stage = (page: Page, what: keyof Pow): Promise<void> =>
  page.evaluate((k) => (window as unknown as { __pow: Pow }).__pow[k](), what);

/** Nothing of the Menu is cut off or leaves the screen, and a picture of it is kept. */
async function fits(page: Page, name: string): Promise<void> {
  await page.waitForTimeout(300);
  await shot(page, name);
  expect(await cutOff(page, '.pow-menu'), name).toEqual([]);
}
const tap = async (page: Page, key: string): Promise<void> => {
  const b = page.locator(`[data-key="${key}"]`);
  await b.scrollIntoViewIfNeeded();
  await b.click();
};

test('an outpost is claimed, and caravans are sent, on a phone', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(
    `/?region=unwritten&at=${outpost.x},${outpost.y + 3}&nosave=1&crowd=0&kit=dev&foes=0&tick=22350`,
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await stage(page, 'stageOutpost');
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  await menuPage(page, 'far');
  await fits(page, 'm11-outpost-offer');
  const foes = page.locator('[data-section="far-foes"]');
  await foes.scrollIntoViewIfNeeded();
  await expect(page.locator('.pow-menu')).toContainText('6 of 6');
  await fits(page, 'm11-great-foes');
  await tap(page, 'claim');
  await expect(page.locator('[data-key="build-plot"]')).toBeVisible();
  await fits(page, 'm11-outpost-claimed');
  await page.locator('[data-key="give-up"]').scrollIntoViewIfNeeded();
  await fits(page, 'm11-outpost-give-up');
  // The ground is drawn again, cleared, with the Menu shut.
  await page.keyboard.press('Escape');
  await expect(page.locator('.pow-menu')).toBeHidden();
  await page.waitForTimeout(1000);
  await stage(page, 'stageCaravans');
  await page.waitForTimeout(500);
  await shot(page, 'm11-outpost-land');

  await page.keyboard.press('Escape');
  await page.locator('[data-tab="routines"]').click();
  await menuPage(page, 'caravans');
  await fits(page, 'm11-caravans');
  await tap(page, 'caravan-new');
  await fits(page, 'm11-caravans-from');
  await tap(page, 'caravan-end-town:dawnmeadow');
  // To the outpost: a count of each thing, with its two buttons in one line.
  await tap(page, `caravan-end-${outpost.id}`);
  const box = async (key: string): Promise<{ y: number; width: number }> =>
    (await page.locator(`[data-key="${key}"]`).boundingBox())!;
  const [less, more] = [
    await box('caravan-less-item.oak_plank'),
    await box('caravan-more-item.oak_plank'),
  ];
  expect(Math.abs(less.y - more.y)).toBeLessThan(1);
  await tap(page, 'caravan-more-item.oak_plank');
  await fits(page, 'm11-caravans-supplies');
  await tap(page, 'caravan-back');
  await tap(page, 'caravan-end-town:whisperwood');
  // To a town: what is picked looks picked.
  const any = page.locator('[data-key="caravan-load-*"]');
  const fill = (): Promise<string> => any.evaluate((e) => getComputedStyle(e).backgroundColor);
  const before = await fill();
  await any.click();
  await expect(any).toHaveAttribute('aria-pressed', 'true');
  expect(await fill()).not.toBe(before);
  await fits(page, 'm11-caravans-load');
  await tap(page, 'caravan-go');
  await expect(page.locator('.pow-menu')).toContainText('On the way to Mossgate');
  await fits(page, 'm11-caravans-road');
  await menuPage(page, 'workers');
  await expect(page.locator('.pow-menu')).toContainText('Caravan, Hearthford to Mossgate.');
  await fits(page, 'm11-caravans-worker');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.csp).toEqual([]);
});
