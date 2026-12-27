import { expect, test, type Locator, type Page } from '@playwright/test';
import { shot, watchProblems } from './helpers';

test.use({ viewport: { width: 360, height: 800 } });

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
}

/** Starts next to an NPC, walks into them to face them, and presses the context key. */
async function talkTo(
  page: Page,
  at: string,
  key: 'KeyW' | 'KeyS' | 'KeyA' | 'KeyD',
): Promise<void> {
  await page.goto(`/?region=slice&foes=0&at=${at}`);
  await ready(page);
  await page.keyboard.down(key);
  await page.waitForTimeout(250);
  await page.keyboard.up(key);
  await page.keyboard.press('KeyE');
}

/** Every button is at least 44px both ways, and none is wider than the screen. */
async function expectThumbSized(buttons: Locator): Promise<void> {
  for (const b of await buttons.all()) {
    const box = (await b.boundingBox())!;
    const what = await b.innerText();
    expect(box.width, what).toBeGreaterThanOrEqual(44);
    expect(box.height, what).toBeGreaterThanOrEqual(44);
    expect(box.x + box.width, what).toBeLessThanOrEqual(360);
  }
}

test('shopkeeper: dialogue sheet, then the shop refuses a purchase with no coin', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await talkTo(page, '40,31', 'KeyW');
  const talk = page.locator('.pow-talk');
  await expect(talk).toBeVisible();
  await expect(talk.locator('.pow-talk-name')).toHaveText('Brin');
  await expect(talk.locator('.pow-talk-log')).toContainText('Looking, buying, or selling');
  await shot(page, 'talk-dialogue');

  await talk.getByRole('button', { name: 'Show me what you have.' }).click();
  const shop = page.locator('.pow-shop');
  await expect(shop).toBeVisible();
  await expect(talk).toHaveCount(0);
  await shot(page, 'talk-shop');

  // A tap on the row picks it. With no coin the shop says why, and the button stays off.
  await shop.getByRole('button', { name: /^Bread/ }).click();
  await expect(shop.locator('.pow-trade-say')).toHaveText('You do not have enough coin.');
  await expect(shop.locator('.pow-trade-go')).toBeDisabled();

  // Selling works: the starting bread is worth something.
  await shop.getByRole('tab', { name: 'Sell' }).click();
  const coinBefore = await shop.locator('.pow-shop-coin').innerText();
  await shop.getByRole('button', { name: /^Bread/ }).click();
  await expectThumbSized(shop.locator('button:visible'));
  await shot(page, 'talk-shop-picked');
  // Haggling is over what is picked. Walking away leaves it picked.
  await shop.getByRole('button', { name: 'Haggle' }).click();
  await expect(shop.locator('.pow-haggle-title')).toHaveText('Haggling over Bread');
  await expectThumbSized(shop.locator('button:visible'));
  await shot(page, 'talk-shop-haggle');
  await shop.getByRole('button', { name: 'Walk away' }).click();
  await shop.getByRole('button', { name: /^Sell 1 for/ }).click();
  await expect(shop.locator('.pow-trade-say')).toContainText('Sold');
  expect(await shop.locator('.pow-shop-coin').innerText()).not.toBe(coinBefore);
  await shot(page, 'talk-shop-sold');

  // A sale made by mistake is taken back whole.
  await shop.getByRole('button', { name: 'Undo' }).click();
  await expect(shop.locator('.pow-shop-coin')).toHaveText(coinBefore);
  await expect(shop.getByRole('button', { name: /^Bread/ })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(shop).toHaveCount(0);
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
  expect(problems.csp).toEqual([]);
});

test('guard: accepting the request pins a progress line, and the text is clear text', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await talkTo(page, '50,45', 'KeyW');
  // Standing at (50,45), the guard at (50,44) is north of the avatar.
  const talk = page.locator('.pow-talk');
  await expect(talk.locator('.pow-talk-name')).toHaveText('Orla');
  await talk.getByRole('button', { name: 'I will handle it.' }).click();
  await expect(talk.locator('.pow-talk-log')).toContainText('They gather out on the commons');
  await talk.getByRole('button', { name: 'Done' }).click();
  await expect(talk).toHaveCount(0);
  await page.waitForTimeout(300);
  await shot(page, 'talk-request-pinned');
  // Talking again reports progress.
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(250);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyE');
  await expect(page.locator('.pow-talk-log')).toContainText('Four Mosslings');
  expect(problems.pageErrors).toEqual([]);
});

// POW-M8-30: "Trainers for skills with cap and at a cost". The production build, so the purse is empty.
test('guard: teaches for coin, says the price, and says what is missing', async ({ page }) => {
  const problems = await watchProblems(page);
  await talkTo(page, '50,45', 'KeyW');
  const talk = page.locator('.pow-talk');
  await talk.locator('[data-key="lessons"]').click();
  const lesson = talk.locator('[data-key="lesson-skill.blades"]');
  await expect(lesson).toContainText('Blades 0 to 1');
  await expect(lesson).toContainText('30 coin');
  await expect(lesson).toContainText('You need 30 coin.');
  await expect(lesson).toBeDisabled();
  await expectThumbSized(talk.locator('.pow-talk-actions button'));
  await shot(page, 'talk-lessons');
  await talk.locator('[data-key="lessons-back"]').click();
  await expect(talk.getByRole('button', { name: 'I will handle it.' })).toBeVisible();
  expect(problems.pageErrors).toEqual([]);
  expect(problems.csp).toEqual([]);
});

test('pilgrim: two lines that read as chat messages', async ({ page }) => {
  await talkTo(page, '54,39', 'KeyD');
  const talk = page.locator('.pow-talk.pow-chat');
  await expect(talk).toBeVisible();
  await expect(talk.locator('.pow-line-name').first()).toHaveText('Pilgrim');
  await talk.getByRole('button', { name: 'Continue' }).click();
  await expect(talk.locator('.pow-line-npc')).toHaveCount(2);
  await shot(page, 'talk-chat');
  // After the two lines the Pilgrim offers choices. Saying goodbye ends it.
  await talk.getByRole('button', { name: 'Goodbye.' }).click();
  await expect(talk).toHaveCount(0);
});

test('cook: teaches the recipe', async ({ page }) => {
  await talkTo(page, '43,42', 'KeyW');
  const talk = page.locator('.pow-talk');
  await talk.getByRole('button', { name: 'Teach me something.' }).click();
  await expect(talk.locator('.pow-talk-log')).toContainText('Sunwort and dewmint');
  await talk.getByRole('button', { name: 'Continue' }).click();
  await expect(talk.locator('.pow-talk-log')).toContainText('pick sunwort at dawn or dusk');
});

// POW-M9-23: recipes cost coin. The production build, so the purse is empty.
test('cook: sells recipes, each with what it makes and its price', async ({ page }) => {
  const problems = await watchProblems(page);
  await talkTo(page, '43,42', 'KeyW');
  const talk = page.locator('.pow-talk');
  await talk.locator('[data-key="recipes"]').click();
  const offer = talk.locator('[data-key="buy-recipe.herb_tea"]');
  await expect(offer).toContainText('Herb Tea');
  await expect(offer).toContainText('15 coin');
  await expect(offer).toBeDisabled();
  await expectThumbSized(talk.locator('.pow-talk-actions button'));
  await shot(page, 'talk-recipes');
  await talk.locator('[data-key="recipes-back"]').click();
  await expect(talk.getByRole('button', { name: 'Teach me something.' })).toBeVisible();
  expect(problems.pageErrors).toEqual([]);
});
