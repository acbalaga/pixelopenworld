import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';
import type { TownPart } from './hearthford';
import { each } from './ironvale';

/*
 * Highhearth (POW-M9-04, regions/06-frostspine section 4): a monastery of stone courts on one level,
 * walled, with south, west and east gates and the bell tower on its north side. Laid out by the hub
 * rules in design/02 (D18): the Hearth Court holds civic things only, and every station stands on the
 * lane before its workshop. The Great Hearth warms the whole court. Its people, stock and requests
 * come with POW-M9-05.
 */

/** Highhearth is 96 x 96 tiles: three chunks square. */
export const HIGHHEARTH_SIZE = 96;
/** The open tiles of each gate, along the side it is on. */
export const HIGHHEARTH_GATE = { lo: 46, hi: 49 } as const;
/** Its Waystone, in the Hearth Court, in stamp tiles. */
export const HIGHHEARTH_STONE = { x: 39, y: 43 } as const;
/** The middle of the Great Hearth's fire, in stamp tiles. */
export const GREAT_HEARTH = { x: 57, y: 43 } as const;
/** The bell tower's foot (its middle tile), and how many tiles tall it is. */
export const BELL_TOWER_AT = { x: 22, y: 17 } as const;
export const ABBEY_TOWER_HEIGHT = 12;
/** Highhearth's districts, in town tiles, for the hub rule checks (design/02). */
export const HIGHHEARTH_PARTS: TownPart[] = [];

/** A house of pale stone under a snowed roof, a door in the front, lit windows either side. */
export function abbeyHouse(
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
      const part =
        j < h - 1
          ? ''
          : i === door
            ? '_door'
            : counter.includes(i)
              ? '_counter'
              : i % 2 === (door + 1) % 2
                ? '_window'
                : '';
      b.ground(x + i, y + j, Terrain.Court);
      b.object(x + i, y + j, `tile.wall_abbey${part}`);
      if (j < 2) {
        const col = i === 0 ? 'l' : i === w - 1 ? 'r' : 'm';
        b.overhead(x + i, y + j, `tile.roof_snow_${j}${col}`);
      }
    }
}

/** A fire in a brazier: the picture, and the warmth round it. */
export function fireAt(b: StampBuilder, x: number, y: number): void {
  b.object(x, y, 'tile.brazier').place('fixture.brazier', x, y);
}

function highhearth(): StampV2 {
  const S = HIGHHEARTH_SIZE;
  const { lo, hi } = HIGHHEARTH_GATE;
  const b = new StampBuilder(S, S, Terrain.Snow);
  const part = (
    id: string,
    kind: TownPart['kind'],
    x: number,
    y: number,
    w: number,
    h: number,
  ): void => void HIGHHEARTH_PARTS.push({ id, kind, rect: { x, y, w, h } });
  const street = (id: string, x: number, y: number, w: number, h: number): void => {
    b.rect(x, y, w, h, Terrain.Court);
    part(id, 'street', x, y, w, h);
  };

  // The outer wall, two tiles deep with snow along its top, open at the three gates.
  for (let k = 0; k < S; k++) {
    const gap = k >= lo && k <= hi;
    b.object(k, 0, 'tile.wall_abbey_top').object(k, 1, 'tile.wall_abbey');
    if (!gap) {
      b.object(k, S - 2, 'tile.wall_abbey_top').object(k, S - 1, 'tile.wall_abbey');
      if (k > 1 && k < S - 2)
        b.object(0, k, 'tile.wall_abbey_top').object(S - 1, k, 'tile.wall_abbey_top');
    }
  }

  // The long street from gate to gate, and the way south from the court.
  street('gate_street', 0, lo, S, 4);
  street('south_street', lo, 50, 4, S - 50);
  part('gate_s', 'gate', lo, S - 4, 4, 4);
  part('gate_w', 'gate', 0, lo, 4, 4);
  part('gate_e', 'gate', S - 4, lo, 4, 4);
  for (const [x, y] of [
    [lo - 2, S - 4],
    [hi + 2, S - 4],
    [4, lo - 2],
    [4, hi + 2],
    [S - 5, lo - 2],
    [S - 5, hi + 2],
  ] as const)
    fireAt(b, x, y);

  // The Hearth Court: civic things only. The Great Hearth, the Waystone, the boards and the spring.
  b.rect(29, 33, 38, 28, Terrain.Court);
  part('hearth_court', 'square', 30, 34, 36, 26);
  b.place('fixture.waystone', HIGHHEARTH_STONE.x, HIGHHEARTH_STONE.y);
  const g = GREAT_HEARTH;
  b.object(g.x, g.y, 'tile.great_hearth').place('fixture.hearth_fire', g.x, g.y);
  each(b, 'tile.hearth_rim', [
    [g.x - 1, g.y],
    [g.x + 1, g.y],
    [g.x, g.y - 1],
  ]);
  // Benches facing the fire.
  each(b, 'tile.stump', [
    [g.x - 4, g.y],
    [g.x + 4, g.y],
    [g.x - 3, g.y - 3],
    [g.x + 3, g.y - 3],
    [g.x - 3, g.y - 7],
  ]);
  each(b, 'tile.board', [
    [32, 35],
    [33, 35],
    [34, 35],
    [36, 35],
    [37, 35],
  ]);
  // The request board, by the notice boards (POW-M9-05 part B).
  b.place('fixture.board_highhearth', 44, 38);
  b.place('fixture.post_stand', 40, 36);
  b.place('fixture.party_board', 43, 36);
  // The spring: a warm basin that never freezes.
  b.rect(33, 54, 4, 3, Terrain.Spring);
  each(b, 'tile.snow_rock_0', [
    [32, 53],
    [37, 57],
  ]);
  each(b, 'tile.snow_rock_1', [
    [37, 53],
    [32, 57],
  ]);
  fireAt(b, 31, 59);
  fireAt(b, 64, 59);
  each(b, 'tile.snow_flags', [
    [52, 34],
    [53, 34],
    [61, 34],
    [62, 34],
  ]);

  // The craft cloister, north-east: one lane before all of it, and a way down to the court.
  street('cloister_lane', 4, 22, 88, 4);
  street('cloister_walk', 46, 26, 4, 8);
  const shops: [string, number, number, number, string[], TownPart['kind']][] = [
    ['smithy', 52, 11, 5, ['fixture.great_hearth', 'fixture.anvil'], 'craft_row'],
    ['sled_shop', 65, 10, 4, ['fixture.workbench'], 'craft_row'],
    ['tailor', 77, 9, 4, ['fixture.loom'], 'craft_row'],
  ];
  for (const [id, x, w, door, stations, kind] of shops) {
    abbeyHouse(b, x, 16, w, 6, door, id);
    part(id, kind, x, 16, w, 6);
    stations.forEach((s, i) => b.place(s, x + 1 + i * 3, 22));
  }
  each(b, 'tile.sled_rack', [
    [66, 27],
    [68, 27],
    [70, 27],
  ]);
  each(b, 'tile.pine_logs', [
    [73, 27],
    [74, 27],
    [63, 20],
  ]);
  fireAt(b, 50, 20);
  fireAt(b, 88, 27);
  // South of the lane: the tinker and the apothecary.
  abbeyHouse(b, 52, 27, 9, 5, 4, 'tinker');
  part('tinker', 'craft_row', 52, 27, 9, 5);
  b.place('fixture.tinker_bench', 53, 32);
  abbeyHouse(b, 77, 28, 11, 5, 5, 'apothecary');
  part('apothecary', 'craft_row', 77, 28, 11, 5);
  b.rect(76, 33, 13, 2, Terrain.Court);
  b.place('fixture.alchemy_table', 78, 33);
  b.object(86, 33, 'tile.drying_rack');

  // North-west: the bell tower on its own terrace, and the rune house at the quiet end.
  b.rect(12, 14, 22, 8, Terrain.Court);
  const t = BELL_TOWER_AT;
  b.claim(t.x - 1, t.y - ABBEY_TOWER_HEIGHT + 1, 3, ABBEY_TOWER_HEIGHT, 'bell tower');
  for (let k = 0; k < ABBEY_TOWER_HEIGHT - 2; k++) {
    const y = t.y - k;
    const belfry = k === ABBEY_TOWER_HEIGHT - 4;
    b.object(t.x - 1, y, 'tile.abbey_shaft_l').object(t.x + 1, y, 'tile.abbey_shaft_r');
    b.object(
      t.x,
      y,
      k === 0 ? 'tile.wall_abbey_door' : belfry ? 'tile.abbey_belfry' : 'tile.abbey_shaft_m',
    );
  }
  b.object(t.x, t.y - ABBEY_TOWER_HEIGHT + 2, 'tile.abbey_cap');
  part('bell_tower', 'hall', t.x - 1, t.y, 3, 1);
  each(b, 'tile.bell_rack', [
    [t.x - 4, t.y + 2],
    [t.x + 4, t.y + 2],
  ]);
  fireAt(b, t.x - 6, t.y + 3);
  fireAt(b, t.x + 6, t.y + 3);
  abbeyHouse(b, 4, 15, 8, 6, 3, 'rune house');
  part('rune_house', 'rune_house', 4, 15, 8, 6);
  b.rect(4, 21, 8, 1, Terrain.Court);
  b.place('fixture.tablet', 4, 22);
  b.place('fixture.rune_stone', 11, 22);

  // The guesthouse, south-east: its front, and a yard with the bed, the chest, the pot and the mirror.
  street('guest_walk', 50, 63, 42, 3);
  street('guest_lane', 72, 66, 3, 26);
  abbeyHouse(b, 76, 67, 14, 5, 6, 'guesthouse');
  part('guesthouse', 'inn', 76, 67, 14, 5);
  b.claim(76, 73, 14, 8, 'guesthouse yard');
  b.rect(75, 72, 16, 10, Terrain.Court);
  b.fence(76, 73, 89, 73, [5, 6, 7]);
  b.fence(76, 80, 89, 80);
  b.fence(76, 73, 76, 80, [3, 4]);
  b.fence(89, 73, 89, 80);
  part('guest_yard', 'inn', 76, 73, 14, 8);
  b.place('fixture.bed', 78, 75);
  b.place('fixture.storage', 81, 76);
  b.place('prop.camp_pot', 84, 77);
  b.place('fixture.oven', 87, 75);
  b.place('fixture.mirror', 78, 78);
  // The cellar hatch (`dungeons/frostspineMinis`), its lid propped behind it.
  b.object(82, 76, 'tile.crate');
  b.place('fixture.mailbox', 87, 78);
  fireAt(b, 80, 79);
  fireAt(b, 71, 68);

  // The pilgrim market, south-west: Signe's counter, two day stalls' pitches, the terminal.
  street('market_walk', 4, 69, 42, 4);
  b.rect(4, 73, 42, 5, Terrain.Court);
  abbeyHouse(b, 30, 63, 12, 6, 9, "Signe's counter", [2, 3, 4, 5]);
  part('signe_counter', 'market', 30, 63, 12, 6);
  part('pilgrim_market', 'market', 5, 63, 24, 6);
  b.rect(5, 63, 24, 6, Terrain.Court);
  b.place('fixture.market_terminal', 7, 68);
  each(b, 'tile.crate', [
    [11, 64],
    [12, 64],
    [25, 64],
  ]);
  each(b, 'tile.barrel', [
    [13, 64],
    [26, 64],
    [20, 63],
  ]);
  each(b, 'tile.fodder', [
    [6, 76],
    [8, 77],
  ]);
  each(b, 'tile.snow_flags', [
    [15, 63],
    [16, 63],
    [17, 63],
  ]);
  fireAt(b, 28, 74);
  fireAt(b, 5, 74);

  // Cells and houses: four by the west gate, three by the east, and two house plots for the player.
  const homes: [number, number][] = [
    [6, 36],
    [16, 36],
    [6, 53],
    [16, 53],
    [71, 37],
    [80, 37],
    [80, 53],
  ];
  homes.forEach(([x, y], i) => {
    abbeyHouse(b, x, y, 7, 5, 3, `home ${i + 1}`);
    part(`home_${i + 1}`, 'home', x, y, 7, 5);
    // A swept path from the door: down to the street, or back up to it round the side.
    if (y < lo) b.rect(x + 2, y + 5, 3, lo - y - 5, Terrain.Court);
    else b.rect(x + 7, hi + 1, 2, y + 6 - hi, Terrain.Court).rect(x, y + 5, 9, 2, Terrain.Court);
    b.object(x, y + 6, ['tile.barrel', 'tile.pine_logs', 'tile.crate', 'tile.pine_logs'][i % 4]!);
  });
  [54, 63].forEach((x, i) => {
    abbeyHouse(b, x, 70, 8, 5, 3, `house plot ${i + 1}`);
    part(`house_plot_${i + 1}`, 'home', x, 70, 8, 5);
    b.claim(x, 77, 8, 6, `house plot ${i + 1} yard`);
    b.rect(x, 75, 8, 2, Terrain.Court);
    b.rect(x + 1, 78, 6, 4, Terrain.Dirt);
    b.fence(x, 77, x + 7, 77, [3, 4]);
    b.fence(x, 82, x + 7, 82);
    b.fence(x, 77, x, 82);
    b.fence(x + 7, 77, x + 7, 82);
  });

  // Snow heaped where nobody sweeps.
  for (let y = 3; y < S - 3; y++)
    for (let x = 2; x < S - 2; x++) {
      const c = b.get(x, y);
      if (c.ground !== Terrain.Snow || c.object || c.detail) continue;
      const k = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 5;
      if (k % 7 === 0) b.ground(x, y, Terrain.DeepSnow);
      else if (k % 41 === 1) b.object(x, y, `tile.snow_rock_${k & 1}`);
      else if (k % 29 === 2) b.object(x, y, 'tile.snow_bush');
    }
  return b.toStamp('highhearth');
}

export const HIGHHEARTH_STAMPS: readonly StampV2[] = [highhearth()];
