import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const SRC = readFileSync(join(process.cwd(), 'src', 'platform', 'pwa', 'sw.js'), 'utf8');
const ORIGIN = 'https://game.test';

const PAGE = '<!doctype html>';

type Handler = (event: unknown) => void;

/** A tiny Cache API and fetch, enough to run the worker's own code. */
function boot(
  version: string,
  urls: string[],
  net: Map<string, number | 'down' | 'page'>,
  o: {
    later?: [string, number][];
    update?: boolean;
    stores?: Map<string, Map<string, string>>;
  } = {},
) {
  const stores = o.stores ?? new Map<string, Map<string, string>>();
  const world = {
    stores,
    fetched: [] as string[],
    /** How each fetch treats the browser's own cache. */
    modes: new Map<string, string>(),
    told: [] as unknown[],
    skipped: 0,
    /** The page the host serves, when a test wants a real one. */
    page: null as string | null,
  };
  const keyOf = (r: string | { url: string }): string =>
    new URL(typeof r === 'string' ? r : r.url, ORIGIN).pathname;
  // A body of PAGE is the host's page, sent in place of a file it does not have.
  const headersOf = (body: string) => ({
    get: () => (body === PAGE ? 'text/html; charset=utf-8' : 'text/javascript'),
  });
  // Every answer says `Vary: Origin`, as a host may, and a page asks for code with an Origin where the
  // worker does not. As in Chromium, a cache holds one entry to a url, whatever it varies by.
  const askedWithOrigin = new Map<string, boolean>();
  const withOrigin = (r: string | { origin?: boolean }): boolean =>
    typeof r !== 'string' && r.origin === true;
  const cacheApi = {
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new Map());
      const s = stores.get(name) as Map<string, string>;
      return {
        async match(
          r: string | { url: string; origin?: boolean },
          opts: { ignoreVary?: boolean } = {},
        ) {
          const other = askedWithOrigin.get(`${name} ${keyOf(r)}`) ?? false;
          if (!opts.ignoreVary && other !== withOrigin(r)) return undefined;
          const b = s.get(keyOf(r));
          return b === undefined
            ? undefined
            : { ok: true, body: b, from: 'cache', headers: headersOf(b) };
        },
        async delete(r: { url: string }) {
          return s.delete(keyOf(r));
        },
        async put(r: { url: string; origin?: boolean }, res: { body: string }) {
          s.set(keyOf(r), res.body);
          askedWithOrigin.set(`${name} ${keyOf(r)}`, withOrigin(r));
        },
      };
    },
    async keys() {
      return [...stores.keys()];
    },
    async delete(name: string) {
      return stores.delete(name);
    },
  };
  const fetchFn = async (
    r: string | { url: string; cache?: string },
    init: { cache?: string } = {},
  ) => {
    const k = keyOf(r);
    world.fetched.push(k);
    world.modes.set(k, init.cache ?? (typeof r === 'string' ? undefined : r.cache) ?? 'default');
    const answer = net.get(k);
    const status = answer === 'page' ? 200 : answer;
    const body = answer === 'page' ? PAGE : (k === '/' && world.page) || `${version}:${k}`;
    if (status === 'down' || net.get('*') === 'down') throw new TypeError('offline');
    return {
      ok: (status ?? 200) < 400,
      status: status ?? 200,
      body,
      headers: headersOf(body),
      from: 'network',
      text: async () => body,
      clone() {
        return this;
      },
    };
  };
  const listeners = new Map<string, Handler>();
  const self = {
    location: new URL(ORIGIN),
    addEventListener: (t: string, h: Handler) => listeners.set(t, h),
    skipWaiting: () => {
      world.skipped += 1;
    },
    registration: { active: o.update ? {} : null },
    clients: {
      matchAll: async () => [{ postMessage: (m: unknown) => world.told.push(m) }],
      claim: () => {
        throw new Error('clients.claim must not be called');
      },
    },
  };
  class FakeRequest {
    url: string;
    method: string;
    mode: string;
    cache: string | undefined;
    origin = false;
    constructor(u: string, init: { method?: string; mode?: string; cache?: string } = {}) {
      this.cache = init.cache;
      this.url = new URL(u, ORIGIN).href;
      this.method = init.method ?? 'GET';
      this.mode = init.mode ?? 'cors';
    }
  }
  const code = SRC.replace('__VERSION__', version)
    .replace('/* __PRECACHE__ */ []', JSON.stringify(urls))
    .replace('/* __LATER__ */ []', JSON.stringify(o.later ?? []));
  runInNewContext(code, { self, caches: cacheApi, fetch: fetchFn, Request: FakeRequest, URL });
  const run = async (type: string, event: Record<string, unknown> = {}): Promise<void> => {
    let pending: Promise<unknown> = Promise.resolve();
    (listeners.get(type) as Handler)({
      ...event,
      waitUntil: (p: Promise<unknown>) => (pending = p),
    });
    await pending;
  };
  const request = async (
    url: string,
    init: { method?: string; mode?: string } = {},
  ): Promise<{ body: string; from: string } | null> => {
    let answer: Promise<{ body: string; from: string }> | null = null;
    const asked = new FakeRequest(url, init);
    asked.origin = asked.mode === 'cors';
    (listeners.get('fetch') as Handler)({
      request: asked,
      respondWith: (p: Promise<{ body: string; from: string }>) => (answer = p),
    });
    return answer ? await answer : null;
  };
  /** What the page does to have the next land's file kept. */
  const fill = async (): Promise<{ have: number; total: number } | null> => {
    let answer: { have: number; total: number } | null = null;
    await run('message', {
      data: { type: 'fill' },
      ports: [{ postMessage: (m: typeof answer) => (answer = m) }],
    });
    return answer;
  };
  return { world, run, request, listeners, fill };
}

const URLS = ['/', '/assets/app-AAA.js', '/assets/atlas-BBB.png', '/manifest.webmanifest'];

describe('service worker', () => {
  it('never claims clients, and skips waiting only when the player asks', async () => {
    const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/clients\.claim/);
    expect(code.match(/skipWaiting/g)).toHaveLength(1);
    const { world, run, listeners } = boot('v1', URLS, new Map());
    expect([...listeners.keys()].sort()).toEqual(['activate', 'fetch', 'install', 'message']);
    // Installing, activating and serving never skip waiting by themselves.
    await run('install');
    await run('activate');
    expect(world.skipped).toBe(0);
  });

  it('Update now: only the skip-waiting message starts a waiting version', async () => {
    const { world, listeners } = boot('v1', URLS, new Map());
    const send = (data: unknown): void => (listeners.get('message') as Handler)({ data });
    send({ type: 'hello' });
    send(null);
    send('skip-waiting');
    expect(world.skipped).toBe(0);
    send({ type: 'skip-waiting' });
    expect(world.skipped).toBe(1);
  });

  it('install precaches the whole shell under a versioned cache', async () => {
    const { world, run } = boot('v1', URLS, new Map());
    await run('install');
    expect([...(world.stores.get('pow-v1') as Map<string, string>).keys()].sort()).toEqual(
      [...URLS].sort(),
    );
  });

  it('install fails if any file cannot be fetched, so a half version never activates', async () => {
    const { run } = boot('v1', URLS, new Map([['/assets/atlas-BBB.png', 500]]));
    await expect(run('install')).rejects.toThrow();
  });

  it('install fails, never storing it, if the page comes back in place of a file', async () => {
    const { world, run } = boot('v1', URLS, new Map([['/assets/app-AAA.js', 'page']]));
    await expect(run('install')).rejects.toThrow('/assets/app-AAA.js');
    expect(world.stores.get('pow-v1')?.has('/assets/app-AAA.js')).toBe(false);
  });

  it('never keeps the page as an asset or a chunk, and heals once the file is there', async () => {
    const net = new Map<string, number | 'down' | 'page'>();
    const { world, run, request } = boot('v1', URLS, net);
    await run('install');
    for (const [url, store] of [
      ['/assets/lazy-CCC.js', 'pow-v1'],
      ['/world/slice/chunk-0-0.bin', 'pow-world'],
    ] as const) {
      net.set(url, 'page');
      await request(url);
      expect(world.stores.get(store)?.has(url)).toBe(false);
      // One stored by an older worker is dropped, not served.
      world.stores.get(store)?.set(url, PAGE);
      net.delete(url);
      expect(await request(url)).toMatchObject({ body: `v1:${url}`, from: 'network' });
      expect(await request(url)).toMatchObject({ body: `v1:${url}`, from: 'cache' });
    }
  });

  it('a region manifest answered with the page falls back to the kept copy', async () => {
    const url = '/world/slice/manifest.json';
    const net = new Map<string, number | 'down' | 'page'>([[url, 'page']]);
    const { world, request } = boot('v1', URLS, net);
    world.stores.set('pow-world', new Map([[url, 'kept']]));
    expect(await request(url)).toMatchObject({ body: 'kept', from: 'cache' });
    expect(world.stores.get('pow-world')?.get(url)).toBe('kept');
  });

  it('activate removes older versions and leaves unrelated caches alone', async () => {
    const { world, run } = boot('v2', URLS, new Map());
    world.stores.set('pow-v1', new Map());
    world.stores.set('other-thing', new Map());
    await run('install');
    await run('activate');
    expect([...world.stores.keys()].sort()).toEqual(['other-thing', 'pow-v2']);
  });

  it('a page load gets the cached shell with no network', async () => {
    const net = new Map<string, number | 'down'>();
    const { run, request } = boot('v1', URLS, net);
    await run('install');
    net.set('*', 'down');
    const res = await request('/?at=40,31', { mode: 'navigate' });
    expect(res).toMatchObject({ body: 'v1:/', from: 'cache' });
  });

  it('hashed assets and atlases come from the cache, not the network', async () => {
    const { world, run, request } = boot('v1', URLS, new Map());
    await run('install');
    world.fetched.length = 0;
    expect(await request('/assets/atlas-BBB.png')).toMatchObject({ from: 'cache' });
    expect(await request('/assets/app-AAA.js')).toMatchObject({ from: 'cache' });
    expect(world.fetched).toEqual([]);
  });

  it('a hashed asset not precached (a lazy chunk) is fetched once, then kept', async () => {
    const { world, run, request } = boot('v1', URLS, new Map());
    await run('install');
    world.fetched.length = 0;
    expect(await request('/assets/lazy-CCC.js')).toMatchObject({ from: 'network' });
    expect(await request('/assets/lazy-CCC.js')).toMatchObject({ from: 'cache' });
    expect(world.fetched).toEqual(['/assets/lazy-CCC.js']);
  });

  it('other files are fetched and not stored', async () => {
    const { world, run, request } = boot('v1', URLS, new Map());
    await run('install');
    await request('/readme.txt');
    expect((world.stores.get('pow-v1') as Map<string, string>).has('/readme.txt')).toBe(false);
  });

  it('leaves the API, non-GET requests, other origins and itself to the network', async () => {
    const { run, request } = boot('v1', URLS, new Map());
    await run('install');
    expect(await request('/api/time')).toBeNull();
    expect(await request('/api/health', { mode: 'navigate' })).toBeNull();
    expect(await request('/assets/app-AAA.js', { method: 'POST' })).toBeNull();
    expect(await request('https://elsewhere.test/assets/x.js')).toBeNull();
    expect(await request('/sw.js')).toBeNull();
  });

  it('a new version waits: its caches do not change what the old one serves until activated', async () => {
    const a = boot('v1', URLS, new Map());
    await a.run('install');
    await a.run('activate');
    const b = boot('v2', URLS, new Map());
    // Share the cache storage, as one browser would.
    for (const [k, v] of a.world.stores) b.world.stores.set(k, v);
    await b.run('install');
    expect(await a.request('/assets/app-AAA.js')).toMatchObject({ body: 'v1:/assets/app-AAA.js' });
    expect(b.world.stores.has('pow-v1')).toBe(true);
  });

  it('fetches a hashed file through the browser cache and the rest past it', async () => {
    const { world, run } = boot('v1', URLS, new Map());
    await run('install');
    // The page has just downloaded the hashed files itself: fetching them past the browser's cache
    // would download a first visit twice.
    expect(Object.fromEntries(world.modes)).toEqual({
      '/': 'reload',
      '/assets/app-AAA.js': 'default',
      '/assets/atlas-BBB.png': 'default',
      '/manifest.webmanifest': 'reload',
    });
  });

  it('asks past the browser cache when that holds the page in place of a file', async () => {
    const { world, run } = boot('v1', URLS, new Map([['/assets/app-AAA.js', 'page']]));
    await expect(run('install')).rejects.toThrow();
    expect(world.fetched.filter((u) => u === '/assets/app-AAA.js')).toHaveLength(2);
    expect(world.modes.get('/assets/app-AAA.js')).toBe('reload');
  });
});

describe('service worker downloads (POW-M12-11)', () => {
  const LATER: [string, number][] = [
    ['/assets/atlas-region-2-CCC.png', 300],
    ['/assets/region-whisperwood-DDD.js', 100],
  ];
  const kept = (w: { stores: Map<string, Map<string, string>> }, v: string): string[] =>
    [...(w.stores.get(v)?.keys() ?? [])].sort();
  const ALL = [...URLS, ...LATER.map((l) => l[0])].sort();

  it('a first visit installs the first land only, then keeps the others a file at a time', async () => {
    const { world, run, fill } = boot('v1', URLS, new Map(), { later: LATER });
    await run('install');
    expect(kept(world, 'pow-v1')).toEqual([...URLS].sort());
    expect(await fill()).toEqual({ have: 300, total: 400 });
    expect(await fill()).toEqual({ have: 400, total: 400 });
    world.fetched.length = 0;
    expect(await fill()).toEqual({ have: 400, total: 400 });
    expect(world.fetched).toEqual([]);
    expect(kept(world, 'pow-v1')).toEqual(ALL);
  });

  it('a land the page asked for and the worker then filled is there with no network', async () => {
    const net = new Map<string, number | 'down' | 'page'>();
    const land = '/assets/region-far-CCC.js';
    const { world, run, request, fill } = boot('v1', URLS, net, { later: [[land, 10]] });
    await run('install');
    expect((await request(land))?.from).toBe('network');
    expect(await fill()).toEqual({ have: 10, total: 10 });
    // The page's own copy counts: it is not fetched a second time.
    expect(world.fetched.filter((u) => u === land)).toHaveLength(1);
    net.set('*', 'down');
    expect((await request(land))?.from).toBe('cache');
  });

  it('a file that fails is asked for again next time, and what is here stays', async () => {
    const net = new Map<string, number | 'down' | 'page'>([[LATER[1]![0], 'down']]);
    const { world, run, fill } = boot('v1', URLS, net, { later: LATER });
    await run('install');
    await fill();
    expect(await fill()).toBeNull();
    net.set(LATER[1]![0], 'page');
    expect(await fill()).toBeNull();
    expect(world.stores.get('pow-v1')?.has(LATER[1]![0])).toBe(false);
    net.clear();
    expect(await fill()).toEqual({ have: 400, total: 400 });
  });

  it('an update copies what did not change, fetches the rest, and brings every land', async () => {
    const old = boot('v1', URLS, new Map(), { later: LATER });
    await old.run('install');
    while ((await old.fill())!.have < 400);
    const urls = ['/', '/assets/app-NEW.js', '/assets/atlas-BBB.png', '/manifest.webmanifest'];
    const next = boot('v2', urls, new Map(), {
      later: LATER,
      update: true,
      stores: old.world.stores,
    });
    await next.run('install');
    expect(next.world.fetched.sort()).toEqual(['/', '/assets/app-NEW.js', '/manifest.webmanifest']);
    expect(kept(next.world, 'pow-v2')).toEqual([...urls, ...LATER.map((l) => l[0])].sort());
    // Copied, not moved: the version in use still has it.
    expect(next.world.stores.get('pow-v2')?.get('/assets/atlas-BBB.png')).toBe(
      'v1:/assets/atlas-BBB.png',
    );
    expect(kept(old.world, 'pow-v1')).toEqual(ALL);
    // The page is told how far it is.
    expect(next.world.told).toContainEqual({ type: 'installing', have: 6, total: 6 });
  });

  it('an update brings the lands an unfinished first visit never got, or does not install', async () => {
    const old = boot('v1', URLS, new Map(), { later: LATER });
    await old.run('install');
    const net = new Map<string, number | 'down' | 'page'>([[LATER[0]![0], 'down']]);
    const next = boot('v2', URLS, net, { later: LATER, update: true, stores: old.world.stores });
    await expect(next.run('install')).rejects.toThrow();
    // The next try starts from what the last one got.
    net.clear();
    next.world.fetched.length = 0;
    await next.run('install');
    expect(next.world.fetched.sort()).toEqual(['/', LATER[0]![0], '/manifest.webmanifest']);
    expect(kept(next.world, 'pow-v2')).toEqual(ALL);
  });

  it('never copies a page an older worker stored as code, and never reads the world cache', async () => {
    const stores = new Map([
      ['pow-v1', new Map([['/assets/app-AAA.js', PAGE]])],
      ['pow-world', new Map([['/assets/atlas-BBB.png', 'not ours']])],
    ]);
    const next = boot('v2', URLS, new Map(), { update: true, stores });
    await next.run('install');
    expect(stores.get('pow-v2')?.get('/assets/app-AAA.js')).toBe('v2:/assets/app-AAA.js');
    expect(stores.get('pow-v2')?.get('/assets/atlas-BBB.png')).toBe('v2:/assets/atlas-BBB.png');
  });

  it('refuses the page of another build, which would ask for code that is not here', async () => {
    const { world, run } = boot('v1', URLS, new Map());
    world.page = '<script src="/assets/app-OTHER.js"></script>';
    await expect(run('install')).rejects.toThrow('/');
    expect(world.stores.get('pow-v1')?.has('/')).toBe(false);
    world.page = '<script src="/assets/app-AAA.js"></script>';
    await run('install');
    expect(kept(world, 'pow-v1')).toEqual([...URLS].sort());
  });
});
