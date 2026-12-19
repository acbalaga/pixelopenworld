import { expect, test } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// A line for the player is marked and answered in one tap: the lane shows an "@" and the gold bar,
// a quick-reply button offers the top chip, and a folded chat badge shows "@" instead of a count.
// Phone portrait, dev server (`window.__pow.say`).
test.use({ viewport: { width: 360, height: 800 } });
test.setTimeout(90_000);

interface Pow {
  say(
    from: string,
    text: string,
    opts?: { toYou?: boolean; offer?: { id: string; text: string }[] },
  ): void;
}
const pow = (page: import('@playwright/test').Page) => ({
  say: (from: string, text: string, opts?: Parameters<Pow['say']>[2]) =>
    page.evaluate(
      ([f, t, o]) =>
        (window as unknown as { __pow: Pow }).__pow.say(
          f as string,
          t as string,
          o as Parameters<Pow['say']>[2],
        ),
      [from, text, opts] as const,
    ),
});

test('a mention is marked, answered in one tap, and shows "@" on the folded badge', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice&nosave=1&foes=0&at=19,43');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForFunction(() => !!(window as unknown as { __pow?: Pow }).__pow);
  const { say } = pow(page);

  // Plain chatter: no marker, no quick reply.
  await say('Tobo', 'anyone selling moss?');
  await expect(page.locator('.pow-chat-lane')).toBeVisible();
  await expect(page.locator('.pow-chat-you')).toHaveCount(0);
  await expect(page.locator('.pow-chat-quick')).toBeHidden();

  // A line for the player, with a plain reply on offer.
  await say('Mira', 'hey, nice to see you again', {
    toYou: true,
    offer: [
      { id: 'hi', text: 'Hey there' },
      { id: 'how', text: 'How is it going?' },
    ],
  });
  const mine = page.locator('.pow-chat-line.pow-chat-you');
  await expect(mine).toHaveCount(1);
  await expect(mine.locator('.pow-chat-at')).toHaveText('@');
  const quick = page.locator('.pow-chat-quick');
  await expect(quick).toBeVisible();
  await expect(quick).toHaveText('Hey there');
  const box = (await quick.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  // No two of the lane's buttons, or the lines under them, overlap.
  const reply = (await page.locator('.pow-chat-reply').boundingBox())!;
  const hide = (await page.locator('.pow-chat-collapse').boundingBox())!;
  const lines = (await page.locator('.pow-chat-lines').boundingBox())!;
  type Box = typeof box;
  const clear = (a: Box, b: Box): boolean =>
    a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
  for (const [a, b] of [
    [hide, reply],
    [hide, box],
    [reply, box],
    [hide, lines],
    [reply, lines],
    [box, lines],
  ] as const)
    expect(clear(a, b)).toBe(true);
  await shot(page, 'chat-mention-quick');

  // One tap answers: the offer is used up, so the quick reply goes and the Reply button with it.
  await quick.click();
  await expect(quick).toBeHidden();
  await expect(page.locator('.pow-chat-reply')).toBeHidden();

  // The longest chip wraps to two lines and reads whole: nothing is clipped.
  await say('Tobo', 'that is 40 coin a stack', {
    toYou: true,
    offer: [
      { id: 'steep', text: 'A bit steep for me' },
      { id: 'more', text: 'Tell me more' },
    ],
  });
  await expect(quick).toHaveText('A bit steep for me');
  const fits = await quick.evaluate((e) => e.scrollHeight <= e.clientHeight + 1);
  expect(fits).toBe(true);
  await shot(page, 'chat-mention-long');
  await quick.click();
  await expect(quick).toBeHidden();

  // Folded chat: a line for the player shows "@" on the badge, a plain one a count.
  await page.locator('.pow-chat-collapse').click();
  const badge = page.locator('.pow-chat-unread');
  await expect(badge).toBeVisible();
  await say('Tobo', 'still need moss');
  await expect(badge).toHaveText('1');
  await say('Mira', 'Wren, are you around?', { toYou: true });
  await expect(badge).toHaveText('@');
  await expect(badge).toHaveClass(/pow-chat-unread-reply/);
  await shot(page, 'chat-mention-badge');
  await badge.click();
  await expect(page.locator('.pow-chat-lane')).toBeVisible();
  expect(problems.console).toEqual([]);
  expect(problems.pageErrors).toEqual([]);
});
