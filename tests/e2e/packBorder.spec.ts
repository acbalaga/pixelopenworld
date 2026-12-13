import { expect, test, type Page } from '@playwright/test';
import { watchProblems } from './helpers';

// Crossing into a region whose pack is still on its way (POW-M8-00). There are no borders between
// baked regions yet, so the dev build fakes one: `?packborder=whisperwood@3` makes the chunks from
// column 3 east Whisperwood's. The network is throttled and the Whisperwood pack held back: the
// avatar walks east, the pack fetch starts when the loaded window first reaches column 3, and the
// avatar waits at the edge (a chunk that is not there is solid) until the pack lands, then crosses.
// Runs on the dev server, where the dev API and the hook exist.
test.use({ viewport: { width: 360, height: 640 } });
test.setTimeout(120_000);

const CHUNK = 32;
const BORDER = 3;

interface Dev {
  packs(): readonly string[];
  tile(): { x: number; y: number } | null;
}
const packs = (page: Page): Promise<readonly string[]> =>
  page.evaluate(() => (window as unknown as { __pow: Dev }).__pow.packs());
const tileX = async (page: Page): Promise<number> =>
  (await page.evaluate(() => (window as unknown as { __pow: Dev }).__pow.tile()))?.x ?? -1;

test('the avatar waits at a region edge until its pack lands, then crosses', async ({ page }) => {
  const problems = await watchProblems(page);
  const consoleErrors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  // The Whisperwood pack is held until released.
  let asked = 0;
  let release: () => void = () => {};
  const released = new Promise<void>((r) => (release = r));
  await page.route('**/src/content/regions/whisperwood/pack.ts*', async (route) => {
    asked++;
    await released;
    await route.continue();
  });

  // dev_stress has no content of its own. Its road runs along y 96 with nothing solid on it, a
  // bridge included (row 90 has a tree at x 33 and the brook at x 93). Column 0 is two chunks short
  // of the border, so the start window does not reach it.
  await page.goto(`/?region=dev_stress&at=30,96&nosave=1&foes=0&packborder=whisperwood@${BORDER}`);
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForFunction(() => 'packs' in ((window as unknown as { __pow?: Dev }).__pow ?? {}));
  expect(asked).toBe(0);
  expect(await packs(page)).not.toContain('whisperwood');
  // A slow connection from here on. Not before: the dev server sends the game as hundreds of
  // separate modules, which a throttled boot does not finish inside the ready timeout.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (400 * 1024) / 8,
    uploadThroughput: (400 * 1024) / 8,
  });

  // Walk east. Entering column 1 brings column 3 into the window and starts the pack fetch.
  await page.keyboard.down('KeyD');
  await expect.poll(() => asked, { timeout: 30_000 }).toBeGreaterThan(0);
  // The avatar comes to a stop at the edge of column 3 and stays there while the pack is held.
  // Near the edge is not stopped: on a slow machine it is still a tile or two short when it first
  // gets there, so wait for two reads half a second apart to agree before taking the edge tile.
  await expect
    .poll(() => tileX(page), { timeout: 30_000 })
    .toBeGreaterThanOrEqual(BORDER * CHUNK - 3);
  let atEdge = -1;
  await expect
    .poll(
      async () => {
        const before = await tileX(page);
        await page.waitForTimeout(500);
        atEdge = await tileX(page);
        return atEdge === before;
      },
      { timeout: 30_000 },
    )
    .toBe(true);
  await page.waitForTimeout(2000);
  expect(await tileX(page)).toBe(atEdge);
  expect(atEdge).toBeLessThan(BORDER * CHUNK);
  expect(await packs(page)).not.toContain('whisperwood');

  // The pack lands: the chunks join the world and the avatar walks on into column 3.
  release();
  await expect.poll(() => packs(page), { timeout: 30_000 }).toContain('whisperwood');
  await expect
    .poll(() => tileX(page), { timeout: 30_000 })
    .toBeGreaterThanOrEqual(BORDER * CHUNK + 2);
  await page.keyboard.up('KeyD');

  expect(problems.pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
