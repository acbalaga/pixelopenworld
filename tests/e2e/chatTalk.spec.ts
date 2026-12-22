import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// The player starts a talk with someone near, from the chat itself, and carries it on with chips.
// Their own lines and the answers read apart, an answer stays in the lane while the crowd talks over
// it, and every button in the sheet is big enough for a thumb. Phone portrait, dev server.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(240_000);

test('say hello to someone near, talk, and leave', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=192,196&seed=3&foes=0&nosave=1&kit=dev&localtime=20:30');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect
    .poll(async () => page.evaluate<number>('window.__pow ? window.__pow.crowd().entities : 0'), {
      timeout: 120_000,
      intervals: [1000],
    })
    .toBeGreaterThan(3);
  await page.keyboard.press('Backquote');
  await expect(page.locator('.pow-chat-lane')).toBeVisible({ timeout: 60_000 });
  await page.locator('.pow-chat-lines').click({ force: true });
  const sheet = page.locator('.pow-chat-sheet');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('tab', { name: /^Local/ }).click();

  // With nobody waiting for an answer, the foot of the sheet lists who is near.
  const foot = page.locator('.pow-chips');
  const hello = foot.locator('.pow-chip-hello').first();
  await expect(hello).toBeVisible({ timeout: 60_000 });
  const name = (await hello.textContent())!;
  await shot(page, 'chat-talk-near');
  await hello.click();
  const list = page.locator('.pow-chat-list');
  await expect(list).toContainText(`You to ${name}:`, { timeout: 10_000 });
  await expect(foot).toContainText(`Talking with ${name}`, { timeout: 20_000 });

  // Two to four things to say, each at least 48 px tall and inside the screen, and the log still has
  // room for several lines above them.
  const chips = foot.locator('.pow-chips-row .pow-chip[data-chip]');
  const n = await chips.count();
  expect(n).toBeGreaterThanOrEqual(2);
  expect(n).toBeLessThanOrEqual(4);
  for (let i = 0; i < n; i++) {
    const b = (await chips.nth(i).boundingBox())!;
    expect(b.height).toBeGreaterThanOrEqual(48);
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(360);
    expect(b.y + b.height).toBeLessThanOrEqual(800);
    expect(await chips.nth(i).evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  }
  // Two to a row: the first pair stand side by side.
  if (n >= 2) {
    const [a, b] = [(await chips.nth(0).boundingBox())!, (await chips.nth(1).boundingBox())!];
    expect(Math.abs(a.y - b.y)).toBeLessThanOrEqual(1);
  }
  for (const small of await foot.locator('.pow-chip-small').all())
    expect((await small.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect((await list.boundingBox())!.height).toBeGreaterThanOrEqual(110);
  await shot(page, 'chat-talk-open');

  // Ask the first thing, then leave.
  const asked = (await chips.first().textContent())!;
  await chips.first().click();
  await expect(list).toContainText(asked);
  const later = foot.locator('[data-chip="later"]');
  await expect(later).toBeVisible({ timeout: 20_000 });
  await shot(page, 'chat-talk-going');
  await later.click();
  await expect(list).toContainText('Catch you later');
  await page.getByRole('button', { name: 'Close chat' }).click();
  await expect(sheet).toBeHidden();

  // A line for the player reads whole in the lane, and chatter does not push it out.
  const long =
    'we were fighting near each other yesterday. that Mossling was a handful, was it not';
  await page.evaluate(
    `window.__pow.say('Ines', ${JSON.stringify(long)}, { toYou: true });
     for (let i = 0; i < 5; i++) window.__pow.say('Halla', 'selling moss ' + i);`,
  );
  const mine = page.locator('.pow-chat-line.pow-chat-you', { hasText: 'Mossling' });
  await expect(mine).toBeVisible();
  expect(await mine.evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  const line = (await mine.boundingBox())!;
  const fold = (await page.locator('.pow-chat-collapse').boundingBox())!;
  expect(fold.y + fold.height).toBeLessThanOrEqual(line.y);
  await shot(page, 'chat-talk-lane');
  expect(problems.pageErrors).toEqual([]);
});
