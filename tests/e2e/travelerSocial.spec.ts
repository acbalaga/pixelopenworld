import { expect, test, type Page } from '@playwright/test';
import { menuPage, shot, watchProblems } from './helpers';

// POW-M5-06: reply chips under a Traveler's line, the friend list on the Social tab, and the shared
// history on a profile card. Dev server (`window.__pow`, `?localtime=`). Phone portrait.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 800 } });
test.setTimeout(240_000);

interface Pow {
  crowd(): { entities: number };
  befriend(): string | null;
  primeRequest(): string | null;
}

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await expect
    .poll(
      async () =>
        page.evaluate(() => (window as unknown as { __pow?: Pow }).__pow?.crowd().entities ?? 0),
      { timeout: 120_000, intervals: [1000] },
    )
    .toBeGreaterThan(3);
}

const URL = '/?region=dawnmeadow&at=192,196&seed=3&foes=0&nosave=1&kit=dev&localtime=20:30';

test('a request is answered inside the chat sheet, and nothing covers the game until then', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto(URL);
  await ready(page);
  // Nobody is talking to the player yet: no Reply button, and no chip bar over the game.
  await expect(page.locator('.pow-chips')).toBeHidden();
  await expect(page.locator('.pow-chat-reply')).toBeHidden();
  const handle = await page.evaluate(() =>
    (window as unknown as { __pow: Pow }).__pow.primeRequest(),
  );
  expect(handle).not.toBeNull();
  // They whisper a friend request. The lane gets a small Reply button; nothing floats over the world.
  const reply = page.locator('.pow-chat-reply');
  await expect(reply).toBeVisible({ timeout: 120_000 });
  await expect(page.locator('.pow-chips')).toBeHidden();
  await page.keyboard.press('Backquote');
  await page.waitForTimeout(300);
  await shot(page, 'm5-06-lane-reply');
  // The chips are in the chat sheet: 2 to 4, each at least 48 px tall.
  await reply.click();
  // The request is a whisper. Reply opens the newest line waiting for an answer, and a Local line
  // can be newer (the primed Traveler remembers the player and may say so). Go to the Whisper tab
  // and wait there for the request, as a player would.
  const whisperTab = page.locator('.pow-chat-tab', { hasText: 'Whisper' });
  await expect(whisperTab).toBeVisible({ timeout: 120_000 });
  await whisperTab.click();
  const bar = page.locator('.pow-chips');
  await expect(bar.locator('[data-chip="friend.yes"]')).toBeVisible({ timeout: 120_000 });
  const chips = bar.locator('.pow-chip[data-chip]:not([data-chip="emotes"])');
  // All of them in one look: the bar is drawn anew when someone else starts or stops waiting, and a
  // chip measured across that is gone from the page.
  await expect(async () => {
    const tall = await chips.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(tall.length).toBeGreaterThanOrEqual(2);
    expect(tall.length).toBeLessThanOrEqual(4);
    for (const h of tall) expect(h).toBeGreaterThanOrEqual(48);
  }).toPass({ timeout: 10_000 });
  await shot(page, 'm5-06-chips');
  await bar.locator('[data-chip="friend.yes"]').click();
  await expect(page.locator('.pow-chat-list')).toContainText('You to ', { timeout: 10_000 });
  await shot(page, 'm5-06-chip-said');
  expect(problems.pageErrors).toEqual([]);
});

test('a friend shows on the Social tab, and their card shows what you share', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(URL);
  await ready(page);
  const handle = await page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.befriend());
  expect(handle).not.toBeNull();
  await page.keyboard.press('Escape');
  await expect(page.locator('.pow-menu')).toBeVisible();
  await page.locator('[data-tab="social"]').click();
  await menuPage(page, 'friends');
  const row = page.locator('.pow-friend-row').filter({ hasText: handle! });
  await expect(row).toBeVisible();
  await expect(row).toContainText('Friend');
  await shot(page, 'm5-06-friends');
  await row.getByRole('button', { name: /Profile/ }).click();
  const card = page.locator('.pow-traveler-card');
  await expect(card).toContainText('Shared history');
  await expect(card).toContainText(/fought a .* near them/);
  await expect(card).toContainText('Remove friend');
  await card.getByText('Shared history').scrollIntoViewIfNeeded();
  await shot(page, 'm5-06-card');
  expect(problems.pageErrors).toEqual([]);
});
