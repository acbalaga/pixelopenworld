import { SEA } from '../balance/sea';

/**
 * Where the sea is deep, where it is rough and what lies in it (POW-M8-05 part C). Plain data the
 * client may import: it repeats Saltreach's region spec (a unit test holds the two together),
 * because the client must not load a region spec.
 */
export type SeaZone = 'coastal' | 'open';

/**
 * Saltreach's chunk sketch as sea zones, one letter a chunk: `.` land, `c` coastal (within two
 * chunks of land), `o` open. Every Shallows tile is coastal whatever its chunk says.
 */
export const SEA_CHUNKS: Readonly<Record<string, readonly string[]>> = {
  saltreach: [
    '............',
    '..........cc',
    '.........ccc',
    '.........ccc',
    '........cc.c',
    '........cccc',
    '.......cc.cc',
    '.......ccccc',
    'c..ccccc.ccc',
    'ccccccccccco',
    'cccccoccccco',
    'oooooooooooo',
  ],
};

/** The zone of a chunk of a region, or null for land and for a region with no sea. */
export function seaZoneOfChunk(region: string, cx: number, cy: number): SeaZone | null {
  const c = SEA_CHUNKS[region]?.[cy]?.[cx];
  return c === 'c' ? 'coastal' : c === 'o' ? 'open' : null;
}

export type HazardKind = 'rock' | 'reef';

/** A hazard in the water. A reef with a `band` is awash, and sailable, while the tide is at band * 10. */
export interface Hazard {
  x: number;
  y: number;
  kind: HazardKind;
  band?: number;
}

const rocks = (list: readonly (readonly [number, number])[]): Hazard[] =>
  list.map(([x, y]) => ({ x, y, kind: 'rock' as const }));

/**
 * The Twins' channel (regions/03 section 13): a reef across the mouth of the cove between the two
 * islets, a low barrier at low water and awash, so sailable, from tide height 60.
 */
const CHANNEL_REEF: Hazard[] = [336, 337, 338].map((x) => ({
  x,
  y: 140,
  kind: 'reef' as const,
  band: 6,
}));

export const HAZARDS: Readonly<Record<string, readonly Hazard[]>> = {
  saltreach: [
    // Rocks off the Shrieking Stacks, in the surf (`SEA.surf`).
    ...rocks([
      [298, 98],
      [300, 103],
      [297, 108],
      [301, 112],
      [298, 117],
      [302, 122],
    ]),
    // Rocks and a low reef round Wreck Isle and Gannet Rock.
    ...rocks([
      [322, 198],
      [327, 205],
      [324, 211],
      [286, 205],
      [283, 211],
      [286, 268],
      [293, 274],
    ]),
    ...CHANNEL_REEF,
  ],
};

const KEYS = new Map<string, Map<number, Hazard>>();

/** The hazard on a tile of a region, if any. */
export function hazardAt(region: string, tx: number, ty: number): Hazard | undefined {
  let m = KEYS.get(region);
  if (!m) {
    m = new Map((HAZARDS[region] ?? []).map((h) => [h.y * 4096 + h.x, h]));
    KEYS.set(region, m);
  }
  return m.get(ty * 4096 + tx);
}

/** True while a hazard stops a boat: a rock always, a reef unless the tide has covered it. */
export function hazardBlocks(h: Hazard, tideHeight: number): boolean {
  if (h.kind === 'rock') return true;
  return !(h.band !== undefined && tideHeight >= h.band * 10);
}

/** True when the surf box of a region holds the tile. */
export const inSurf = (tx: number, ty: number): boolean =>
  tx >= SEA.surf.box.x &&
  ty >= SEA.surf.box.y &&
  tx < SEA.surf.box.x + SEA.surf.box.w &&
  ty < SEA.surf.box.y + SEA.surf.box.h;

/** A fishing shoal: a `node.fishing_sea` on a sea tile, in region tiles. */
export interface Shoal {
  x: number;
  y: number;
}

/**
 * The shoals (POW-M8-05 part C): twelve or more, coastal and open. The region spec places them. A
 * shoal is fished from the deck of a boat, a pier or the shore within reach of it.
 */
export const SHOALS: Readonly<Record<string, readonly Shoal[]>> = {
  saltreach: [
    // Off the harbor and the piers, in reach of the pier heads.
    { x: 251, y: 144 },
    { x: 251, y: 134 },
    { x: 288, y: 112 },
    // The coast east and north of the Stacks, and round the Twins.
    { x: 300, y: 76 },
    { x: 310, y: 124 },
    { x: 296, y: 150 },
    { x: 358, y: 150 },
    // Wreck Isle and Gannet Rock.
    { x: 326, y: 214 },
    { x: 290, y: 232 },
    { x: 262, y: 262 },
    // The south shore.
    { x: 130, y: 285 },
    { x: 200, y: 283 },
    // The open sea.
    { x: 250, y: 330 },
    { x: 330, y: 320 },
    { x: 170, y: 345 },
    { x: 90, y: 340 },
  ],
};

export interface SeaSpawn {
  kind: string;
  x: number;
  y: number;
}

/** Where the sea's creatures are placed. No hostile one is within `SEA.hostileClear` tiles of a dock or landing. */
export const SEA_SPAWNS: Readonly<Record<string, readonly SeaSpawn[]>> = {
  saltreach: [
    // Reef Eels lie by the rocks.
    { kind: 'spawner.sr_reef_eel', x: 299, y: 106 },
    { kind: 'spawner.sr_reef_eel', x: 325, y: 201 },
    { kind: 'spawner.sr_reef_eel', x: 290, y: 272 },
    // Jellyfloats drift in the shallows.
    { kind: 'spawner.sr_jellyfloat', x: 262, y: 131 },
    { kind: 'spawner.sr_jellyfloat', x: 322, y: 132 },
    { kind: 'spawner.sr_jellyfloat', x: 330, y: 158 },
    // The shark and the Coilback keep to the open sea.
    { kind: 'spawner.sr_reef_shark', x: 200, y: 345 },
    { kind: 'spawner.sr_reef_shark', x: 310, y: 340 },
    { kind: 'spawner.sr_coilback', x: 255, y: 355 },
  ],
};
