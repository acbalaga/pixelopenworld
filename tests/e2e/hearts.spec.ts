import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M6-09: hearts. A heart event plays on a talk, a gift gets an answer, and the Journal lists
// everyone met with their next unlock. Dev server. Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

type Pow = { stageHearts(): void };

test('a heart event, a gift, and the Hearts page', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice&foes=0&at=40,31&kit=dev&nosave=1');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(800);
  await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageHearts());
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(250);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  const talk = page.locator('.pow-talk');
  await expect(talk).toBeVisible();
  await expect(talk.locator('.pow-talk-name')).toHaveText('Brin');
  // Two hearts: the heart event plays before the usual greeting.
  await expect(talk.locator('.pow-talk-log')).toContainText('Come round the counter');
  await expect(talk.locator('.pow-hearts-text')).toContainText('2 of 5');
  await shot(page, 'm6-09-heart-event');
  for (let i = 0; i < 5; i++) await talk.locator('.pow-choice').first().click();
  // The event is over, the talk closes. Talk again and give a gift.
  await expect(talk).toHaveCount(0);
  await page.keyboard.press('KeyE');
  await expect(talk).toBeVisible();
  await talk.getByRole('button', { name: 'Give a gift' }).click();
  await shot(page, 'm6-09-gift');
  await talk.getByRole('button', { name: /^Honey Cake/ }).click();
  await expect(talk.locator('.pow-talk-log')).toContainText('That will sell');
  await talk.locator('.pow-close').click();
  // The Chronicle lists everyone met.
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  const page_ = page.locator('.pow-hearts-page');
  await expect(page_).toContainText('Brin');
  await expect(page_).toContainText('Next, at');
  await page_.scrollIntoViewIfNeeded();
  await shot(page, 'm6-09-hearts-page');
  expect(problems.pageErrors).toEqual([]);
  expect(problems.console).toEqual([]);
});
