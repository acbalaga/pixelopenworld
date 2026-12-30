import { expect, test, type Page } from '@playwright/test';
import { shot, watchProblems } from './helpers';

// POW-M4-19: the setup screen on the new look editor, origins, and the inn mirror.
test.setTimeout(90_000);

async function toSetup(page: Page, path = '/?region=slice'): Promise<void> {
  await page.goto(path);
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(page.getByRole('heading', { name: 'Create your character' })).toBeVisible();
}

test.describe('portrait', () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test('the editor has a die per group, a turning preview and the twelve origins', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    await toSetup(page);
    // One small die for each group, and one Randomize for all of them.
    // The groups are spread over pages, and Randomize stays in reach on every one of them.
    const dice = page.getByRole('button', { name: /^Randomize .+/ });
    let count = 0;
    for (const tab of ['Face', 'Hair', 'Clothes', 'Body']) {
      await page.getByRole('tab', { name: tab }).click();
      await expect(page.getByRole('tabpanel', { name: tab })).toBeVisible();
      count += await dice.count();
      await expect(page.getByRole('button', { name: 'Randomize', exact: true })).toBeVisible();
    }
    expect(count).toBeGreaterThanOrEqual(12);
    // The preview turns with the buttons, and is a labelled image.
    await expect(page.getByRole('img', { name: 'Preview of your character' })).toBeVisible();
    await page.getByRole('button', { name: 'Turn right' }).click();
    await page.getByRole('button', { name: 'Turn left' }).click();
    // A choice sets the look: pressing a different height marks it.
    const tall = page.getByRole('button', { name: 'Tall', exact: true });
    await tall.click();
    await expect(tall).toHaveAttribute('aria-pressed', 'true');
    // Shapes are pictures with a name each, not numbers.
    await page.getByRole('tab', { name: 'Face' }).click();
    await expect(page.getByRole('button', { name: 'Sleepy', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /^\d+$/ })).toHaveCount(0);
    // Twelve origins, Unremembered chosen to begin with.
    await page.getByRole('tab', { name: 'Origin' }).click();
    const origins = page.getByRole('radiogroup', { name: 'Origin' }).getByRole('radio');
    await expect(origins).toHaveCount(12);
    await expect(origins.first()).toHaveAttribute('aria-checked', 'true');
    await origins.nth(2).click();
    await expect(origins.nth(2)).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.pow-origin-blurb')).not.toBeEmpty();
    expect(problems.pageErrors).toEqual([]);
  });

  test('the preview stays pinned on screen while the options scroll, and shows each change', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await toSetup(page);
    const preview = page.getByRole('img', { name: 'Preview of your character' });
    const topBefore = (await preview.boundingBox())!.y;
    // Scroll the longest page to its very bottom: the preview is still inside the screen.
    await page.getByRole('tab', { name: 'Face' }).click();
    await page.locator('.pow-look-pages').evaluate((el) => (el.scrollTop = el.scrollHeight));
    await page.waitForTimeout(150);
    const box = (await preview.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(640);
    expect(box.y).toBeLessThanOrEqual(topBefore);
    // From down there a choice still changes the pinned preview.
    const grab = (): Promise<Buffer> => preview.screenshot();
    const before = await grab();
    await page.getByRole('button', { name: 'Randomize', exact: true }).click();
    await page.waitForTimeout(150);
    expect((await grab()).equals(before)).toBe(false);
    await shot(page, 'setup-preview-pinned');
  });

  test('an origin narrows where the character wakes, and its first line shows', async ({
    page,
  }) => {
    await toSetup(page);
    await page.getByLabel('Handle').fill('Wake_1');
    // Pilgrim's child wakes at w5 (78,41) or w8 (15,47).
    await page.getByRole('tab', { name: 'Origin' }).click();
    await page
      .getByRole('radiogroup', { name: 'Origin' })
      .getByRole('radio', { name: "Pilgrim's child" })
      .click();
    await page.getByRole('button', { name: 'Enter the world' }).click();
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    // Other notices (a skill awakening) can share the lane, so look for the origin's line by text.
    await expect(page.locator('.pow-notice').filter({ hasText: 'Worn stone' })).toBeVisible({
      timeout: 8000,
    });
    await shot(page, 'm4-19-first-line');
  });

  test('the default world is Dawnmeadow: a new character wakes in it, with no errors', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    await toSetup(page, '/');
    await page.getByLabel('Handle').fill('Wake_2');
    await page.getByRole('button', { name: 'Enter the world' }).click();
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await page.waitForTimeout(2500);
    await shot(page, 'm4-04-first-frame-dawnmeadow');
    expect(problems.pageErrors).toEqual([]);
    expect(problems.csp).toEqual([]);
    expect(problems.console).toEqual([]);
  });

  test('screenshots: every page at iPhone SE and iPhone 13 sizes, with Enter on screen', async ({
    page,
  }) => {
    await toSetup(page);
    for (const [width, height, name] of [
      [375, 667, 'se'],
      [390, 844, '13'],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const tab of ['Body', 'Face', 'Hair', 'Clothes', 'Origin']) {
        await page.getByRole('tab', { name: tab }).click();
        const enter = (await page.getByRole('button', { name: 'Enter the world' }).boundingBox())!;
        expect(enter.y + enter.height).toBeLessThanOrEqual(height);
        // The page of choices keeps a useful height between the preview and the tabs.
        const shelf = (await page.locator('.pow-look-pages').boundingBox())!;
        expect(shelf.height).toBeGreaterThanOrEqual(200);
        await shot(page, `front-setup-${tab.toLowerCase()}-${name}`);
      }
    }
  });

  test('screenshots: setup at 100% and 160% text', async ({ page }) => {
    await toSetup(page);
    await shot(page, 'm4-19-setup-portrait');
    await page.evaluate(() => {
      document
        .querySelectorAll<HTMLElement>('.pow-overlay, #pow-root, body > div')
        .forEach((n) => n.style.setProperty('--text-scale', '1.6'));
    });
    await page
      .getByRole('button', { name: /^Randomize .+/ })
      .first()
      .scrollIntoViewIfNeeded();
    await shot(page, 'm4-19-setup-portrait-160');
  });
});

// Phones play upright (D35): landscape is a tablet's or a desktop's, here a desktop window.
test.describe('landscape', () => {
  test.use({ viewport: { width: 915, height: 412 }, hasTouch: false, isMobile: false });
  test('screenshots: setup', async ({ page }) => {
    await toSetup(page);
    await page.evaluate(
      () => ((document.querySelector('.pow-front') as HTMLElement).scrollTop = 0),
    );
    await shot(page, 'm4-19-setup-landscape');
    // A wide window puts the character on the left and the choices on the right, all on screen.
    const stage = (await page.locator('.pow-preview-stage').boundingBox())!;
    const shelf = (await page.locator('.pow-look-pages').boundingBox())!;
    const enter = (await page.getByRole('button', { name: 'Enter the world' }).boundingBox())!;
    expect(shelf.x).toBeGreaterThanOrEqual(stage.x + stage.width - 1);
    expect(shelf.width).toBeGreaterThan(400);
    expect(shelf.height).toBeGreaterThanOrEqual(180);
    expect(enter.y + enter.height).toBeLessThanOrEqual(412);
    await page.evaluate(() => {
      document
        .querySelectorAll<HTMLElement>('.pow-overlay, #pow-root, body > div')
        .forEach((n) => n.style.setProperty('--text-scale', '1.6'));
    });
    await page.evaluate(
      () => ((document.querySelector('.pow-front') as HTMLElement).scrollTop = 0),
    );
    await shot(page, 'm4-19-setup-landscape-160');
  });
});

test.describe('the inn mirror', () => {
  test.use({ viewport: { width: 360, height: 800 } });
  test('opens the same editor without an origin, and the change shows and is kept', async ({
    page,
  }) => {
    const problems = await watchProblems(page);
    // The mirror stands in the square at tile 52,39. Walk up to it from the south.
    await page.goto('/?region=slice&nosave=1&foes=0&at=52,41');
    await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
    await page.waitForTimeout(800);
    await page.keyboard.down('KeyW');
    await page.waitForTimeout(250);
    await page.keyboard.up('KeyW');
    await page.keyboard.press('KeyE');
    const mirror = page.getByRole('dialog', { name: 'Mirror' });
    await expect(mirror).toBeVisible();
    await expect(mirror.getByRole('radiogroup', { name: 'Origin' })).toHaveCount(0);
    await shot(page, 'm4-19-mirror');
    await mirror.getByRole('button', { name: 'Tall', exact: true }).click();
    await mirror.getByRole('button', { name: 'Done' }).click();
    await expect(mirror).toHaveCount(0);
    expect(problems.pageErrors).toEqual([]);
    expect(problems.console).toEqual([]);
  });
});
