/**
 * What the Undercroft's depths are built from (POW-M9-09, regions/09-the-undercroft): lamps that stay lit,
 * roots that mind light and water, a rope and what it does, jetties and the shoal, and a lift to each depth.
 * Named as the ones in `parts` are, without their `fixture.`.
 */
import { SHAFT } from '../undercroftStairs';
import type { FixtureDef } from '../fixtures';
import type { DoorSpec } from './build';
import type { RoomMap } from './draw';
import { chest, flood, gate, lever } from './parts';
import type { Tile } from './types';
import type { UnderRule } from '../underRules';

const k = (name: string): string => `fixture.${name}`;
type More = Partial<FixtureDef>;

/** Rows drawn as far as their last wall: the rest is rock. */
export const fill = (rows: readonly string[]): RoomMap => {
  const w = Math.max(...rows.map((r) => r.length));
  return rows.map((r) => r.padEnd(w, '#'));
};

/** The flag a lit lamp leaves: the map reads it, and so does whatever waits for all of them. */
export const lampFlag = (kind: string): string => `uc.lamp.${kind.replace(/^fixture\./, '')}`;

/** A hanging lamp. Lit, it is lit for good, and nothing of the dark comes within `ring` tiles. */
export const hangingLamp = (name: string, ring = 7, more: More = {}): FixtureDef =>
  lever(name, {
    sprite: 'prop.uc_lamp',
    size: 10,
    latch: true,
    glows: true,
    ring,
    setsFlag: lampFlag(name),
    ...more,
  });

/** A gate of roots that draws back from light within `px`, and closes again behind it. */
export const shyRoot = (name: string, px: number, lets?: readonly [number, number]): FixtureDef =>
  gate(name, undefined, {
    sprite: 'prop.uc_root_gate',
    root: { minds: 'light', px },
    ...(lets ? { lets } : {}),
  });

/** A drop that roots reach over: to wet hands within `px`. */
export const thirstyRoot = (name: string, px: number, w: number, h: number): FixtureDef => ({
  kind: k(name),
  type: 'flood',
  flood: { w, h, pool: 'roots' },
  root: { minds: 'water', px },
});

/** Roots that lie over a drop for as long as a sluice runs. */
export const fedRoot = (name: string, sluice: string, w: number, h: number): FixtureDef =>
  flood(name, sluice, 'low', w, h, 'roots');

/** A spring to put your arms in. */
export const spring = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'well',
  sprite: 'prop.uc_spring',
  size: 14,
  wets: true,
});

/** Where a rope begins, `len` tiles of it. */
export const coil = (name: string, len: number): FixtureDef =>
  lever(name, { sprite: 'prop.uc_coil', rope: { does: 'coil', len } });

/** An iron ring to tie it to. */
export const ring = (name: string): FixtureDef =>
  lever(name, { sprite: 'prop.uc_ring', rope: { does: 'ring' } });

/** A hook over a drop, and how far a swing on it goes, in tiles. */
export const hook = (name: string, dx: number, dy: number): FixtureDef =>
  lever(name, {
    sprite: 'prop.uc_hook',
    size: 10,
    rope: { does: 'hook', swing: [dx, dy] },
  });

/** An old winch. */
export const ropeWinch = (name: string): FixtureDef =>
  lever(name, { sprite: 'prop.uc_winch', size: 14, rope: { does: 'winch' } });

/** A tub of ore on runners, too heavy to push. It has a ring of its own to tie a rope to. */
export const tub = (name: string, room: string, solves: string, len: number): FixtureDef => ({
  kind: k(name),
  type: 'block',
  sprite: 'prop.uc_tub',
  size: 14,
  room,
  gate: k(solves),
  rope: { does: 'coil', len },
});

/** The shoal in one stretch of the lake: it goes to whichever place the last crumbs fell. */
export const shoal = (
  name: string,
  dial: string,
  path: readonly (readonly [number, number])[],
): FixtureDef => ({
  kind: k(name),
  type: 'mover',
  sprite: 'prop.uc_shoal',
  size: 0,
  flat: true,
  mover: { w: 1, h: 1, path, ticksPerTile: 5, airy: true, follows: k(dial) },
});

/** Where the shoal is wanted, kept by one thing nobody touches: every jetty turns this. */
export const shoalDial = (name: string, places: number): FixtureDef => ({
  kind: k(name),
  type: 'decor',
  sprite: 'prop.uc_ripple',
  flat: true,
  dial: Array.from({ length: places }, (_, i) => String(i)),
});

/** A box of crumbs on a post: a handful goes in the water, and the shoal goes after it. */
export const crumbs = (name: string, dial: string, to: number): FixtureDef =>
  lever(name, { sprite: 'prop.uc_crumbs', size: 10, sets: { dial: k(dial), to: String(to) } });

/** Stones under black water, to walk on while the shoal is within `px` of the middle of them. */
export const stones = (name: string, of: string, w: number, h: number, px: number): FixtureDef => ({
  kind: k(name),
  type: 'flood',
  flood: { w, h, pool: 'stones' },
  near: { kind: k(of), px },
});

type Rule<K extends UnderRule['is']> = Omit<Extract<UnderRule, { is: K }>, 'is'>;

/** A lodestone, set in the floor on a foot of its own. */
export const lodestone = (name: string, rule: Rule<'lode'>): FixtureDef => ({
  kind: k(name),
  type: 'decor',
  sprite: 'prop.uc_lodestone',
  size: 14,
  under: { is: 'lode', ...rule },
});

/** A block of iron that nobody could push: it goes where a stone has it. */
export const ironBlock = (name: string, room: string, solves: string): FixtureDef => ({
  kind: k(name),
  type: 'block',
  sprite: 'prop.uc_iron_block',
  size: 14,
  room,
  gate: k(solves),
  under: { is: 'iron' },
});

/** A long iron tube on a frame: struck, it hums, and everything with ears goes to it. */
export const chime = (name: string, tiles: number, ticks: number, more: More = {}): FixtureDef =>
  lever(name, {
    sprite: 'prop.uc_chime',
    size: 12,
    runs: ticks,
    under: { is: 'chime', tiles, ticks },
    ...more,
  });

/** A pile of stones, all of one weight, to carry about the room it is in. */
export const stonePile = (name: string, most: number): FixtureDef =>
  lever(name, { sprite: 'prop.uc_pile', size: 14, under: { is: 'pile', most } });

/** A pan of a beam. */
export const pan = (name: string, beam: string, side: 'a' | 'b', starts: number): FixtureDef =>
  lever(name, { sprite: 'prop.uc_pan', size: 14, under: { is: 'pan', beam, side, starts } });

/** A bridge that lies flat while its beam is level. */
export const levelBridge = (
  name: string,
  beam: string,
  or: string,
  w: number,
  h: number,
): FixtureDef => ({
  kind: k(name),
  type: 'flood',
  flood: { w, h, pool: 'slabs' },
  under: { is: 'level', beam, or: k(or) },
});

/** A plate that wants exactly this much on it. */
export const scale = (name: string, exact: number): FixtureDef => ({
  kind: k(name),
  type: 'plate',
  sprite: 'prop.uc_scale',
  holds: ['avatar'],
  under: { is: 'scale', exact },
});

/** One door of the Long Straight. */
export const againDoor = (name: string, rule: Rule<'again'>): FixtureDef =>
  lever(name, { sprite: 'prop.uc_same_door', size: 14, under: { is: 'again', ...rule } });

/** A door that is shut, one under each land. Nothing opens it, and there is nothing to read on it. */
export const SHUT_DOOR: FixtureDef = {
  kind: 'fixture.uc_shut_door',
  type: 'decor',
  sprite: 'prop.uc_shut_door',
  size: 16,
};

/** Where the lift of depth `n` (1 to 10) stands in the shaft hall: two rows of five. */
export const cageAt = (n: number): Tile => ({
  x: SHAFT.x + 4 + ((n - 1) % 5) * 3,
  y: SHAFT.y + (n <= 5 ? 3 : 10),
});

/** The flag a mended lift leaves. */
export const liftFlag = (n: number): string => `uc.lift.${n}`;

/** The lift's works at a depth: a stuck cage door and the wheel that frees it, for good. */
export const liftParts = (n: number): FixtureDef[] => [
  gate(`uc${n}_lift_gate`, `uc${n}_lift_wheel`, { sprite: 'prop.uc_cage_door' }),
  lever(`uc${n}_lift_wheel`, {
    sprite: 'prop.uc_lift_wheel',
    size: 12,
    latch: true,
    setsFlag: liftFlag(n),
  }),
];

/** A lift between a depth and the shaft hall, for a depth whose mouth is a stair. */
export const liftDoor = (n: number, room: string, tile: Tile): DoorSpec => ({
  room,
  tile,
  at: cageAt(n),
  kind: `fixture.uc${n}_lift`,
  outKind: `fixture.uc${n}_cage`,
});

/** The tile left of a tile: where what wakes a secret stands. */
export const left = (t: Tile): Tile => ({ x: t.x - 1, y: t.y });

/** The flag that opens a depth's return secret. */
export const secretFlag = (name: string): string => `secret.uc_${name}`;

/**
 * A return secret: a chest that stays shut until its flag is set. With a `need`, whoever is good enough at it
 * and comes near finds the way in; without one, something else sets the flag (`sim/systems/undercroft`).
 */
export const tucked = (
  dungeon: string,
  name: string,
  loot: NonNullable<FixtureDef['loot']>,
  need?: { skill: string; points: number },
): FixtureDef[] => [
  chest(dungeon, `uc_secret_${name}`, loot, { needsFlag: secretFlag(name) }),
  ...(need
    ? [
        {
          kind: k(`uc_secret_${name}_vigil`),
          type: 'vigil' as const,
          secret: { radius: 28, flag: secretFlag(name), need },
        },
      ]
    : []),
];

/** A strongbox with a plain lock: for whoever knows locks, or has the right key out of forty. */
export const strongbox = (
  dungeon: string,
  n: number,
  points: number,
  loot: NonNullable<FixtureDef['loot']>,
): FixtureDef =>
  chest(dungeon, `uc${n}_strongbox`, loot, {
    sprite: 'prop.uc_strongbox',
    needs: { skill: 'skill.tinkering', points },
  });

/** The look of a stair going down through a floor. */
export const STAIR_DOWN = { sprite: 'prop.uc_stair_down', flat: true } as const;
