import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { SUMMER_FESTIVAL } from '../../src/content/festivals';
import { dayOfYear, dayStartTick } from '../../src/sim/fairDay';
import { watchProblems } from './helpers';

// POW-M8-06 C2e: the Market Hall on a market day, the quay stalls, and the summer festival, on a
// phone. Evidence goes to docs/ops/evidence/pow-m8-06c2e when POW_EVIDENCE=1.
test.use({
  baseURL: 'http://127.0.0.1:5173',
  viewport: { width: 360, height: 900 },
  timezoneId: 'UTC',
});
test.setTimeout(180_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-06c2e');
/** Minutes from now to the next Saturday 10:00 UTC (market day runs 08:00 to 20:00). */
const toSaturday = (): number => {
  const now = Date.now();
  const week = 7 * 1440;
  const sat = 2 * 1440 + 600;
  const m = Math.floor(now / 60_000);
  return (((sat - (m % week)) % week) + week) % week;
};

const open = async (page: Page, query: string): Promise<void> => {
  await page.goto(`/?region=saltreach&nosave=1&weather=clear&foes=0&kit=dev&${query}`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(3000);
};

const evidence = async (page: Page, name: string): Promise<void> => {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll<HTMLElement>(
      '#pow-dev-overlay, #pow-dev-scheme, [role=status]',
    ))
      el.style.display = 'none';
  });
  if (process.env.POW_EVIDENCE) {
    mkdirSync(DIR, { recursive: true });
    await page.screenshot({ path: join(DIR, `${name}.png`) });
  }
};

const useStall = async (page: Page, shown: () => Promise<void>): Promise<void> => {
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(300);
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(500);
  await expect(async () => {
    await page.keyboard.press('KeyE');
    await shown();
  }).toPass({ timeout: 20_000 });
};

test('the Market Hall terminal on a market day', async ({ page }) => {
  const problems = await watchProblems(page);
  await open(page, `at=160,175&time=day&localshift=${toSaturday()}`);
  const sheet = page.locator('.pow-market .pow-part-sheet');
  await useStall(page, () => expect(sheet).toBeVisible({ timeout: 1500 }));
  await evidence(page, 'market-hall-market-day');
  expect(problems.pageErrors).toEqual([]);
});

test('a quay stall on a market day', async ({ page }) => {
  const problems = await watchProblems(page);
  await open(page, `at=214,129&time=day&localshift=${toSaturday()}`);
  const dlg = page.getByRole('dialog', { name: /stall/i });
  await useStall(page, () => expect(dlg).toBeVisible({ timeout: 1500 }));
  await evidence(page, 'quay-stall');
  expect(problems.pageErrors).toEqual([]);
});

test('the harbor square on the summer festival', async ({ page }) => {
  const problems = await watchProblems(page);
  const tick = dayStartTick(dayOfYear(SUMMER_FESTIVAL)) + 50_000;
  await open(page, `at=192,139&tick=${tick}`);
  await page.keyboard.down('KeyS');
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyS');
  await evidence(page, 'summer-festival');
  expect(problems.pageErrors).toEqual([]);
});
