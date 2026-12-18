import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { watchProblems } from './helpers';

// The sea (POW-M8-05 part C), on a phone: each creature at its spawner, a storm at sea, a Cutter
// sailed round the coast on a throttled network. Screenshots go to docs/ops/evidence/pow-m8-05c
// when POW_EVIDENCE=1.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(180_000);

const DIR = join(process.cwd(), 'docs', 'ops', 'evidence', 'pow-m8-05c');
type Page = import('@playwright/test').Page;

async function visit(page: Page, at: { x: number; y: number }, extra: string): Promise<void> {
  await page.goto(`/?region=saltreach&at=${at.x},${at.y}&nosave=1&foes=0&crowd=0&kit=dev&${extra}`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(1500);
}

async function evidence(page: Page, name: string): Promise<void> {
  if (process.env['POW_EVIDENCE'] !== '1') return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: join(DIR, `${name}.png`) });
}

const SITES = [
  { name: 'reef-eel', at: { x: 299, y: 106 }, tick: 100, weather: 'clear' },
  { name: 'jellyfloat', at: { x: 262, y: 131 }, tick: 100, weather: 'clear' },
  { name: 'reef-shark', at: { x: 200, y: 345 }, tick: 100, weather: 'clear' },
  { name: 'coilback', at: { x: 255, y: 355 }, tick: 70000, weather: 'storm' },
] as const;

for (const s of SITES) {
  test(`${s.name} at its spawner`, async ({ page }) => {
    const problems = await watchProblems(page);
    await visit(page, s.at, `tick=${s.tick}&weather=${s.weather}&boats=cutter&aboard=cutter`);
    await page.waitForTimeout(2500);
    await evidence(page, s.name);
    expect(problems.console).toEqual([]);
    expect(problems.pageErrors).toEqual([]);
  });
}

test('a storm at sea', async ({ page }) => {
  const problems = await watchProblems(page);
  await visit(page, { x: 280, y: 330 }, 'tick=100&weather=storm&boats=sloop&aboard=sloop');
  await page.waitForTimeout(2000);
  await evidence(page, 'storm');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});

test('a boat fishing', async ({ page }) => {
  const problems = await visit(
    page,
    { x: 245, y: 140 },
    'tick=100&weather=clear&boats=skiff&aboard=skiff',
  ).then(() => watchProblems(page));
  await evidence(page, 'fishing');
  expect(problems.pageErrors).toEqual([]);
});

test('a Cutter round the coast loads every chunk on a slow network, no console errors', async ({
  page,
  context,
}) => {
  const problems = await watchProblems(page);
  await visit(page, { x: 245, y: 140 }, 'tick=100&weather=clear&boats=cutter&aboard=cutter');
  // Slow every chunk fetch after the first screen.
  await context.route('**/baked/**', async (route) => {
    await new Promise((r) => setTimeout(r, 120));
    await route.continue();
  });
  for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft']) {
    await page.keyboard.down(key);
    await page.waitForTimeout(4000);
    await page.keyboard.up(key);
  }
  await evidence(page, 'cutter-coast');
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});
