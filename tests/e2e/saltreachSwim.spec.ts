import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { watchProblems } from './helpers';

// Swimming (POW-M8-05A), on a phone: in the shallows by day and by night, and on a flat that the
// high tide has put under water. `tick` picks the hour and the tide (100 is a low morning, 22350 the
// first high, 70000 is night). Screenshots go to docs/ops/evidence/pow-m8-05a when POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-05a');
const LOW = 100;
const HIGH = 22350;
const NIGHT = 70000;
const SHALLOWS = { x: 242, y: 133 };
const pbs = SALTREACH.roads.nodes['pb_s']!;

async function visit(
  page: import('@playwright/test').Page,
  at: { x: number; y: number },
  extra: string,
): Promise<void> {
  await page.goto(`/?region=saltreach&at=${at.x},${at.y}&nosave=1&foes=0&crowd=0&kit=dev&${extra}`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(1200);
}

async function stroke(page: import('@playwright/test').Page): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
}

async function evidence(page: import('@playwright/test').Page, name: string): Promise<void> {
  if (process.env['POW_EVIDENCE'] !== '1') return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: join(DIR, `${name}.png`) });
}

test('swimming in the shallows by day and by night', async ({ page }) => {
  const problems = await watchProblems(page);
  await visit(page, SHALLOWS, `tick=${LOW}&weather=clear`);
  await stroke(page);
  await evidence(page, 'swimming-day');
  await visit(page, SHALLOWS, `tick=${NIGHT}&weather=clear`);
  await stroke(page);
  await evidence(page, 'swimming-night');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

test('on a flat the high tide has put under water, the avatar swims', async ({ page }) => {
  const problems = await watchProblems(page);
  await visit(page, { x: pbs.x, y: pbs.y + 6 }, `tick=${HIGH}&weather=clear`);
  await stroke(page);
  await evidence(page, 'swimming-flooded-flat');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});
