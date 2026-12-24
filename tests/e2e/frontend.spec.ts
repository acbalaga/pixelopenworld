import { expect, test, type Page } from '@playwright/test';
import { menuPage, shot, watchProblems } from './helpers';

test.use({ viewport: { width: 360, height: 800 } });
test.setTimeout(60_000);

async function inWorld(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(400);
}

test('fresh profile: title, avatar setup, world. Second launch: title, world, same avatar', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice');
  // Title.
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pixel');
  await expect(page.getByText('No character on this device yet.')).toBeVisible();
  await expect(page.locator('#game')).not.toHaveAttribute('data-ready', 'true');
  await shot(page, 'frontend-title');
  await page.getByRole('button', { name: 'Log In' }).click();

  // Setup. A bad handle is refused with a reason, a good one enters.
  await expect(page.getByRole('heading', { name: 'Create your character' })).toBeVisible();
  await page.getByLabel('Handle').fill('ab');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await expect(page.getByRole('alert')).toContainText('Too short');
  await page.getByLabel('Handle').fill('Sys_tem');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await expect(page.getByRole('alert')).toContainText('not available');
  await page.getByLabel('Handle').fill('Fred_77');
  // Choose a look, then randomize and choose again so the look is known.
  await page.getByRole('button', { name: 'Randomize', exact: true }).click();
  await page.getByRole('button', { name: 'Slim', exact: true }).click();
  await page.getByRole('button', { name: 'Deep', exact: true }).click();
  await page.getByRole('tab', { name: 'Hair' }).click();
  await page.getByRole('button', { name: 'Curly', exact: true }).click();
  await shot(page, 'frontend-setup');
  await page.getByRole('button', { name: 'Enter the world' }).click();

  await inWorld(page);
  await shot(page, 'frontend-arrival');
  // Nothing opened by itself: no dialog in the world.
  await page.waitForTimeout(3000);
  await expect(page.locator('[role="dialog"]:visible')).toHaveCount(0);
  expect(problems.pageErrors).toEqual([]);
  expect(problems.csp).toEqual([]);

  // Save, then second launch.
  const seq0 = Number((await page.locator('#game').getAttribute('data-saved-seq')) ?? '0');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(async () => Number((await page.locator('#game').getAttribute('data-saved-seq')) ?? '0'))
    .toBeGreaterThan(seq0);
  // The stored save is sealed, so it is checked through what the game reports: the hash of the
  // state that was written, and (below) the same hash after loading it.
  const savedHash = await page.locator('#game').getAttribute('data-saved-hash');
  expect(savedHash).not.toBeNull();

  await page.goto('/?region=slice');
  await expect(page.getByText('Signed in as Fred_77.')).toBeVisible();
  await page.waitForTimeout(500);
  await shot(page, 'frontend-title-saved');
  await page.getByRole('button', { name: 'Log In as Fred_77' }).click();
  await expect(page.getByText('Connecting')).toBeVisible();
  await inWorld(page);
  // Same avatar: the loaded state hashes exactly as the saved one did, handle included.
  expect(await page.locator('#game').getAttribute('data-loaded-hash')).toBe(savedHash);
  await expect(page.locator('[role="dialog"]:visible')).toHaveCount(0);
});

test('Log Out saves and returns to the title screen', async ({ page }) => {
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Tester');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'account');
  await page.getByRole('button', { name: 'Log Out' }).click();
  await expect(page.getByText('Signed in as Tester.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
});

test('the first hint appears on its own, is one line, and is not a dialog', async ({ page }) => {
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Walker');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  const hint = page.locator('.pow-notice-hint');
  await expect(hint).toContainText('Drag on the lower left', { timeout: 8000 });
  // The notice lane is the live region (role=status) that holds it.
  expect(await page.locator('.pow-notices').getAttribute('role')).toBe('status');
  await shot(page, 'frontend-hint');
  // Doing the thing clears it. Walking can bring a node or a creature into reach, and then the next
  // hint (gather, lock) may show: only the move hint has to be gone. A fresh profile gets a fresh
  // world seed, so a tree can stand a step from the spawn on any side and stop the avatar short of
  // the 32 px the hint asks for. Walk east, and turn if that way is blocked.
  // Four tries of 4 s stay inside the hint's own 25 s expiry, so it is the walk that clears it.
  const move = hint.filter({ hasText: 'Drag on the lower left' });
  let cleared = false;
  for (const key of ['KeyD', 'KeyS', 'KeyA', 'KeyW']) {
    await page.keyboard.down(key);
    cleared = await expect(move)
      .toHaveCount(0, { timeout: 4000 })
      .then(() => true)
      .catch(() => false);
    await page.keyboard.up(key);
    if (cleared) break;
  }
  expect(cleared, 'walking cleared the move hint').toBe(true);
});

test('settings outlive Log Out: muted audio stays muted on the next login', async ({ page }) => {
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Quiet_1');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'sound');
  const mute = page.getByRole('switch', { name: 'Mute audio' });
  await expect(mute).toHaveAttribute('aria-checked', 'false');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-checked', 'true');
  await menuPage(page, 'account');
  await page.getByRole('button', { name: 'Log Out' }).click();
  await expect(page.getByText('Signed in as Quiet_1.')).toBeVisible();

  await page.getByRole('button', { name: 'Log In as Quiet_1' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'sound');
  await expect(page.getByRole('switch', { name: 'Mute audio' })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  // A full reload keeps it too.
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In as Quiet_1' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'sound');
  await expect(page.getByRole('switch', { name: 'Mute audio' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('Delete character in System: confirm, then the title offers a new character', async ({
  page,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Doomed_1');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'account');
  await page.locator('[data-key="delete-character"]').click();
  // Cancel changes nothing.
  await expect(page.getByRole('alertdialog')).toContainText('Delete this character?');
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  // Confirm: the page restarts at the title with no character, and nothing writes the old one back.
  await page.locator('[data-key="delete-character"]').click();
  await page.getByRole('button', { name: 'Delete character' }).last().click();
  await expect(page.getByText('No character on this device yet.')).toBeVisible();
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(page.getByText('No character on this device yet.')).toBeVisible();
  // A new character can be made.
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Fresh_2');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  expect(problems.pageErrors).toEqual([]);
});

test('Delete character on the title: confirm removes the character, cancel keeps it', async ({
  page,
}) => {
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Keeper_3');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'account');
  await page.getByRole('button', { name: 'Log Out' }).click();
  await expect(page.getByText('Signed in as Keeper_3.')).toBeVisible();

  // Delete is not on the title itself: it waits behind More, away from Log In.
  await expect(page.locator('.pow-front-delete')).toBeHidden();
  await page.getByRole('button', { name: 'More' }).click();
  await page.locator('.pow-front-delete').click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByText('Signed in as Keeper_3.')).toBeVisible();

  await page.locator('.pow-front-delete').click();
  await page.getByRole('button', { name: 'Delete character' }).last().click();
  await expect(page.getByText('No character on this device yet.')).toBeVisible();
  await expect(page.locator('.pow-front-delete')).toHaveCount(0);
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(page.getByRole('heading', { name: 'Create your character' })).toBeVisible();
});

test('the title says who and where, its buttons fit an iPhone SE, and More holds the rest', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/?region=slice');
  await page.getByRole('button', { name: 'Log In' }).click();
  await page.getByLabel('Handle').fill('Looker_4');
  await page.getByRole('button', { name: 'Enter the world' }).click();
  await inWorld(page);
  await page.keyboard.press('Escape');
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'account');
  await page.getByRole('button', { name: 'Log Out' }).click();

  const card = page.locator('.pow-title-card');
  await expect(card.getByRole('heading', { name: 'Looker_4' })).toBeVisible();
  await expect(card).toContainText('Last seen');
  await expect(card).toContainText('Played');
  const more = page.getByRole('button', { name: 'More' });
  for (const [width, height, name] of [
    [375, 667, 'se'],
    [390, 844, '13'],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const b of [page.getByRole('button', { name: 'Log In as Looker_4' }), more]) {
      const box = (await b.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.y + box.height, 'on screen with no scrolling').toBeLessThanOrEqual(height);
    }
    await page.waitForTimeout(200);
    await shot(page, `front-title-saved-${name}`);
  }
  // More opens over the title, and Escape goes back to it.
  await more.click();
  const sheet = page.getByRole('dialog', { name: 'More' });
  await expect(sheet.getByRole('button', { name: 'Import save file' })).toBeVisible();
  await shot(page, 'front-title-more');
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(more).toBeFocused();
});
