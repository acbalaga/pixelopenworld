import type { FixtureDef } from '../fixtures';
import { dressed } from '../dungeons/build';
import { bell, block, cart, gate, lever, plate, target, thrower, vent } from '../dungeons/parts';
import type { FarLand } from './lands';
import { FAR_THEME } from './rooms';
import { FAR_ROOM } from './slot';

/**
 * What the small dungeons' puzzles are made of (POW-M11-04): a set for each room of a dungeon, so two puzzles
 * in one never answer to each other, in the looks of each land.
 */
const ROOMS = 6;
/** The letter in a room's picture that opens its gate: a weight, a lever, the last bell, or a target. */
export const FAR_KEYS = ['p', 'l', '3', 'x'] as const;
export type FarKey = (typeof FAR_KEYS)[number];
export const FAR_PART_CHARS = 'pbBl123Txv';

const name = (land: FarLand, room: number, part: string): string => `fd_${land}_${room}_${part}`;
/** The fixture a letter stands for in a room of a dungeon. A gate is `g` and the letter that opens it. */
export const farPart = (land: FarLand, room: number, part: string): string =>
  `fixture.${name(land, room, part)}`;

/** A vent in a floor, a little kinder than the ones above. */
const FLOOR_VENT = { radius: 18, telegraph: 36, active: 20, period: 130, damage: 45 } as const;

function setOf(land: FarLand, room: number): FixtureDef[] {
  const n = (part: string): string => name(land, room, part);
  const order = `${n('bells')}`;
  return [
    ...FAR_KEYS.map((k) => gate(n(`g${k}`), n(k))),
    plate(n('p')),
    block(n('b'), FAR_ROOM, n('gp')),
    cart(n('B'), FAR_ROOM, n('gp')),
    lever(n('l'), { latch: true }),
    bell(n('1'), order, 1),
    bell(n('2'), order, 2),
    bell(n('3'), order, 3),
    thrower(n('T'), 2),
    target(n('x')),
    vent(n('v'), '_steam', FLOOR_VENT),
  ];
}

export const FAR_PARTS: readonly FixtureDef[] = (Object.keys(FAR_THEME) as FarLand[]).flatMap(
  (land) =>
    Array.from({ length: ROOMS }, (_, i) => setOf(land, i))
      .flat()
      .map((f) => dressed(f, FAR_THEME[land])),
);
