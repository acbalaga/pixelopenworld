import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { RECIPES } from '../../src/content/items/recipes';
import { shot } from './helpers';

// POW-M4-22C: the station sheet fits on one phone screen. Dev server: it uses `__pow`.
test.use({ viewport: { width: 360, height: 800 } });
test.setTimeout(90_000);

type Pow = { giveItem(i: string, q: number): void; learnRecipe(r: string): void };

const POT = Object.values(RECIPES)
  .filter((r) => r.station === 'camp_pot')
  .slice(0, 10);
const NEEDS = [...new Set(POT.flatMap((r) => r.ingredients.map((i) => i.item)))];
const SHORT = POT.find((r) => r.ingredients.some((i) => i.qty >= 2));

async function open(page: Page): Promise<void> {
  await page.goto('/?region=slice&foes=0&at=42,41');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(60);
  await page.keyboard.up('KeyW');
  // 20 different items, 10 known recipes. Items that could be an ingredient come first.
  const filler = [
    'item.copper_ore',
    'item.coal',
    'item.iron_ore',
    'item.oak_log',
    'item.fish_river',
  ];
  const items = [...new Set([...NEEDS, ...filler])].slice(0, 20);
  await page.evaluate(
    ([its, recs]) => {
      const p = (window as unknown as { __pow: Pow }).__pow;
      for (const i of its as string[]) p.giveItem(i, 1);
      for (const r of recs as string[]) p.learnRecipe(r);
    },
    [items, POT.map((r) => r.id)],
  );
  await page.keyboard.press('KeyE');
  await expect(page.locator('.pow-station')).toBeVisible();
}

const inView = async (page: Page, sel: string): Promise<void> => {
  const b = (await page.locator(sel).boundingBox())!;
  expect(b.y).toBeGreaterThanOrEqual(0);
  expect(b.y + b.height).toBeLessThanOrEqual(800);
};

test('Craft stays in view, only the list scrolls, and a recipe opens in place', async ({
  page,
}) => {
  await open(page);
  const sheet = page.locator('.pow-station');
  const fits = async (): Promise<void> => {
    expect(await sheet.evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
    expect(await sheet.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
    await inView(page, '[data-key="craft-go"]');
    // Every control is big enough for a thumb.
    const small = await sheet.evaluate((e) =>
      [...e.querySelectorAll<HTMLElement>('button, select')]
        .filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44)
        .map((b) => `${b.dataset.key ?? b.className} ${b.offsetWidth}x${b.offsetHeight}`),
    );
    expect(small).toEqual([]);
  };
  await fits();
  await shot(page, 'station-recipes');
  await page.locator('.pow-station-recipe:not(.is-blocked *)').first().click();
  await expect(page.locator('.pow-odds-cell')).toHaveCount(4);
  await expect(page.locator('[data-key="craft-go"]')).toBeEnabled();
  await fits();
  await shot(page, 'station-recipe-open');
  await page.locator('.pow-station-list').evaluate((e) => (e.scrollTop = e.scrollHeight));
  await fits();
  await page.locator('[data-key="view-bag"]').click();
  await inView(page, '.pow-station-cells');
  await fits();
  await page.locator('.pow-station-list').evaluate((e) => (e.scrollTop = e.scrollHeight));
  await fits();
  await shot(page, 'station-bag');
  // Gear, tools and keys are not offered as ingredients.
  await expect(page.locator('[data-key^="add-item.sword"]')).toHaveCount(0);
});

test('a short recipe shows what is missing and cannot be crafted', async ({ page }) => {
  await open(page);
  expect(SHORT).toBeTruthy();
  await page.locator(`[data-key="recipe-${SHORT!.id}"]`).click();
  await expect(page.locator('.pow-station-line')).toContainText('Missing:');
  await expect(page.locator('[data-key="craft-go"]')).toBeDisabled();
});

test('many at once: one step, then the rest, and the sheet comes back as it was', async ({
  page,
}) => {
  await open(page);
  await page.evaluate(() => {
    const p = (window as unknown as { __pow: Pow }).__pow;
    p.learnRecipe('recipe.herb_tea');
    p.giveItem('item.sunwort', 5);
    p.giveItem('item.dewmint', 5);
  });
  // The sheet reads the bag again when a tab is picked.
  await page.locator('[data-key="view-bag"]').click();
  await page.locator('[data-key="view-recipes"]').click();
  await page.locator('[data-key="recipe-recipe.herb_tea"]').click();
  await page.locator('[data-key="more"]').click();
  await expect(page.locator('[data-key="craft-go"]')).toHaveText('Craft 2');
  await page.locator('[data-key="craft-go"]').click();
  await expect(page.locator('.pow-station')).toHaveCount(0);
  await page.waitForTimeout(500);
  await shot(page, 'station-step');
  // Taps anywhere on the screen start and play the pot, over the chat lines and a button too.
  const chat = await page
    .locator('.pow-chat-lines')
    .evaluate((e) => ((r) => [r.x + r.width / 2, r.y + r.height / 2])(e.getBoundingClientRect()));
  for (const [x, y] of [[180, 300], chat, [180, 600], [320, 620]] as const) {
    await page.mouse.click(x!, y!);
    await page.waitForTimeout(300);
  }
  await expect(page.locator('.pow-chat-sheet')).toBeHidden();
  await shot(page, 'station-playing');
  await expect(page.locator('.pow-craft-result')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('.pow-craft-name')).toContainText('x2');
  await expect(page.locator('[data-key="recipe-recipe.herb_tea"]')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await shot(page, 'station-made');
});

test('a recipe to find tells one thing that goes in and who sells it, and a try is a tap away (POW-M12-15)', async ({
  page,
}) => {
  await open(page);
  await page.locator('[data-key="recipe-show"]').selectOption('sold');
  await page.locator('.pow-station-recipe').first().click();
  await expect(page.locator('.is-picked')).toContainText('One of them:');
  await expect(page.locator('.is-picked .pow-station-chip')).toHaveCount(1);
  // The word beside each list stays whole, whatever the list says.
  const label = page.locator('.pow-trade-tools .pow-part-select-label').first();
  const size = await label.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect((await label.boundingBox())!.height).toBeLessThan(size * 2);
  await shot(page, 'station-find');
  await expect(page.locator('[data-key="craft-go"]')).toHaveText('Try it');
  await page.locator('[data-key="craft-go"]').click();
  await expect(page.locator('.pow-station-tray')).toBeVisible();
});

test('a try that makes nothing keeps the bag as it was and says how near it came (POW-M12-15)', async ({
  page,
}) => {
  await open(page);
  await page.evaluate(() => {
    const p = (window as unknown as { __pow: Pow }).__pow;
    p.giveItem('item.sunwort', 1);
  });
  await page.locator('[data-key="view-bag"]').click();
  await page.locator('[data-key="add-item.sunwort"]').click();
  await page.locator('[data-key="craft-go"]').click();
  await expect(page.locator('.pow-station-line')).toContainText('You keep it all.');
  await expect(page.locator('[data-key="picked-0"]')).toBeVisible();
  await shot(page, 'station-tried');
});

test('the rune stays on the stone to be followed, before the first press and after it', async ({
  page,
}) => {
  /** Pixels in the violet the rune's lines are drawn in, which the page shows as it is. */
  const violet = (png: Buffer): number => {
    const { data } = PNG.sync.read(png);
    let n = 0;
    for (let i = 0; i < data.length; i += 4)
      if (data[i] === 0xa5 && data[i + 1] === 0x6b && data[i + 2] === 0xdb) n++;
    return n;
  };
  await page.goto('/?region=slice&foes=0&at=49,41');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(60);
  await page.keyboard.up('KeyW');
  await page.evaluate(() => {
    const p = (window as unknown as { __pow: Pow }).__pow;
    for (const i of ['item.sword_iron', 'item.essence_ember', 'item.spark_dust']) p.giveItem(i, 1);
    p.learnRecipe('recipe.enchant_power_1');
  });
  await page.waitForTimeout(300);
  const before = violet(await shot(page, 'rune-before'));
  await page.keyboard.press('KeyE');
  await page.locator('[data-key="recipe-recipe.enchant_power_1"]').click();
  await page.locator('[data-key="piece-item.sword_iron"]').click();
  await page.locator('[data-key="craft-go"]').click();
  await expect(page.locator('.pow-station')).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(violet(await shot(page, 'rune-waits'))).toBeGreaterThan(before + 500);
  // A thumb low on the screen starts it, and three of the four lines are still ahead.
  await page.mouse.move(180, 600);
  await page.mouse.down();
  await page.waitForTimeout(300);
  expect(violet(await shot(page, 'rune-starts'))).toBeGreaterThan(before + 500);
  await page.mouse.up();
  await expect(page.locator('.pow-craft-result')).toBeVisible({ timeout: 20_000 });
});
