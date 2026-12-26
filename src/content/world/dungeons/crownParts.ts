/**
 * The puzzle fixtures of the Crown's dungeons (POW-M9-08): floors on chains and the winches that move them,
 * soldiers of stone and the boards they take orders from, doors that keep the hours of the Long Evening.
 * Named as the ones in `parts` are, without their `fixture.`.
 */
import type { FixtureDef } from '../fixtures';
import { gate, lever, plate } from './parts';

const k = (name: string): string => `fixture.${name}`;
type More = Partial<FixtureDef>;
type Path = NonNullable<FixtureDef['mover']>['path'];

/** The settings of a dial, by number. */
export const settings = (n: number): string[] => Array.from({ length: n }, (_, i) => String(i));

/** A winch that goes round `n` places. Winches of one `twin` are handles on one chain. */
export const winch = (name: string, n: number, more: More = {}): FixtureDef =>
  lever(name, { sprite: 'prop.kp_winch', dial: settings(n), ...more });

/** A floor on chains, `w` by `h` from its own tile, and where it goes (tiles from there). */
export const hung = (
  name: string,
  follows: string | readonly string[],
  w: number,
  h: number,
  path: Path,
  ticksPerTile = 14,
): FixtureDef => ({
  kind: k(name),
  type: 'mover',
  sprite: `prop.kp_floor_${w}x${h}`,
  size: 0,
  flat: true,
  mover: {
    w,
    h,
    path,
    ticksPerTile,
    pauseTicks: 0,
    floor: true,
    follows: typeof follows === 'string' ? k(follows) : follows.map(k),
  },
});

/** The three soldiers of the Empty Garrison. */
export const SQUAD = ['first', 'second', 'third'] as const;
export type Soldier = (typeof SQUAD)[number];
/** What each may be told: stand easy, forward, hold. */
export const ORDERS = 3;

/** The board a soldier takes orders from. There is one in most rooms, and they all say the same. */
export const orders = (who: Soldier): FixtureDef =>
  lever(`eg_board_${who}`, {
    sprite: `prop.eg_board_${who}`,
    dial: settings(ORDERS),
    twin: `eg_${who}`,
  });

/** A soldier of stone in one room: where he stands easy is his own tile. */
export const soldier = (
  name: string,
  board: string,
  look: string,
  path: Path,
  ticksPerTile = 12,
): FixtureDef => ({
  kind: k(name),
  type: 'mover',
  sprite: `prop.eg_soldier_${look}`,
  size: 14,
  mover: {
    w: 1,
    h: 1,
    path,
    ticksPerTile,
    wall: true,
    weighs: true,
    passes: true,
    follows: k(board),
  },
});

/** A plate that answers to a soldier, or a hound, and to nobody's boots. */
export const post = (name: string): FixtureDef => plate(name, ['statue']);

/** A gate that stands open only while all of these are pressed or thrown, and shuts again. */
export const live = (name: string, on: readonly string[], more: More = {}): FixtureDef =>
  gate(name, undefined, { allOn: on.map(k), ...more });

/** A door that is open for these parts of the evening (0 to 3), or once `bell` has gone, for these. */
export const evening = (
  name: string,
  parts: readonly number[],
  bell?: readonly [string, readonly number[]],
  more: More = {},
): FixtureDef =>
  gate(name, undefined, {
    sprite: 'prop.le_door',
    evening: { parts, ...(bell ? { bell: k(bell[0]), then: bell[1] } : {}) },
    ...more,
  });

/** The clock in the hall. Its hand is the evening's. */
export const clock = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'sign',
  sprite: 'prop.le_clock',
  size: 14,
});

/** Somebody at the party, who is in one place for each part of it, and always in the way there. */
export const guest = (name: string, look: string, path: Path): FixtureDef => ({
  kind: k(name),
  type: 'mover',
  sprite: `prop.le_guest_${look}`,
  size: 14,
  mover: { w: 1, h: 1, path, ticksPerTile: 8, wall: true, follows: 'evening' },
});
