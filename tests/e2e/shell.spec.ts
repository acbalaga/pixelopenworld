import { expect, test } from '@playwright/test';
import { watchProblems } from './helpers';

// POW-M6-38: the page paints its splash from the HTML, the game chunk loads, the splash goes and
// the game runs. Dev server.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

test('the splash is in the page and is gone once the game code has loaded', async ({ page }) => {
  const problems = await watchProblems(page);
  const html = await (await page.request.get('/')).text();
  expect(html).toContain('id="boot-splash"');
  await page.goto(
    '/?region=dawnmeadow&at=192,193&weather=clear&seed=3&foes=0&nosave=1&kit=dev&crowd=0',
  );
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect(page.locator('#boot-splash')).toHaveCount(0);
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});

// POW-M7-12: the splash fills by stages, stays until the title is drawn, then goes.
test('the splash fills its bar by stages and goes once the title is drawn', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.addInitScript(() => {
    const w = window as unknown as { __stages: string[] };
    w.__stages = [];
    document.addEventListener('pow:boot', (e) =>
      w.__stages.push(String((e as CustomEvent).detail)),
    );
  });
  await page.goto('/?region=slice');
  await expect(page.locator('#boot-splash .boot-bar i.on').first()).toBeAttached();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pixel');
  await expect(page.locator('#boot-splash')).toHaveCount(0);
  const stages = await page.evaluate(() => (window as unknown as { __stages: string[] }).__stages);
  expect(stages).toEqual(['code', 'saves', 'art', 'region', 'title']);
  // The shell asked for the art before the game code ran.
  const preloads = await page.locator('link[rel="preload"]').count();
  expect(preloads).toBe(3);
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
