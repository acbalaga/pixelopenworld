import { expect, test, type Page } from '@playwright/test';
import { shot } from './helpers';

// POW-M12-20: the Trinkets tab at the tinker bench, and two accessories worn at once, on one phone
// screen. Dev server: it uses `__pow`.
test.use({ viewport: { width: 360, height: 800 } });
test.setTimeout(90_000);

type Pow = { giveItem(i: string, q: number): void; learnRecipe(r: string): void };

/** True if nothing in the sheet sticks out of it sideways or is cut off in its box. */
const cutOff = (page: Page, sel: string): Promise<string[]> =>
  page.locator(sel).evaluate((sheet) => {
    const out: string[] = [];
    const sr = sheet.getBoundingClientRect();
    for (const n of sheet.querySelectorAll<HTMLElement>('*')) {
      const r = n.getBoundingClientRect();
      if (r.width === 0 || r.height === 0 || n.classList.contains('pow-sr')) continue;
      if (r.right > sr.right + 1 || r.left < sr.left - 1)
        out.push(`${n.tagName}.${n.className} sticks out sideways`);
      if (
        n.children.length === 0 &&
        n.scrollWidth > n.clientWidth + 1 &&
        getComputedStyle(n).display !== 'inline' &&
        getComputedStyle(n).textOverflow !== 'ellipsis'
      )
        out.push(`${n.tagName}.${n.className} "${n.textContent}" is wider than its box`);
    }
    return out;
  });

async function start(page: Page): Promise<void> {
  await page.goto('/?region=slice&foes=0&at=39,42');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(500);
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(60);
  await page.keyboard.up('KeyW');
  await page.evaluate(() => {
    const p = (window as unknown as { __pow: Pow }).__pow;
    for (const [i, n] of [
      ['item.copper_ingot', 4],
      ['item.hide_rough', 2],
      ['item.duck_feather', 1],
      ['item.ring_copper', 1],
      ['item.ring_silver', 1],
      ['item.belt_leather', 1],
      ['item.loupe_iron', 1],
    ] as const)
      p.giveItem(i, n);
    for (const r of ['clasp_copper', 'feather_copper', 'thorn_copper', 'bell_copper'])
      p.learnRecipe(`recipe.${r}`);
  });
}

test('the tinker bench has every accessory on a tab of its own', async ({ page }) => {
  await start(page);
  await page.keyboard.press('KeyE');
  const sheet = page.locator('.pow-station');
  await expect(sheet).toBeVisible();
  // Nothing worn on the Recipes tab, and nothing else on this one.
  await expect(page.locator('[data-key="recipe-recipe.clasp_copper"]')).toHaveCount(0);
  await page.locator('[data-key="view-trinkets"]').click();
  await expect(page.locator('[data-key="recipe-recipe.clasp_copper"]')).toBeVisible();
  await expect(page.locator('[data-key="view-break"]')).toBeVisible();
  expect(await cutOff(page, '.pow-station')).toEqual([]);
  await shot(page, 'trinkets-list');
  await page.locator('[data-key="recipe-recipe.clasp_copper"]').click();
  await expect(page.locator('[data-key="craft-go"]')).toBeEnabled();
  expect(await sheet.evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  expect(await cutOff(page, '.pow-station')).toEqual([]);
  await shot(page, 'trinkets-open');
});

test('two accessories are worn, and a second ring takes the place of the first', async ({
  page,
}) => {
  await start(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('.pow-menu')).toBeVisible();
  await page.locator('[data-tab="character"]').click();
  const slot = (n: '' | '2') => page.locator(`[data-key="gear-accessory${n}"]`);
  const wear = async (n: '' | '2', name: string): Promise<void> => {
    await slot(n).click();
    await page.getByRole('button', { name: new RegExp(`^Wear ${name}`) }).click();
    await expect(page.locator('[data-key="gear-take-off"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-key="gear-take-off"]')).toHaveCount(0);
  };
  await slot('').click();
  await page.waitForTimeout(300);
  expect(await cutOff(page, '.pow-menu')).toEqual([]);
  await shot(page, 'accessory-sheet');
  await page.keyboard.press('Escape');
  await wear('', 'Copper Ring');
  await wear('2', 'Leather Belt');
  await expect(slot('')).toContainText('Copper Ring');
  await expect(slot('2')).toContainText('Leather Belt');
  expect(await cutOff(page, '.pow-menu')).toEqual([]);
  await shot(page, 'accessory-slots');
  // The slot beside the ring does not offer a second one.
  await slot('2').click();
  await expect(page.getByRole('button', { name: /^Wear Silver Ring/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await wear('', 'Silver Ring');
  await expect(slot('')).toContainText('Silver Ring');
  await expect(slot('2')).toContainText('Leather Belt');
});
