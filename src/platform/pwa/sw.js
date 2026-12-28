/*
 * Pixel Open World service worker (M2-05). Hand written, no libraries. The build fills in VERSION
 * and PRECACHE (see vite.config.ts). It is served from the site root as /sw.js.
 *
 * Rules:
 * - PRECACHE is what the game needs to start and play the first land: the page, the code, its art,
 *   the icons and the manifest. LATER is the other lands' code and art.
 * - A first visit installs PRECACHE, then the page asks for LATER a file at a time (a `fill`
 *   message), so the first land is ready early and a dropped file costs one file.
 * - An update installs both lists, whatever the old version had. Install fails if any of it cannot be
 *   had, so a half-cached version never becomes active. What did arrive is kept for the next try.
 * - A file under /assets/ carries a hash of what is in it, so one that did not change is copied from
 *   the version in use, not fetched again (POW-M12-11).
 * - A new version installs in the background and WAITS, so code never changes under a running
 *   session. It takes over the next time the game is opened with no old window left, or sooner
 *   only when the player chooses Update now in System (a `skip-waiting` message). No clients.claim.
 * - Navigations get the cached shell. Hashed assets are cache-first. /api/* is never touched.
 * - /world/* (chunk files) is not precached. Chunks are cache-first in their own cache, and the
 *   manifest is network-first, pruning chunks it no longer names.
 * - The host answers a missing file with the page and a 200, so in the middle of a deploy a code
 *   file can come back as HTML. Such an answer is never stored, and one already stored is dropped.
 */
const VERSION = '__VERSION__';
const PRECACHE = /* __PRECACHE__ */ [];
// Each with its size on the wire, for the progress the page shows.
const LATER = /* __LATER__ */ [];
const CACHE = 'pow-' + VERSION;
// The baked world (M4-03) is kept apart from the app shell, so an app update never throws away
// regions the player has downloaded. Chunk URLs carry their bake hash (`?h=`), so a new bake is a
// new entry. The manifest is network first, and when it shows a new bake the old entries go.
const WORLD = 'pow-world';
// The page is cached as `/`: the host redirects /index.html to it, and a redirected response
// cannot be used to answer a navigation.
const SHELL = '/';
// A url alone says what a file is. The page asks for code with an Origin and this worker does not, so
// where a host answers `Vary: Origin` a kept file would not be found without this.
const ANY = { ignoreVary: true };

/** Whether an answer is the page standing in for some other file. */
function isFallback(res) {
  return (res.headers.get('content-type') || '').includes('text/html');
}

/** Whether a cache holds the file itself. */
async function held(cache, url) {
  const hit = await cache.match(url, ANY);
  return hit && !isFallback(hit) ? hit : null;
}

/** An unchanged file from another version's cache, or null. */
async function fromOther(url) {
  for (const name of await caches.keys()) {
    if (!name.startsWith('pow-') || name === CACHE || name === WORLD) continue;
    const hit = await held(await caches.open(name), url);
    if (hit) return hit;
  }
  return null;
}

/**
 * The page of this version. Mid-deploy the host can send another version's page, which would ask for
 * code that is not in this cache: it is refused, like a missing file.
 */
async function isOurPage(res) {
  const code = (await res.clone().text()).match(/\/assets\/[\w.-]+\.js/g) || [];
  return code.every((f) => PRECACHE.includes(f));
}

/** Puts one listed file in this version's cache, at the least cost. Throws if it cannot be had. */
async function keep(cache, url) {
  // `reload` skips the browser's HTTP cache, for files whose name does not say what is in them.
  const request = new Request(url, { cache: 'reload' });
  if (!url.startsWith('/assets/')) {
    const res = await fetch(request);
    const good = url === SHELL ? res.ok && (await isOurPage(res)) : res.ok && !isFallback(res);
    if (!good) throw new Error('precache failed: ' + url);
    return cache.put(request, res);
  }
  if (await held(cache, url)) return undefined;
  const res = (await fromOther(url)) || (await fetchFile(new Request(url)));
  if (!res.ok || isFallback(res)) throw new Error('precache failed: ' + url);
  return cache.put(request, res);
}

/** Tells every open page how far an install is. */
async function tell(have, total) {
  const pages = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  for (const p of pages) p.postMessage({ type: 'installing', have, total });
}

async function precache() {
  const first = !self.registration.active;
  const urls = first ? PRECACHE : [...PRECACHE, ...LATER.map((l) => l[0])];
  const cache = await caches.open(CACHE);
  let have = 0;
  // Every file is tried before a failure ends the install, so the next try has less to do.
  const done = await Promise.allSettled(
    urls.map(async (url) => {
      await keep(cache, url);
      have += 1;
      if (!first) void tell(have, urls.length).catch(() => undefined);
    }),
  );
  const bad = done.find((d) => d.status === 'rejected');
  if (bad) throw bad.reason;
}

/** Keeps the next file of LATER that is missing. Says how much of it is here, in bytes. */
async function fillOne() {
  const cache = await caches.open(CACHE);
  let have = 0;
  let total = 0;
  let next = null;
  for (const [url, bytes] of LATER) {
    total += bytes;
    if (await held(cache, url)) have += bytes;
    else next = next || [url, bytes];
  }
  if (next) {
    await keep(cache, next[0]);
    have += next[1];
  }
  return { have, total };
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('pow-') && k !== CACHE && k !== WORLD)
            .map((k) => caches.delete(k)),
        ),
      ),
  );
});

/** A fetch that asks again past the HTTP cache when the page came back in place of the file. */
async function fetchFile(request) {
  const res = await fetch(request);
  return isFallback(res) ? fetch(request, { cache: 'reload' }) : res;
}

/** The cached answer for a file, or a fetch that is kept when `keep` is set. */
async function cacheFirst(request, name, keep) {
  const cache = await caches.open(name);
  const hit = await cache.match(request, ANY);
  if (hit && !isFallback(hit)) return hit;
  if (hit) await cache.delete(request, ANY);
  const res = await fetchFile(request);
  if (keep && res.ok && !isFallback(res)) await cache.put(request, res.clone());
  return res;
}

/** Drops cached chunk files of a region that its fresh manifest no longer names. */
async function pruneWorld(cache, region, manifest) {
  const keep = new Set(manifest.files.map((f) => `/world/${region}/${f.file}?h=${f.hash}`));
  keep.add(`/world/${region}/manifest.json`);
  for (const req of await cache.keys()) {
    const u = new URL(req.url);
    if (u.pathname.startsWith(`/world/${region}/`) && !keep.has(u.pathname + u.search))
      await cache.delete(req, ANY);
  }
}

/** A region manifest: the network when it answers, the kept copy when it does not. */
async function worldManifest(request) {
  const cache = await caches.open(WORLD);
  try {
    const res = await fetchFile(request);
    // Mid-deploy the page can stand in for the manifest: the kept copy is the better answer.
    if (isFallback(res)) return (await cache.match(request, ANY)) || res;
    if (res.ok) {
      const copy = res.clone();
      await cache.put(request, copy.clone());
      try {
        const m = await copy.json();
        await pruneWorld(cache, new URL(request.url).pathname.split('/')[2], m);
      } catch {
        // A manifest that does not parse is the game's problem, not the cache's.
      }
    }
    return res;
  } catch (e) {
    const hit = await cache.match(request, ANY);
    if (hit) return hit;
    throw e;
  }
}

/** The shell for any page load, so the game opens with no connection. */
async function shell(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(SHELL, ANY);
  if (hit) return hit;
  return fetch(request);
}

/** Decides how a request is answered. Returns null to leave it to the network untouched. */
function route(request) {
  if (request.method !== 'GET') return null;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return null;
  if (url.pathname.startsWith('/api/')) return null;
  if (url.pathname === '/sw.js') return null;
  if (request.mode === 'navigate') return shell(request);
  if (url.pathname.startsWith('/world/'))
    return url.pathname.endsWith('/manifest.json')
      ? worldManifest(request)
      : cacheFirst(request, WORLD, true);
  return cacheFirst(request, CACHE, url.pathname.startsWith('/assets/'));
}

// The one way a waiting version starts early: the player asks in System ("Update now"), after the
// game has saved. Nothing else calls skipWaiting, and nothing claims clients: the page reloads
// itself when the new worker takes control.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'skip-waiting') self.skipWaiting();
  // One file to a message, so no single event runs long enough for the browser to stop it.
  if (event.data && event.data.type === 'fill') {
    const port = event.ports[0];
    event.waitUntil(
      fillOne().then(
        (r) => port.postMessage(r),
        () => port.postMessage(null),
      ),
    );
  }
});

self.addEventListener('fetch', (event) => {
  const answer = route(event.request);
  if (answer) event.respondWith(answer);
});
