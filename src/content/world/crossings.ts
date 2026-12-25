/**
 * The ways between regions (POW-M8-10 part A, design/02 Travel). Each region is its own map, so a
 * route end is a crossing: walking onto it moves the world to the other region, where the avatar
 * stands at the matching arrival point. Every crossing has one back, a few tiles from where its
 * partner lands, so arriving never steps straight back out.
 *
 * A crossing that is still closed (the Wyrmstair's top before Old Coil falls) stays shut and quiet:
 * the yard's own walls and gates say why, as they did before the regions joined.
 */
import type { FixtureDef } from './fixtures';

export interface Crossing {
  /** The fixture kind. Unique: one fixture per crossing. */
  kind: string;
  /** Where it stands: a region and a tile of it. */
  region: string;
  x: number;
  y: number;
  /** Where it leads: a region and the tile the avatar arrives on. */
  to: { region: string; x: number; y: number };
  /** Shut until the journal holds this flag. */
  flagGate?: string;
  /** Shut unless the avatar has what the way asks for (POW-M9-06, `sim/desert`). */
  needs?: 'ford' | 'glide';
}

/** A pair of crossings: `a` leads to `b`'s landing, `b` back to `a`'s. */
function pair(
  id: string,
  a: { region: string; x: number; y: number; land: { x: number; y: number } },
  b: { region: string; x: number; y: number; land: { x: number; y: number } },
  gate: Pick<Crossing, 'flagGate' | 'needs'> = {},
): Crossing[] {
  return [
    {
      kind: `fixture.cross_${id}_${a.region}`,
      region: a.region,
      x: a.x,
      y: a.y,
      to: { region: b.region, ...b.land },
      ...gate,
    },
    {
      kind: `fixture.cross_${id}_${b.region}`,
      region: b.region,
      x: b.x,
      y: b.y,
      to: { region: a.region, ...a.land },
    },
  ];
}

interface RoadEnd {
  region: string;
  x: number;
  y: number;
  land: { x: number; y: number };
}

/**
 * A road that runs off the edge of the map, five tiles wide at its end: a crossing on each, so
 * walking off it anywhere goes on (one crossing answers for one tile). (x, y) is the middle tile. The
 * road runs off east or west unless its landing is north or south of it. Each keeps its side of the
 * road on the far side.
 */
function road(id: string, a: RoadEnd, b: RoadEnd): Crossing[] {
  const lane = (e: RoadEnd, d: number): RoadEnd =>
    e.land.x === e.x
      ? { ...e, x: e.x + d, land: { x: e.land.x + Math.sign(d), y: e.land.y } }
      : { ...e, y: e.y + d, land: { x: e.land.x, y: e.land.y + Math.sign(d) } };
  const lanes = [0, -1, 1, -2, 2];
  return lanes.flatMap((d, i) => pair(i === 0 ? id : `${id}_${i}`, lane(a, d), lane(b, d)));
}

/** Where the wood road leaves Dawnmeadow and comes into Whisperwood (POW-M8-33): its middle tile. */
export const WOOD_ROAD = {
  dawnmeadow: { x: 0, y: 171, land: { x: 3, y: 171 } },
  whisperwood: { x: 383, y: 171, land: { x: 380, y: 171 } },
} as const;

/**
 * The old drove road between Sunken Mire and the Glass Desert, and the salt road between the Desert and
 * Frostspine (POW-M9-06): each open to anybody on foot, both ways, from the first day (owner, December
 * 25, 2026). Their middle tiles.
 */
export const DROVE_ROAD = {
  sunken_mire: { x: 140, y: 0, land: { x: 140, y: 3 } },
  glass_desert: { x: 108, y: 383, land: { x: 108, y: 380 } },
} as const;
export const SALT_ROAD = {
  glass_desert: { x: 246, y: 0, land: { x: 246, y: 3 } },
  frostspine: { x: 0, y: 112, land: { x: 3, y: 112 } },
} as const;

/**
 * The ways of the M8 ticket's table, and since M9 Sunken Mire's three, two of Frostspine's and the Glass Desert's. Dawnmeadow's three older west ways (the wood
 * road aside) all come out in its landing
 * yard on the far west edge (`dungeons/west`): each has its own crossing south of its landing spot,
 * to its own arrival in Whisperwood. Saltreach's salt mine drift is a crossing in the back of the
 * Old Salt Mine's last hall (`saltreachMinis`, sm3), and Frostspine's deep rail one in Number Nine's
 * sealed level (`numberNine`, n8), so they are not listed here. The boat's way out
 * of Saltreach's west sea is POW-M8-10's boat crossing (`content/boats`).
 */
export const CROSSINGS: readonly Crossing[] = [
  // Dawnmeadow's coast road east edge (E) and Saltreach's A1, the coast road's milestone.
  ...pair(
    'coast',
    { region: 'dawnmeadow', x: 383, y: 250, land: { x: 380, y: 250 } },
    { region: 'saltreach', x: 2, y: 176, land: { x: 4, y: 176 } },
  ),
  // The wood road, open to everyone from the first day (POW-M8-33, owner playtest 2026-12-25).
  ...road(
    'wood_road',
    { region: 'dawnmeadow', ...WOOD_ROAD.dawnmeadow },
    { region: 'whisperwood', ...WOOD_ROAD.whisperwood },
  ),
  // The Fernside climb's landing and Whisperwood's A1, the Fern ledge.
  ...pair(
    'climb',
    { region: 'dawnmeadow', x: 10, y: 157, land: { x: 10, y: 153 } },
    { region: 'whisperwood', x: 349, y: 112, land: { x: 346, y: 112 } },
  ),
  // Thornwall Pass's landing (after the Hedge Warden) and A2, the end of the Thornwall road.
  ...pair(
    'pass',
    { region: 'dawnmeadow', x: 14, y: 157, land: { x: 14, y: 153 } },
    { region: 'whisperwood', x: 382, y: 144, land: { x: 380, y: 144 } },
  ),
  // The badger tunnels' landing and A3, the tunnels' mouth.
  ...pair(
    'tunnels',
    { region: 'dawnmeadow', x: 6, y: 157, land: { x: 6, y: 153 } },
    { region: 'whisperwood', x: 382, y: 208, land: { x: 380, y: 208 } },
  ),
  // The Wyrmstair's top: the landing yard past it opens when Old Coil falls. Ironvale's A1.
  ...pair(
    'wyrmstair',
    { region: 'saltreach', x: 210, y: 4, land: { x: 210, y: 7 } },
    { region: 'ironvale', x: 208, y: 371, land: { x: 208, y: 368 } },
    { flagGate: 'cleared:boss.old_coil' },
  ),
  // The goat path's top and Ironvale's A2, the goat path's cairn.
  ...pair(
    'goat_path',
    { region: 'saltreach', x: 251, y: 58, land: { x: 251, y: 60 } },
    { region: 'ironvale', x: 144, y: 344, land: { x: 147, y: 343 } },
  ),
  // Whisperwood's landing yard past the Greywater Causeway, and Sunken Mire's A1, where the stones
  // come out onto the Duckwalk (POW-M9-02, regions/05 sections 5 and 7).
  ...pair(
    'causeway',
    { region: 'whisperwood', x: 2, y: 267, land: { x: 5, y: 267 } },
    { region: 'sunken_mire', x: 381, y: 110, land: { x: 377, y: 110 } },
  ),
  // The last poles of the Reedwalk, and A2 at the other end of them.
  ...pair(
    'reedwalk',
    { region: 'whisperwood', x: 4, y: 279, land: { x: 4, y: 276 } },
    { region: 'sunken_mire', x: 381, y: 144, land: { x: 377, y: 144 } },
  ),
  // The punt off Driftwood Cove's jetty, and A3, the boat landing below Lowlight.
  ...pair(
    'punt',
    { region: 'whisperwood', x: 134, y: 346, land: { x: 137, y: 346 } },
    { region: 'sunken_mire', x: 332, y: 280, land: { x: 332, y: 276 } },
  ),
  // Ironvale's yard past the Highgate, and Frostspine's A1 (POW-M9-04, regions/06 sections 5 and 7).
  ...pair(
    'highgate',
    { region: 'ironvale', x: 175, y: 2, land: { x: 175, y: 6 } },
    { region: 'frostspine', x: 175, y: 383, land: { x: 175, y: 379 } },
  ),
  // The last pitch of Ironvale's ice chimney, and A2, the hole it comes out by.
  ...pair(
    'ice_chimney',
    { region: 'ironvale', x: 185, y: 9, land: { x: 187, y: 13 } },
    { region: 'frostspine', x: 243, y: 380, land: { x: 243, y: 376 } },
  ),
  // The Weir's yard past its back door, and the desert's own yard (POW-M9-06, regions/07 "Ways in").
  ...pair(
    'weir',
    { region: 'sunken_mire', x: 175, y: 4, land: { x: 175, y: 7 } },
    { region: 'glass_desert', x: 175, y: 383, land: { x: 175, y: 379 } },
  ),
  // The drove road and the salt road: nothing to beat and nothing to know, only a long walk.
  ...road(
    'drove_road',
    { region: 'sunken_mire', ...DROVE_ROAD.sunken_mire },
    { region: 'glass_desert', ...DROVE_ROAD.glass_desert },
  ),
  ...road(
    'salt_road',
    { region: 'glass_desert', ...SALT_ROAD.glass_desert },
    { region: 'frostspine', ...SALT_ROAD.frostspine },
  ),
  // The drover's ford: bog too soft for boots, and firm enough for an ox in a dry week.
  ...pair(
    'drovers_ford',
    { region: 'sunken_mire', x: 211, y: 34, land: { x: 211, y: 38 } },
    { region: 'glass_desert', x: 271, y: 352, land: { x: 271, y: 348 } },
    { needs: 'ford' },
  ),
];

/** A crossing as a fixture: a portal with nothing to draw, whose way leads out of the region. */
export const crossingFixture = (c: Crossing): FixtureDef => ({
  kind: c.kind,
  type: 'portal',
  cross: { ...c.to },
  ...(c.flagGate ? { flagGate: c.flagGate } : {}),
  ...(c.needs ? { crossNeeds: c.needs } : {}),
});

/** The crossings that stand in a region, as placements. */
export const crossingsIn = (region: string): { kind: string; x: number; y: number }[] =>
  CROSSINGS.filter((c) => c.region === region).map((c) => ({ kind: c.kind, x: c.x, y: c.y }));
