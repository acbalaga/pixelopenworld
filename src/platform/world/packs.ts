import { hasPack, registerPack, type RegionPack } from '../../content/registry';

/**
 * Region packs load with their region (POW-M8-00). This is the only module in the game that
 * imports a pack, and it does so with a dynamic `import()`, so each pack is a chunk of its own,
 * fetched when the region is first needed and precached by the service worker for offline play.
 * A pack is registered with `content/registry` as soon as it arrives.
 *
 * The slice (the developer and test map) is in dev, test and e2e builds only: `__SLICE_PACK__` is
 * false in a production build, which leaves its import out of the bundle (`tools/check-packs.ts`).
 */

// Named here and not read from `shared/build`: the bundler drops an import only behind the literal.
declare const __SLICE_PACK__: boolean;

type PackModule = { PACK: RegionPack };
export type PackSources = Readonly<Record<string, () => Promise<PackModule>>>;

async function withBounties(pack: Promise<PackModule>): Promise<PackModule> {
  const [p, code] = await Promise.all([pack, import('../bounties')]);
  code.bringBoards();
  return p;
}

const SOURCES: PackSources = {
  dawnmeadow: () => import('../../content/regions/dawnmeadow/pack'),
  whisperwood: () => import('../../content/regions/whisperwood/pack'),
  saltreach: () => import('../../content/regions/saltreach/pack'),
  ironvale: () => import('../../content/regions/ironvale/pack'),
  // Their boards post bounties in the Unwritten (POW-M11-08).
  sunken_mire: () => withBounties(import('../../content/regions/sunken_mire/pack')),
  frostspine: () => withBounties(import('../../content/regions/frostspine/pack')),
  glass_desert: () => withBounties(import('../../content/regions/glass_desert/pack')),
  crown: () => import('../../content/regions/crown/pack'),
  // Its rooms' rules, bosses and view are only for down there, so they come with it (POW-M9-09).
  undercroft: async () => {
    const [pack, code] = await Promise.all([
      import('../../content/regions/undercroft/pack'),
      import('../under'),
    ]);
    code.bringUnder();
    return pack;
  },
  // So do the Unwritten's (POW-M11-02).
  unwritten: async () => {
    const [pack, code] = await Promise.all([
      import('../../content/regions/unwritten/pack'),
      import('../far'),
    ]);
    code.bringFar();
    return pack;
  },
  ...(__SLICE_PACK__ ? { slice: () => import('../../content/regions/slice/pack') } : {}),
};

/**
 * Baked regions that have no content of their own: the baker's fixture (`sample`) and the dev
 * regions (`dev_*`, served by the dev server only). The world runs in them on the content of the
 * packs that are loaded, as it did before packs loaded with their region, so they need no pack.
 */
const CONTENTLESS = /^(sample|dev_[a-z0-9_]+)$/;

/** The regions this build carries a pack for. */
export const PACK_REGIONS: readonly string[] = Object.keys(SOURCES);

/** Loads packs from a set of sources and registers them. One per game; tests make their own. */
export interface PackLoader {
  /** True once the region's pack is registered. A region with no content needs none. */
  ready(region: string): boolean;
  /** True if this build carries a pack for the region. */
  has(region: string): boolean;
  /**
   * Resolves once the region's pack is registered, fetching it if needed. A fetch in flight is
   * shared. A failed fetch rejects and is forgotten, so the next call tries again.
   */
  load(region: string): Promise<void>;
  /** Loads several packs at once. Resolves with the regions whose packs could not be loaded. */
  loadAll(regions: readonly string[]): Promise<string[]>;
}

export function createPackLoader(
  sources: PackSources,
  register: (p: RegionPack) => void = registerPack,
  registered: (region: string) => boolean = hasPack,
): PackLoader {
  const inflight = new Map<string, Promise<void>>();
  // A region's name can come from a save file, so a word every object answers to is not a region.
  const has = (region: string): boolean => Object.hasOwn(sources, region);
  const ready = (region: string): boolean =>
    registered(region) || (CONTENTLESS.test(region) && !has(region));
  const load = (region: string): Promise<void> => {
    if (ready(region)) return Promise.resolve();
    const going = inflight.get(region);
    if (going) return going;
    const source = has(region) ? sources[region] : undefined;
    if (!source) return Promise.reject(new Error(`packs: no pack for region "${region}"`));
    const p = source().then(
      (m) => {
        inflight.delete(region);
        if (m.PACK.region !== region)
          throw new Error(`packs: the pack for "${region}" is region "${m.PACK.region}"`);
        register(m.PACK);
      },
      (e: unknown) => {
        inflight.delete(region);
        throw e instanceof Error ? e : new Error(String(e));
      },
    );
    inflight.set(region, p);
    return p;
  };
  return {
    ready,
    has,
    load,
    async loadAll(regions) {
      const unique = [...new Set(regions)];
      const got = await Promise.allSettled(unique.map(load));
      return unique.filter((_, i) => got[i]!.status === 'rejected');
    },
  };
}

/** The game's pack loader. */
export const packs: PackLoader = createPackLoader(SOURCES);

/**
 * Runs offline settlement once the packs it reads are registered (POW-M8-00). The packs come from
 * the service worker's precache when there is no network. If one cannot be loaded, settlement is
 * not run: `deferred` is called with the regions that are missing, so the game can say so in the
 * System log, and the gap stays unsettled for the next session where the packs load (settlement is
 * keyed to the last settled time, so nothing is guessed and nothing is dropped).
 */
export async function settleWhenPacksLoad<T>(
  loader: PackLoader,
  regions: readonly string[],
  settle: () => T,
  deferred: (missing: readonly string[]) => void,
): Promise<T | null> {
  const missing = await loader.loadAll(regions);
  if (missing.length > 0) {
    deferred(missing);
    return null;
  }
  return settle();
}
