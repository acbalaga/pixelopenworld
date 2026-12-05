import { devices, expect, test, type Page } from '@playwright/test';
import { watchProblems } from './helpers';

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
