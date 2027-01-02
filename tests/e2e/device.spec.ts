import { devices, expect, test, type Page } from '@playwright/test';
import { SHOT_DIR, watchProblems } from './helpers';

// POW-M7-10 (D35): one device class per page, phones upright. Dev server.
test.use({ baseURL: 'http://127.0.0.1:5173' });

/** A device preset without its browser choice: this project runs Chromium. */
function as(name: keyof typeof devices): Omit<(typeof devices)[string], 'defaultBrowserType'> {
  const rest: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete rest.defaultBrowserType;
  return rest as Omit<(typeof devices)[string], 'defaultBrowserType'>;
}
test.setTimeout(90_000);

const URL = '/?region=slice&skip=1&nosave=1';

/** Turns the emulated phone the way a real turn reaches the page: the screen's orientation. */
async function turn(page: Page, landscape: boolean, w = 390, h = 844): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: landscape ? h : w,
    height: landscape ? w : h,
    deviceScaleFactor: 3,
    mobile: true,
    screenOrientation: landscape
      ? { type: 'landscapePrimary', angle: 90 }
      : { type: 'portraitPrimary', angle: 0 },
  });
}

test.describe('iPhone 13', () => {
  test.use({ ...as('iPhone 13') });

  test('is a phone; turned sideways the upright card covers the game and turning back removes it', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    await page.goto(URL);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-device', 'phone');
    await expect(page.locator('html')).toHaveAttribute('data-orient', 'portrait');
    await expect(page.locator('.pow-upright')).toBeHidden();

    await turn(page, true);
    await expect(page.locator('html')).toHaveAttribute('data-orient', 'landscape');
    const card = page.getByRole('dialog', { name: 'Turn your phone upright' });
    await expect(card).toBeVisible();
    // Nothing under it takes a tap or focus.
    await expect(page.locator('#ui-root')).toHaveAttribute('inert', '');

    await turn(page, false);
    await expect(card).toBeHidden();
    await expect(page.locator('#ui-root')).not.toHaveAttribute('inert', '');
    expect(problems.pageErrors).toEqual([]);
    expect(problems.console).toEqual([]);
  });

  test('a long welcome-back list stands on paper inside the screen, and scrolls above Collect all', async ({
    page,
  }) => {
    await page.goto(URL);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    // The card itself, from the dev server, with more hands than a player has and the largest text.
    await page.evaluate(async () => {
      const path = '/src/ui/dom/welcomeBack.ts';
      const { showWelcomeBack } = await import(path);
      const root = document.getElementById('ui-root') as HTMLElement;
      root.style.setProperty('--text-scale', '1.6');
      const workers = Array.from({ length: 20 }, (_, i) => ({
        worker: i,
        name: `Hand ${i}`,
        activity: 'gather:node.herb_patch',
        units: 78,
        items: {},
        coin: 0,
        xp: 0,
        stop: 'storageFull',
      }));
      const report = { awayMs: 38 * 60_000, capped: false, workers, ripe: 0, penGoods: 0, mail: 1 };
      void showWelcomeBack(root, report, 8);
    });
    const card = page.getByRole('dialog', { name: 'Welcome back' });
    await expect(card).toHaveCSS('background-color', 'rgb(243, 226, 191)');
    const at = (await card.boundingBox())!;
    const view = page.viewportSize()!;
    expect(at.x).toBeGreaterThanOrEqual(0);
    expect(at.y).toBeGreaterThanOrEqual(0);
    expect(at.x + at.width).toBeLessThanOrEqual(view.width);
    expect(at.y + at.height).toBeLessThanOrEqual(view.height);
    const list = card.locator('ul');
    expect(await list.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
    const go = card.getByRole('button', { name: 'Collect all' });
    const button = (await go.boundingBox())!;
    const rows = (await list.boundingBox())!;
    expect(button.y).toBeGreaterThanOrEqual(rows.y + rows.height);
    expect(button.y + button.height).toBeLessThanOrEqual(at.y + at.height);
    await page.screenshot({ path: `${SHOT_DIR}/m12-38-welcome-back.png` });
    await go.click();
    await expect(card).toHaveCount(0);
  });

  test('after a turn and back the game fills the screen and the menu button works (M6 review)', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    await page.goto(URL);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    // iOS Safari never enlarges the game's text on a turn.
    expect(
      await page.evaluate(() => {
        const cs = getComputedStyle(document.documentElement) as CSSStyleDeclaration & {
          textSizeAdjust?: string;
          webkitTextSizeAdjust?: string;
        };
        return cs.textSizeAdjust || cs.webkitTextSizeAdjust;
      }),
    ).toBe('100%');
    const fill = (): Promise<{ cw: number; ch: number; ww: number; wh: number }> =>
      page.evaluate(() => {
        const r = (document.getElementById('game') as HTMLCanvasElement).getBoundingClientRect();
        return { cw: r.width, ch: r.height, ww: innerWidth, wh: innerHeight };
      });
    const before = await fill();
    await turn(page, true);
    await expect(page.locator('.pow-upright')).toBeVisible();
    await turn(page, false);
    // Safari can come back still zoomed: the visual viewport is half the window.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
    await page.waitForTimeout(900);
    await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });
    await expect(page.locator('.pow-upright')).toBeHidden();
    await page.waitForTimeout(900);
    const after = await fill();
    expect(after.ww).toBe(before.ww);
    // The canvas fills the window (less under one pixel step of letterbox), as before the turn.
    expect(after.cw).toBeGreaterThan(after.ww - 4);
    expect(after.ch).toBeGreaterThan(after.wh - 4);
    expect(Math.abs(after.cw - before.cw)).toBeLessThan(1);
    // The menu button, top right on the canvas, opens the Menu. The dev server puts its own
    // scheme button and stats panel there; they do not ship, so they step aside here.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll<HTMLElement>('#pow-dev-overlay, #pow-dev-scheme'))
        el.style.display = 'none';
    });
    await page.touchscreen.tap(after.ww - 12 - 22, 12 + 22);
    await expect(page.locator('.pow-menu')).toBeVisible();
    expect(problems.pageErrors).toEqual([]);
  });

  test('a keyboard-short window is not a turn', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    // The on-screen keyboard shortens the window to wider than tall; the screen stays upright.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 300,
      screenWidth: 390,
      screenHeight: 844,
      deviceScaleFactor: 3,
      mobile: true,
      screenOrientation: { type: 'portraitPrimary', angle: 0 },
    });
    expect(await page.evaluate(() => innerWidth > innerHeight)).toBe(true);
    await page.waitForTimeout(300);
    await expect(page.locator('html')).toHaveAttribute('data-orient', 'portrait');
    await expect(page.locator('.pow-upright')).toBeHidden();
  });
});

test.describe('iPad Mini', () => {
  test.use({ ...as('iPad Mini') });
  test('is a tablet and plays sideways with no card', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-device', 'tablet');
    await turn(page, true, 768, 1024);
    await expect(page.locator('html')).toHaveAttribute('data-orient', 'landscape');
    await expect(page.locator('.pow-upright')).toHaveCount(0);
  });
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 915, height: 412 }, hasTouch: false, isMobile: false });
  test('a short wide window on a desktop is a desktop, with no card', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-device', 'desktop');
    await expect(page.locator('.pow-upright')).toHaveCount(0);
  });
  test('?device= overrides the class', async ({ page }) => {
    await page.goto(`${URL}&device=tablet`);
    await expect(page.locator('html')).toHaveAttribute('data-device', 'tablet');
  });
});
