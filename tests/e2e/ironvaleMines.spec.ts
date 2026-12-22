import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { SHAFT_MOUTHS } from '../../src/content/world/mines/ironvale';
import { MINES } from '../../src/content/world/mines/registry';
import { watchProblems } from './helpers';

// Ironvale's shafts (POW-M8-07 part C), on a phone: every headframe, the levels of a shaft lit and
// dark, a ride on a lift, a climb on a ladder, and the mine map turning its sheets, with no console
// error. Screenshots go to docs/ops/evidence/pow-m8-07c when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
});
test.setTimeout(90_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-07c');
const EVIDENCE = process.env['POW_EVIDENCE'] === '1';

async function open(page: Page, x: number, y: number): Promise<void> {
  await page.goto(
    `/?region=ironvale&at=${x},${y}&nosave=1&foes=0&crowd=0&kit=dev&tick=22350&weather=clear`,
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

const shaft = (id: string) => MINES.find((m) => m.mine === id)!;

for (const [id, m] of Object.entries(SHAFT_MOUTHS))
  test(`the ${id} headframe loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    await open(page, m.x, m.y + 2);
    await picture(page, `headframe-${id}`);
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });

test('a claim sign says no one works the shaft yet', async ({ page }) => {
  const problems = await watchProblems(page);
  const { sign } = SHAFT_MOUTHS.mine_head_1;
  await open(page, sign.x, sign.y + 1);
  // The button works on what the avatar faces.
  await page.keyboard.press('KeyW', { delay: 120 });
  await page.keyboard.press('KeyE', { delay: 80 });
  await expect(page.locator('.pow-notice', { hasText: 'No one works it yet' })).toBeVisible();
  await picture(page, 'claim-sign');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

const ROOMS = [
  ['level-1-lit', 'copperbottom_2', 'l1a', 6, 5],
  ['level-2-landing', 'copperbottom_2', 'l2a', 6, 5],
  ['level-2-dark', 'copperbottom_2', 'l2b', 14, 6],
  ['level-3-landing', 'copperbottom_2', 'l3a', 6, 5],
  ['level-3-dark', 'copperbottom_2', 'l3b', 15, 6],
  ['old-works-level-3', 'old_works', 'l3a', 16, 6],
] as const;
for (const [name, mine, room, x, y] of ROOMS)
  test(`${name} loads on a phone`, async ({ page }) => {
    const problems = await watchProblems(page);
    const t = shaft(mine).regionTile(room, { x, y });
    await open(page, t.x, t.y);
    await picture(page, name);
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });

async function openMap(page: Page): Promise<void> {
  await page.locator('.pow-minimap').click();
  await expect(page.locator('.pow-map-canvas')).toBeVisible();
}

test('a lift rides down, a ladder climbs down, and the map turns to each sheet', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  const m = shaft('copperbottom_1');
  const cage = m.regionTile('l1b', { x: 24, y: 3 });
  await open(page, cage.x, cage.y);
  await picture(page, 'lift-top');
  await openMap(page);
  await expect(page.locator('.pow-map-status')).toHaveText('Copperbottom shaft 1, level 1');
  await expect(page.locator('.pow-map-places')).toContainText('Lift to level 2');
  await page.waitForTimeout(400);
  await picture(page, 'map-level-1');
  await page.keyboard.press('Escape');
  await expect(page.locator('.pow-map-canvas')).toBeHidden();

  await page.keyboard.down('KeyW');
  await page.waitForTimeout(900);
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(3000);
  await picture(page, 'lift-bottom');
  await openMap(page);
  await expect(page.locator('.pow-map-status')).toHaveText('Copperbottom shaft 1, level 2');
  await expect(page.locator('.pow-map-places')).toContainText('Lift to level 1');
  // The gallery alone: the landing next door, with its ladder, has not been entered.
  await expect(page.locator('.pow-map-places')).not.toContainText('Ladder');
  await page.waitForTimeout(400);
  await picture(page, 'map-level-2');

  const top = m.regionTile('l1a', { x: 9, y: 8 });
  await open(page, top.x, top.y);
  await picture(page, 'ladder-top');
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(700);
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(1200);
  await picture(page, 'ladder-bottom');
  await openMap(page);
  await expect(page.locator('.pow-map-status')).toHaveText('Copperbottom shaft 1, level 2');
  await expect(page.locator('.pow-map-places')).toContainText('Ladder to level 1');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});
