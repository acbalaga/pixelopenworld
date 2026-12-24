import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-09: a heart event at two hearts, a gift, and the People page in the Chronicle. Dev server.
// Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = { stageHearts(): void };

test('Brin at two hearts tells a scene, takes a gift, and the People page lists who was met', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice&foes=0&at=40,31&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageHearts());
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(150);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const talk = page.locator('.pow-talk');
  await expect(talk).toBeVisible();
  // The scene plays first: a line at a time, then on to the usual greeting.
  await expect(talk).toContainText('ledger in my head');
  await shot(page, 'm6-09-heart-event');
  for (let i = 0; i < 4; i++) await talk.getByRole('button', { name: 'Continue' }).click();
  await expect(talk).toContainText(/Welcome to the counter|Back again/);
  // A gift: the bag as a list, the person's own reply, and the hearts count.
  await talk.getByRole('button', { name: 'Gift' }).click();
  await talk.getByRole('button', { name: /Honey Cake/ }).click();
  await expect(talk).toContainText(/Kind of you|pleased|worth something|will not sell/);
  await shot(page, 'm6-09-gift');
  await talk.locator('.pow-close').click();
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  await page.locator('[data-key="page-people"]').click();
  // Only people the player has met (POW-M8-30): Brin, and nobody whose hearts were only staged.
  await expect(page.locator('[data-key^="person-"]')).toHaveCount(1);
  await shot(page, 'm6-09-hearts-page');
  // Their page: what the next heart gives, and the way there.
  await page.locator('[data-key="person-npc.shopkeeper"]').click();
  const sheet = page.locator('.pow-menu .pow-part-sheet');
  await expect(sheet).toContainText('Brin');
  await expect(sheet).toContainText('At 3 hearts');
  await expect(sheet).toContainText('Keeps a shop');
  await shot(page, 'm8-30-person-sheet');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
