import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { SALTREACH, SALTREACH_STONES } from '../../src/content/world/regions/saltreach/spec';
import { watchProblems } from './helpers';

// The tide, the storm and the lighthouse (POW-M8-04C), on a phone. `tick` picks the hour and the
// tide together: tick 100 is a low morning (the flats are dry), tick 22350 the first high (the
// flats are under water), tick 70000 is night. Screenshots go to docs/ops/evidence/pow-m8-04c when
// POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-04c');
const LOW = 100;
const HIGH = 22350;
const NIGHT = 70000;

async function visit(
  page: import('@playwright/test').Page,
  at: { x: number; y: number },
  extra: string,
): Promise<void> {
  await page.goto(`/?region=saltreach&at=${at.x},${at.y}&nosave=1&foes=0&crowd=0&kit=dev&${extra}`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(1500);
}

async function evidence(page: import('@playwright/test').Page, name: string): Promise<void> {
  if (process.env['POW_EVIDENCE'] !== '1') return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: join(DIR, `${name}.png`) });
}

const cw1 = SALTREACH.roads.nodes['cw1']!;
const cw2 = SALTREACH.roads.nodes['cw2']!;
const pbs = SALTREACH.roads.nodes['pb_s']!;
const lamp = SALTREACH_STONES.lampwick;

test('the flats and the causeway at low tide, then at high tide', async ({ page }) => {
  const problems = await watchProblems(page);
  await visit(page, cw2, `tick=${LOW}&weather=clear`);
  await evidence(page, 'causeway-low-tide');
  await visit(page, { x: pbs.x, y: pbs.y + 6 }, `tick=${LOW}&weather=clear`);
  await evidence(page, 'flats-low-tide');
  await visit(page, { x: pbs.x, y: pbs.y + 6 }, `tick=${HIGH}&weather=clear`);
  await evidence(page, 'flats-high-tide');
  await visit(page, { x: cw1.x, y: cw1.y }, `tick=${HIGH}&weather=clear`);
  // Standing on the causeway as it floods: the avatar was moved to dry ground, not drowned.
  await evidence(page, 'causeway-high-tide-washed-back');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

test('the tide board in Harbor Square names the next two turns', async ({ page }) => {
  const problems = await watchProblems(page);
  const board = {
    x: SALTREACH_STONES.harbor_square.x + 15,
    y: SALTREACH_STONES.harbor_square.y + 4,
  };
  await visit(page, { x: board.x, y: board.y + 1 }, `tick=${LOW}&weather=clear`);
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(80);
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(500);
  await evidence(page, 'tide-board');
  expect(problems.pageErrors).toEqual([]);
});

test('a storm over the harbor, and the lighthouse lamp at night', async ({ page }) => {
  const problems = await watchProblems(page);
  await visit(page, { x: 238, y: 148 }, `tick=${LOW}&weather=storm`);
  await evidence(page, 'storm-by-day');
  await visit(page, { x: lamp.x, y: lamp.y + 3 }, `tick=${NIGHT}&weather=clear`);
  await evidence(page, 'lighthouse-at-night');
  await page.waitForTimeout(1200);
  await evidence(page, 'lighthouse-at-night-beam-turned');
  expect(problems.pageErrors).toEqual([]);
});
