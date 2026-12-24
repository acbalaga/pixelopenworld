import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import type { TownPart } from './hearthford';
import { each } from './ironvale';

/*
 * Stiltwater (POW-M9-02, regions/05-sunken-mire section 4): a village of decks over black water,
 * laid out by the hub rules in design/02 (D18). Every deck is ground: boards, with the water round
 * them solid. Four rope bridges stand in for gates. Lamp Deck holds civic things only; every
 * station stands on the boards before its workshop. People, stock and the board's requests come
 * with POW-M9-03.
 */

/** Stiltwater is 96 x 96 tiles: three chunks square. */
export const STILTWATER_SIZE = 96;
/** The open tiles of each rope bridge, along the side it is on. */
export const STILTWATER_GATE = { lo: 46, hi: 49 } as const;
/** Its Waystone, on Lamp Deck, in stamp tiles. */
export const STILTWATER_STONE = { x: 40, y: 43 } as const;
/** The lamp mast's foot, in stamp tiles. It is ten tiles tall. */
export const LAMP_MAST = { x: 61, y: 45 } as const;
export const LAMP_MAST_HEIGHT = 10;
/** Stiltwater's districts, in town tiles, for the hub rule checks (design/02). */
export const STILTWATER_PARTS: TownPart[] = [];

/** A house of tarred boards under a reed roof, a door in the front, lit windows either side. */
export function tarHouse(
  b: StampBuilder,
  x: number,
  y: number,
  w: number,
  h: number,
  door: number,
  label: string,
  counter: readonly number[] = [],
): void {
  b.claim(x, y, w, h, label);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const front = j === h - 1;
      const part = !front
        ? ''
        : i === door
          ? '_door'
          : counter.includes(i)
            ? '_counter'
            : i % 2 === (door + 1) % 2
              ? '_window'
              : '';
      b.ground(x + i, y + j, Terrain.Deck);
      b.object(x + i, y + j, `tile.wall_tar${part}`);
      if (j < 2) {
        const col = i === 0 ? 'l' : i === w - 1 ? 'r' : 'm';
        b.overhead(x + i, y + j, `tile.roof_reed_${j}${col}`);
      }
    }
}

function stiltwater(): StampV2 {
  const S = STILTWATER_SIZE;
  const { lo, hi } = STILTWATER_GATE;
  const b = new StampBuilder(S, S, Terrain.BlackWater);
  const deck = (x: number, y: number, w: number, h: number): void =>
    void b.rect(x, y, w, h, Terrain.Deck);
  const part = (
    id: string,
    kind: TownPart['kind'],
    x: number,
    y: number,
    w: number,
    h: number,
  ): void => void STILTWATER_PARTS.push({ id, kind, rect: { x, y, w, h } });
  const street = (id: string, x: number, y: number, w: number, h: number): void => {
    deck(x, y, w, h);
    part(id, 'street', x, y, w, h);
  };

  // The two long walks, side to side. Their outer eight tiles are rope bridges.
  street('walk_ns', lo, 0, 4, S);
  street('walk_we', 0, lo, S, 4);
  part('bridge_n', 'gate', lo, 0, 4, 8);
  part('bridge_s', 'gate', lo, S - 8, 4, 8);
  part('bridge_w', 'gate', 0, lo, 8, 4);
  part('bridge_e', 'gate', S - 8, lo, 8, 4);
  each(b, 'tile.lamp_pole', [
    [lo - 1, 9],
    [hi + 1, S - 10],
    [9, lo - 1],
    [S - 10, hi + 1],
  ]);

  // Lamp Deck: civic things only. The Waystone in a ring of lamps, the boards, the rain cistern,
  // and the lamp mast, the tallest thing in the Mire that anyone still climbs.
  deck(29, 35, 38, 26);
  part('lamp_deck', 'square', 30, 36, 36, 24);
  const st = STILTWATER_STONE;
  b.place('fixture.waystone', st.x, st.y);
  each(b, 'tile.lamp_pole', [
    [st.x - 3, st.y - 2],
    [st.x + 3, st.y - 2],
    [30, 58],
    [65, 58],
    [30, 37],
    [65, 37],
  ]);
  each(b, 'tile.board', [
    [32, 37],
    [33, 37],
    [34, 37],
    [54, 37],
    [55, 37],
  ]);
  b.place('fixture.post_stand', 36, 38);
  b.place('fixture.party_board', 57, 38);
  b.object(35, 55, 'tile.cistern');
  each(b, 'tile.mast_foot', [[LAMP_MAST.x, LAMP_MAST.y]]);
  for (let k = 1; k < LAMP_MAST_HEIGHT - 1; k++)
    b.object(LAMP_MAST.x, LAMP_MAST.y - k, 'tile.mast_pole');
  b.object(LAMP_MAST.x, LAMP_MAST.y - LAMP_MAST_HEIGHT + 1, 'tile.mast_lamp');
  each(b, 'tile.stump', [
    [33, 47 - 3],
    [58, 44],
    [40, 57],
    [43, 57],
    [53, 57],
  ]);
  for (let x = 30; x < 66; x++)
    if ((x < lo - 1 || x > hi + 1) && x % 2 === 0) {
      b.object(x, 35, 'tile.rope_h').object(x + 1, 35, 'tile.rope_h');
      b.object(x, 60, 'tile.rope_h').object(x + 1, 60, 'tile.rope_h');
    }

  // A dry pocket among the stilts, with black water all round it: only a diver comes up in it. And the
  // request board, by the other boards (POW-M9-03 part B).
  b.rect(2, 53, 3, 4, Terrain.Slate);
  b.place('fixture.board_stiltwater', 52, 39);

  // Cooper's Row, north-west: smithy, carpentry and stilt shop, tailor, tinker, and the rune house
  // at its quiet end. One lane before all of them.
  deck(4, 11, 42, 15);
  street('coopers_row', 4, 19, 42, 4);
  const shops: [string, number, number, number, readonly string[]][] = [
    ['smithy', 36, 9, 4, ['fixture.anvil']],
    ['stilt_shop', 25, 10, 4, ['fixture.workbench']],
    ['tailor', 15, 9, 4, ['fixture.loom']],
  ];
  for (const [id, x, w, door, stations] of shops) {
    tarHouse(b, x, 14, w, 5, door, id);
    part(id, 'craft_row', x, 14, w, 5);
    stations.forEach((s, i) => b.place(s, x + 1 + i * 3, 19));
  }
  tarHouse(b, 5, 14, 9, 5, 4, 'rune house');
  part('rune_house', 'rune_house', 5, 14, 9, 5);
  b.place('fixture.tablet', 6, 19);
  b.place('fixture.rune_stone', 12, 19);
  // The tinker works off a second deck south of the lane.
  deck(6, 23, 14, 9);
  tarHouse(b, 7, 25, 9, 5, 4, 'tinker');
  part('tinker', 'craft_row', 7, 25, 9, 5);
  deck(6, 30, 14, 2);
  deck(17, 23, 3, 9);
  b.place('fixture.tinker_bench', 8, 30);
  each(b, 'tile.log_pile', [
    [35, 23],
    [36, 23],
    [33, 25],
  ]);
  each(b, 'tile.crate', [
    [44, 25],
    [24, 24],
  ]);
  each(b, 'tile.barrel', [
    [43, 25],
    [25, 24],
    [14, 24],
  ]);
  b.object(44, 12, 'tile.lamp_pole').object(4, 24, 'tile.lamp_pole');

  // The Stills, north-east: the apothecary and its copper, and the healer's house.
  deck(50, 11, 42, 15);
  street('stills_walk', 50, 19, 42, 4);
  tarHouse(b, 52, 13, 14, 6, 6, 'apothecary');
  part('apothecary', 'craft_row', 52, 13, 14, 6);
  b.place('fixture.alchemy_table', 54, 19);
  b.place('fixture.alchemy_table', 62, 19);
  each(b, 'tile.still', [
    [68, 17],
    [71, 17],
    [74, 17],
  ]);
  each(b, 'tile.jars', [
    [69, 18],
    [72, 18],
    [67, 24],
    [70, 24],
  ]);
  tarHouse(b, 78, 14, 11, 5, 5, "healer's house");
  part('healers_house', 'home', 78, 14, 11, 5);
  b.object(76, 24, 'tile.drying_rack').object(77, 24, 'tile.drying_rack');
  b.object(51, 12, 'tile.lamp_pole').object(90, 24, 'tile.lamp_pole');

  // The Dry Boot, south-west: the inn's front and its yard, with the bed, the chest, the cook pot
  // and the mirror, fenced as the other hubs' inns are.
  deck(4, 62, 38, 26);
  street('inn_walk', 20, 62, 26, 3);
  deck(20, 62, 3, 26);
  tarHouse(b, 5, 63, 14, 5, 6, 'inn');
  part('inn', 'inn', 5, 63, 14, 5);
  b.claim(5, 69, 14, 8, 'inn yard');
  b.fence(5, 69, 18, 69, [5, 6, 7]);
  b.fence(5, 76, 18, 76);
  b.fence(5, 69, 5, 76);
  b.fence(18, 69, 18, 76, [3, 4]);
  part('inn_yard', 'inn', 5, 69, 14, 8);
  b.place('fixture.bed', 7, 71);
  b.place('fixture.storage', 10, 72);
  b.place('prop.camp_pot', 13, 73);
  b.place('fixture.oven', 16, 71);
  b.place('fixture.mirror', 7, 74);
  b.place('fixture.mailbox', 16, 74);
  b.object(4, 68, 'tile.barrel').object(19, 68, 'tile.lamp_pole');
  // The hatch to the inn's cellar, between two casks (dungeons/sunkenMireMinis `mm1`).
  b.object(29, 66, 'tile.barrel').object(31, 66, 'tile.barrel');

  // Punt Market, south-east: Petra's counter, two stalls sold from punts, the terminal.
  deck(50, 62, 42, 14);
  street('market_walk', 50, 69, 42, 4);
  tarHouse(b, 52, 64, 12, 5, 9, "Petra's counter", [2, 3, 4, 5]);
  part('petra_counter', 'market', 52, 64, 12, 5);
  part('punt_market', 'market', 66, 62, 24, 6);
  b.place('fixture.market_terminal', 88, 67);
  each(b, 'tile.punt', [
    [70, 75],
    [79, 75],
  ]);
  each(b, 'tile.crate', [
    [67, 64],
    [68, 64],
    [80, 64],
  ]);
  each(b, 'tile.barrel', [
    [72, 63],
    [84, 64],
  ]);
  each(b, 'tile.rack_fish', [
    [75, 64],
    [76, 64],
  ]);
  each(b, 'tile.eel_trap', [
    [86, 63],
    [87, 63],
  ]);
  each(b, 'tile.lamp_pole', [
    [65, 74],
    [91, 74],
  ]);

  // Homes: eight on their own small decks, and two house plots for the player with a walled garden
  // of boards each. Every deck reaches a walk by a gangway three wide.
  const homes: [number, number][] = [
    [10, 36],
    [19, 36],
    [10, 52],
    [19, 52],
    [71, 36],
    [80, 36],
    [71, 52],
    [80, 52],
  ];
  homes.forEach(([x, y], i) => {
    const north = y < lo;
    deck(x - 1, y - 1, 10, 9);
    tarHouse(b, x, y, 7, 5, 3, `home ${i + 1}`);
    part(`home_${i + 1}`, 'home', x, y, 7, 5);
    // The gangway: to the walk below for the north row, round the side for the south one.
    if (north) deck(x + 1, y + 5, 3, lo - y - 5);
    else deck(x + 7, hi + 1, 2, y + 7 - hi);
    b.object(x, y + 6, ['tile.barrel', 'tile.jars', 'tile.eel_trap', 'tile.log_pile'][i % 4]!);
  });
  [24, 33].forEach((x, i) => {
    tarHouse(b, x, 70, 8, 5, 3, `house plot ${i + 1}`);
    part(`house_plot_${i + 1}`, 'home', x, 70, 8, 5);
    b.claim(x, 77, 8, 6, `house plot ${i + 1} yard`);
    b.rect(x + 1, 78, 6, 4, Terrain.Dirt);
    b.fence(x, 77, x + 7, 77, [3, 4]);
    b.fence(x, 82, x + 7, 82);
    b.fence(x, 77, x, 82);
    b.fence(x + 7, 77, x + 7, 82);
  });
  b.object(42, 66, 'tile.lamp_pole');

  // The bridges' rope rails, over open water only: a gangway keeps its way on.
  const rope = (x: number, y: number, dir: 'h' | 'v'): void => {
    if (b.get(x, y).ground === Terrain.BlackWater) b.object(x, y, `tile.rope_${dir}`);
  };
  for (let k = 0; k < 8; k++)
    for (const d of [k, S - 1 - k]) {
      rope(lo - 1, d, 'v');
      rope(hi + 1, d, 'v');
      rope(d, lo - 1, 'h');
      rope(d, hi + 1, 'h');
    }

  // Open water left between the decks holds lilies, and a moored punt or two.
  for (let y = 1; y < S - 1; y++)
    for (let x = 1; x < S - 1; x++) {
      const c = b.get(x, y);
      if (c.ground !== Terrain.BlackWater || c.object || c.detail) continue;
      const k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 5;
      if (k % 23 === 0) b.detail(x, y, 'tile.lilypad');
    }
  each(b, 'tile.punt', [
    [24, 30],
    [56, 30],
    [27, 91],
    [80, 81],
  ]);
  return b.toStamp('stiltwater');
}

export const STILTWATER_STAMPS: readonly StampV2[] = [stiltwater()];
