/**
 * The shaft hall (POW-M9-09, regions/09-the-undercroft): the one room all ten lifts come to, inside the
 * ring of the first depth, with a stair up to Hearthford's square. A cage door here opens once its lift has
 * been mended from below. It belongs to no depth, so it is a room of the region and not of a dungeon.
 */
import type { StampV2 } from '../../../sim/world/stamp';
import type { FixtureDef } from '../fixtures';
import { SHAFT, SHAFT_STAIR } from '../undercroftStairs';
import { drawRoom } from './draw';
import { gate } from './parts';
import { cageAt, fill, liftFlag } from './undercroftParts';

/** How many depths there are, and lifts to them. */
export const DEPTHS_OPEN = 10;
const TEN = Array.from({ length: DEPTHS_OPEN }, (_, i) => i + 1);

const MAP = fill([
  '######################',
  '######################',
  '######################',
  '####1##2##3##4##5#####',
  '####a##b##c##d##e#####',
  '##..................##',
  '##..................##',
  '##...O........O.....##',
  '##.###############..##',
  '##.###############..##',
  '##.#6##7##8##9##0#..##',
  '##.#f##h##i##j##k#..##',
  '##..................##',
  '##..................##',
  '##...O....S...O.....##',
  '##..................##',
  '####..............####',
  '######################',
]);

/** The hall as a stamp. The working cages are the depths' own fixtures, placed by their dungeons. */
export const SHAFT_STAMP: StampV2 = drawRoom('uc_shaft_hall', MAP, {
  theme: 'uc1',
  keys: {
    ...Object.fromEntries(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((c) => [c, '*'])),
    ...Object.fromEntries([...'abcdefhijk'].map((c, i) => [c, `fixture.uc_cage_${i + 1}`])),
    S: 'fixture.cross_uc_shaft_undercroft',
  },
  doors: [],
  taken: TEN.map((n) => ({ x: cageAt(n).x - SHAFT.x, y: cageAt(n).y - SHAFT.y })),
});

export const SHAFT_FIXTURES: readonly FixtureDef[] = [
  ...TEN.map((n) =>
    gate(`uc_cage_${n}`, undefined, { sprite: 'prop.uc_cage_door', flagGate: liftFlag(n) }),
  ),
  {
    kind: 'fixture.cross_uc_shaft_undercroft',
    type: 'portal',
    sprite: 'prop.uc_stair_up',
    cross: { region: 'dawnmeadow', ...SHAFT_STAIR.land },
  },
];
