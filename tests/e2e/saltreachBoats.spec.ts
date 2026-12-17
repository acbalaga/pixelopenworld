import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { watchProblems } from './helpers';

// Boats (POW-M8-05 part B), on a phone: each tier at its berth and under way, by day and at night.
// `tick` picks the hour (100 is a low morning, 70000 is night). Screenshots go to
// docs/ops/evidence/pow-m8-05b when POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(120_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-05b');
const DOCK = { x: 232, y: 140 };
// The main dock stands at the root of a pier; the berth is the water at its head.
const PIER_HEAD = { x: 245, y: 140 };
const TIERS = ['skiff', 'sloop', 'cutter'] as const;
const HOURS = { day: 100, night: 70000 } as const;

async function visit(
  page: import('@playwright/test').Page,
  extra: string,
  at: { x: number; y: number } = DOCK,
): Promise<void> {
  await page.goto(
    `/?region=saltreach&at=${at.x},${at.y}&nosave=1&foes=0&crowd=0&kit=dev&weather=clear&${extra}`,
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(1200);
}

async function evidence(page: import('@playwright/test').Page, name: string): Promise<void> {
  if (process.env['POW_EVIDENCE'] !== '1') return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: join(DIR, `${name}.png`) });
}

for (const [hour, tick] of Object.entries(HOURS)) {
  for (const tier of TIERS) {
    test(`${tier} at its berth and under way, ${hour}`, async ({ page }) => {
      const problems = await watchProblems(page);
      await visit(page, `tick=${tick}&boats=${tier}`, PIER_HEAD);
      await evidence(page, `${tier}-berth-${hour}`);
      await visit(page, `tick=${tick}&boats=${tier}&aboard=${tier}`);
      await page.keyboard.down('ArrowRight');
      await page.waitForTimeout(900);
      await page.keyboard.up('ArrowRight');
      await evidence(page, `${tier}-sailing-${hour}`);
      expect(problems.console).toEqual([]);
      expect(problems.pageErrors).toEqual([]);
    });
  }
}
