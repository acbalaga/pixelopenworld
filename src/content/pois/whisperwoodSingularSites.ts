import type { FixtureDef } from '../world/fixtures';
import { CHUNKS } from '../world/regions/whisperwood/zones';

/**
 * Where Whisperwood's Singulars happen (POW-M8-10, regions/02-whisperwood section 11). None is
 * posted, hinted or marked. Each is a plain `site` fixture, so using it sends `fixtureUsed`, and
 * the Singular's own predicates decide whether the use counts. Region tiles.
 */
export const WW_FAIRY_RING = 'fixture.ww_fairy_ring';
export const WW_AGARIC_POT = 'fixture.ww_agaric_pot';
export const WW_RIDDLE_STONE = 'fixture.ww_riddle_stone';
export const WW_THIRTEENTH_LANTERN = 'fixture.ww_thirteenth_lantern';
export const WW_FAWN_TRACKS = 'fixture.ww_fawn_tracks';
export const WW_FAWN_GLADE = 'fixture.ww_fawn_glade';

/** Set when the White Fawn is done: the next Moss Deer tamed (or the first one owned) is white. */
export const WHITE_FAWN_FLAG = 'singular.white_fawn.look';

/** The chunks of the old wood and the deep wood (`o`, `w` and `W` in the sketch), as `cx,cy`. */
export const WW_WOOD_CHUNKS: readonly string[] = CHUNKS.flatMap((row, cy) =>
  [...row].flatMap((c, cx) => ('owW'.includes(c) ? [`${cx},${cy}`] : [])),
);

/**
 * What Mother Agaric asks for: one of each thing the wood grows. The design's nine mushrooms are
 * more kinds than the wood has (two), so she asks for nine gifts of the wood instead.
 */
export const AGARIC_GIFTS: readonly string[] = [
  'item.glowcap',
  'item.truffle',
  'item.nightshade',
  'item.silk_cloth',
  'item.wool_tuft',
  'item.seed_pod',
  'item.grub',
  'item.dewmint',
  'item.clay',
];

export const WW_SINGULAR_SITES: readonly { kind: string; x: number; y: number }[] = [
  // A ring of pale caps in the old wood, west of the old yew.
  { kind: WW_FAIRY_RING, x: 132, y: 84 },
  // The pot on Mother Agaric's fire, beside her stump (she stands at 281, 81).
  { kind: WW_AGARIC_POT, x: 283, y: 83 },
  // A stone of the Fog Ring that answers a riddle (the ring's Waystone is at 278, 48).
  { kind: WW_RIDDLE_STONE, x: 278, y: 53 },
  // A lantern no one hung, deep in the wood.
  { kind: WW_THIRTEENTH_LANTERN, x: 250, y: 56 },
  // Small hoofprints in the Eaves, and the glade at the wood's edge they lead to.
  { kind: WW_FAWN_TRACKS, x: 300, y: 181 },
  { kind: WW_FAWN_GLADE, x: 356, y: 248 },
];

export const WW_SINGULAR_FIXTURES: readonly FixtureDef[] = [
  { kind: WW_FAIRY_RING, type: 'site' },
  { kind: WW_AGARIC_POT, type: 'site' },
  { kind: WW_RIDDLE_STONE, type: 'site' },
  // It has a picture: it is a lantern, lit, that nobody hung.
  { kind: WW_THIRTEENTH_LANTERN, type: 'site', sprite: 'prop.guild_lantern', size: 10 },
  { kind: WW_FAWN_TRACKS, type: 'site' },
  { kind: WW_FAWN_GLADE, type: 'site' },
];
