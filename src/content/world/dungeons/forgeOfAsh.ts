/**
 * The Forge of Ash (POW-M8-08 part B2a, regions/04-ironvale section 8, design in
 * `docs/design/regions/04-ironvale-dungeons-b2.md`): an ancient smelter under Cinderwell's largest
 * spring. Idea: heat and quenching. Hot rooms drain Stamina (`hot`), molten runs block the way, and
 * water (a Tide technique, or a steam valve) crusts a run over for a short time (`molten`).
 *
 * - The cold hall: one run across it, and the valve on the near bank that crusts it. It glows back.
 * - The bellows gallery (hot): two runs; the second's valve is far up the bank, so run for it.
 * - The working forge: the hearth still burns. Smithing 25 smiths the forge key at it, and the key
 *   opens the side door straight to the pour. Without it, the long way round.
 * - The moulding floor: rows of ingot moulds with a run between each row, a valve before each.
 * - The pour: the Slag Golem under the great crucible. Hot, it is fast and turns most of a blow;
 *   wet from a Tide hit or a quench tub it charges past, it slows and cracks.
 * - The master smith's niche (return secret): its door opens for a Fine tier 4 hammer. Inside, the
 *   master smith's notes on the deepiron cuirass (a recipe scroll) and fragment slot IV-F08.
 *
 * Rooms sit in the rock under the springs' east, from chunk row 14, on 32 tile cells.
 */
import { defineDungeon, type RoomSpec } from './build';
import { roomMaps, type RoomKeys } from './draw';
import { chest, gate, lever, reading, skilled } from './parts';
import type { DungeonEdge } from './types';
import type { FixtureDef } from '../fixtures';
import { LOOKS } from './looks';

const ID = 'dungeon.forge_of_ash';
/** Set when the master smith's chest is opened: the Master's Anvil Thread asks for it (POW-M8-10). */
export const MASTER_NICHE_FLAG = 'flag.iv_master_niche';
export const FORGE_OF_ASH_ORIGIN = { x: 256, y: 14 * 32 } as const;

const M = roomMaps({
  // The cold hall: the mouth, a channel the valve on the near bank crusts, and the niche door.
  f1: [
    '################',
    '#######X########',
    '#####.....######',
    '####.......##N##',
    '###.......Y.#.##',
    '###..v......#d##',
    '##mmmmmmmmmmm..#',
    '##.............#',
    '##..O......O...#',
    '##.............#',
    '###..k........##',
    '#####..A..######',
    '################',
  ],
  // The bellows gallery (hot): two runs across it, a valve above each; the second's far from it.
  f2: [
    '##############',
    '######A#######',
    '####......####',
    '###b.O.....###',
    '##B..u.....###',
    '##B........###',
    '##aaaaaaaaaa##',
    '##B........###',
    '##B...e....###',
    '##B........###',
    '###..O.....###',
    '###..r.....###',
    '##B.........##',
    '##B.........##',
    '##cccccccccc##',
    '##B........###',
    '##B..e.....###',
    '###........###',
    '####...C..####',
    '##############',
  ],
  // The working forge: the hearth and anvil, and the side door the forge key opens.
  f3: [
    '####################',
    '########C###########',
    '######.......#######',
    '####..........######',
    '###....f..w....#####',
    '###............#####',
    '##..O........O..####',
    '##..............g.K#',
    '###.............####',
    '####...........#####',
    '#####..e.D....######',
    '####################',
  ],
  // The moulding floor: rows of ingot moulds, a run between each row, a valve before each run.
  f4: [
    '##########################',
    '############D#############',
    '##########......##########',
    '########1.........########',
    '#####..O..O..O..O..O..####',
    '#####lllllllllllllllllll##',
    '####2.................####',
    '####..O..O..O..O..O..#####',
    '####nnnnnnnnnnnnnnnnnnn###',
    '###3..................####',
    '####..O..O..O..O..O..#####',
    '####oooooooooooooooooooo##',
    '####........e.........####',
    '#######.....E.....########',
    '##########################',
  ],
  // The pour: the casting pit under the great crucible, three quench tubs on its rim.
  f5: [
    '##########################',
    '###########E##############',
    '#########........#########',
    '#######............#######',
    '#####.....q....q.....#####',
    '####........cc........####',
    '###K........cc.........###',
    '###......p......p.......##',
    '####..........w.........##',
    '####...................###',
    '#####.......q.........####',
    '######..............######',
    '########....h...Y.########',
    '##########################',
  ],
  // The master smith's niche, behind the door the anvil wakes: a cold forge and its anvil.
  f6: [
    '############',
    '#####N######',
    '####....####',
    '###..a..t###',
    '###......###',
    '###.h....###',
    '############',
  ],
});

const KEYS: RoomKeys = {
  B: 'engine',
  O: 'vat',
  k: 'barrel',
};
const SPRITE = 'spawner.ivd_ember_sprite';
const TOAD = 'spawner.ivd_furnace_toad';

const SPECS: readonly RoomSpec[] = [
  {
    id: 'f1',
    col: 0,
    row: 0,
    ...M.size('f1'),
    keys: {
      v: 'fixture.fa_valve_hall',
      m: 'fixture.fa_run_hall',
      d: 'fixture.fa_master_door',
    },
  },
  {
    id: 'f2',
    col: 1,
    row: 0,
    ...M.size('f2'),
    keys: {
      u: 'fixture.fa_valve_gallery_a',
      a: 'fixture.fa_run_gallery_a',
      r: 'fixture.fa_valve_gallery_b',
      c: 'fixture.fa_run_gallery_b',
      b: SPRITE,
      e: TOAD,
    },
    extra: { hot: true },
  },
  {
    id: 'f3',
    col: 2,
    row: 0,
    ...M.size('f3'),
    keys: {
      O: 'kiln',
      f: 'fixture.fa_forge',
      w: 'fixture.fa_key_pattern',
      g: 'fixture.fa_side_door',
      e: TOAD,
    },
    extra: { hot: true },
  },
  {
    id: 'f4',
    col: 0,
    row: 1,
    ...M.size('f4'),
    keys: {
      O: 'crates',
      '1': 'fixture.fa_valve_mould_a',
      l: 'fixture.fa_run_mould_a',
      '2': 'fixture.fa_valve_mould_b',
      n: 'fixture.fa_run_mould_b',
      '3': 'fixture.fa_valve_mould_c',
      o: 'fixture.fa_run_mould_c',
      e: SPRITE,
    },
    extra: { hot: true },
  },
  {
    id: 'f5',
    col: 1,
    row: 1,
    ...M.size('f5'),
    keys: {
      c: 'kiln',
      q: 'fixture.fa_quench_tub',
      p: 'fixture.fa_run_pour',
      w: 'spawner.fa_slag_golem',
      h: 'fixture.fa_chest_pour',
    },
    extra: { hot: true },
  },
  {
    id: 'f6',
    col: 2,
    row: 1,
    ...M.size('f6'),
    keys: {
      a: 'fixture.fa_master_anvil',
      h: 'fixture.fa_chest_master',
      // Old writing (IV-F08).
      t: 'fixture.lore_iv_f08',
    },
  },
];

const EDGES: readonly DungeonEdge[] = [
  { ...M.join('f1', 'f2', 'A'), kind: 'open' },
  { ...M.join('f2', 'f3', 'C'), kind: 'open' },
  { ...M.join('f3', 'f4', 'D'), kind: 'open' },
  { ...M.join('f4', 'f5', 'E'), kind: 'open' },
  // The side door: the forge key opens it, straight from the forge to the pour.
  { ...M.join('f3', 'f5', 'K'), kind: 'open', skill: 'skill.smithing' },
  // The master smith's niche, behind its door in the cold hall.
  { ...M.join('f1', 'f6', 'N'), kind: 'open' },
  // From the pour back up to the cold hall's near bank once the Golem is down: the slag chute.
  { ...M.join('f5', 'f1', 'Y'), kind: 'shortcut' },
];

/** A molten run, crusted by its valve. */
const run = (name: string, valve: string): FixtureDef => ({
  kind: `fixture.${name}`,
  type: 'molten',
  sprite: 'prop.molten',
  size: 16,
  flat: true,
  molten: { valve: `fixture.${valve}` },
});
const valve = (name: string): FixtureDef => lever(name, { sprite: 'prop.steam_valve' });

const PARTS: FixtureDef[] = [
  valve('fa_valve_hall'),
  run('fa_run_hall', 'fa_valve_hall'),
  valve('fa_valve_gallery_a'),
  run('fa_run_gallery_a', 'fa_valve_gallery_a'),
  valve('fa_valve_gallery_b'),
  run('fa_run_gallery_b', 'fa_valve_gallery_b'),
  valve('fa_valve_mould_a'),
  run('fa_run_mould_a', 'fa_valve_mould_a'),
  valve('fa_valve_mould_b'),
  run('fa_run_mould_b', 'fa_valve_mould_b'),
  valve('fa_valve_mould_c'),
  run('fa_run_mould_c', 'fa_valve_mould_c'),
  // The pour's spilled runs have no valve: Tide crusts them, or go round.
  {
    kind: 'fixture.fa_run_pour',
    type: 'molten',
    sprite: 'prop.molten',
    size: 16,
    flat: true,
  },
  // The working forge: Smithing 25 smiths the forge key, and the side door opens to it.
  skilled('fa_forge', 'smithing', 25),
  gate('fa_side_door', 'fa_forge'),
  reading('fa_key_pattern', 'board'),
  {
    kind: 'fixture.fa_quench_tub',
    type: 'decor',
    sprite: 'prop.quench_tub',
    size: 14,
    quench: true,
  },
  // The master smith's door: it opens for a Fine tier 4 hammer, which is kept.
  {
    kind: 'fixture.fa_master_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    shown: { item: 'item.hammer_deepiron', minQ: 1 },
  },
  { kind: 'fixture.fa_master_anvil', type: 'decor', sprite: 'prop.anvil', size: 12 },
  chest(ID, 'fa_chest_pour', {
    items: [
      { item: 'item.deepiron_ingot', qty: 3 },
      { item: 'item.fire_opal', qty: 1 },
    ],
    coin: 170,
  }),
  chest(
    ID,
    'fa_chest_master',
    { items: [{ item: 'item.scroll_cuirass_deepiron', qty: 1 }], coin: 120 },
    { setsFlag: MASTER_NICHE_FLAG },
  ),
];

/** The Forge of Ash, its mouth the stone door behind the great spring. */
export function forgeOfAshAt(mouth: { x: number; y: number }) {
  return defineDungeon({
    id: ID,
    prefix: 'fa',
    origin: FORGE_OF_ASH_ORIGIN,
    theme: 'forge',
    keys: KEYS,
    rooms: SPECS,
    edges: EDGES,
    mouth: {
      at: mouth,
      exit: M.at('f1', 'X'),
      kind: 'fixture.fa_mouth',
      exitKind: 'fixture.fa_exit',
      more: LOOKS.opening,
    },
    def: {
      // Tide and the valves both crust the runs, so no skill is needed; Smithing opens a side way.
      skills: ['skill.smithing'],
      entrance: 'f1',
      boss: 'boss.slag_golem',
      region: 'ironvale',
      estMinutes: 35,
    },
    parts: PARTS,
  });
}
