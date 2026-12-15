import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';

/*
 * Whisperwood's places of interest (POW-M8-03C3, regions/02-whisperwood section 12): small stamps
 * the region spec drops on the map, built from the tiles the region already draws. They are scenery
 * and the lay of the ground. Each stamp's open middle is where its point of interest stands
 * (`WW_POI_STAMP_AT`). Nothing here is solid but what is drawn as an object.
 */

/** A moss shrine: a white stone on a mossy floor, a root knot behind it. */
function shrine(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.rect(1, 1, 3, 3, Terrain.Dirt);
  b.object(2, 0, 'tile.root_knot');
  b.object(1, 1, 'tile.white_stone');
  b.object(3, 1, 'tile.white_stone');
  for (const [x, y] of [
    [0, 2],
    [4, 2],
    [1, 4],
    [3, 4],
  ] as const)
    b.detail(x, y, (x + y) % 2 ? 'tile.moss_0' : 'tile.moss_1');
  return b.toStamp('ww_poi_shrine');
}

/** A glade of hung lights: lantern posts in a ring round a clearing. */
function chimes(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.rect(1, 1, 5, 5, Terrain.Dirt);
  for (const [x, y] of [
    [3, 0],
    [0, 3],
    [6, 3],
    [3, 6],
    [1, 1],
    [5, 5],
  ] as const)
    b.object(x, y, 'tile.lantern_post');
  b.detail(2, 4, 'tile.flower_white_0');
  b.detail(4, 2, 'tile.flower_violet_0');
  return b.toStamp('ww_poi_chimes');
}

/** A standing stone among ferns. */
function stone(): StampV2 {
  const b = new StampBuilder(5, 5);
  b.object(2, 1, 'tile.white_stone');
  for (const [x, y] of [
    [0, 0],
    [4, 0],
    [0, 4],
    [4, 4],
    [1, 2],
  ] as const)
    b.detail(x, y, x === 1 ? 'tile.fern_1' : 'tile.fern_0');
  b.detail(3, 3, 'tile.flower_white_0');
  return b.toStamp('ww_poi_stone');
}

/** A spring: a small pool edged with white stones and reeds. */
function spring(): StampV2 {
  const b = new StampBuilder(6, 6);
  b.rect(1, 0, 4, 3, Terrain.Water);
  b.object(0, 1, 'tile.white_stone');
  b.object(5, 1, 'tile.white_stone');
  b.object(0, 2, 'tile.reeds_0');
  b.object(5, 2, 'tile.reeds_1');
  b.detail(2, 4, 'tile.moss_0');
  return b.toStamp('ww_poi_spring');
}

/** A fallen giant: a trunk across the way, hollow in the middle so a person walks through. */
function fallenGiant(): StampV2 {
  const b = new StampBuilder(11, 5);
  for (let x = 0; x < 11; x++) if (x !== 5) b.object(x, 1, 'tile.bole_bark');
  b.object(5, 1, 'tile.root_arch');
  b.object(0, 0, 'tile.root_knot');
  b.object(10, 2, 'tile.root_knot');
  for (const x of [2, 7, 9]) b.detail(x, 3, 'tile.moss_1');
  return b.toStamp('ww_poi_fallen_giant');
}

/** A broken bridge: the near end of a plank bridge and its posts, the rest gone. */
function brokenBridge(): StampV2 {
  const b = new StampBuilder(6, 4);
  b.rect(1, 1, 4, 2, Terrain.Planks);
  b.object(0, 0, 'tile.fence_post');
  b.object(5, 0, 'tile.fence_post');
  b.object(0, 3, 'tile.fence_post');
  b.object(4, 3, 'tile.board');
  return b.toStamp('ww_poi_broken_bridge');
}

/** An abandoned camp: a cold lantern post, crates and a log pile. */
function camp(): StampV2 {
  const b = new StampBuilder(7, 5);
  b.rect(1, 1, 5, 3, Terrain.Dirt);
  b.object(3, 1, 'tile.lantern_post');
  b.object(1, 1, 'tile.crate');
  b.object(5, 3, 'tile.log_pile');
  b.object(0, 4, 'tile.stump');
  b.object(6, 0, 'tile.fern_1');
  return b.toStamp('ww_poi_camp');
}

/** A hermit's stump: a broad stump for a seat, moss and a sign. */
function stump(): StampV2 {
  const b = new StampBuilder(5, 4);
  b.object(2, 0, 'tile.stump');
  b.object(4, 1, 'tile.sign_post');
  b.detail(0, 1, 'tile.moss_1');
  b.detail(1, 3, 'tile.moss_0');
  b.detail(3, 3, 'tile.flower_ochre_0');
  return b.toStamp('ww_poi_stump');
}

/**
 * A woodcarver's yard: logs and a bench out front, and his workshop behind a fence. The gap in the
 * fence is where the region spec hangs his door (`WW_CARVER_DOOR`), shut till he is brought a
 * carving.
 */
function carver(): StampV2 {
  const b = new StampBuilder(9, 8);
  b.rect(0, 0, 9, 3, Terrain.Dirt);
  b.object(0, 0, 'tile.log_pile');
  b.object(2, 0, 'tile.stump');
  b.object(4, 0, 'tile.board');
  b.object(8, 1, 'tile.log_pile');
  // The workshop: a fenced plot, its one way in at the top.
  b.fence(1, 3, 7, 3, [3]);
  b.fence(1, 7, 7, 7);
  b.fence(1, 3, 1, 7);
  b.fence(7, 3, 7, 7);
  b.rect(2, 4, 5, 3, Terrain.Planks);
  b.object(2, 4, 'tile.log_pile');
  b.object(6, 6, 'tile.crate');
  return b.toStamp('ww_poi_carver');
}

/** The woodcarver's door and what is behind it, in the carver stamp's own tiles. */
export const WW_CARVER_PARTS = {
  door: { x: 4, y: 3 },
  chest: { x: 5, y: 5 },
  fragment: { x: 3, y: 6 },
} as const;

/** A ring of white stones, standing on bare ground. */
function ring(): StampV2 {
  const b = new StampBuilder(9, 9);
  b.rect(1, 1, 7, 7, Terrain.Dirt);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    b.object(4 + Math.round(Math.cos(a) * 3), 4 + Math.round(Math.sin(a) * 3), 'tile.white_stone');
  }
  return b.toStamp('ww_poi_ring');
}

/** A gate of roots: an arch the roots make, with root walls either side. */
function rootGate(): StampV2 {
  const b = new StampBuilder(7, 4);
  b.object(3, 1, 'tile.root_arch');
  for (const x of [0, 1, 2, 4, 5, 6]) b.object(x, 1, 'tile.root_h');
  b.object(0, 0, 'tile.root_knot');
  b.object(6, 0, 'tile.root_knot');
  b.detail(3, 3, 'tile.moss_1');
  return b.toStamp('ww_poi_root_gate');
}

/** A path of lights: a line of lantern posts along a dirt path. */
function lightPath(): StampV2 {
  const b = new StampBuilder(10, 4);
  b.rect(0, 1, 10, 2, Terrain.Dirt);
  for (const x of [0, 3, 6, 9]) b.object(x, 0, 'tile.lantern_post');
  for (const x of [1, 5, 8]) b.detail(x, 3, 'tile.fern_0');
  return b.toStamp('ww_poi_light_path');
}

/** A log bridge: two logs over a ditch, posts at the ends. */
function logBridge(): StampV2 {
  const b = new StampBuilder(7, 4);
  b.rect(1, 1, 5, 2, Terrain.Planks);
  b.object(0, 0, 'tile.reed_pole');
  b.object(6, 0, 'tile.reed_pole');
  b.object(0, 3, 'tile.log_pile');
  b.object(6, 3, 'tile.reeds_0');
  return b.toStamp('ww_poi_log_bridge');
}

/** A ring of mushrooms round a stump, like the face of a clock. */
function mushroomClock(): StampV2 {
  const b = new StampBuilder(7, 7);
  b.object(3, 3, 'tile.stump');
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    b.detail(3 + Math.round(Math.cos(a) * 3), 3 + Math.round(Math.sin(a) * 3), 'tile.moss_1');
  }
  return b.toStamp('ww_poi_mushroom_clock');
}

/** A tree with a door, and nothing behind it. */
function doorTree(): StampV2 {
  const b = new StampBuilder(5, 4);
  b.object(1, 0, 'tile.bole_bark');
  b.object(2, 0, 'tile.wall_bark_door');
  b.object(3, 0, 'tile.bole_bark');
  b.detail(2, 2, 'tile.flower_violet_0');
  b.detail(0, 3, 'tile.fern_0');
  return b.toStamp('ww_poi_door_tree');
}

/** A hanging garden: racks hung with whatever catches the light. */
function bottleGarden(): StampV2 {
  const b = new StampBuilder(7, 5);
  b.object(1, 0, 'tile.drying_rack');
  b.object(3, 0, 'tile.drying_rack');
  b.object(5, 0, 'tile.drying_rack');
  b.object(0, 3, 'tile.barrel');
  for (const x of [2, 4, 6]) b.detail(x, 3, x % 4 ? 'tile.flower_rose_0' : 'tile.flower_white_0');
  return b.toStamp('ww_poi_bottle_garden');
}

/** A stump cut all over with names, and a sign. */
function namesStump(): StampV2 {
  const b = new StampBuilder(5, 4);
  b.object(2, 1, 'tile.stump');
  b.object(0, 0, 'tile.sign_post');
  b.detail(4, 2, 'tile.moss_0');
  b.detail(1, 3, 'tile.flower_white_0');
  return b.toStamp('ww_poi_names_stump');
}

/** A clearing in the ferns. Something watches from the edge. */
function ferns(): StampV2 {
  const b = new StampBuilder(7, 5);
  for (const [x, y] of [
    [0, 0],
    [2, 0],
    [5, 0],
    [6, 2],
    [0, 3],
    [6, 4],
    [3, 4],
  ] as const)
    b.detail(x, y, (x + y) % 2 ? 'tile.fern_1' : 'tile.fern_0');
  b.object(1, 1, 'tile.bush_green_0');
  return b.toStamp('ww_poi_ferns');
}

export const WW_POI_STAMPS: StampV2[] = [
  shrine(),
  chimes(),
  stone(),
  spring(),
  fallenGiant(),
  brokenBridge(),
  camp(),
  stump(),
  carver(),
  ring(),
  rootGate(),
  lightPath(),
  logBridge(),
  mushroomClock(),
  doorTree(),
  bottleGarden(),
  namesStump(),
  ferns(),
];

/** Where in each stamp its point of interest stands: an open tile. */
export const WW_POI_STAMP_AT: Readonly<Record<string, { x: number; y: number }>> = {
  ww_poi_shrine: { x: 2, y: 2 },
  ww_poi_chimes: { x: 3, y: 3 },
  ww_poi_stone: { x: 2, y: 3 },
  ww_poi_spring: { x: 2, y: 4 },
  ww_poi_fallen_giant: { x: 5, y: 3 },
  ww_poi_broken_bridge: { x: 2, y: 2 },
  ww_poi_camp: { x: 3, y: 2 },
  ww_poi_stump: { x: 2, y: 2 },
  ww_poi_carver: { x: 3, y: 2 },
  ww_poi_ring: { x: 4, y: 4 },
  ww_poi_root_gate: { x: 3, y: 2 },
  ww_poi_light_path: { x: 4, y: 2 },
  ww_poi_log_bridge: { x: 3, y: 2 },
  ww_poi_mushroom_clock: { x: 3, y: 5 },
  ww_poi_door_tree: { x: 2, y: 2 },
  ww_poi_bottle_garden: { x: 3, y: 2 },
  ww_poi_names_stump: { x: 2, y: 3 },
  ww_poi_ferns: { x: 3, y: 2 },
  poi_vista: { x: 2, y: 2 },
  poi_beached_boat: { x: 4, y: 2 },
  poi_beekeeper: { x: 4, y: 4 },
  poi_travelers_camp: { x: 3, y: 1 },
};
