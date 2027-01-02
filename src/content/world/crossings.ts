/**
 * The ways between regions (POW-M8-10 part A, design/02 Travel). Each region is its own map, so a
 * route end is a crossing: walking onto it moves the world to the other region, where the avatar
 * stands at the matching arrival point. Every crossing has one back, a few tiles from where its
 * partner lands, so arriving never steps straight back out.
 *
 * No crossing is ever shut (POW-M8-36, owner 2026-12-25): whoever stands at one goes on. What guards
 * a way is on the land before it, so nobody arrives somewhere they can't walk back from.
 */
import type { FixtureDef } from './fixtures';
import {
  CROWN_JUMP,
  SHAFT_FLAG,
  SHAFT_STAIR,
  UNDERCROFT,
  UNDERCROFT_STAIRS,
} from './undercroftStairs';
import { UNDERCROFT as UC } from '../balance/undercroft';
import { UNWRITTEN } from './unwritten/region';
import { FAR_WAYS, farLanding } from './unwritten/ways';

/**
 * What a harder way beside an open one asks for: an ox at the ford, or the wind (`sim/desert`), and the
 * Crown's: hands for the long climb, eyes for the sealed gate, arms for the rope line, a pick for the
 * tunnel, the back of the iron door, and the glide down (`sim/crownWays`).
 */
export type WayNeeds = 'ford' | 'glide' | 'climb' | 'read' | 'rope' | 'tunnel' | 'iron' | 'soar';

export interface Crossing {
  /** The fixture kind. Unique: one fixture per crossing. */
  kind: string;
  /** Where it stands: a region and a tile of it. */
  region: string;
  x: number;
  y: number;
  /** Where it leads: a region and the tile the avatar arrives on. */
  to: { region: string; x: number; y: number };
  /** Shut unless the avatar has what the way asks for (POW-M9-06, `sim/desert`). */
  needs?: WayNeeds;
  /** How it is drawn, when the ground does not show it, and what else it is (POW-M9-09). */
  look?: Pick<FixtureDef, 'sprite' | 'flat' | 'present' | 'fall'>;
}

/** Each land's stair is cut into its own ground (POW-M12-37). */
const stairIn = (region: string) => ({ sprite: `prop.uc_stair_${region}`, flat: true }) as const;

/**
 * The land's ends of the ways down to the Undercroft (POW-M9-09). Their other ends stand in its own rooms
 * (`dungeons/cellars`, `dungeons/shaftHall`), as do Dawnmeadow's stair's, in the Inn Cellar (`minis`, m1).
 */
const DOWN: readonly Crossing[] = [
  ...UNDERCROFT_STAIRS.filter((s) => s.region !== 'dawnmeadow').map((s) => ({
    kind: `fixture.cross_uc_${s.region}_${s.region}`,
    region: s.region,
    ...s.at,
    to: { region: UNDERCROFT, ...s.down },
    look: stairIn(s.region),
  })),
  // The lift shaft's own stair, by Hearthford's square, once a lift runs.
  {
    kind: 'fixture.cross_uc_shaft_dawnmeadow',
    region: 'dawnmeadow',
    ...SHAFT_STAIR.up,
    to: { region: UNDERCROFT, ...SHAFT_STAIR.down },
    look: { ...stairIn('dawnmeadow'), present: { from: SHAFT_FLAG } },
  },
  // A plank off the edge of the palace's island. It is a long way down, and there is no way back up it.
  {
    kind: 'fixture.cross_uc_jump_crown',
    region: 'crown',
    ...CROWN_JUMP.at,
    to: { region: UNDERCROFT, ...CROWN_JUMP.down },
    look: { sprite: 'prop.uc_ledge', flat: true, fall: UC.fallPct },
  },
];

/** A pair of crossings: `a` leads to `b`'s landing, `b` back to `a`'s. */
function pair(
  id: string,
  a: { region: string; x: number; y: number; land: { x: number; y: number } },
  b: { region: string; x: number; y: number; land: { x: number; y: number } },
  gate: Pick<Crossing, 'needs'> & { both?: true } = {},
): Crossing[] {
  const { both, ...ask } = gate;
  return [
    {
      kind: `fixture.cross_${id}_${a.region}`,
      region: a.region,
      x: a.x,
      y: a.y,
      to: { region: b.region, ...b.land },
      ...ask,
    },
    {
      kind: `fixture.cross_${id}_${b.region}`,
      region: b.region,
      x: b.x,
      y: b.y,
      to: { region: a.region, ...a.land },
      ...(both ? ask : {}),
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
 * The two plain roads into the Crown (POW-M9-08, owner December 25, 2026): the caravan ledge from the
 * Glass Desert, round the foot of the Mirror Stair, and the mule track from Frostspine, round the
 * shoulder of the Pilgrims' Way. Open to anybody on foot, both ways, from the first day.
 */
export const LEDGE_ROAD = {
  glass_desert: { x: 383, y: 176, land: { x: 380, y: 176 } },
  crown: { x: 0, y: 304, land: { x: 3, y: 304 } },
} as const;
export const MULE_ROAD = {
  frostspine: { x: 0, y: 272, land: { x: 3, y: 272 } },
  crown: { x: 383, y: 240, land: { x: 380, y: 240 } },
} as const;

/**
 * The four ways out of the Continent (POW-M11-02), each a road's width off its edge, and back from the
 * landing on the far side (POW-M11-04): open to anybody on foot, both ways, from the first day.
 */
export const farRoads = (): Crossing[] =>
  FAR_WAYS.flatMap((w) => {
    const out = farLanding(w);
    const inland = (at: { x: number; y: number }, n: number): { x: number; y: number } => ({
      x: at.x + w.dir.x * n,
      y: at.y + w.dir.y * n,
    });
    return road(
      `far_${w.id}`,
      { region: w.from.region, ...w.at, land: inland(w.at, -3) },
      { region: UNWRITTEN, ...out, land: inland(out, 3) },
    );
  });

/**
 * The ways of the M8 ticket's table, and since M9 Sunken Mire's three, two of
 * Frostspine's and those of the Glass Desert. Five more start inside a dungeon, so they are not listed
 * here: Thornwall Pass and the badger tunnels
 * (`dungeons/west`), Saltreach's salt mine drift in the back of the Old Salt Mine's last hall
 * (`saltreachMinis`, sm3), Frostspine's deep rail in Number Nine's sealed level (`numberNine`, n8), and the
 * Weir's old culvert (`weir`, w7). The boat's way out
 * of Saltreach's west sea is POW-M8-10's boat crossing (`content/boats`).
 */
export const CROSSINGS: readonly Crossing[] = [
  ...farRoads(),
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
  // The Wyrmstair's top, and Ironvale's A1. From Saltreach the yard before it opens when Old Coil
  // falls. Whoever comes down from Ironvale before that can only go back up.
  ...pair(
    'wyrmstair',
    { region: 'saltreach', x: 210, y: 4, land: { x: 210, y: 7 } },
    { region: 'ironvale', x: 208, y: 371, land: { x: 208, y: 368 } },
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
  // The top of Ironvale's ice chimney, open to everyone (POW-M8-36), and A2, the hole it comes out by.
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
  // The Crown (POW-M9-08, regions/08 "Ways in and out"). The tops of the Mirror Stair and the Pilgrims'
  // Way are in their dungeons (`mirrorStair`, m7, and `pilgrimsWay`, p7).
  ...road(
    'ledge_road',
    { region: 'glass_desert', ...LEDGE_ROAD.glass_desert },
    { region: 'crown', ...LEDGE_ROAD.crown },
  ),
  ...road(
    'mule_road',
    { region: 'frostspine', ...MULE_ROAD.frostspine },
    { region: 'crown', ...MULE_ROAD.crown },
  ),
  // Up the shade cliffs by hand, and the gate that opens to whoever can read it: both in the Mirror
  // Stair's yard.
  ...pair(
    'shade_climb',
    { region: 'glass_desert', x: 356, y: 135, land: { x: 356, y: 139 } },
    { region: 'crown', x: 43, y: 236, land: { x: 43, y: 239 } },
    { needs: 'climb' },
  ),
  ...pair(
    'read_gate',
    { region: 'glass_desert', x: 377, y: 139, land: { x: 377, y: 142 } },
    { region: 'crown', x: 43, y: 272, land: { x: 43, y: 275 } },
    { needs: 'read' },
  ),
  // The old rope line, from its stub over the Pilgrims' Way, and the hermits' tunnel by the mule track.
  ...pair(
    'rope_line',
    { region: 'frostspine', x: 27, y: 167, land: { x: 28, y: 172 } },
    { region: 'crown', x: 337, y: 66, land: { x: 337, y: 69 } },
    { needs: 'rope' },
  ),
  ...pair(
    'hermits_tunnel',
    { region: 'frostspine', x: 47, y: 250, land: { x: 47, y: 253 } },
    { region: 'crown', x: 341, y: 176, land: { x: 341, y: 179 } },
    { needs: 'tunnel' },
  ),
  // The back of Ironvale's iron door. Its handle is on this side.
  ...pair(
    'iron_door',
    { region: 'ironvale', x: 25, y: 184, land: { x: 26, y: 186 } },
    { region: 'crown', x: 380, y: 331, land: { x: 380, y: 335 } },
    { needs: 'iron', both: true },
  ),
  ...DOWN,
];

/** A crossing as a fixture: a portal with nothing to draw, whose way leads out of the region. */
export const crossingFixture = (c: Crossing): FixtureDef => ({
  kind: c.kind,
  type: 'portal',
  cross: { ...c.to },
  ...(c.needs ? { crossNeeds: c.needs } : {}),
  ...c.look,
});

/** The crossings that stand in a region, as placements. */
export const crossingsIn = (region: string): { kind: string; x: number; y: number }[] =>
  CROSSINGS.filter((c) => c.region === region).map((c) => ({ kind: c.kind, x: c.x, y: c.y }));
