import type { StampV2 } from '../../../sim/world/stamp';
import { onChute, runMid, runRocks, SLED_RUNS, type SledRun } from '../sledRuns';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import { abbeyHouse, fireAt } from './highhearth';
import { each } from './ironvale';

/*
 * Frostspine's smaller stamps (POW-M9-04, regions/06-frostspine sections 2 and 4 to 7): Snowline, Base
 * Camp and Bell Court, the walls to climb and the runs to sled, the summit, the frozen beacon, warm
 * huts, the dungeons' fronts, the arrivals and the far sights. The dungeons behind the fronts come
 * with POW-M9-05, so their doors are shut.
 */

const CLIFF = 'tile.snow_cliff';
const CLIFF_TOP = 'tile.snow_cliff_top';

/** Cliff over a rectangle: a face along its foot, tops above it. */
function cliff(b: StampBuilder, x: number, y: number, w: number, h: number): void {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      b.ground(x + i, y + j, Terrain.Snow);
      b.object(x + i, y + j, j === h - 1 ? CLIFF : CLIFF_TOP);
    }
}

/** A brazier beside the Lantern Road. */
function roadFire(): StampV2 {
  const b = new StampBuilder(1, 1, Terrain.Snow);
  fireAt(b, 0, 0);
  return b.toStamp('fs_brazier');
}

// ---- Walls to climb

/** A stretch of a climbing wall: so many rows of holds, or a resting ledge two deep. */
type Stretch = number | 'ledge';

/**
 * A climbing wall (section 3): three holds wide between shoulders of rock, open snow above and below
 * it, and a ledge with a bedroll between two stretches. No stretch is longer than
 * `FROST.climb.maxStretch`; a test reads the stamps for that.
 */
function climbWall(id: string, parts: readonly Stretch[], ground: number): StampV2 {
  const w = 11;
  const h = parts.reduce<number>((n, p) => n + (p === 'ledge' ? 2 : p), 4);
  const b = new StampBuilder(w, h, Terrain.Snow);
  let y = 2;
  parts.forEach((p, i) => {
    const rows = p === 'ledge' ? 2 : p;
    const open = p === 'ledge' ? [3, 7] : [4, 6];
    for (let j = 0; j < rows; j++)
      for (let x = 0; x < w; x++) {
        if (x >= (open[0] as number) && x <= (open[1] as number)) {
          if (p !== 'ledge') b.ground(x, y + j, ground);
          continue;
        }
        const foot = i === parts.length - 1 && j === rows - 1;
        b.object(x, y + j, foot ? CLIFF : CLIFF_TOP);
      }
    if (p === 'ledge') b.place('fixture.ledge_fire', 3, y).object(3, y, 'tile.brazier');
    y += rows;
  });
  // Flags at the foot and the head, so the way up shows from afar.
  each(b, 'tile.snow_flags', [
    [2, h - 1],
    [8, h - 1],
    [2, 0],
    [8, 0],
  ]);
  return b.toStamp(id);
}

/** The four walls by stamp id, and their heights for the region spec. */
const WALLS: Readonly<Record<string, readonly [readonly Stretch[], number]>> = {
  // The Guides' Wall, north of Highhearth: the first one, and the longest.
  fs_guides_wall: [[5, 'ledge', 6, 'ledge', 5], Terrain.Holds],
  // Up from the Ledgewalk to the east White.
  fs_ledge_wall: [[6, 'ledge', 7], Terrain.Holds],
  // Out of the broken crags to the west White.
  fs_crag_wall: [[7, 'ledge', 6], Terrain.Holds],
  // The Blue Wall, below the beacon: ice, so it asks for spikes.
  fs_blue_wall: [[7, 'ledge', 7], Terrain.IceHolds],
};

// ---- Sled runs

function sledRun(r: SledRun): StampV2 {
  const b = new StampBuilder(r.w, r.h);
  for (let y = 0; y < r.h; y++)
    for (let x = 0; x < r.w; x++) {
      // Nothing beside the chute: where it cuts the cliff, the cliff stands right up to it, so the
      // only way up here is back up the run.
      if (onChute(r, x, y)) b.ground(x, y, Terrain.SledRun);
    }
  for (const p of runRocks(r)) b.object(p.x, p.y, `tile.snow_rock_${(p.x + p.y) & 1}`);
  // Flags at the start and the finish.
  for (const y of [0, r.h - 5])
    for (const s of [-1, 1]) {
      const x = runMid(r, y) + s * (r.half + 1);
      if (x >= 0 && x < r.w) b.object(x, y, 'tile.snow_flags');
    }
  return b.toStamp(`fs_run_${r.id}`);
}

// ---- The three smaller places

export const SNOWLINE_SIZE = { w: 28, h: 24 } as const;
export const SNOWLINE_STONE = { x: 15, y: 13 } as const;

/** Snowline (section 4): a herders' camp of felt tents in the cloud pines, its Waystone by the pens. */
function snowline(): StampV2 {
  const { w, h } = SNOWLINE_SIZE;
  const b = new StampBuilder(w, h, Terrain.Snow);
  // Tents: each blocks the two tiles its picture stands on.
  for (const [x, y] of [
    [5, 5],
    [11, 4],
    [17, 5],
    [4, 12],
  ] as const) {
    b.claim(x - 1, y - 1, 2, 2, `tent ${x},${y}`);
    b.object(x, y, 'tile.felt_tent').object(x - 1, y, 'tile.tent_side');
    b.object(x - 1, y - 1, 'tile.tent_side').object(x, y - 1, 'tile.tent_side');
  }
  b.place('fixture.waystone', SNOWLINE_STONE.x, SNOWLINE_STONE.y);
  b.place('fixture.rest_point', 8, 8);
  fireAt(b, 11, 9);
  fireAt(b, 20, 21);
  // The pens, with hurdles round them and fodder under the snow.
  b.fence(19, 9, 26, 9);
  b.fence(19, 17, 26, 17);
  b.fence(19, 9, 19, 17, [3, 4]);
  b.fence(26, 9, 26, 17);
  each(b, 'tile.fodder', [
    [22, 11],
    [24, 15],
    [15, 18],
  ]);
  each(b, 'tile.pine_logs', [
    [2, 16],
    [3, 17],
    [23, 5],
  ]);
  b.place('fixture.loom', 13, 18);
  b.place('prop.camp_pot', 9, 12);
  b.object(24, 21, 'tile.sign_post')
    .object(7, 20, 'tile.snow_flags')
    .object(8, 20, 'tile.snow_flags');
  return b.toStamp('snowline');
}

export const BASE_CAMP_SIZE = { w: 28, h: 24 } as const;
export const BASE_CAMP_STONE = { x: 18, y: 14 } as const;
/** The flagpole's foot, in stamp tiles. */
export const BASE_CAMP_FLAG = { x: 15, y: 13 } as const;

/** Base Camp (section 4): the Summit Club's hall, tents, and a wall of finishing times. */
function baseCamp(): StampV2 {
  const { w, h } = BASE_CAMP_SIZE;
  const b = new StampBuilder(w, h, Terrain.Snow);
  b.rect(1, 8, 26, 4, Terrain.Court);
  abbeyHouse(b, 2, 2, 14, 6, 6, 'summit club');
  b.object(BASE_CAMP_FLAG.x, BASE_CAMP_FLAG.y, 'tile.summit_flag');
  b.place('fixture.waystone', BASE_CAMP_STONE.x, BASE_CAMP_STONE.y);
  each(b, 'tile.times_board', [
    [17, 7],
    [18, 7],
    [19, 7],
  ]);
  for (const [x, y] of [
    [24, 6],
    [6, 16],
    [11, 18],
  ] as const) {
    b.claim(x - 1, y - 1, 2, 2, `tent ${x},${y}`);
    b.object(x, y, 'tile.felt_tent').object(x - 1, y, 'tile.tent_side');
    b.object(x - 1, y - 1, 'tile.tent_side').object(x, y - 1, 'tile.tent_side');
  }
  b.place('fixture.rest_point', 21, 10);
  fireAt(b, 21, 17);
  fireAt(b, 1, 12);
  b.place('fixture.workbench', 4, 12);
  // The Summit Club's post, by its hall's door (POW-M9-05 part B).
  b.place('fixture.guild_hall_summit', 14, 10);
  each(b, 'tile.sled_rack', [
    [22, 3],
    [20, 3],
  ]);
  b.object(26, 13, 'tile.sign_post').object(2, 20, 'tile.pine_logs').object(3, 20, 'tile.crate');
  return b.toStamp('base_camp');
}

export const BELL_COURT_SIZE = { w: 28, h: 26 } as const;
export const BELL_COURT_STONE = { x: 6, y: 16 } as const;
/** Bell Court's gate, on its west side, where the road comes in. */
export const BELL_COURT_GATE = { lo: 12, hi: 15 } as const;

/** The door of the hall's inner court, in stamp tiles. */
export const INNER_COURT = { x: 24, y: 8 } as const;

/** Bell Court (section 4): the Ninth Bell's hall on the Ledgewalk, round an open duelling yard. */
function bellCourt(): StampV2 {
  const { w, h } = BELL_COURT_SIZE;
  const b = new StampBuilder(w, h, Terrain.Court);
  for (let x = 0; x < w; x++) {
    b.object(x, 0, 'tile.wall_abbey_top').object(x, 1, 'tile.wall_abbey');
    b.object(x, h - 2, 'tile.wall_abbey_top').object(x, h - 1, 'tile.wall_abbey');
  }
  for (let y = 2; y < h - 2; y++) {
    if (y < BELL_COURT_GATE.lo || y > BELL_COURT_GATE.hi) b.object(0, y, 'tile.wall_abbey_top');
    b.object(w - 1, y, 'tile.wall_abbey_top');
  }
  abbeyHouse(b, 7, 3, 14, 6, 6, 'ninth bell hall');
  // The yard: packed snow inside a ring of bells, nine of them.
  b.rect(12, 12, 12, 9, Terrain.Snow);
  each(b, 'tile.bell_rack', [
    [12, 11],
    [15, 11],
    [18, 11],
    [21, 11],
    [24, 14],
    [24, 18],
    [21, 21],
    [17, 21],
    [13, 21],
  ]);
  b.place('fixture.waystone', BELL_COURT_STONE.x, BELL_COURT_STONE.y);
  b.place('fixture.rest_point', 4, 20);
  fireAt(b, 3, 10);
  fireAt(b, 3, 18);
  fireAt(b, 25, 10);
  each(b, 'tile.target_straw', [
    [23, 5],
    [25, 5],
  ]);
  // The Ninth Bell's post, and the inner court behind its hall, shut till the nine bells have been
  // rung or the player is one of them (POW-M9-05 part B).
  b.place('fixture.guild_hall_ninth_bell', 19, 10);
  for (let x = 21; x < w - 1; x++)
    if (x !== INNER_COURT.x) b.object(x, INNER_COURT.y, 'tile.wall_abbey');
  for (let y = 2; y < INNER_COURT.y; y++) b.object(21, y, 'tile.wall_abbey_top');
  b.place('fixture.fs_inner_court_door', INNER_COURT.x, INNER_COURT.y);
  b.place('fixture.fs_inner_court_chest', 24, 3);
  return b.toStamp('bell_court');
}

// ---- The heights

export const SUMMIT_SIZE = { w: 25, h: 26 } as const;
/** The top of the mountain, in stamp tiles. */
export const SUMMIT_FLAG = { x: 12, y: 7 } as const;

/** The summit: a cap of rock and ice with one climb up its south face, and a flag on top. */
function summit(): StampV2 {
  const { w, h } = SUMMIT_SIZE;
  const b = new StampBuilder(w, h);
  const cx = 12;
  const cy = 9;
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - cx) / 1.25, y - cy);
      if (d > 9.4) continue;
      if (d <= 5) b.ground(x, y, Terrain.Snow);
      else b.ground(x, y, Terrain.Snow).object(x, y, y - cy > 6 && d > 8.2 ? CLIFF : CLIFF_TOP);
    }
  // The way up: ice, a ledge, and rock to the top.
  for (let x = 11; x <= 13; x++) {
    for (let y = 13; y <= 15; y++) b.ground(x, y, Terrain.Holds).clear(x, y);
    for (let y = 18; y <= 22; y++) b.ground(x, y, Terrain.Holds).clear(x, y);
  }
  for (let x = 10; x <= 14; x++) for (const y of [16, 17]) b.ground(x, y, Terrain.Snow).clear(x, y);
  for (let y = 18; y <= 22; y++)
    for (const x of [8, 9, 10, 14, 15, 16])
      b.ground(x, y, Terrain.Snow).object(x, y, y === 22 ? CLIFF : CLIFF_TOP);
  b.object(10, 16, 'tile.brazier').place('fixture.ledge_fire', 10, 16);
  b.object(SUMMIT_FLAG.x, SUMMIT_FLAG.y, 'tile.summit_flag');
  b.place('fixture.rest_point', 15, 9);
  // The long glide (POW-M9-06): off the north-east edge, with the wind behind you.
  b.place('fixture.fs_long_glide', 15, 5);
  b.object(14, 5, 'tile.snow_flags').object(16, 6, 'tile.snow_flags');
  b.object(9, 8, 'tile.cairn').object(8, 11, 'tile.cairn');
  return b.toStamp('fs_summit');
}

export const BEACON_SIZE = { w: 21, h: 20 } as const;
export const BEACON_STONE = { x: 14, y: 15 } as const;
/** The beacon's foot, in stamp tiles, and how tall it stands. */
export const BEACON_AT = { x: 10, y: 12 } as const;
export const BEACON_HEIGHT = 10;

/** The frozen beacon, up in the White: a tower cased in ice, a Waystone in its lee. */
function frozenBeacon(): StampV2 {
  const { w, h } = BEACON_SIZE;
  const b = new StampBuilder(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (Math.hypot((x - 10) / 1.1, y - 12) <= 7.4) b.ground(x, y, Terrain.Ice);
  const a = BEACON_AT;
  b.object(a.x, a.y, 'tile.frozen_beacon');
  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
  ] as const)
    b.object(a.x + dx, a.y + dy, 'tile.ice_wall');
  b.place('fixture.waystone', BEACON_STONE.x, BEACON_STONE.y);
  b.place('fixture.rest_point', 7, 15);
  each(b, 'tile.ice_spire_0', [
    [4, 9],
    [16, 8],
  ]);
  each(b, 'tile.ice_spire_1', [
    [3, 14],
    [17, 13],
  ]);
  return b.toStamp('frozen_beacon');
}

/** A warm hut: one room, a stove, a woodpile, and a bedroll under the eaves. */
function warmHut(): StampV2 {
  const b = new StampBuilder(9, 9, Terrain.Snow);
  b.building(1, 1, 6, 4, { roof: 'slate', door: 2, label: 'hut' });
  for (let i = 0; i < 6; i++)
    for (const j of [0, 1])
      b.overhead(1 + i, 1 + j, `tile.roof_snow_${j}${i === 0 ? 'l' : i === 5 ? 'r' : 'm'}`);
  b.place('fixture.rest_point', 5, 6);
  b.object(7, 4, 'tile.pine_logs').object(1, 6, 'tile.sign_post');
  fireAt(b, 2, 7);
  return b.toStamp('fs_hut');
}

// ---- The dungeons' fronts. Their portals are in `dungeons/frostspine.ts`

export const PILGRIMS_SIZE = { w: 30, h: 18 } as const;
export const PILGRIMS_STONE = { x: 19, y: 11 } as const;
/** The pass gate's door, in stamp tiles. */
export const PILGRIMS_DOOR = { x: 12, y: 7 } as const;

/** The Pilgrims' Way: a gate in the pass's west cliff, two great braziers, the monks' doors,
 *  and at the far end a fall of ice with the stub of an old rope line above it. */
function pilgrimsGate(): StampV2 {
  const { w, h } = PILGRIMS_SIZE;
  const b = new StampBuilder(w, h, Terrain.Court);
  // The cliff, but for the fall of ice and the shelf over it.
  cliff(b, 0, 0, w, 2);
  cliff(b, 0, 2, 25, 6);
  cliff(b, 28, 2, w - 28, 6);
  b.rect(25, 2, 3, 2, Terrain.Snow);
  for (const x of [25, 27]) cliff(b, x, 4, 1, 4);
  cliff(b, 0, 8, 3, h - 8);
  const d = PILGRIMS_DOOR;
  b.object(d.x, d.y, 'tile.pilgrim_gate');
  for (const y of [4, 5, 6, 7]) b.ground(26, y, Terrain.IceHolds);
  b.object(26, 1, 'tile.cave_arch').object(27, 3, 'tile.fence_post');
  fireAt(b, d.x - 3, d.y + 2);
  fireAt(b, d.x + 3, d.y + 2);
  b.place('fixture.waystone', PILGRIMS_STONE.x, PILGRIMS_STONE.y);
  b.place('fixture.rest_point', 6, 14);
  each(b, 'tile.snow_flags', [
    [7, 9],
    [17, 9],
    [22, 9],
  ]);
  b.object(24, 10, 'tile.cairn').object(5, 10, 'tile.cairn').object(20, 15, 'tile.bell_rack');
  return b.toStamp('pilgrims_gate');
}

/** The Blue Stair: a crack in the glacier's face. */
function blueStairFront(): StampV2 {
  const b = new StampBuilder(20, 14, Terrain.Ice);
  for (let x = 0; x < 20; x++) for (let y = 0; y < 6; y++) b.object(x, y, 'tile.ice_wall');
  b.object(9, 5, 'tile.cave_arch').object(10, 5, 'tile.ice_wall');
  each(b, 'tile.ice_spire_0', [
    [4, 7],
    [15, 8],
  ]);
  each(b, 'tile.ice_spire_1', [
    [7, 7],
    [12, 7],
  ]);
  b.object(17, 11, 'tile.sign_post');
  b.place('fixture.rest_point', 3, 11);
  return b.toStamp('blue_stair_front');
}

/** Undersnow: one roof beam and a chimney, sticking out of an old avalanche. */
function undersnowFront(): StampV2 {
  const b = new StampBuilder(22, 16, Terrain.DeepSnow);
  b.object(10, 7, 'tile.buried_roof');
  each(b, 'tile.tent_side', [
    [9, 7],
    [11, 7],
    [9, 6],
    [10, 6],
    [11, 6],
  ]);
  each(b, 'tile.snow_rock_0', [
    [3, 3],
    [17, 4],
    [19, 11],
  ]);
  each(b, 'tile.snow_rock_1', [
    [5, 12],
    [15, 13],
  ]);
  b.object(16, 8, 'tile.brick_chimney')
    .object(4, 7, 'tile.fence_post')
    .object(6, 8, 'tile.fence_post');
  b.place('fixture.rest_point', 13, 11);
  return b.toStamp('undersnow_front');
}

/** The Thousand Steps: a gate at the foot of a hollow peak. */
function thousandStepsFront(): StampV2 {
  const b = new StampBuilder(20, 15, Terrain.Snow);
  cliff(b, 0, 0, 20, 7);
  b.object(10, 6, 'tile.pilgrim_gate');
  b.rect(8, 7, 5, 8, Terrain.Court);
  each(b, 'tile.snow_flags', [
    [6, 8],
    [14, 8],
  ]);
  b.object(4, 9, 'tile.cairn').object(16, 11, 'tile.cairn');
  b.place('fixture.rest_point', 15, 8);
  return b.toStamp('thousand_steps_front');
}

// ---- Arrivals

/** The Highgate yard (A1): the wall of the pass behind, the first brazier ahead. */
export const HIGHGATE_YARD = { w: 16, h: 13 } as const;
function highgateYard(): StampV2 {
  const { w, h } = HIGHGATE_YARD;
  const b = new StampBuilder(w, h, Terrain.Court);
  for (let x = 0; x < w; x++) {
    // One gap, with the crossing at its end.
    if (x === 7) continue;
    b.object(x, h - 2, 'tile.wall_dressed_rampart').object(x, h - 1, 'tile.wall_dressed');
  }
  for (const y of [h - 2, h - 1]) b.object(6, y, 'tile.gate_pier').object(8, y, 'tile.gate_pier');
  fireAt(b, 5, 3);
  fireAt(b, 10, 3);
  b.place('fixture.rest_point', 13, 8);
  b.object(3, 8, 'tile.sign_post').object(2, 5, 'tile.crate').object(13, 5, 'tile.barrel');
  return b.toStamp('fs_highgate_yard');
}

/** The top of the ice chimney (A2): a hole in a shelf of ice, and a rope down it. */
function chimneyTop(): StampV2 {
  const b = new StampBuilder(12, 10, Terrain.Snow);
  b.rect(3, 5, 6, 4, Terrain.Ice);
  for (let x = 0; x < 12; x++) b.object(x, 9, CLIFF_TOP);
  for (const x of [0, 1, 10, 11]) b.object(x, 8, CLIFF_TOP);
  each(b, 'tile.ice_spire_1', [
    [3, 6],
    [8, 6],
  ]);
  b.object(4, 8, 'tile.fence_post').object(7, 8, 'tile.fence_post');
  b.place('fixture.rest_point', 9, 3);
  b.object(2, 3, 'tile.snow_flags').object(3, 3, 'tile.snow_flags');
  return b.toStamp('fs_chimney_top');
}

/** The hermits' tunnel to the Crown (POW-M9-08): a low arch behind a fall of rock, by the mule track. */
function hermitsTunnel(): StampV2 {
  const b = new StampBuilder(14, 11, Terrain.Snow);
  cliff(b, 0, 0, 14, 7);
  b.object(7, 6, 'tile.cave_arch');
  b.object(4, 8, 'tile.snow_rock_1').object(10, 7, 'tile.snow_rock_0');
  b.place('fixture.rest_point', 11, 9);
  b.object(2, 9, 'tile.cairn');
  return b.toStamp('fs_hermits_tunnel');
}

/** The deep rail mouth (A3): a timbered adit in the cliff, with the end of an old line. */
function railMouth(): StampV2 {
  const b = new StampBuilder(14, 11, Terrain.Snow);
  cliff(b, 0, 0, 14, 4);
  b.object(6, 3, 'tile.pan_edge')
    .object(8, 3, 'tile.pan_edge')
    .ground(7, 3, Terrain.Slate)
    .clear(7, 3);
  for (let y = 4; y < 9; y++) b.detail(7, y, 'tile.rail_v');
  b.object(10, 6, 'tile.crushed_cart').object(9, 6, 'tile.tent_side');
  b.object(4, 5, 'tile.sign_post');
  b.place('fixture.rest_point', 3, 8);
  fireAt(b, 11, 9);
  return b.toStamp('fs_rail_mouth');
}

/** One far sight as a stamp: the tile is dressing, out of reach. */
const sight = (id: string, tile: string): StampV2 => {
  const b = new StampBuilder(1, 1, Terrain.Snow);
  b.object(0, 0, tile);
  return b.toStamp(id);
};

export const FROSTSPINE_STAMPS: readonly StampV2[] = [
  roadFire(),
  ...Object.entries(WALLS).map(([id, [parts, ground]]) => climbWall(id, parts, ground)),
  ...SLED_RUNS.filter((r) => r.region === 'frostspine').map(sledRun),
  snowline(),
  hermitsTunnel(),
  baseCamp(),
  bellCourt(),
  summit(),
  frozenBeacon(),
  warmHut(),
  pilgrimsGate(),
  blueStairFront(),
  undersnowFront(),
  thousandStepsFront(),
  highgateYard(),
  chimneyTop(),
  railMouth(),
  sight('fs_far_crown', 'tile.far_crown'),
  sight('fs_far_shine', 'tile.far_shine'),
];
