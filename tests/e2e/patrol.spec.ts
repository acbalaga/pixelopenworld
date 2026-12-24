import { devices, expect, test, type Page } from '@playwright/test';
import { menuPage, shot, watchProblems } from './helpers';

// POW-M7-06: Patrol in the commons. A character who meets every requirement starts it from the
// Routines tab, watches it make two kills on its own, then presses a direction and it stops.
// Dev server, for the staging hooks.
test.use({ baseURL: 'http://127.0.0.1:5173' });
test.setTimeout(180_000);

type Pow = {
  stagePatrol(): void;
  patrol(): { zone: string | null; kills: number; stop: string | null; by: string[] };
  toTile(tx: number, ty: number): void;
};
const dev = {
  stage: (page: Page) =>
    page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.stagePatrol()),
  patrol: (page: Page) => page.evaluate(() => (window as unknown as { __pow: Pow }).__pow.patrol()),
  toTile: (page: Page, tx: number, ty: number) =>
    page.evaluate(([x, y]) => (window as unknown as { __pow: Pow }).__pow.toTile(x!, y!), [tx, ty]),
};

/** A device preset without its browser choice: this project runs Chromium. */
function as(name: keyof typeof devices): Omit<(typeof devices)[string], 'defaultBrowserType'> {
  const rest: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete rest.defaultBrowserType;
  return rest as Omit<(typeof devices)[string], 'defaultBrowserType'>;
}

test.describe('Patrol', () => {
  test.use({ ...as('iPhone 13') });
  test('starts in the commons, makes two kills, and stops on a direction', async ({ page }) => {
    const problems = await watchProblems(page);
    // The commons, with creatures about.
    await page.goto('/?region=dawnmeadow&at=176,144&nosave=1&kit=dev&crowd=0');
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true', { timeout: 60_000 });
    await page.waitForTimeout(1500);
    await dev.stage(page);
    await dev.toTile(page, 176, 144);
    await page.waitForTimeout(300);

    await page.keyboard.press('Escape');
    await page.locator('[data-tab="routines"]').click();
    await menuPage(page, 'patrol');
    const card = page.locator('.pow-menu-body .pow-patrol');
    await expect(card).toBeVisible();
    await expect(card.locator('.pow-patrol-unmet')).toHaveCount(0);
    await shot(page, 'm7-06-patrol-ready');
    await card.locator('button[data-key="patrol"]').click();
    await expect.poll(async () => (await dev.patrol(page)).zone).toBe('commons');
    await shot(page, 'm7-06-patrol-running');
    await page.keyboard.press('Escape');

    // Two kills with no input.
    const start = (await dev.patrol(page)).kills;
    // Polls the whole state, so a failure shows whether Patrol stopped and why.
    await expect
      .poll(
        async () => {
          const p = await dev.patrol(page);
          return { made2: p.kills - start >= 2, zone: p.zone, stop: p.stop, by: p.by };
        },
        { timeout: 120_000 },
      )
      .toEqual({ made2: true, zone: 'commons', stop: null, by: [] });
    expect((await dev.patrol(page)).zone).toBe('commons');

    // A direction hands control back.
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(200);
    await page.keyboard.up('ArrowRight');
    await expect.poll(async () => (await dev.patrol(page)).zone).toBeNull();
    await expect(page.locator('body')).toContainText('Patrol stopped. You took over.');
    await shot(page, 'm7-06-patrol-stopped');
    expect(problems.pageErrors).toEqual([]);
    expect(problems.console).toEqual([]);
  });
});
