import { expect, test, type Page, type Request } from '@playwright/test';
import { watchProblems } from './helpers';

// Region packs offline (POW-M8-00). Runs on the e2e build under `vite preview`: the service
// worker precaches every region pack, so a game that has been opened once starts with no network,
// its packs coming from the precache, and settles the time it was away from them.
test.use({ viewport: { width: 360, height: 800 } });
test.setTimeout(120_000);

const ready = (page: Page): Promise<void> =>
  expect(page.locator('#game')).toHaveAttribute('data-ready', 'true');

/** Pretends the tab was hidden, which saves the game. Resolves once the save is written. */
async function saveNow(page: Page): Promise<void> {
  const seq = Number((await page.locator('#game').getAttribute('data-saved-seq')) ?? '0');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect
    .poll(async () => Number((await page.locator('#game').getAttribute('data-saved-seq')) ?? '0'))
    .toBeGreaterThan(seq);
}

/** The offline time already taken by settlement, from the device copy of the clock. */
const accrualUsed = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('pow.clock') ?? 'null') as {
      accrualUsedMs?: number;
    } | null;
    return raw?.accrualUsedMs ?? 0;
  });

const packName = (r: Request): string | null =>
  /\/assets\/region-([a-z0-9_]+)-[^/]+\.js$/.exec(r.url())?.[1] ?? null;

test('packs load from the precache with no network, and time away settles', async ({ context }) => {
  const T0 = Date.UTC(2026, 5, 3, 9, 0);
  const page = await context.newPage();
  const problems = await watchProblems(page);
  await page.clock.install({ time: T0 });
  // A new character in the slice, which reads the slice's pack and the crowd's home.
  await page.goto('/?region=slice&at=40,31');
  await ready(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // A reload puts the page under the worker, which keeps the other lands' packs and art behind the
  // start (POW-M12-11).
  await page.goto('/?region=slice&skip=1');
  await ready(page);
  const kept = (): Promise<string[]> =>
    page.evaluate(async () => {
      const names: string[] = [];
      for (const key of await caches.keys())
        for (const r of await (await caches.open(key)).keys())
          if (/\/assets\/(atlas-)?region-/.test(r.url)) names.push(r.url);
      return names;
    });
  // Nine lands' art, and a pack each for eleven regions with the slice.
  await expect.poll(async () => (await kept()).length, { timeout: 45_000 }).toBe(20);
  const cached = await kept();
  expect(cached.some((u) => u.includes('region-dawnmeadow-'))).toBe(true);
  expect(cached.some((u) => u.includes('region-slice-'))).toBe(true);
  await saveNow(page);
  const used0 = await accrualUsed(page);
  await page.close();

  // Ten minutes later, with no network.
  await context.setOffline(true);
  const later = await context.newPage();
  const laterProblems = await watchProblems(later);
  const packs: { name: string; fromWorker: boolean }[] = [];
  later.on('requestfinished', (r) => {
    const name = packName(r);
    if (!name) return;
    void r
      .response()
      .then((res) => packs.push({ name, fromWorker: res?.fromServiceWorker() ?? false }));
  });
  await later.clock.install({ time: T0 + 10 * 60_000 });
  await later.goto('/?region=slice&skip=1');
  await ready(later).catch((e: Error) => {
    throw new Error(`${e.message}\n${JSON.stringify(laterProblems, null, 1)}`);
  });
  // Both packs came from the worker's precache: there is no network.
  await expect.poll(() => packs.map((p) => p.name).sort()).toEqual(['dawnmeadow', 'slice']);
  expect(packs.every((p) => p.fromWorker)).toBe(true);
  // The game saw the ten minutes away and settled them: settlement takes the offline time it
  // works, and the next save records it.
  expect(Number(await later.locator('#game').getAttribute('data-closed-ms'))).toBeGreaterThan(
    9 * 60_000,
  );
  await saveNow(later);
  expect((await accrualUsed(later)) - used0).toBeGreaterThan(9 * 60_000);
  // No System line saying time away waits for a later session.
  await expect(later.getByText('Time away is not counted yet')).toHaveCount(0);
  expect(problems.pageErrors).toEqual([]);
  expect(laterProblems.pageErrors).toEqual([]);
  await context.setOffline(false);
});
