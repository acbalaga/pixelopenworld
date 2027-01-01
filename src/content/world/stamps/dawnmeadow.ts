import type { StampV2 } from '../../../sim/world/stamp';
import { FARMING } from '../../balance/farming';
import { Terrain } from '../tileset';
import { themeDoor, wallFace, wallTop } from '../dungeons/themes';
import { StampBuilder } from './builder';

/*
 * The rest of Dawnmeadow's authored places (POW-M4-04): the three settlements, the Waystone sites,
 * the above-tier sights and Thornwall Keep. Hearthford is in hearthford.ts. All are built with
 * the stamp builder, so each is an ordinary v2 stamp the dev map and stamp editor can open.
 */

/** A pole of fence tiles, `len` tall, with its foot at (x, y + len - 1). */
function pole(b: StampBuilder, x: number, y: number, len: number): void {
  for (let j = 0; j < len; j++) b.object(x, y + j, 'tile.fence_v');
}

/** A bar of fence tiles, `len` wide, from (x, y). */
function bar(b: StampBuilder, x: number, y: number, len: number): void {
  for (let i = 0; i < len; i++) b.object(x + i, y, 'tile.fence_h');
}

/** Where each of Millbrook's plots sits in its stamp: three across, two down, a path between. */
export const MILLBROOK_PLOTS: readonly (readonly [number, number])[] = [
  [17, 8],
  [20, 8],
  [23, 8],
  [17, 12],
  [20, 12],
  [23, 12],
];

/** Millbrook: the mill with its sails (15 tiles tall), the pond and Waystone, three farms and the barn. */
function millbrook(): StampV2 {
  const b = new StampBuilder(28, 28);
  // The mill and its sails: a hub, four arms.
  b.building(2, 14, 8, 5, { roof: 'slate', door: 3, label: 'mill' });
  b.object(5, 9, 'tile.fence_post');
  pole(b, 5, 3, 6);
  pole(b, 5, 10, 4);
  bar(b, 1, 9, 4);
  bar(b, 6, 9, 4);
  // The pond, the Waystone beside it, and a path.
  b.rect(12, 15, 6, 4, Terrain.Water);
  b.place('fixture.waystone', 20, 17);
  b.rect(10, 19, 14, 2, Terrain.Dirt);
  b.rect(2, 19, 8, 2, Terrain.Dirt);
  // The barn, and three farms with fenced fields.
  b.place('npc.miller', 6, 20);
  // A workbench and a loom between the mill and the barn, so a farm hand can work what the field gives
  // without the walk back to Hearthford (G6a playtest).
  b.place('fixture.workbench', 4, 21);
  b.place('fixture.loom', 9, 21);
  b.place('npc.farmer', 21, 6);
  b.building(3, 22, 9, 6, { roof: 'thatch', door: 4, label: 'barn' });
  b.building(18, 1, 7, 5, { roof: 'thatch', door: 3, label: 'farm one' });
  // The field by the farm, six leased plots (POW-M6-25), three across and two down, the same size
  // and spacing as the reeve's. A fence round it with a gap on the barn side. The barley that stood
  // here was decoration.
  b.fence(16, 7, 26, 7);
  b.fence(16, 15, 26, 15, [4, 5]);
  b.fence(16, 7, 16, 15);
  b.fence(26, 7, 26, 15);
  // The barley left on the other farm's field reads as someone else's crop: a fence and a scarecrow.
  MILLBROOK_PLOTS.forEach(([x, y], k) => {
    b.rect(x, y, 2, 3, Terrain.Dirt);
    b.place(`fixture.field_plot_${FARMING.millbrook.first + k}`, x, y);
  });
  b.building(18, 22, 7, 5, { roof: 'thatch', door: 3, label: 'farm two' });
  b.field(1, 1, 10, 5);
  // Hay by the barn.
  for (const [x, y] of [
    [1, 24],
    [1, 26],
    [12, 27],
  ] as const)
    b.object(x, y, 'tile.hay_bale');
  b.fence(1, 1, 10, 1);
  b.fence(1, 5, 10, 5);
  // A scarecrow with a crow on it beside the field, and a mound of turned earth (M4-20). The
  // firebricks that stood under the mill are in the Undermill now (M4-11).
  b.place('fixture.scarecrow', 12, 3);
  b.place('fixture.crow_mound', 13, 12);
  b.building(13, 22, 4, 4, { roof: 'thatch', door: 1, label: 'farm three shed' });
  return b.toStamp('millbrook');
}

/** Reedmouth: stilt huts on planks over the delta, drying racks, a jetty, a Waystone at its end. */
function reedmouth(): StampV2 {
  const b = new StampBuilder(24, 18);
  b.rect(0, 9, 24, 9, Terrain.Water);
  b.rect(1, 2, 22, 6, Terrain.Planks);
  b.building(2, 3, 6, 4, { roof: 'thatch', door: 2, label: 'hut one' });
  b.building(10, 3, 6, 4, { roof: 'thatch', door: 2, label: 'hut two' });
  b.building(18, 3, 5, 4, { roof: 'thatch', door: 2, label: 'hut three' });
  // Drying racks on the bank below the first hut. None at the jetty: they shut it (POW-M9-24).
  for (const x of [3, 4, 5]) b.object(x, 8, 'tile.fence_h');
  // Reeds along the shore.
  [1, 6, 9, 17, 20, 22].forEach((x, i) => b.object(x, 7, `tile.reeds_${i % 2}`));
  // The jetty runs out into the water.
  b.rect(11, 8, 3, 9, Terrain.Planks);
  b.place('fixture.waystone', 12, 15);
  b.place('npc.fisher', 12, 10);
  // A sea chest on the boards by the second hut, with a notebook of fish recipes (POW-M6-04).
  b.place('fixture.chest_cookbook_coast', 15, 7);
  return b.toStamp('reedmouth');
}

/** Stonecrop: tents, an altar, and a crane at the quarry lip (14 tiles tall) with the Waystone at its foot. */
function stonecrop(): StampV2 {
  const b = new StampBuilder(26, 22);
  b.rect(0, 4, 26, 18, Terrain.Dirt);
  for (const [x, y] of [
    [2, 12],
    [8, 12],
    [2, 17],
    [8, 17],
  ] as const)
    b.building(x, y, 5, 3, { roof: 'slate', door: 2, label: `tent ${x},${y}` });
  pole(b, 20, 1, 14);
  bar(b, 13, 1, 8);
  b.object(13, 2, 'tile.crate');
  b.object(13, 3, 'tile.barrel');
  b.place('fixture.waystone', 22, 15);
  b.place('npc.foreman', 14, 10);
  b.object(17, 17, 'tile.rock');
  b.place('fixture.tablet', 16, 17);
  return b.toStamp('stonecrop');
}

/**
 * Fernside: a broken arch at the forest edge, with the Waystone beside it. It was drawn with the same dark
 * doorway as a dungeon's mouth, and people tried to go in (playtest 2027-01-01). You can walk through it.
 */
function fernsideArch(): StampV2 {
  const b = new StampBuilder(9, 6);
  b.rect(0, 2, 9, 4, Terrain.Dirt);
  b.object(1, 2, 'tile.way_side').object(2, 2, 'tile.arch_broken').object(3, 2, 'tile.way_side');
  b.object(1, 3, 'tile.rock');
  b.object(4, 4, 'tile.rock');
  b.place('fixture.waystone', 6, 4);
  // A crate for the Rootway's firebricks, a stand-in until M4-21 (M4-20).
  b.place('fixture.chest_firebrick', 7, 2);
  return b.toStamp('fernside_arch');
}

/** Cairnmoor: a ring of standing stones with the Waystone inside. */
function cairnRing(): StampV2 {
  const b = new StampBuilder(11, 11);
  b.rect(0, 0, 11, 11, Terrain.Dirt);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    b.object(5 + Math.round(Math.cos(a) * 4), 5 + Math.round(Math.sin(a) * 4), 'tile.rock');
  }
  b.place('fixture.waystone', 5, 5);
  return b.toStamp('cairn_ring');
}

/** The wayside chapel on the south road, with the steps a new character may wake on. */
function chapel(): StampV2 {
  const b = new StampBuilder(11, 9);
  b.building(3, 1, 5, 4, { roof: 'slate', door: 2, label: 'chapel' });
  b.rect(2, 5, 7, 3, Terrain.Cobble);
  b.object(1, 6, 'tile.crate');
  for (const x of [0, 1, 9, 10]) b.detail(x, 7, 'tile.flower_white_0');
  return b.toStamp('chapel');
}

/** Small waysides: a hunter's lean-to, a shepherd's hut and pen, a milestone. */
function leanTo(): StampV2 {
  const b = new StampBuilder(6, 4);
  b.rect(0, 0, 6, 4, Terrain.Dirt);
  b.object(1, 1, 'tile.crate');
  b.object(2, 1, 'tile.barrel');
  b.fence(0, 0, 5, 0);
  return b.toStamp('lean_to');
}
function shepherdHut(): StampV2 {
  const b = new StampBuilder(14, 8);
  b.building(1, 1, 5, 3, { roof: 'thatch', door: 2, label: 'shepherd hut' });
  b.fence(7, 1, 13, 1);
  b.fence(7, 6, 13, 6);
  b.fence(7, 1, 7, 6);
  b.fence(13, 1, 13, 6);
  // A box by the hut door with an old cookbook in it (POW-M6-04).
  b.place('fixture.chest_cookbook_old', 1, 5);
  return b.toStamp('shepherd_hut');
}
function milestone(): StampV2 {
  const b = new StampBuilder(3, 3);
  b.place('fixture.sign_milestone', 1, 1);
  b.object(0, 2, 'tile.rock');
  return b.toStamp('milestone');
}

/** The great oak on Hollow Downs, where the Rootway will open (POW-M4-21). */
function greatOak(): StampV2 {
  const b = new StampBuilder(9, 8);
  for (const [x, y] of [
    [2, 3],
    [5, 3],
    [3, 5],
    [6, 5],
  ] as const) {
    b.object(x, y, 'tile.tree_oak_0_trunk');
    b.overhead(x, y, 'tile.tree_oak_0_canopy');
    b.overhead(x, y - 1, 'tile.tree_oak_1_canopy');
  }
  return b.toStamp('great_oak');
}

/** Above-tier sight 1: stones afloat above the Crown, on the northern skyline. Overhead only, so nothing blocks. */
function floatingStones(): StampV2 {
  const b = new StampBuilder(30, 9);
  for (const [x, y] of [
    [2, 6],
    [7, 2],
    [12, 5],
    [16, 1],
    [21, 6],
    [25, 3],
    [28, 7],
  ] as const) {
    b.overhead(x, y, 'tile.rock');
    b.overhead(x + 1, y, 'tile.rock');
  }
  return b.toStamp('floating_stones');
}

/** Above-tier sight 2: a lit window in the cliff face, seen at night. */
function cliffWindow(): StampV2 {
  const b = new StampBuilder(7, 7);
  for (let y = 0; y < 7; y++)
    for (let x = 0; x < 7; x++) {
      b.ground(x, y, Terrain.Cave);
      b.object(x, y, y === 6 ? 'tile.cave_wall_face' : 'tile.cave_wall_top');
    }
  b.object(3, 3, 'tile.wall_window');
  return b.toStamp('cliff_window');
}

/** Above-tier sight 3: a tier 3 creature's den on the far bank of the delta. */
function farDen(): StampV2 {
  const b = new StampBuilder(14, 10);
  b.rect(0, 0, 14, 10, Terrain.Water);
  b.rect(3, 2, 9, 7, Terrain.Dirt);
  b.object(7, 2, 'tile.den_fallen');
  b.object(4, 3, 'tile.tree_dead_0_trunk');
  b.overhead(4, 3, 'tile.tree_dead_0_canopy');
  b.object(10, 4, 'tile.rock');
  b.object(5, 7, 'tile.rock');
  return b.toStamp('far_den');
}

/**
 * Thornwall Keep (POW-M8-38): what is left of the watch's keep above the gorge. A tower stands at the
 * back with a door into the upper room. The yard before it is open to anyone: the gate is gone and the
 * south-east corner has come down.
 *
 *   `T` `H` the top of a wall, bare or under briar   `F` `C` `W` `G` its face: whole, cracked, with a
 *   lamp in a niche, or under briar   `S` `P` `R` the tower above it: courses, a window, the rampart
 *   `D` the door   `,` cobbles   `.` bare earth   `g` grass kept clear of trees   `j` a stone in it
 *
 * The rest is in {@link KEEP_THINGS}, each standing on cobbles.
 */
const KEEP: readonly string[] = [
  ' g   RRRR      g  ',
  ' gg  SSSSRR   gg  ',
  '  gg SPSSSPGg     ',
  ' TTTTSSSSSSSTTTT  ',
  ' TCFFFFFDFGGFFGT  ',
  ' T,r,,n,,,n,,b,T  ',
  ' Tc,,,,,,,,,,,,H  ',
  ' T,,,,,,,,s,,,,G  ',
  ' H,,,,,,,,,,,,,gj ',
  ' Hb,,,,,,,,,,ig   ',
  ' H,,,,,,o,,,,,ggj ',
  ' T,,,,,,,,,,,gg   ',
  ' T,,,,,,,,,,i,g   ',
  ' T,,,,,,,,,,,gjg  ',
  ' THTTT,,,TTjgg    ',
  ' GGFFC,,,FCgg j   ',
  ' ggggl,,,lggg     ',
  '   ggg...ggg      ',
];
/** What stands in the keep's yard: a thing that is walked round, or a fixture. */
const KEEP_THINGS: Readonly<Record<string, string>> = {
  n: 'tile.dg_p_banner',
  c: 'tile.dg_p_crates',
  o: 'tile.dg_p_statue',
  b: 'tile.dg_p_bramble',
  i: 'tile.dg_p_fallenstone',
  j: 'tile.dg_p_fallenstone',
  l: 'tile.dg_p_brazier',
  r: 'fixture.rest_point',
  s: 'fixture.sign_keep_orders',
};

const GROUNDS: Readonly<Record<string, number>> = {
  '.': Terrain.Dirt,
  g: Terrain.Grass,
  j: Terrain.Grass,
};

function thornwallKeep(): StampV2 {
  const b = new StampBuilder(18, KEEP.length);
  const at = (x: number, y: number): string => KEEP[y]?.[x] ?? ' ';
  const wall = (x: number, y: number): boolean => 'THFCWGDSPR'.includes(at(x, y));
  const FACES: Readonly<Record<string, string>> = {
    F: wallFace('deeps', 0),
    C: wallFace('deeps', 1),
    W: wallFace('deeps', 2),
    D: themeDoor('deeps', 'n'),
    S: 'tile.wall_dressed',
    P: 'tile.wall_dressed_window',
    R: 'tile.wall_dressed_rampart',
  };
  KEEP.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === ' ') return;
      b.ground(x, y, GROUNDS[c] ?? Terrain.Cobble);
      const face = c === 'G' ? wallFace('thornwall', 1 + ((x + y) % 2)) : FACES[c];
      const thing = KEEP_THINGS[c];
      if (face) b.object(x, y, face);
      else if (c === 'T' || c === 'H') {
        const rims = (wall(x, y - 1) ? 0 : 1) | (wall(x + 1, y) ? 0 : 2) | (wall(x - 1, y) ? 0 : 4);
        b.object(x, y, wallTop(c === 'H' ? 'thornwall' : 'deeps', rims));
      } else if (thing?.startsWith('fixture.')) b.place(thing, x, y);
      else if (thing) b.object(x, y, thing);
    }),
  );
  for (const [x, y, tile] of KEEP_LOOSE) b.detail(x, y, tile);
  return b.toStamp('thornwall_keep');
}

/** Loose things on the keep's ground, and what grows there now. */
const KEEP_LOOSE: readonly (readonly [number, number, string])[] = [
  [2, 5, 'tile.dg_l_straw'],
  [4, 5, 'tile.dg_l_candle'],
  [13, 6, 'tile.dg_l_petal'],
  [2, 8, 'tile.dg_l_weed'],
  [7, 9, 'tile.fern_0'],
  [13, 9, 'tile.dg_l_rubble'],
  [13, 10, 'tile.fern_1'],
  [12, 11, 'tile.dg_l_rubble'],
  [2, 11, 'tile.dg_l_petal'],
  [3, 11, 'tile.fern_0'],
  [11, 12, 'tile.fern_1'],
  [4, 13, 'tile.dg_l_weed'],
  [10, 13, 'tile.dg_l_rubble'],
  [13, 13, 'tile.fern_0'],
  [15, 11, 'tile.flower_rose_0'],
  [0, 9, 'tile.flower_rose_0'],
  [0, 11, 'tile.flower_violet_0'],
  [11, 15, 'tile.flower_white_0'],
  [16, 13, 'tile.flower_rose_0'],
];

/**
 * The Pit (POW-M5-29): an old working in the quarry lip, east of the crane, a sunken ring of dirt
 * open to the sky with braziers at its corners. A low stone rim closes it on the west and south
 * (the quarry's own rock closes the north and east). The only way in is a gap in the west rim, where
 * a stack of crates stands until the player slides it aside. The stamp is 10 by 7 tiles.
 */
function quarryPit(): StampV2 {
  const b = new StampBuilder(10, 7);
  b.rect(0, 0, 10, 7, Terrain.Dirt);
  for (let y = 0; y < 6; y++) if (y !== 3) b.object(0, y, 'tile.wall_stone_v');
  b.object(0, 6, 'tile.wall_stone_post');
  for (let x = 1; x < 10; x++) b.object(x, 6, 'tile.wall_stone_h');
  b.place('fixture.pit_crates', 0, 3);
  // The "Next" board at the north rim (POW-M5-30): who is waiting for a duel.
  b.place('fixture.pit_board', 5, 0);
  // The hall's arch (POW-M6-21): an old working cut into the quarry wall at ring level, open to all.
  b.object(7, 0, 'tile.cave_arch');
  for (const [x, y] of [
    [2, 1],
    [8, 1],
    [2, 4],
    [8, 4],
  ] as const)
    b.object(x, y, 'tile.torch');
  b.claim(0, 0, 10, 7, 'the pit');
  return b.toStamp('quarry_pit');
}

/** Where each plot of the reeve's field sits in its stamp: two across, three down, a path between. */
export const FIELD_PLOTS: readonly (readonly [number, number])[] = [
  [2, 2],
  [5, 2],
  [2, 6],
  [5, 6],
  [2, 10],
  [5, 10],
];

/**
 * The reeve's field (POW-M6-02): six 2 x 3 tile plots of bare earth inside a fence, the gap on the
 * road side, and an oak at the south east corner whose shade falls on the last plot.
 */
function reeveField(): StampV2 {
  const b = new StampBuilder(11, 14);
  b.fence(0, 0, 8, 0, [3, 4, 5]);
  b.fence(0, 13, 8, 13);
  b.fence(0, 0, 0, 13);
  b.fence(8, 0, 8, 13);
  FIELD_PLOTS.forEach(([x, y], i) => {
    b.rect(x, y, 2, 3, Terrain.Dirt);
    b.place(`fixture.field_plot_${i}`, x, y);
  });
  b.object(9, 12, 'tile.tree_oak_0_trunk');
  b.overhead(9, 12, 'tile.tree_oak_0_canopy');
  b.overhead(9, 11, 'tile.tree_oak_1_canopy');
  return b.toStamp('reeve_field');
}

/** Where each pen's inside starts in its stamp (its fixture's tile): two pens side by side. */
export const PEN_ORIGINS: readonly (readonly [number, number])[] = [
  [1, 1],
  [9, 1],
];

/**
 * The reeve's pens (POW-M6-03), south of the field: two fenced pens, each 5 x 4 tiles inside, a
 * gate in the middle of the north fence, a path between them. The troughs and the animals are
 * drawn from the pen's state.
 */
function reevePens(): StampV2 {
  const b = new StampBuilder(15, 6);
  PEN_ORIGINS.forEach(([x, y], i) => {
    b.fence(x - 1, y - 1, x + 5, y - 1, [3]);
    b.fence(x - 1, y + 4, x + 5, y + 4);
    b.fence(x - 1, y - 1, x - 1, y + 4);
    b.fence(x + 5, y - 1, x + 5, y + 4);
    b.place(`fixture.pen_${i}`, x, y);
  });
  return b.toStamp('reeve_pens');
}

export const DAWNMEADOW_STAMPS: StampV2[] = [
  reeveField(),
  reevePens(),
  millbrook(),
  reedmouth(),
  stonecrop(),
  quarryPit(),
  fernsideArch(),
  cairnRing(),
  chapel(),
  leanTo(),
  shepherdHut(),
  milestone(),
  greatOak(),
  floatingStones(),
  cliffWindow(),
  farDen(),
  thornwallKeep(),
];
