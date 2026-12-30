import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { LEDGE_ROAD, MULE_ROAD } from '../../src/content/world/crossings';
import { FAR_WAYS, farLanding, wayOut } from '../../src/content/world/unwritten/ways';
import { stairTile } from '../../src/content/world/dungeons/cellars';
import { KEEP_DOOR, THORNWALL_BUILT } from '../../src/content/world/dungeons/thornwall';
import { WAYS_WEST } from '../../src/content/world/dungeons/west';
import { UNDERCROFT_STAIRS } from '../../src/content/world/undercroftStairs';
import { menuPage, watchProblems } from './helpers';

// Crossing between regions (POW-M8-10 part A), on a phone. Each crossing stands at a route's end:
// stepping on it saves, reloads into the next region and lands at the far side's end of the road.
// The first journey saves for real (a fresh browser profile), so it also proves the save keeps the
// region it was left in: a plain visit with no `?region=` comes back there.
test.use({ baseURL: 'http://127.0.0.1:5173', viewport: { width: 360, height: 640 } });
test.setTimeout(180_000);

interface Dev {
  packs(): readonly string[];
  tile(): { x: number; y: number } | null;
  toTile(x: number, y: number): void;
}

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForFunction(
    () => 'toTile' in ((window as unknown as { __pow?: Dev }).__pow ?? {}),
  );
  await page.waitForTimeout(1200);
}

const tile = (page: Page): Promise<{ x: number; y: number } | null> =>
  page.evaluate(() => (window as unknown as { __pow: Dev }).__pow.tile());

const step = (page: Page, x: number, y: number): Promise<void> =>
  page.evaluate(([tx, ty]) => (window as unknown as { __pow: Dev }).__pow.toTile(tx!, ty!), [x, y]);

/** Steps on a crossing and waits for the far region's page, with the avatar near `land`. */
async function cross(
  page: Page,
  on: { x: number; y: number },
  region: string,
  land: { x: number; y: number },
): Promise<void> {
  await step(page, on.x, on.y);
  // The page reloads into the far region; the canvas says which region it plays once it is ready.
  await expect(page.locator('#game')).toHaveAttribute('data-region', region, { timeout: 60_000 });
  await ready(page);
  await expect
    .poll(async () => {
      const t = await tile(page);
      return t ? Math.abs(t.x - land.x) + Math.abs(t.y - land.y) : 99;
    })
    .toBeLessThanOrEqual(2);
}

test('the coast road crosses to Saltreach and back, and the save remembers the region', async ({
  page,
  browser,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=380,250&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 383, y: 250 }, 'saltreach', { x: 4, y: 176 });
  // Saltreach's land and Dawnmeadow's quests both load once the save has crossed.
  expect(await page.evaluate(() => (window as unknown as { __pow: Dev }).__pow.packs())).toEqual(
    expect.arrayContaining(['dawnmeadow', 'saltreach']),
  );
  // A plain visit (past the title) comes back to Saltreach, where the save was left.
  await page.goto('/?skip=1');
  await ready(page);
  expect(await page.locator('#game').getAttribute('data-region')).toBe('saltreach');
  const t = await tile(page);
  expect(Math.abs(t!.x - 4) + Math.abs(t!.y - 176)).toBeLessThanOrEqual(2);

  // The same save brought in at the title of a new device, which starts at home, stands where it was
  // left too: this is how a character moves into the installed game on an iPhone (POW-M12-11).
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'save');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export save file' }).click();
  const file = join(mkdtempSync(join(tmpdir(), 'pow-cross-')), 'far.powsave');
  await (await download).saveAs(file);
  const device = await browser.newContext({
    baseURL: 'http://127.0.0.1:5173',
    viewport: { width: 360, height: 640 },
  });
  const other = await device.newPage();
  await other.goto('/');
  const chooser = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: 'Import save file' }).click();
  await (await chooser).setFiles(file);
  await other.locator('.pow-import').getByRole('button', { name: 'Import' }).click();
  await expect(other.locator('#game')).toHaveAttribute('data-region', 'saltreach', {
    timeout: 60_000,
  });
  await ready(other);
  const there = await tile(other);
  expect(Math.abs(there!.x - 4) + Math.abs(there!.y - 176)).toBeLessThanOrEqual(2);
  await device.close();
  await page.keyboard.press('Escape');

  await cross(page, { x: 2, y: 176 }, 'dawnmeadow', { x: 380, y: 250 });
  expect(problems.pageErrors).toEqual([]);
});

test('the wood road crosses to Whisperwood and back, with nothing beaten', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=dawnmeadow&at=6,171&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 0, y: 171 }, 'whisperwood', { x: 380, y: 171 });
  await cross(page, { x: 383, y: 172 }, 'dawnmeadow', { x: 3, y: 172 });
  expect(problems.pageErrors).toEqual([]);
});

test('the Wyrmstair goes down from Ironvale and back up, with Old Coil still standing', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=ironvale&at=208,368&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 208, y: 371 }, 'saltreach', { x: 210, y: 7 });
  // Nobody is shut in the yard: its top leads home whatever Old Coil does (POW-M8-36).
  await cross(page, { x: 210, y: 4 }, 'ironvale', { x: 208, y: 368 });
  expect(problems.pageErrors).toEqual([]);
});

test('the ice chimney is a plain walk to Frostspine and back', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=ironvale&at=187,13&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 185, y: 9 }, 'frostspine', { x: 243, y: 376 });
  await cross(page, { x: 243, y: 380 }, 'ironvale', { x: 187, y: 13 });
  expect(problems.pageErrors).toEqual([]);
});

test('the boards past Peatcut lead out into the Unwritten and back', async ({ page }) => {
  const problems = await watchProblems(page);
  const way = FAR_WAYS.find((w) => w.id === 'peatcut')!;
  const out = farLanding(way);
  await page.goto(
    `/?region=sunken_mire&at=${way.at.x + 5},${way.at.y}&nosave=1&foes=0&crowd=0&weather=clear`,
  );
  await ready(page);
  await cross(page, way.at, 'unwritten', { x: out.x - 3, y: out.y });
  await cross(page, out, 'sunken_mire', wayOut('peatcut', 0).land);
  expect(problems.pageErrors).toEqual([]);
});

test('the back of Thornwall Pass reaches Whisperwood and leads back', async ({ page }) => {
  const problems = await watchProblems(page);
  const { thornwall } = WAYS_WEST;
  const room = thornwall.fixtures[1]!.cross!;
  await page.goto(
    `/?region=dawnmeadow&at=${room.x},${room.y}&nosave=1&foes=0&crowd=0&weather=clear`,
  );
  await ready(page);
  await cross(page, { x: 39, y: 483 }, 'whisperwood', thornwall.wood.land);
  await cross(page, thornwall.wood, 'dawnmeadow', room);
  expect(problems.pageErrors).toEqual([]);
});

// The keep that stands where the Fernside climb was (POW-M8-38).
test("the door in Thornwall Keep's yard opens on its upper room, and out again", async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto(
    `/?region=dawnmeadow&at=${KEEP_DOOR.x},${KEEP_DOOR.y + 4}&nosave=1&foes=0&crowd=0&weather=clear`,
  );
  await ready(page);
  const chest = THORNWALL_BUILT.regionTile('t7', { x: 6, y: 4 });
  const near = (at: { x: number; y: number }) =>
    expect
      .poll(async () => {
        const t = await tile(page);
        return t ? Math.abs(t.x - at.x) + Math.abs(t.y - at.y) : 99;
      })
      .toBeLessThanOrEqual(4);
  await step(page, KEEP_DOOR.x, KEEP_DOOR.y);
  await near(chest);
  await page.waitForTimeout(500);
  await step(page, chest.x, chest.y + 3);
  await near(KEEP_DOOR);
  expect(problems.pageErrors).toEqual([]);
});

test('a boat sailed out past the west sea lands at Driftwood Cove', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(
    '/?region=saltreach&at=232,140&nosave=1&foes=0&crowd=0&weather=clear&boats=skiff&aboard=skiff',
  );
  await ready(page);
  await page.waitForTimeout(1500);
  await cross(page, { x: 1, y: 300 }, 'whisperwood', { x: 142, y: 357 });
  expect(page.url()).not.toMatch(/aboard=/);
  expect(problems.pageErrors).toEqual([]);
});

test('the causeway from Whisperwood reaches Sunken Mire and leads back', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=whisperwood&at=5,267&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 2, y: 267 }, 'sunken_mire', { x: 377, y: 110 });
  await cross(page, { x: 381, y: 110 }, 'whisperwood', { x: 5, y: 267 });
  expect(problems.pageErrors).toEqual([]);
});

test('the yard past the Highgate leads on to Frostspine and back', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=ironvale&at=175,6&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 175, y: 2 }, 'frostspine', { x: 175, y: 379 });
  await cross(page, { x: 175, y: 383 }, 'ironvale', { x: 175, y: 6 });
  expect(problems.pageErrors).toEqual([]);
});

test('the drove road leads from Sunken Mire into the Glass Desert and back, open to anyone', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=sunken_mire&at=140,5&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, { x: 140, y: 0 }, 'glass_desert', { x: 108, y: 380 });
  await cross(page, { x: 108, y: 383 }, 'sunken_mire', { x: 140, y: 3 });
  expect(problems.pageErrors).toEqual([]);
});

test('a new character walks up to the Crown from the desert and from the mountain, and home again', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=glass_desert&at=378,176&nosave=1&foes=0&crowd=0&weather=clear');
  await ready(page);
  await cross(page, LEDGE_ROAD.glass_desert, 'crown', LEDGE_ROAD.crown.land);
  await cross(page, LEDGE_ROAD.crown, 'glass_desert', LEDGE_ROAD.glass_desert.land);
  await page.goto(
    `/?region=frostspine&at=${MULE_ROAD.frostspine.land.x},${MULE_ROAD.frostspine.land.y}&nosave=1&foes=0&crowd=0&weather=clear`,
  );
  await ready(page);
  await cross(page, MULE_ROAD.frostspine, 'crown', MULE_ROAD.crown.land);
  await cross(page, MULE_ROAD.crown, 'frostspine', MULE_ROAD.frostspine.land);
  expect(problems.pageErrors).toEqual([]);
});

test('a stair in Whisperwood goes down to the Undercroft, and up again', async ({ page }) => {
  const stair = UNDERCROFT_STAIRS.find((s) => s.region === 'whisperwood')!;
  const problems = await watchProblems(page);
  await page.goto(
    `/?region=whisperwood&at=${stair.land.x},${stair.land.y}&nosave=1&foes=0&crowd=0&weather=clear`,
  );
  await ready(page);
  await cross(page, stair.at, 'undercroft', stair.down);
  await cross(page, stairTile(stair.room), 'whisperwood', stair.land);
  expect(problems.pageErrors).toEqual([]);
});
