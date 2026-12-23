import { devices, expect, test, type Page } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M7-05: the Tactics editor on the Routines tab. A three-rule set built with taps at 390 px
// wide (one thumb's reach), kept as it is built, still there after a reload. Screenshots at three sizes.
test.setTimeout(120_000);

/** A device preset without its browser choice: this project runs Chromium. */
function as(name: keyof typeof devices): Omit<(typeof devices)[string], 'defaultBrowserType'> {
  const rest: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete rest.defaultBrowserType;
  return rest as Omit<(typeof devices)[string], 'defaultBrowserType'>;
}

const attr = (page: Page, name: string): Promise<string | null> =>
  page.locator('#game').getAttribute(name);

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(400);
}

/** Pretends the tab was hidden, which is one of the autosave triggers. */
async function hide(page: Page): Promise<void> {
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

/** The menu button on the canvas, top right, tapped. */
async function tapMenu(page: Page): Promise<void> {
  const vp = page.viewportSize()!;
  await page.touchscreen.tap(vp.width - 12 - 22, 12 + 22);
  await expect(page.locator('.pow-menu')).toBeVisible();
}

const key = (page: Page, k: string) => page.locator(`[data-key="${k}"]`);

test.describe('the Tactics editor', () => {
  test.use({ ...as('iPhone 13') });

  test('a three-rule set built with taps, turned on, and still there after a reload', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    // A weapon skill wakes the first time it lands a blow: the editor shows from then on.
    await page.goto('/?region=slice&foes=1&at=53,39&skip=1');
    await ready(page);
    await page.keyboard.press('KeyT');
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(300);
    await page.keyboard.up('KeyW');
    for (let i = 0; i < 26; i++) {
      await page.keyboard.press('KeyJ');
      await page.waitForTimeout(450);
    }

    await tapMenu(page);
    await page.locator('[data-tab="routines"]').tap();
    const panel = page.locator('[data-testid="tactics"]');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('0 of 3 rules.');

    // Three rules, each added with a tap and set with its pickers.
    await key(page, 'tactics-add').tap();
    await key(page, 'tactics-value-0').selectOption('40');
    await key(page, 'tactics-add').tap();
    await key(page, 'tactics-when-1').selectOption('telegraphNear');
    await key(page, 'tactics-act-1').selectOption('dodgeAway');
    await key(page, 'tactics-add').tap();
    await key(page, 'tactics-when-2').selectOption('selfStaBelow');
    await key(page, 'tactics-value-2').selectOption('30');
    await key(page, 'tactics-act-2').selectOption('backOff');
    // The last rule moves up one place with its button.
    await key(page, 'tactics-up-2').tap();
    await expect(key(page, 'tactics-add')).toBeDisabled();
    // Each change keeps itself (POW-M8-29): there is no button to forget.
    await expect(panel).toContainText('Changes keep themselves.');

    // Every control in the editor is at least 44 px each way.
    const small = await panel.evaluate((root) =>
      [...root.querySelectorAll<HTMLElement>('button, select')]
        .map((n) => ({ k: n.dataset.key ?? n.className, r: n.getBoundingClientRect() }))
        .filter((x) => x.r.width < 44 || x.r.height < 44)
        .map((x) => x.k),
    );
    expect(small).toEqual([]);

    // Rules do nothing while Tactics Assist is off, so the panel says so and turns it on.
    await key(page, 'tactics-turn-on').tap();
    await expect(key(page, 'tactics-turn-on')).toHaveCount(0);
    await expect(key(page, 'tactics-assist')).toHaveAttribute('aria-checked', 'true');
    await panel.scrollIntoViewIfNeeded();
    await shot(page, 'm7-05-tactics-iphone13');
    for (const size of [
      { name: 'iphone-se', width: 375, height: 667 },
      { name: '1280x720', width: 1280, height: 720 },
    ]) {
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.waitForTimeout(300);
      await panel.scrollIntoViewIfNeeded();
      await shot(page, `m7-05-tactics-${size.name}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });

    // Saved with the game, then a reload without the unload saves.
    await page.locator('.pow-close').tap();
    const seq0 = Number((await attr(page, 'data-saved-seq')) ?? '0');
    await hide(page);
    await expect
      .poll(async () => Number((await attr(page, 'data-saved-seq')) ?? '0'))
      .toBeGreaterThan(seq0);
    await page.evaluate(() => {
      const stop = (e: Event): void => e.stopImmediatePropagation();
      window.addEventListener('pagehide', stop, true);
      document.addEventListener('visibilitychange', stop, true);
    });
    await page.goto('/?region=slice&skip=1');
    await ready(page);
    await tapMenu(page);
    await page.locator('[data-tab="routines"]').tap();
    await expect(panel).toContainText('3 of 3 rules.');
    await expect(key(page, 'tactics-when-0')).toHaveValue('selfHpBelow');
    await expect(key(page, 'tactics-value-0')).toHaveValue('40');
    await expect(key(page, 'tactics-act-0')).toHaveValue('eat');
    await expect(key(page, 'tactics-when-1')).toHaveValue('selfStaBelow');
    await expect(key(page, 'tactics-value-1')).toHaveValue('30');
    await expect(key(page, 'tactics-act-1')).toHaveValue('backOff');
    await expect(key(page, 'tactics-when-2')).toHaveValue('telegraphNear');
    await expect(key(page, 'tactics-act-2')).toHaveValue('dodgeAway');
    await expect(panel).toContainText('Otherwise: attack');
    expect(problems.pageErrors).toEqual([]);
    expect(problems.csp).toEqual([]);
  });
});
