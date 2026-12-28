/**
 * Where the things requests send people to find or do stand, for "Show on map" (POW-M8-31). The
 * sites themselves are placed by the region specs from `content/pois`; this only looks them up.
 *
 * A thing the asker cannot place exactly is a search. Its mark is a circle to look in, drawn round
 * a point off the true spot, so there is still something to find (owner decision, 2026-12-24:
 * "area works instead of exact location").
 */
import { FORGE_FLAG } from '../balance/crown';
import {
  IV_REQUEST_FIXTURES,
  IV_REQUEST_FLAGS,
  IV_REQUEST_SITES,
} from '../pois/ironvaleRequestSites';
import { PAGE_SITES, REQUEST_FIXTURES, REQUEST_VIGILS } from '../pois/requestSites';
import { SR_REQUEST_FIXTURES, SR_REQUEST_SITES } from '../pois/saltreachRequestSites';
import {
  SM_REQUEST_FIXTURES,
  SM_REQUEST_SITES,
  SM_SITES,
  SM_WATER_POSTS,
} from '../pois/sunkenMireRequestSites';
import {
  FS_HEARTH_BOWL,
  FS_REQUEST_FIXTURES,
  FS_REQUEST_FLAGS,
  FS_REQUEST_SITES,
  FS_SITES,
  FS_SUMMIT_FIRE,
} from '../pois/frostspineRequestSites';
import { FS_CLOCK, FS_TRIAL_SITES } from '../pois/frostspineTrialSites';
import { CR_REQUEST_FIXTURES, CR_REQUEST_SITES, CR_SITES } from '../pois/crownRequestSites';
import { GD_REQUEST_FIXTURES, GD_REQUEST_SITES, GD_SITES } from '../pois/glassDesertRequestSites';
import { WW_REQUEST_FIXTURES, WW_REQUEST_SITES } from '../pois/whisperwoodRequestSites';
import type { FixtureDef } from './fixtures';
import { ROAD_FLAG, SHAFT_FLAG, STREET_FLAG, UNDERCROFT } from './undercroftStairs';
import { IV_TIMETABLE } from './rails/ironvale';
import { railsOf } from './rails/network';

/** A spot in region tiles. With `r`, a circle that holds the thing somewhere in it. */
export interface RequestSpot {
  id: string;
  region: string;
  x: number;
  y: number;
  r?: number;
}

/** Tiles round the middle of a search's circle, and how far off the true spot the middle sits. */
export const SEARCH_TILES = 18;
const OFF_TILES = 10;

/** What a Mirage asker can name outright. The tracks, the poles and the dune wagon are a search. */
const KNOWN_GD: readonly string[] = [
  GD_SITES.wheel,
  GD_SITES.bed,
  GD_SITES.lamp,
  GD_SITES.marker,
  GD_SITES.gauge,
  GD_SITES.names1,
  GD_SITES.names2,
  GD_SITES.gate,
  GD_SITES.check,
  GD_SITES.table,
];

/** What a hermit can name outright. The ferry marks, the kite posts and all that is below are a search. */
const KNOWN_CR: readonly string[] = [
  CR_SITES.gateLamp,
  CR_SITES.sapling,
  CR_SITES.ledge,
  CR_SITES.kettle,
  CR_SITES.bedding,
  CR_SITES.timber,
  CR_SITES.supper,
  CR_SITES.post,
  CR_SITES.chalk,
];

/** What the asker can place: a named building, a road, or a tree already found. */
const KNOWN: ReadonlySet<string> = new Set([
  'fixture.req_clock',
  'fixture.sr_req_pier_song',
  'fixture.iv_req_inn_song',
  'fixture.ww_req_stave',
  // Sunken Mire: what stands beside the boards, at a camp, or in a room the asker can name.
  SM_SITES.lamp,
  SM_SITES.gauge,
  SM_SITES.stack,
  SM_SITES.gap,
  SM_SITES.mark,
  SM_SITES.records,
  SM_SITES.gate,
  ...SM_WATER_POSTS,
  // Frostspine: a hut, a road brazier, a pen, a ledge or a wall the asker can name.
  FS_SITES.trap,
  FS_SITES.shelf,
  FS_SITES.brazier,
  FS_SITES.beam,
  FS_SITES.comb,
  FS_SITES.view,
  FS_SITES.flag,
  FS_SITES.camp1,
  FS_SITES.camp2,
  FS_SITES.camp3,
  FS_SITES.top,
  FS_SITES.doorName,
  FS_SITES.wall,
  FS_SITES.hut1,
  FS_SITES.hut2,
  FS_SITES.hut3,
  FS_SITES.hut4,
  FS_SUMMIT_FIRE,
  FS_HEARTH_BOWL,
  // The clock posts stand on the way up, in plain sight. The stakes are a search.
  FS_CLOCK,
  // The Glass Desert: a wagon, a lamp, a bed, a well or a wall the asker can name.
  ...KNOWN_GD,
  // The Crown: the western gate, the lodge, the ledge, the forge and Hester's shore.
  ...KNOWN_CR,
]);

/** A fixed direction for each thing, so its circle never moves. */
function turn(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 3600;
  return (h / 3600) * Math.PI * 2;
}
function search(s: { id: string; region: string; x: number; y: number }): RequestSpot {
  if (KNOWN.has(s.id)) return s;
  const a = turn(s.id);
  // Kept off the region's edge, and never so far that the thing falls outside its circle.
  const keep = (v: number): number => Math.min(380, Math.max(4, Math.round(v)));
  return {
    ...s,
    x: keep(s.x + Math.cos(a) * OFF_TILES),
    y: keep(s.y + Math.sin(a) * OFF_TILES),
    r: SEARCH_TILES,
  };
}

const SITES: readonly (readonly [string, readonly { kind: string; x: number; y: number }[]])[] = [
  ['dawnmeadow', REQUEST_VIGILS],
  ['whisperwood', WW_REQUEST_SITES],
  ['saltreach', SR_REQUEST_SITES],
  ['ironvale', IV_REQUEST_SITES],
  ['sunken_mire', SM_REQUEST_SITES],
  ['frostspine', [...FS_REQUEST_SITES, ...FS_TRIAL_SITES]],
  ['glass_desert', GD_REQUEST_SITES],
  ['crown', CR_REQUEST_SITES],
];
const BY_KIND: ReadonlyMap<string, RequestSpot> = new Map(
  SITES.flatMap(([region, list]) =>
    list.map((s) => [s.kind, search({ id: s.kind, region, x: s.x, y: s.y })] as const),
  ),
);
const FIXTURES: readonly FixtureDef[] = [
  ...REQUEST_FIXTURES,
  ...WW_REQUEST_FIXTURES,
  ...SR_REQUEST_FIXTURES,
  ...IV_REQUEST_FIXTURES,
  ...SM_REQUEST_FIXTURES,
  ...FS_REQUEST_FIXTURES,
  ...GD_REQUEST_FIXTURES,
  ...CR_REQUEST_FIXTURES,
];
const BY_FLAG: ReadonlyMap<string, RequestSpot> = new Map(
  FIXTURES.flatMap((f) => {
    const at = BY_KIND.get(f.kind);
    return f.secret?.flag && at ? [[f.secret.flag, at] as const] : [];
  }),
);

/** The spot of a tablet or carving in the open. Undefined for one in a dungeon. */
export const spotOfFixture = (kind: string): RequestSpot | undefined => BY_KIND.get(kind);

/** One spot of a fixture that stands in several (a lamp along the Duckwalk), and its tile. */
export interface SiteSpot extends RequestSpot {
  /** The true tile, as `x,y`: how a `use` step remembers it. */
  tile: string;
}
const EVERY: ReadonlyMap<string, readonly SiteSpot[]> = (() => {
  const out = new Map<string, SiteSpot[]>();
  for (const [region, list] of SITES)
    for (const s of list) {
      const tile = `${s.x},${s.y}`;
      const at = search({ id: s.kind, region, x: s.x, y: s.y });
      out.set(s.kind, [...(out.get(s.kind) ?? []), { ...at, id: `${s.kind}@${tile}`, tile }]);
    }
  return out;
})();
/** Every spot of a kind of site, for a step that uses several of them. */
export const spotsOfFixture = (kind: string): readonly SiteSpot[] => EVERY.get(kind) ?? [];

/** The junction levers of the rail network, for Jory's timetable. */
const levers = (): RequestSpot[] =>
  Object.values(railsOf('ironvale')?.nodes ?? {}).flatMap((n) =>
    n.lever && n.id in IV_TIMETABLE
      ? [{ id: `lever.${n.id}`, region: 'ironvale', x: n.lever.x, y: n.lever.y }]
      : [],
  );

/**
 * What The Lamplighter's Round and the three requests are after, down in the Undercroft (POW-M9-09): the lamp,
 * the lift, the street or the Weigher. From above, it is by the Inn Cellar. Held to the bake by `undercroftLand.test`.
 */
export const BELOW: Readonly<Record<string, { x: number; y: number }>> = {
  'uc.lamp.uc1_lamp_u10': { x: 106, y: 135 },
  'uc.lamp.uc1_lamp_u12': { x: 42, y: 136 },
  [ROAD_FLAG]: { x: 75, y: 135 },
  'uc.lamp.uc2_lamp_t7': { x: 236, y: 71 },
  'uc.lift.2': { x: 243, y: 72 },
  'uc.lamp.uc4_lamp_l6': { x: 232, y: 167 },
  [STREET_FLAG]: { x: 279, y: 149 },
  [SHAFT_FLAG]: { x: 281, y: 151 },
  'uc.lamp.uc6_lamp_m6': { x: 72, y: 264 },
  'uc.lift.6': { x: 83, y: 265 },
  'uc.lamp.uc7_lamp_e6': { x: 106, y: 265 },
  'uc.lift.7': { x: 104, y: 263 },
  'uc.lamp.uc8_lamp_w7': { x: 264, y: 264 },
  'uc.lift.8': { x: 275, y: 265 },
  'uc.lamp.uc9_lamp_c5': { x: 362, y: 233 },
  'uc.lift.9': { x: 360, y: 231 },
  'uc.lamp.uc10_lamp_z7': { x: 78, y: 359 },
  'uc.lift.10': { x: 71, y: 359 },
  'cleared:boss.weigher': { x: 241, y: 268 },
};

/** Where a request's flag is set in the open, if it is set by being or doing something there. */
export function spotsOfFlag(flag: string): readonly RequestSpot[] {
  if (flag === IV_REQUEST_FLAGS.signals) return levers();
  // The carried flame: the fire it is lit at, and the bowl it is for.
  if (flag === FS_REQUEST_FLAGS.hearth)
    return [FS_SUMMIT_FIRE, FS_HEARTH_BOWL].flatMap((k) => BY_KIND.get(k) ?? []);
  // The Crown's cold forge, which says itself what it wants (POW-M9-08).
  if (flag === FORGE_FLAG)
    return [{ id: 'fixture.cr_forge_cold', region: 'crown', x: 192, y: 236 }];
  const under = BELOW[flag];
  if (under)
    return [
      { id: 'way.dungeon.m1', region: 'dawnmeadow', x: 179, y: 215 },
      { id: flag, region: UNDERCROFT, ...under },
    ];
  const at = BY_FLAG.get(flag);
  return at ? [at] : [];
}

/** Flags no fixture or boss sets by name: a song sung at a pool below ground. */
export const FLAG_DUNGEON: Readonly<Record<string, string>> = {
  'flag.feeding_shanty': 'dungeon.wyrmstair',
};

/** Things lying about that a request wants back, with the places its own words name. */
const page = (id: string): RequestSpot => {
  const s = PAGE_SITES.find((p) => p.id === id)!;
  return search({ id: `fixture.page_${id}`, region: 'dawnmeadow', x: s.x, y: s.y });
};
export const LOST_THINGS: Readonly<Record<string, readonly RequestSpot[]>> = {
  'request.pages_wrecks': [page('cart'), page('tower')],
  'request.pages_hermits': [page('barn'), page('camp')],
};

/**
 * Goods that people ask for in a region they do not grow or lie in: the region to look in, for the
 * page to name. Everything else asked for has a source where it is asked.
 */
export const FROM_ELSEWHERE: Readonly<Record<string, string>> = {
  'item.oak_log': 'dawnmeadow',
  'item.ash_log': 'dawnmeadow',
  'item.coal': 'dawnmeadow',
  'item.larch_log': 'ironvale',
  // The last Trials of three skills send a Master to the Crown (POW-M9-10 part C).
  'item.skystone_ore': 'crown',
  'item.crown_truffle': 'crown',
  'item.fish_cloud_trout': 'crown',
};
