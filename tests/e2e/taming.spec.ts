import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-06: a companion in the world, riding the ram, and the Companions list. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = { stageCompanion(kind: 'ram' | 'moorhound', ride: boolean): void };

async function start(page: import('@playwright/test').Page) {
  await page.goto('/?region=slice&foes=0&at=40,31&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
}

test('a moorhound walks beside you and a ram carries you; both are listed in the Chronicle', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await start(page);
  await page.evaluate(() =>
    (window as unknown as { __pow: Pow }).__pow.stageCompanion('moorhound', false),
  );
  await page.waitForTimeout(800);
  await shot(page, 'm6-06-moorhound-beside');
  await page.evaluate(() =>
    (window as unknown as { __pow: Pow }).__pow.stageCompanion('ram', true),
  );
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(600);
  await page.keyboard.up('KeyD');
  await shot(page, 'm6-06-riding-ram');
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  await page.locator('[data-key="page-people"]').click();
  await expect(page.locator('.pow-companions')).toContainText('Bramble');
  await page.locator('.pow-companions').scrollIntoViewIfNeeded();
  await shot(page, 'm6-06-companions-page');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
