import { devices, expect, test, type Page } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M7-20: the Wave B lines PR #232 left unrun. A claim bought from the reeve, its crate stocked
// with a pick and feed from inside the claim, a companion put to work there in two taps, the crate
// filling (M7-04, M7-09). The Routines tab at three sizes with
// the offline cap bar, and the golem button (M7-20). Dev server.
test.use({ baseURL: 'http://127.0.0.1:5173' });
test.setTimeout(120_000);

type Pow = {
  stageRoutines(): void;
  toTile(tx: number, ty: number): void;
  workHours(hours: number): void;
  crate(id: string): Record<string, number>;
  standBy(npc: string): boolean;
  giveItem(item: string, qty: number): void;
};
const dev = {
  stage: (page: Page) =>
    page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stageRoutines()),
  toTile: (page: Page, tx: number, ty: number) =>
    page.evaluate(([x, y]) => (window as unknown as { __pow: Pow }).__pow.toTile(x!, y!), [tx, ty]),
  work: (page: Page, h: number) =>
    page.evaluate((x) => (window as unknown as { __pow: Pow }).__pow.workHours(x), h),
  crate: (page: Page, id: string) =>
    page.evaluate((x) => (window as unknown as { __pow: Pow }).__pow.crate(x), id),
  standBy: (page: Page, npc: string) =>
    page.evaluate((x) => (window as unknown as { __pow: Pow }).__pow.standBy(x), npc),
  give: (page: Page, item: string) =>
    page.evaluate((x) => (window as unknown as { __pow: Pow }).__pow.giveItem(x, 1), item),
};

/** A device preset without its browser choice: this project runs Chromium. */
function as(name: keyof typeof devices): Omit<(typeof devices)[string], 'defaultBrowserType'> {
  const rest: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete rest.defaultBrowserType;
  return rest as Omit<(typeof devices)[string], 'defaultBrowserType'>;
}

async function open(page: Page): Promise<void> {
  // Hearthford square, below the bell tower.
  await page.goto('/?region=dawnmeadow&at=186,180&foes=0&nosave=1&kit=dev&crowd=0');
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
  await page.waitForTimeout(1500);
}

/** Buys the Stonecrop shaft from the reeve, through the talk. */
async function buyClaim(page: Page): Promise<void> {
  expect(await dev.standBy(page, 'npc.reeve')).toBe(true);
  await page.waitForTimeout(200);
  await page.keyboard.press('KeyE');
  const talk = page.locator('.pow-talk');
  await expect(talk).toBeVisible();
  // Well known here and never a job taken: Edda remarks on that first, in one line (POW-M12-25).
  await expect(talk).toContainText('your name on that board');
  await talk.getByRole('button', { name: 'Continue' }).click();
  await talk.getByRole('button', { name: 'Is there anything else?' }).click();
  await talk.getByRole('button', { name: 'I want a place to work, a claim.' }).click();
  await shot(page, 'm7-20-claim-offer');
  await talk.getByRole('button', { name: 'The Stonecrop shaft.' }).click();
  await expect(talk).toContainText('It is yours.');
  await shot(page, 'm7-20-claim-bought');
  await talk.locator('.pow-close').click();
  await expect(talk).toHaveCount(0);
}

test.describe('a claim and a companion at work', () => {
  test.use({ ...as('iPhone 13') });
  test('buy a claim, stock its crate, assign the mole in two taps, and the crate fills', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    await open(page);
    await dev.stage(page);
    await buyClaim(page);
    // Into the Stonecrop shaft, beside a copper vein, with a pick and a grub in the bag.
    await dev.give(page, 'item.pick_copper');
    await dev.give(page, 'item.grub');
    await dev.toTile(page, 176, 80);
    await page.waitForTimeout(800);
    await page.keyboard.press('Escape');
    await page.locator('[data-tab="routines"]').click();
    const body = page.locator('.pow-menu-body');
    const crate = body.locator('.pow-crate');
    await expect(crate).toContainText('The crate at Stonecrop shaft');
    await shot(page, 'm7-20-crate-empty');
    await crate.getByRole('button', { name: 'Put in: Copper Pick' }).click();
    await crate.getByRole('button', { name: 'Put in: Fat Grub' }).click();
    await expect(crate.getByRole('button', { name: 'Take out: Copper Pick' })).toBeVisible();
    await expect(crate.getByRole('button', { name: 'Take out: Fat Grub' })).toBeVisible();
    await shot(page, 'm7-20-crate-stocked');
    expect(await dev.crate(page, 'quarry')).toMatchObject({
      'item.pick_copper': 1,
      'item.grub': 1,
    });
    await expect(body).toContainText('Moss, Companion.');
    await shot(page, 'm7-20-routines-idle');
    // Two taps: the worker, then the work. One place fits, so it is not asked (POW-M8-29).
    await body.locator('button[data-key^="assign-"]').click();
    await body.locator('button[data-key="act-gather:node.copper_vein"]').click();
    await expect(body).toContainText('Copper vein at Stonecrop shaft.');
    await expect(body).toContainText('Working.');
    await shot(page, 'm7-20-routines-working');
    const before = await dev.crate(page, 'quarry');
    await dev.work(page, 2);
    const after = await dev.crate(page, 'quarry');
    const made = (c: Record<string, number>): number =>
      Object.entries(c)
        .filter(([k]) => k !== 'item.pick_copper' && k !== 'item.grub')
        .reduce((n, [, v]) => n + v, 0);
    expect(made(after)).toBeGreaterThan(made(before));
    expect(problems.pageErrors).toEqual([]);
    expect(problems.console).toEqual([]);
  });
});

const PROFILES = [
  { name: 'iphone-se', use: as('iPhone SE') },
  { name: 'iphone-13', use: as('iPhone 13') },
  {
    name: 'laptop-1280',
    use: { viewport: { width: 1280, height: 720 }, hasTouch: false, isMobile: false },
  },
] as const;

for (const p of PROFILES) {
  test.describe(p.name, () => {
    test.use({ ...p.use });
    test(`the Routines tab at ${p.name}: cap bar, golem button, no clipped label`, async ({
      page,
    }) => {
      const problems = await watchProblems(page);
      await open(page);
      await dev.stage(page);
      await dev.give(page, 'item.golem_frame');
      await page.keyboard.press('Escape');
      await page.locator('[data-tab="routines"]').click();
      const body = page.locator('.pow-menu-body');
      const bar = body.locator('.pow-meter-cap');
      await expect(bar).toBeVisible();
      await expect(bar).toHaveAttribute('role', 'progressbar');
      await expect(bar).toHaveAttribute('aria-label', /hour limit/);
      const golem = body.getByRole('button', { name: 'Join a golem' });
      await expect(golem).toBeVisible();
      await expect(golem).toBeDisabled();
      await expect(body).toContainText('Needs Golem Limbs, Golem Core and Tinkering at rank 15.');
      const faults = await page.evaluate(() => {
        const out: string[] = [];
        const sheet = document.querySelector('.pow-menu') as HTMLElement;
        const b = sheet.querySelector('.pow-menu-body') as HTMLElement;
        if (b.scrollWidth > b.clientWidth + 1) out.push('the body scrolls sideways');
        for (const t of sheet.querySelectorAll<HTMLElement>('.pow-tab')) {
          if (t.hidden) continue;
          const r = t.getBoundingClientRect();
          const l = t.querySelector('.pow-tab-label') as HTMLElement;
          const lr = l.getBoundingClientRect();
          if (
            l.scrollWidth > l.clientWidth + 0.5 ||
            lr.left < r.left - 0.5 ||
            lr.right > r.right + 0.5
          )
            out.push(`tab label ${t.dataset.tab} clips`);
        }
        for (const btn of b.querySelectorAll<HTMLElement>('button')) {
          const r = btn.getBoundingClientRect();
          if (r.height < 44) out.push(`button ${btn.textContent} under 44 px`);
        }
        return out;
      });
      expect(faults).toEqual([]);
      await shot(page, `m7-20-routines-${p.name}`);
      expect(problems.pageErrors).toEqual([]);
      expect(problems.console).toEqual([]);
    });
  });
}
