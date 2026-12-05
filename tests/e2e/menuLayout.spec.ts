import { devices, expect, test, type Page } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M7-11 (D35): the Menu reads cleanly from a 320 px phone to a 1440 px desktop. Dev server.
test.use({ baseURL: 'http://127.0.0.1:5173' });

/** A device preset without its browser choice: this project runs Chromium. */
function as(name: keyof typeof devices): Omit<(typeof devices)[string], 'defaultBrowserType'> {
  const rest: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete rest.defaultBrowserType;
  return rest as Omit<(typeof devices)[string], 'defaultBrowserType'>;
}
test.setTimeout(120_000);

const PROFILES = [
  { name: 'iphone-se', use: as('iPhone SE'), device: 'phone', layout: 'sheet' },
  { name: 'iphone-13', use: as('iPhone 13'), device: 'phone', layout: 'sheet' },
  { name: 'pixel-5', use: as('Pixel 5'), device: 'phone', layout: 'sheet' },
  { name: 'ipad-mini', use: as('iPad Mini'), device: 'tablet', layout: 'sheet' },
  {
    name: 'ipad-mini-land',
    use: as('iPad Mini landscape'),
    device: 'tablet',
    layout: 'card',
    turn: true,
  },
  {
    name: 'laptop-1280',
    use: { viewport: { width: 1280, height: 720 }, hasTouch: false, isMobile: false },
    device: 'desktop',
    layout: 'card',
  },
  {
    name: 'desktop-1440',
    use: { viewport: { width: 1440, height: 900 }, hasTouch: false, isMobile: false },
    device: 'desktop',
    layout: 'card',
  },
] as const;
/** Turns the emulated screen, as a real turn reaches the page. */
async function turnScreen(page: Page, landscape: boolean, w: number, h: number): Promise<void> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: landscape ? h : w,
    height: landscape ? w : h,
    deviceScaleFactor: 2,
    mobile: true,
    screenOrientation: landscape
      ? { type: 'landscapePrimary', angle: 90 }
      : { type: 'portraitPrimary', angle: 0 },
  });
}

const TABS = ['character', 'skills', 'bag', 'map', 'chronicle', 'social', 'system'] as const;

/** Everything that would make the Menu read as clunky, as a list of faults. */
function faults(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const sheet = document.querySelector('.pow-menu') as HTMLElement;
    const sr = sheet.getBoundingClientRect();
    if (sr.left < -1 || sr.top < -1 || sr.right > innerWidth + 1 || sr.bottom > innerHeight + 1)
      out.push('the sheet leaves the window');
    const body = sheet.querySelector('.pow-menu-body') as HTMLElement;
    if (body.scrollWidth > body.clientWidth + 1) out.push('the body scrolls sideways');
    const bar = sheet.querySelector('.pow-tabs') as HTMLElement;
    const br = bar.getBoundingClientRect();
    if (br.left < sr.left - 1 || br.right > sr.right + 1) out.push('the tab bar leaves the sheet');
    // The tab bar sits above the home indicator (safe area).
    const probe = document.getElementById('safe-probe') as HTMLElement;
    const safeBottom = parseFloat(getComputedStyle(probe).paddingBottom) || 0;
    if (br.bottom > innerHeight - safeBottom + 1) out.push('the tab bar is under the home bar');
    for (const t of sheet.querySelectorAll<HTMLElement>('.pow-tab')) {
      // A tab that is hidden (Routines, until a worker exists) is not a tap target.
      if (t.hidden) continue;
      const r = t.getBoundingClientRect();
      if (r.width < 44 || r.height < 44) out.push(`tab ${t.dataset.tab} under 44 px`);
      const l = t.querySelector('.pow-tab-label') as HTMLElement;
      const lr = l.getBoundingClientRect();
      if (l.scrollWidth > l.clientWidth + 0.5 || lr.left < r.left - 0.5 || lr.right > r.right + 0.5)
        out.push(`tab label ${t.dataset.tab} clips`);
      if (parseFloat(getComputedStyle(l).fontSize) < 10)
        out.push(`tab label ${t.dataset.tab} under 10 px`);
    }
    const close = sheet.querySelector('.pow-close') as HTMLElement;
    const cr = close.getBoundingClientRect();
    if (cr.width < 44 || cr.height < 44) out.push('close under 44 px');
    // DOM chrome stays on the UI unit: tab icons never balloon on a desktop.
    const icon = sheet.querySelector('.pow-tab-icon') as SVGElement;
    if (icon.getBoundingClientRect().width > 33) out.push('tab icons oversized');
    return out;
  });
}

for (const p of PROFILES) {
  test.describe(p.name, () => {
    test.use({ ...p.use });
    test(`Menu layout at ${p.name}`, async ({ page }) => {
      const problems = await watchProblems(page);
      // Device emulation does not turn the screen; a real tablet does, so turn it here.
      if ('turn' in p) await turnScreen(page, true, 768, 1024);
      await page.goto('/?region=slice&skip=1&nosave=1');
      await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
      await expect(page.locator('html')).toHaveAttribute('data-device', p.device);
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
      const sheet = page.locator('.pow-menu');
      await expect(sheet).toBeVisible();
      for (const t of TABS) {
        await page.locator(`[data-tab="${t}"]`).click();
        await expect(page.locator(`[data-tab="${t}"]`)).toHaveAttribute('aria-selected', 'true');
        await shot(page, `layout-${p.name}-${t}`);
        expect(await faults(page), `${t} at ${p.name}`).toEqual([]);
      }
      if (p.layout === 'sheet') {
        // Phones and upright tablets: the sheet fills the screen, with no dim behind it.
        const box = (await sheet.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(page.viewportSize()!.width - 1);
        await expect(page.locator('.pow-menu-scrim')).toBeHidden();
      } else {
        // A card over a dimmed world; a click on the dim closes it.
        const box = (await sheet.boundingBox())!;
        const vp = page.viewportSize()!;
        expect(box.width).toBeLessThan(vp.width);
        await page.mouse.click(4, vp.height / 2);
        await expect(sheet).toBeHidden();
      }
      expect(problems.pageErrors).toEqual([]);
      expect(problems.console).toEqual([]);
    });
  });
}

// An upright tablet uses the phone's sheet; turned sideways the open Menu becomes the card at once.
test.describe('tablet turning', () => {
  test.use({ ...as('iPad Mini') });
  test('the open Menu switches between sheet and card as the tablet turns', async ({ page }) => {
    await page.goto('/?region=slice&skip=1&nosave=1');
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    const sheet = page.locator('.pow-menu');
    await expect(sheet).toBeVisible();
    const scrim = page.locator('.pow-menu-scrim');
    await expect(scrim).toBeHidden();
    expect((await sheet.boundingBox())!.width).toBeGreaterThanOrEqual(767);
    await turnScreen(page, true, 768, 1024);
    await expect(page.locator('html')).toHaveAttribute('data-orient', 'landscape');
    await expect(scrim).toBeVisible();
    expect((await sheet.boundingBox())!.width).toBeLessThan(1000);
    await shot(page, 'layout-ipad-turned-card');
    await turnScreen(page, false, 768, 1024);
    await expect(scrim).toBeHidden();
    expect((await sheet.boundingBox())!.width).toBeGreaterThanOrEqual(767);
  });
});
