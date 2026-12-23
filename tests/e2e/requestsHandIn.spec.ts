import { expect, test, type Page } from '@playwright/test';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { shot, watchProblems } from './helpers';

// POW-M4-22A: the hand-in flow for a standing gather job. It lives apart from requests.spec.ts
// because it uses the dev-only `window.__pow.giveItem`, so it runs against the dev server.
test.use({ viewport: { width: 360, height: 800 } });
test.setTimeout(60_000);

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
}

async function use(page: Page, key: 'KeyW'): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(200);
  await page.keyboard.up(key);
  await page.keyboard.press('KeyE');
}

test('a gather job is handed in at the board: items in the bag count and are taken', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice&foes=0&at=43,38');
  await ready(page);
  await use(page, 'KeyW');
  const board = page.locator('.pow-board');
  await expect(board).toBeVisible();
  // The posted gather jobs are deliveries to the board. Find one by its step line.
  const job = board.locator('.pow-board-row', { hasText: /to the board/ }).first();
  await expect(job).toBeVisible();
  const step = await job.locator('.pow-step').first().innerText();
  const m = /^Bring (\d+) (.+) to the Hearthford board$/.exec(step);
  expect(m, step).not.toBeNull();
  const qty = Number(m![1]);
  const name = m![2]!;
  await job.getByRole('button', { name: 'Take it' }).click();
  const mine = board.locator('.pow-board-mine');
  await expect(mine.first()).toContainText(`of ${qty} in your bag`);
  // Nothing to hand in yet.
  await expect(board.getByRole('button', { name: 'Hand in' })).toHaveCount(0);
  // Put the items in the bag, by the id behind the display name, then hand in.
  const item = Object.keys(ITEM_STRINGS)
    .filter((k) => k.endsWith('.name') && ITEM_STRINGS[k] === name)
    .map((k) => k.slice(0, -'.name'.length))[0];
  expect(item, `item id for ${name}`).toBeTruthy();
  await page.evaluate(
    ([i, q]) =>
      (
        window as unknown as { __pow: { giveItem(item: string, qty: number): void } }
      ).__pow.giveItem(i as string, q as number),
    [item, qty],
  );
  await board.getByRole('button', { name: 'Hand in' }).click();
  await expect(board.getByRole('button', { name: 'Hand in' })).toHaveCount(0);
  // The finished job leaves Under way and shows in Finished, in the Chronicle.
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="chronicle"]').click();
  await expect(page.locator('.pow-requests')).toHaveCount(0);
  const finished = page.locator('.pow-finished');
  await finished.locator('[data-key="section-journal-done"]').click();
  await expect(finished).toContainText(`Bring ${qty} ${name}`);
  expect(problems.pageErrors).toEqual([]);
});

// POW-M8-25: the boards of Mossgate and Port Brine work, and a job can be given up.
for (const b of [
  { region: 'whisperwood', at: '200,196', name: 'Mossgate board' },
  { region: 'saltreach', at: '183,136', name: 'Port Brine board' },
]) {
  test(`the ${b.name} posts jobs, and one taken there can be given up`, async ({ page }) => {
    const problems = await watchProblems(page);
    await page.goto(
      `/?region=${b.region}&at=${b.at}&foes=0&nosave=1&time=day&weather=clear&kit=dev`,
    );
    await ready(page);
    await use(page, 'KeyW');
    const board = page.locator('.pow-board');
    await expect(board).toBeVisible();
    const rows = board.locator('.pow-board-row');
    await expect(rows).toHaveCount(3);
    // Each row is as tall as what it holds, so no button is clipped on a phone.
    for (const row of await rows.all())
      expect(await row.evaluate((r) => r.scrollHeight - r.clientHeight)).toBeLessThanOrEqual(0);
    await shot(page, `board-${b.region}`);
    const title = await rows.first().locator('strong').innerText();
    await rows.first().getByRole('button', { name: 'Take it' }).click();
    await expect(rows).toHaveCount(2);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.locator('[data-tab="chronicle"]').click();
    const log = page.locator('.pow-requests');
    await expect(log).toContainText(title);
    await log.locator('.pow-request').first().click();
    const sheet = page.locator('.pow-menu .pow-part-sheet');
    await sheet.getByRole('button', { name: 'Give up' }).click();
    // The first tap only asks.
    await expect(log).toContainText(title);
    await shot(page, `board-give-up-${b.region}`);
    await sheet.getByRole('button', { name: 'Tap again to give it up' }).click();
    await expect(page.locator('.pow-requests')).toHaveCount(0);
    expect(problems.pageErrors).toEqual([]);
  });
}
