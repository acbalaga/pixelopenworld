/**
 * The baked atlas manifest, fetched at runtime (POW-M6-37). It is a 1.3 MB table of every sprite
 * frame that grows with each new sprite, so it ships as a hashed asset the service worker
 * precaches, never inside the boot JS. It is read once and shared.
 */
import manifestUrl from '../../baked/manifest.json?url';

let pending: Promise<unknown> | null = null;

export function loadBakedManifest<T>(fetcher: typeof fetch = fetch): Promise<T> {
  pending ??= fetcher(manifestUrl).then((r) => {
    if (!r.ok) throw new Error(`baked manifest: HTTP ${r.status}`);
    return r.json();
  });
  // A failed read is not kept, so the next try fetches again.
  pending.catch(() => {
    pending = null;
  });
  return pending as Promise<T>;
}
