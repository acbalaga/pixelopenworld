import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder, type Rect } from './builder';

/** Hearthford is 56 x 56 tiles. The region spec places its top left at the town origin. */
export const HEARTHFORD_SIZE = 56;

/**
 * A named piece of the town's layout, in town tiles. The region spec turns these into the
 * districts the bake checks read (design/02, hub layout), so the layout is written once.
 */
export interface TownPart {
  id: string;
  kind:
    | 'square'
    | 'street'
    | 'craft_row'
    | 'rune_house'
    | 'inn'
    | 'guard_yard'
    | 'market'
    | 'home'
    | 'gate'
    | 'hall';
  rect: Rect;
}

export const TOWN_PARTS: TownPart[] = [];

/**
 * Hearthford (POW-M4-04, design/02 hub rules, regions/01-dawnmeadow section 4). Walled with a low
 * wall and four gates. A cross of streets 4 tiles wide, a civic square at the middle, a craft row
 * to the north east, the rune house, the guard yard, the inn with its yard, the market street, eight
 * homes and the bell tower. Every M3 station is placed in front of its workshop. The square holds
 * civic things only. `bare` is the town without its people and its pieces, so nothing covers the tiles
 * round a piece that is not there.
 */
function hearthford(bare = false): StampV2 {
  const b = new StampBuilder(HEARTHFORD_SIZE, HEARTHFORD_SIZE, Terrain.Grass);
  const part = (
    id: string,
    kind: TownPart['kind'],
    x: number,
    y: number,
    w: number,
    h: number,
  ): Rect => {
    const rect = { x, y, w, h };
    if (!bare) TOWN_PARTS.push({ id, kind, rect });
    return rect;
  };

  // Streets: a cross, plus the lanes that front the workshops and the market.
  b.rect(26, 0, 4, 56, Terrain.Cobble);
  b.rect(0, 26, 56, 4, Terrain.Cobble);
  part('street_ns', 'street', 26, 0, 4, 56);
  part('street_we', 'street', 0, 26, 56, 4);
  b.rect(30, 10, 24, 4, Terrain.Cobble);
  part('lane_craft_north', 'street', 30, 10, 24, 4);
  b.rect(30, 19, 24, 3, Terrain.Cobble);
  part('lane_craft_south', 'street', 30, 19, 24, 3);
  b.rect(2, 20, 24, 3, Terrain.Cobble);
  part('lane_rune', 'street', 2, 20, 24, 3);
  b.rect(30, 36, 24, 2, Terrain.Cobble);
  b.rect(18, 43, 19, 4, Terrain.Cobble);
  part('market_street', 'street', 18, 43, 19, 4);

  // The square: civic things only.
  b.rect(16, 23, 24, 13, Terrain.Cobble);
  part('square', 'square', 16, 23, 24, 13);
  b.place('fixture.waystone', 21, 25);
  b.place('fixture.board', 34, 25);
  b.place('fixture.post_stand', 36, 25);
  b.place('fixture.party_board', 32, 25);
  for (const x of [18, 19, 20]) b.object(x, 24, 'tile.board');
  // The well. Its picture stands on the middle tile and covers all six.
  b.ground(20, 32, Terrain.Water);
  for (const x of [19, 20, 21]) b.object(x, 32, 'tile.solid');
  for (const x of [19, 21]) b.object(x, 33, 'tile.solid');
  b.object(20, 33, 'tile.town_well');
  // The fountain, beside the well: the middle of the square on fair day (POW-M6-10).
  b.place('fixture.fountain', 24, 32);
  // Its basin covers the tiles round it, and so does a stall's table.
  const cover = (y: number, ...xs: number[]): void => {
    if (!bare) for (const x of xs) b.object(x, y, 'tile.solid');
  };
  cover(31, 23, 24, 25);
  cover(32, 23, 25);
  // Benches, and the Pilgrim on one.
  b.object(34, 32, 'tile.crate');
  b.object(35, 32, 'tile.crate');
  b.place('npc.pilgrim', 36, 32);

  // The craft row. Each station sits in front of its workshop, with the person who runs it.
  b.building(31, 5, 9, 5, { roof: 'slate', door: 4, label: 'smithy facade' });
  part('smithy', 'craft_row', 31, 5, 9, 5);
  b.place('fixture.anvil', 33, 10);
  b.place('npc.smith', 36, 10);
  b.building(41, 5, 9, 5, { roof: 'red', door: 4, label: 'carpentry facade' });
  part('carpentry', 'craft_row', 41, 5, 9, 5);
  b.place('fixture.workbench', 43, 10);
  b.place('npc.carpenter', 46, 10);
  b.building(31, 14, 9, 5, { roof: 'red', door: 4, label: 'tailor facade' });
  part('tailor', 'craft_row', 31, 14, 9, 5);
  b.place('fixture.loom', 33, 19);
  b.place('npc.outfitter', 36, 19);
  b.building(41, 14, 9, 5, { roof: 'slate', door: 4, label: 'apothecary facade' });
  part('apothecary', 'craft_row', 41, 14, 9, 5);
  b.place('fixture.alchemy_table', 43, 19);
  b.place('npc.herbalist', 46, 19);
  b.building(18, 14, 8, 5, { roof: 'red', door: 3, label: "tinker's shed facade" });
  part('tinker_shed', 'craft_row', 18, 14, 8, 5);
  b.place('fixture.tinker_bench', 20, 19);
  b.place('npc.tinker', 22, 19);

  // The rune house and Wren's study.
  b.building(3, 15, 12, 5, { roof: 'slate', door: 5, label: 'rune house facade' });
  part('rune_house', 'rune_house', 3, 15, 12, 5);
  b.place('fixture.tablet', 5, 20);
  b.place('fixture.rune_stone', 8, 20);
  b.place('npc.scholar', 11, 20);

  // The bell tower: the reeve's house, tall enough to see from two chunks away.
  b.building(20, 2, 6, 10, { roof: 'slate', door: 2, label: 'bell tower' });
  part('bell_tower', 'home', 20, 2, 6, 10);
  b.place('npc.reeve', 22, 12);

  // The guard yard: a fenced yard south of the west street, with the training dummy and a rack.
  b.rect(2, 31, 13, 8, Terrain.Dirt);
  b.claim(2, 31, 13, 8, 'guard yard');
  b.fence(2, 31, 14, 31, [6, 7, 8]);
  b.fence(2, 38, 14, 38);
  b.fence(2, 31, 2, 38);
  b.fence(14, 31, 14, 38);
  part('guard_yard', 'guard_yard', 2, 31, 13, 8);
  b.place('spawner.training_dummy', 8, 35);
  b.object(4, 33, 'tile.crate');
  b.object(5, 33, 'tile.crate');
  // Orla stands just inside the opening, well clear of the dummy, so a press reaches her (POW-M8-30).
  b.place('npc.guard', 12, 33);

  // The inn: a facade, and behind it the common room, a timber building with a planked floor and a
  // three tile doorway on its north wall. The bed is upstairs (the stair house, below); the chest,
  // the pot, the oven, the mirror, the mailbox and the cook stand inside. The tiles are those of
  // the old yard, so the crowd's work spots keep their places.
  b.building(3, 41, 15, 5, { roof: 'red', door: 7, label: 'inn facade' });
  part('inn', 'inn', 3, 41, 15, 5);
  b.rect(3, 47, 15, 7, Terrain.Planks);
  b.claim(3, 47, 15, 7, 'inn common room');
  const wallH = (y: number, gaps: readonly number[] = []): void => {
    for (let x = 3; x <= 17; x++)
      if (!gaps.includes(x - 3))
        b.object(x, y, x % 2 === 0 && y === 53 ? 'tile.wall_timber_window' : 'tile.wall_timber');
  };
  wallH(47, [6, 7, 8]);
  wallH(53);
  for (let y = 48; y <= 52; y++) {
    b.object(3, y, 'tile.wall_timber');
    b.object(17, y, 'tile.wall_timber');
  }
  // The doorway: a lintel of door tiles either side of the opening.
  b.object(8, 47, 'tile.wall_timber_door');
  b.object(12, 47, 'tile.wall_timber_door');
  part('inn_yard', 'inn', 3, 47, 15, 7);
  // The cellar hatch (mini-dungeon m1, POW-M4-11): planks in the corner of the yard.
  b.rect(15, 51, 2, 2, Terrain.Planks);
  // The stair to the inn room (POW-M6-07): a small stair house east of the yard, its lit door at
  // (19, 50) and the way in the tile in front of it, (19, 51) (G6a playtest: the arch read as a hole). The bed
  // that stood in the yard is upstairs now.
  b.building(18, 47, 4, 4, { roof: 'red', door: 1, label: 'inn stair house' });
  b.place('fixture.mailbox', 4, 50);
  b.place('fixture.storage', 9, 50);
  b.place('prop.camp_pot', 12, 50);
  // The inn kitchen's oven (POW-M6-04): bread, pies and roasts.
  b.place('fixture.oven', 13, 48);
  b.place('fixture.mirror', 15, 50);
  // The cook stands by the oven, off the lane between the gap, the chest and the guild post.
  b.place('npc.cook', 11, 48);

  // The market street: Brin's shop and two day stalls.
  b.building(18, 38, 8, 5, { roof: 'red', door: 3, shop: true, label: "Brin's shop facade" });
  part('brin_shop', 'market', 18, 38, 8, 5);
  b.place('npc.shopkeeper', 21, 43);
  for (const [x, y] of [
    [31, 41],
    [32, 41],
    [34, 41],
    [35, 41],
  ] as const)
    b.object(x, y, x % 2 ? 'tile.crate' : 'tile.barrel');
  part('stalls', 'market', 31, 41, 5, 1);
  // The two day stalls (POW-M6-11): a player with a license rents a day at one of them.
  b.place('fixture.market_stall_0', 32, 42);
  b.place('fixture.market_stall_1', 35, 42);
  cover(42, 31, 33, 34, 36);
  // The market terminal (POW-M5-10): the auction board at the end of the stalls.
  b.place('fixture.market_terminal', 36, 44);
  // An old cook pot on the porch of the empty house (home 5, below). Nothing marks it (M4-20).
  b.place('prop.camp_pot', 43, 44);
  // Dressed so it reads as placed (POW-M6-30): a fence behind it and two crates beside it. The pot,
  // its tile and its Singular are unchanged.
  b.fence(41, 45, 44, 45);
  b.object(42, 44, 'tile.crate');
  b.object(42, 43, 'tile.crate');

  // Eight homes.
  const homes: [number, number, number, 'red' | 'slate' | 'thatch'][] = [
    [3, 5, 8, 'red'],
    [12, 5, 7, 'thatch'],
    [40, 31, 7, 'red'],
    [49, 31, 5, 'thatch'],
    [40, 38, 8, 'slate'],
    [32, 47, 7, 'thatch'],
    [41, 47, 7, 'slate'],
    [50, 47, 4, 'thatch'],
  ];
  homes.forEach(([x, y, w, roof], i) => {
    b.building(x, y, w, 5, { roof, door: Math.floor(w / 2), label: `home ${i + 1}` });
    part(`home_${i + 1}`, 'home', x, y, w, 5);
  });
  // The two house plots (POW-M6-13), east side, inside the walls. House 1 is a four row facade on
  // the east street with its yard beside it, house 2 a five row facade with its yard on the strip
  // below. Each yard has a 2 x 2 kitchen garden of two plots, one tile wide and two tall. The door
  // is a portal that offers the house until it is bought (`sim/housing.ts`).
  b.building(40, 22, 8, 4, { roof: 'thatch', door: 3, label: 'house plot 1' });
  part('house_plot_1', 'home', 40, 22, 8, 4);
  b.claim(48, 22, 5, 4, 'house plot 1 yard');
  b.rect(49, 23, 2, 2, Terrain.Dirt);
  b.place('fixture.garden_plot_0', 49, 23);
  b.place('fixture.garden_plot_1', 50, 23);
  b.fence(48, 22, 52, 22);
  b.fence(48, 22, 48, 25);
  b.fence(52, 22, 52, 25);
  b.fence(48, 25, 52, 25, [3]);
  b.building(48, 38, 7, 5, { roof: 'slate', door: 3, label: 'house plot 2' });
  part('house_plot_2', 'home', 48, 38, 7, 5);
  b.claim(52, 44, 3, 3, 'house plot 2 yard');
  b.rect(53, 44, 2, 2, Terrain.Dirt);
  b.place('fixture.garden_plot_2', 53, 44);
  b.place('fixture.garden_plot_3', 54, 44);
  b.fence(52, 44, 52, 46);
  b.fence(52, 46, 54, 46);

  // Guild halls (POW-M5-08): the Lantern Players meet before home 6, Hearth and Home before home 7,
  // each by a banner post with the guild's stash and goal board. The other guilds meet in the inn's
  // back room, the far end of the inn yard, until their own regions are baked.
  b.place('fixture.guild_hall_lantern', 33, 52);
  part('hall_lantern', 'hall', 32, 52, 7, 3);
  b.place('fixture.guild_hall_hearth', 42, 52);
  part('hall_hearth', 'hall', 41, 52, 7, 3);
  b.place('fixture.guild_back_room', 13, 52);
  part('inn_back_room', 'hall', 4, 51, 9, 2);
  b.rect(2, 10, 24, 4, Terrain.Cobble);

  // The wall: a low stone wall, four gates where the streets leave, a sign at each.
  const open = [26, 27, 28, 29];
  b.wall(0, 0, 55, 0, open);
  b.wall(0, 55, 55, 55, open);
  b.wall(0, 0, 0, 55, open);
  b.wall(55, 0, 55, 55, open);
  part('gate_n', 'gate', 26, 0, 4, 1);
  part('gate_s', 'gate', 26, 55, 4, 1);
  part('gate_w', 'gate', 0, 26, 1, 4);
  part('gate_e', 'gate', 55, 26, 1, 4);
  for (const [x, y] of [
    [30, 2],
    [25, 53],
    [2, 25],
    [53, 30],
  ] as const)
    b.object(x, y, 'tile.sign_post');
  // One post a gate can be read: what the road beyond it leads to.
  b.place('fixture.sign_gate_n', 25, 2);
  b.place('fixture.sign_gate_s', 30, 53);
  b.place('fixture.sign_gate_w', 2, 30);
  b.place('fixture.sign_gate_e', 53, 25);
  return b.toStamp('hearthford');
}

export const HEARTHFORD: StampV2 = hearthford();
/** The same town with no pieces in it. */
export const BARE_HEARTHFORD: StampV2 = { ...hearthford(true), objects: [] };
