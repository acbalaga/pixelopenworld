import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { cutOff, menuPage, shot, watchProblems } from './helpers';

// The only spec that lets the service worker run.
test.use({ viewport: { width: 360, height: 800 }, serviceWorkers: 'allow' });
test.setTimeout(90_000);

async function ready(page: Page): Promise<void> {
  await expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(300);
}
const attr = (page: Page, name: string): Promise<string | null> =>
  page.locator('#game').getAttribute(name);

async function controlled(page: Page): Promise<void> {
  // The first visit installs the worker; a reload puts the page under it.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await ready(page);
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);
}

/** The app shell caches, one per version. The world cache (chunk files) outlives versions and is not counted. */
const cacheKeys = (page: Page): Promise<string[]> =>
  page.evaluate(async () => (await caches.keys()).filter((k) => k !== 'pow-world').sort());

test('installability: manifest, icons and a worker with a fetch handler', async ({
  page,
  request,
}) => {
  await page.goto('/?region=slice&at=40,31');
  await ready(page);
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const res = await request.get(href as string);
  expect(res.ok()).toBe(true);
  const m = (await res.json()) as { icons: { src: string }[]; display: string };
  expect(m.display).toBe('standalone');
  for (const i of m.icons) expect((await request.get(i.src)).ok()).toBe(true);
  const sw = await request.get('/sw.js');
  expect(sw.headers()['cache-control']).toContain('no-cache');
  expect(await sw.text()).toContain("addEventListener('fetch'");
});

/** What a browser reads when the game is installed or added to a home screen. */
const headLinks = (page: Page): Promise<(string | null)[]> =>
  page.evaluate(() =>
    ['manifest', 'icon', 'apple-touch-icon'].map((rel) => {
      const all = document.querySelectorAll(`link[rel="${rel}"]`);
      return all.length === 1 ? (all[0] as Element).getAttribute('href') : `${all.length} links`;
    }),
  );
const MOSSLING = [
  '/manifest-mossling.webmanifest',
  '/icons/mossling-192.png',
  '/icons/mossling-apple-180.png',
];

test.describe('the app icon on an iPhone', () => {
  test.use({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
  });
  test('is chosen in the install sheet, and the page keeps it', async ({ page, request }) => {
    const problems = await watchProblems(page);
    await page.goto('/?region=slice');
    await page.getByRole('button', { name: 'Install', exact: true }).click();
    const sheet = page.getByRole('dialog', { name: 'Install the game' });
    await expect(sheet.getByRole('radio', { name: 'Gate' })).toBeChecked();
    await expect(sheet.getByRole('radio')).toHaveCount(4);
    await expect(sheet.locator('.pow-install-steps')).toBeVisible();
    await sheet.getByRole('radio', { name: 'Mossling' }).click();
    await expect(sheet.getByRole('radio', { name: 'Mossling' })).toBeChecked();
    expect(await headLinks(page)).toEqual(MOSSLING);
    expect(await cutOff(page, '.pow-more:not([hidden])')).toEqual([]);
    await shot(page, 'install-icon');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Install', exact: true })).toBeVisible();
    expect(await headLinks(page)).toEqual(MOSSLING);
    for (const href of MOSSLING) {
      const res = await request.get(href);
      expect(res.headers()['content-type']).toMatch(/manifest\+json|image\/png/);
    }
    expect(problems).toEqual({ console: [], pageErrors: [], csp: [], failedRequests: [] });
  });
});

test('a browser with an install dialog offers it anew once the icon changes', async ({ page }) => {
  await page.goto('/?region=slice');
  await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
  const offer = (): Promise<void> =>
    page.evaluate(() => {
      const w = window as unknown as { asked: number };
      w.asked ??= 0;
      const e = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
        prompt: () => Promise.resolve((w.asked += 1)),
      });
      window.dispatchEvent(e);
    });
  await offer();
  await page.getByRole('button', { name: 'Install', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Install the game' });
  const go = sheet.getByRole('button', { name: 'Install', exact: true });
  await expect(go).toBeVisible();
  await expect(sheet.locator('.pow-install-steps')).toBeHidden();
  await sheet.getByRole('radio', { name: 'Mill' }).click();
  expect((await headLinks(page))[0]).toBe('/manifest-mill.webmanifest');
  await offer();
  await expect(go).toBeVisible();
  await go.click();
  expect(await page.evaluate(() => (window as unknown as { asked: number }).asked)).toBe(1);
});

test('load once online, go offline, reload: the game boots and the saved game loads', async ({
  page,
  context,
}) => {
  const problems = await watchProblems(page);
  await page.goto('/?region=slice&at=40,31');
  await ready(page);
  await controlled(page);
  // Write a save, then remember what it was.
  const seq0 = Number((await attr(page, 'data-saved-seq')) ?? '0');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(async () => Number((await attr(page, 'data-saved-seq')) ?? '0'))
    .toBeGreaterThan(seq0);
  const hash = await attr(page, 'data-saved-hash');

  await context.setOffline(true);
  await page.reload();
  await ready(page);
  expect(await attr(page, 'data-loaded-hash')).toBe(hash);
  expect(await attr(page, 'data-time-synced')).toBe('false');
  expect(problems.pageErrors).toEqual([]);
  await context.setOffline(false);
});

test('repeat visits serve chunks and atlases from the cache', async ({ page }) => {
  await page.goto('/?region=slice&at=40,31');
  await ready(page);
  await controlled(page);
  const served: { url: string; sw: boolean }[] = [];
  page.on('response', (r) => {
    const path = new URL(r.url()).pathname;
    if (path.startsWith('/assets/') || path.startsWith('/world/'))
      served.push({ url: r.url(), sw: r.fromServiceWorker() });
  });
  await page.reload();
  await ready(page);
  expect(served.length).toBeGreaterThan(5);
  expect(served.filter((s) => !s.sw).map((s) => s.url)).toEqual([]);
  expect(served.some((s) => s.url.includes('atlas-core'))).toBe(true);
  // The region manifest is asked for on every start (network first, answered by the worker). Chunk
  // files come from IndexedDB, so the page makes no network request for them at all.
  expect(served.some((s) => s.url.includes('/world/slice/manifest.json'))).toBe(true);
});

/** Serves dist/client on its own origin, with a worker file whose version the test can change. */
function deployServer(): Promise<{
  url: string;
  setVersion: (v: string | null) => void;
  /** Every path asked for, in order. Empty it to watch from here on. */
  asked: string[];
  /** Holds back the files that match, each by a second, so what the page says meanwhile can be read. */
  hold: (files: RegExp | null) => void;
  close: () => void;
}> {
  const root = join(process.cwd(), 'dist', 'client');
  const types: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
    '.webmanifest': 'application/manifest+json',
  };
  let version: string | null = null;
  let held: RegExp | null = null;
  const asked: string[] = [];
  const server = createServer(async (req, res) => {
    const path = new URL(req.url ?? '/', 'http://x').pathname;
    asked.push(path);
    if (held?.test(path)) await new Promise((r) => setTimeout(r, 1000));
    const rel = path === '/' ? 'index.html' : path.slice(1);
    const file = join(root, rel);
    if (!file.startsWith(root) || !existsSync(file) || rel.startsWith('api/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain' }).end('not found');
      return;
    }
    let body: Buffer | string = readFileSync(file);
    if (rel === 'sw.js' && version)
      body = body
        .toString('utf8')
        .replace(/const VERSION = '[^']*'/, `const VERSION = '${version}'`);
    res
      .writeHead(200, {
        'Content-Type': types[extname(file)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      .end(body);
  });
  return new Promise((resolve) =>
    server.listen(0, '127.0.0.1', () =>
      resolve({
        url: `http://127.0.0.1:${(server.address() as { port: number }).port}`,
        setVersion: (v) => (version = v),
        asked,
        hold: (files) => (held = files),
        close: () => server.close(),
      }),
    ),
  );
}

test('a new version installs in the background and only takes over on the next launch', async ({
  context,
}) => {
  const site = await deployServer();
  try {
    const first = await context.newPage();
    await first.goto(`${site.url}/?region=slice&at=40,31`);
    await ready(first);
    await controlled(first);
    const before = await cacheKeys(first);
    expect(before).toHaveLength(1);

    // "Deploy": the server's worker file now carries another version.
    site.setVersion('next');
    await first.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg?.update();
    });
    // Installed and waiting with its own cache, while the running session keeps the old one.
    await expect.poll(() => cacheKeys(first)).toEqual([...before, 'pow-next'].sort());
    await expect
      .poll(() =>
        first.evaluate(
          async () => (await navigator.serviceWorker.getRegistration())?.waiting !== null,
        ),
      )
      .toBe(true);
    expect(await first.evaluate(async (k) => caches.has(k), before[0] as string)).toBe(true);
    // The session is still served by the old version: its shell is the one it started with.
    await first.reload();
    await ready(first);
    expect(await cacheKeys(first)).toEqual([...before, 'pow-next'].sort());

    // Close every window. The next launch runs the new version and the old cache is dropped.
    await first.close();
    const next = await context.newPage();
    await next.goto(`${site.url}/?region=slice&at=40,31`);
    await ready(next);
    await expect.poll(() => cacheKeys(next), { timeout: 20_000 }).toEqual(['pow-next']);
  } finally {
    site.close();
  }
});

test('System says whether storage is protected and how to install', async ({ page }) => {
  await page.goto('/?region=slice&at=40,31');
  await ready(page);
  await page.touchscreen.tap(360 - 12 - 22, 12 + 22);
  await page.locator('[data-tab="system"]').click();
  await menuPage(page, 'save');
  await expect(page.locator('[data-key="storage-state"]')).toHaveAttribute(
    'data-state',
    /granted|denied|unsupported/,
  );
  await expect(page.locator('[data-key="install-hint"]')).toContainText(/install|Installed/i);
});

test('Update now: System offers it when a version is waiting, saves, restarts on the new version', async ({
  context,
}) => {
  const site = await deployServer();
  try {
    const page = await context.newPage();
    await page.goto(`${site.url}/?region=slice&at=40,31`);
    await ready(page);
    await controlled(page);
    const openSystem = async (): Promise<void> => {
      await page.touchscreen.tap(360 - 12 - 22, 12 + 22);
      await page.locator('[data-tab="system"]').click();
      await menuPage(page, 'save');
    };
    // Nothing new yet: up to date, with a way to check.
    await openSystem();
    await expect(page.locator('[data-key="update-state"]')).toHaveAttribute('data-state', 'none');
    await expect(page.locator('[data-key="update-apply"]')).toBeHidden();
    const seq0 = Number((await attr(page, 'data-saved-seq')) ?? '0');

    // A deploy lands. Check for updates finds it and offers Update now.
    site.setVersion('next');
    await page.locator('[data-key="update-check"]').click();
    await expect(page.locator('[data-key="update-state"]')).toHaveAttribute('data-state', 'ready');
    // The running session is untouched until the player chooses.
    expect(await cacheKeys(page)).toHaveLength(2);
    expect(
      await page.evaluate(() => navigator.serviceWorker.controller?.state === 'activated'),
    ).toBe(true);

    await page.locator('[data-key="update-apply"]').click();
    // It saved first, then the page restarted on the new version and the old cache went.
    await page.waitForLoadState('load');
    await ready(page);
    await expect
      .poll(() => cacheKeys(page).catch(() => []), { timeout: 20_000 })
      .toEqual(['pow-next']);
    await ready(page);
    expect(Number((await attr(page, 'data-loaded-seq')) ?? '0')).toBeGreaterThan(seq0);
  } finally {
    site.close();
  }
});

test('the title offers a waiting update, and taking it restarts on the new version before login', async ({
  context,
}) => {
  const site = await deployServer();
  try {
    const page = await context.newPage();
    await page.goto(`${site.url}/?region=slice`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Pixel');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await page.reload();
    await page.getByRole('button', { name: 'More' }).click();
    await expect(page.getByText('You have the latest version.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Update now' })).toBeHidden();

    // A deploy lands. The title finds it when asked, and offers the update.
    site.setVersion('next');
    await page.getByRole('button', { name: 'Check for updates' }).click();
    await expect(page.getByText('A new version is ready.')).toBeVisible();
    await page.getByRole('button', { name: 'Update now' }).click();
    await page.waitForLoadState('load');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Pixel');
    await expect
      .poll(() => cacheKeys(page).catch(() => []), { timeout: 20_000 })
      .toEqual(['pow-next']);
  } finally {
    site.close();
  }
});

test('Reload on the failed splash clears a page cached as game code, and keeps the save', async ({
  page,
}) => {
  await page.goto('/?region=slice&at=40,31');
  await ready(page);
  await controlled(page);
  const seq0 = Number((await attr(page, 'data-saved-seq')) ?? '0');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(async () => Number((await attr(page, 'data-saved-seq')) ?? '0'))
    .toBeGreaterThan(seq0);
  const hash = await attr(page, 'data-saved-hash');

  // Leave the device as an older worker could: the page stored under the game chunk's name, and
  // served from there. The current worker would heal this by itself, so it is taken away.
  const chunk = await page.evaluate(async () => {
    const name = (await caches.keys()).find((k) => k !== 'pow-world') as string;
    const cache = await caches.open(name);
    const req = (await cache.keys()).find((r) => /\/assets\/world-[^/]*\.js$/.test(r.url));
    if (!req) throw new Error('no game chunk in the cache');
    await cache.put(
      req,
      new Response('<!doctype html>', { headers: { 'Content-Type': 'text/html' } }),
    );
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    return req.url;
  });
  let bad = true;
  await page.route(chunk, (r) =>
    bad ? r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }) : r.continue(),
  );
  await page.reload();
  await expect(page.locator('#boot-retry')).toBeVisible();
  const kept = await page.evaluate(async () => {
    const name = (await caches.keys()).find((k) => k !== 'pow-world') as string;
    return (await (await caches.open(name)).keys()).length;
  });

  // The server is still wrong, so the game cannot start and refill the cache: what is left is what
  // Reload left. Only the bad entry is gone.
  await Promise.all([page.waitForEvent('load'), page.locator('#boot-retry').click()]);
  await expect(page.locator('#boot-retry')).toBeVisible();
  const after = await page.evaluate(async (url) => {
    const name = (await caches.keys()).find((k) => k !== 'pow-world') as string;
    const cache = await caches.open(name);
    return { n: (await cache.keys()).length, chunk: (await cache.match(url)) !== undefined };
  }, chunk);
  expect(after).toEqual({ n: kept - 1, chunk: false });

  // The deploy settles: Reload starts the game on the same save.
  bad = false;
  await page.locator('#boot-retry').click();
  await ready(page);
  expect(await attr(page, 'data-loaded-hash')).toBe(hash);
});

/** The names of the files the app shell caches hold. */
const keptFiles = (page: Page): Promise<string[]> =>
  page.evaluate(async () => {
    const out: string[] = [];
    for (const k of await caches.keys())
      if (k !== 'pow-world')
        for (const q of await (await caches.open(k)).keys()) out.push(new URL(q.url).pathname);
    return out;
  });

test('a first visit reaches the title on the first land alone, then keeps the others for offline', async ({
  context,
}) => {
  const site = await deployServer();
  try {
    const FAR = /\/assets\/(atlas-region-|region-(?!dawnmeadow-|slice-))/;
    site.hold(FAR);
    const page = await context.newPage();
    const problems = await watchProblems(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${site.url}/`);
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
    // The title did not wait for another land's art or code, and says what comes next.
    const before = site.asked.filter((f) => FAR.test(f));
    expect(before.length, before.join(', ')).toBeLessThanOrEqual(1);
    const load = page.locator('.pow-title-load');
    await expect(load).toContainText('Getting the other lands', { timeout: 30_000 });
    await shot(page, 'front-title-loading');
    // Nothing on the way there moves out of reach: Log In is still on the screen.
    const box = (await page.getByRole('button', { name: 'Log In' }).boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(844);
    site.hold(null);
    await expect(load).toBeHidden({ timeout: 45_000 });
    const kept = await keptFiles(page);
    expect(kept.filter((f) => f.includes('/atlas-region-'))).toHaveLength(9);
    expect(kept.some((f) => f.includes('/region-whisperwood-'))).toBe(true);

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
    await expect(load).toBeHidden();
    expect(problems.pageErrors).toEqual([]);
    await context.setOffline(false);
  } finally {
    site.close();
  }
});

test('an update fetches only what changed, and brings the lands a first visit did not finish', async ({
  context,
}) => {
  const site = await deployServer();
  try {
    const page = await context.newPage();
    await page.goto(`${site.url}/`);
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
    await expect
      .poll(
        async () => (await keptFiles(page)).filter((f) => f.includes('/atlas-region-')).length,
        {
          timeout: 45_000,
        },
      )
      .toBe(9);
    // Under the worker from here on, with the page's own art read from what it kept.
    await page.reload();
    await expect(page.getByRole('button', { name: 'Log In' })).toBeVisible();
    await page.waitForTimeout(1500);
    // As if one land had not come in yet when the next version is out.
    const gone = await page.evaluate(async () => {
      const name = (await caches.keys()).find((k) => k !== 'pow-world') as string;
      const cache = await caches.open(name);
      const req = (await cache.keys()).find((q) => q.url.includes('/atlas-region-3-')) as Request;
      await cache.delete(req);
      return new URL(req.url).pathname;
    });
    site.setVersion('next');
    site.asked.length = 0;
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.getRegistration())?.update();
    });
    await expect(page.getByText('A new version is ready.')).toBeVisible({ timeout: 30_000 });
    // Nothing changed but the version, so nothing under a hashed name is fetched but the missing one.
    expect([...new Set(site.asked.filter((f) => f.startsWith('/assets/')))]).toEqual([gone]);
    const both = await page.evaluate(async () => {
      const n = async (k: string): Promise<number> => (await (await caches.open(k)).keys()).length;
      const [a, b] = (await caches.keys()).filter((k) => k !== 'pow-world');
      return [await n(a as string), await n(b as string)].sort((x, y) => x - y);
    });
    expect(both[1]).toBe((both[0] as number) + 1);
  } finally {
    site.close();
  }
});

test('Install is on the title on an iPhone, with the steps and what happens to the save', async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 375, height: 667 },
    hasTouch: true,
    serviceWorkers: 'block',
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  });
  try {
    const page = await context.newPage();
    await page.goto('/?region=slice');
    const install = page.getByRole('button', { name: 'Install' });
    await expect(install).toBeVisible();
    await shot(page, 'front-title-new-se');
    for (const b of [page.getByRole('button', { name: 'Log In' }), install]) {
      const box = (await b.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.y + box.height, 'on screen with no scrolling').toBeLessThanOrEqual(667);
    }
    await install.click();
    const sheet = page.getByRole('dialog', { name: 'Install the game' });
    await expect(sheet).toContainText('Add to Home Screen');
    await expect(sheet).toContainText('then make your character there');
    await expect(sheet.getByRole('button', { name: 'Export save file' })).toHaveCount(0);
    await shot(page, 'front-install-new');
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(install).toBeFocused();

    // With a character on the device, the sheet offers its save to take along.
    await page.getByRole('button', { name: 'Log In' }).click();
    await page.getByLabel('Handle').fill('Mover_5');
    await page.getByRole('button', { name: 'Enter the world' }).click();
    await ready(page);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect
      .poll(async () => Number((await attr(page, 'data-saved-seq')) ?? '0'))
      .toBeGreaterThan(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?region=slice');
    await expect(page.getByRole('button', { name: 'Log In as Mover_5' })).toBeVisible();
    await shot(page, 'front-title-install');
    await install.click();
    await expect(sheet).toContainText('starts with no character');
    const file = page.waitForEvent('download');
    await sheet.getByRole('button', { name: 'Export save file' }).click();
    expect((await file).suggestedFilename()).toMatch(/\.powsave$/);
    await expect(sheet).toContainText('Save exported.');
    await shot(page, 'front-install-saved');
  } finally {
    await context.close();
  }
});
