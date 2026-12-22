import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { RAIL_STRINGS } from '../../src/content/strings/rails';
import { railsOf } from '../../src/content/world/rails/network';
import type { PowDevApi } from '../../src/dev/slice';
import { watchProblems } from './helpers';

// Ironvale's rails (POW-M8-07 part D), on a phone: the station rides from the yards on a throttled
// network with no unloaded ground in view, a free ride with a brake, a lever both ways, a ride down
// a spur, the rails on the mine map and the sealed iron door. Screenshots go to
// docs/ops/evidence/pow-m8-07d when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(150_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-07d');
const EVIDENCE = process.env['POW_EVIDENCE'] === '1';
const net = railsOf('ironvale')!;
const node = (id: string) => net.nodes[id]!;
type W = { __pow: PowDevApi; __rail: { missing: number; frames: number; aboard: number } };

async function open(page: Page, at: { x: number; y: number }): Promise<void> {
  await page.goto(
    `/?region=ironvale&at=${at.x},${at.y}&nosave=1&foes=0&crowd=0&kit=dev&tick=22350&weather=clear`,
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.addStyleTag({
    content: '#pow-dev-overlay, #pow-dev-scheme, .pow-notice-hint { display: none !important; }',
  });
  await page.waitForTimeout(1200);
}

async function picture(page: Page, name: string): Promise<void> {
  if (!EVIDENCE) return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: join(DIR, `${name}.png`) });
}

const rail = (page: Page) => page.evaluate(() => (window as unknown as W).__pow.rail());
const tile = (page: Page) => page.evaluate(() => (window as unknown as W).__pow.tile()!);
const button = (page: Page) => page.keyboard.press('KeyE', { delay: 80 });
const face = (page: Page, key: string) => page.keyboard.press(key, { delay: 60 });

/** Stands south of a tile, faces it and presses the button. */
async function use(page: Page, t: { x: number; y: number }): Promise<void> {
  await open(page, { x: t.x, y: t.y + 1 });
  await face(page, 'KeyW');
  await button(page);
}

/** Looks at the ground in view on every frame of the ride. */
const watchGround = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const w = window as unknown as W;
    w.__rail = { missing: 0, frames: 0, aboard: 0 };
    const look = (): void => {
      const r = w.__pow.rail();
      w.__rail.frames++;
      if (r.aboard) w.__rail.aboard++;
      if (r.missing > 0) w.__rail.missing++;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });

for (const [from, to] of [
  ['yards_north', 'cinderwell'],
  ['yards_south', 'copperbottom'],
] as const)
  test(`a station ride from ${from} to ${to} on a slow network shows no unloaded ground`, async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    await use(page, node(from).board!);
    const pick = page.locator(`[data-key="rail-${to}"]`);
    await expect(pick).toBeVisible();
    await picture(page, `picker-${from}`);
    // A slow phone line: 150 ms there and back, and about 1.6 Mbit/s.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 200_000,
      uploadThroughput: 90_000,
    });
    await watchGround(page);
    await pick.click();
    await expect.poll(async () => (await rail(page)).aboard).toBe(true);
    await page.waitForTimeout(5000);
    await picture(page, `under-way-${to}`);
    await expect
      .poll(async () => (await rail(page)).aboard, { timeout: 120_000, intervals: [1000] })
      .toBe(false);
    expect(await tile(page)).toEqual(node(to).stand);
    await expect(
      page.locator('.pow-notice', { hasText: `arrived: ${RAIL_STRINGS.stations[to]}` }),
    ).toBeVisible();
    await picture(page, `arrived-${to}`);
    const seen = await page.evaluate(() => (window as unknown as W).__rail);
    expect(seen.aboard).toBeGreaterThan(100);
    expect(seen.missing, `frames with ground missing, of ${seen.frames}`).toBe(0);
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });

test('a junction lever shows how the points lie, both ways', async ({ page }) => {
  const problems = await watchProblems(page);
  await use(page, node('main_junction').lever!);
  await expect(page.locator('.pow-notice', { hasText: RAIL_STRINGS.leverBranch })).toBeVisible();
  // A step back shows it, once the notice has gone.
  const back = async (name: string): Promise<void> => {
    await page.keyboard.press('KeyS', { delay: 450 });
    await page.waitForTimeout(4500);
    await picture(page, name);
  };
  await back('lever-branch');
  await page.keyboard.press('KeyW', { delay: 700 });
  await button(page);
  await expect(page.locator('.pow-notice', { hasText: RAIL_STRINGS.leverStraight })).toBeVisible();
  await back('lever-straight');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

test('a free ride from a stop sets off with the stick, brakes and lets its rider off', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  const stop = node('junction_halt');
  await use(page, stop.cart!);
  await expect.poll(async () => (await rail(page)).aboard).toBe(true);
  await picture(page, 'free-ride-boarded');
  await face(page, 'KeyW');
  await page.waitForTimeout(1500);
  expect((await rail(page)).speed).toBeGreaterThan(0);
  await picture(page, 'free-ride-north');
  await button(page);
  await expect.poll(async () => (await rail(page)).speed).toBe(0);
  await button(page);
  await expect.poll(async () => (await rail(page)).aboard).toBe(false);
  expect((await tile(page)).x).not.toBe(stop.x);
  await picture(page, 'free-ride-left');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

test('a cart climbs out of a shaft, and its rails are on the mine map', async ({ page }) => {
  const problems = await watchProblems(page);
  const stop = node('copper_level');
  await open(page, { x: stop.cart!.x, y: stop.cart!.y + 1 });
  await picture(page, 'cart-level');
  await page.locator('.pow-minimap').click();
  await expect(page.locator('.pow-map-canvas')).toBeVisible();
  await page.waitForTimeout(400);
  await picture(page, 'mine-map-rails');
  await page.keyboard.press('Escape');
  await expect(page.locator('.pow-map-canvas')).toBeHidden();
  await face(page, 'KeyW');
  await button(page);
  await expect.poll(async () => (await rail(page)).aboard).toBe(true);
  await face(page, 'KeyD');
  await expect.poll(async () => (await tile(page)).y, { timeout: 30_000 }).toBeLessThan(300);
  await page.waitForTimeout(2200);
  await picture(page, 'out-of-the-spur');
  expect((await rail(page)).missing).toBe(0);
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

for (const [name, at] of [
  ['sealed-iron-door', { x: 26, y: 187 }],
  ['main-junction', { x: 114, y: 188 }],
  ['yard-bend', { x: 242, y: 200 }],
  ['quarry-spur', { x: 120, y: 144 }],
  ['cart-arch', { x: node('copper_arch').x + 1, y: node('copper_arch').y + 5 }],
] as const)
  test(`${name} on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await open(page, at);
    await picture(page, name);
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });
