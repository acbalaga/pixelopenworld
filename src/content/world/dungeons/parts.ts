/**
 * The puzzle fixtures dungeons are made of (POW-M8-12), so each says only what is its own: which
 * gate a plate opens, which way a lamp shines. Plain sprites are dressed in the dungeon's theme by
 * `defineDungeon`. Every name is a fixture kind without its `fixture.`.
 */
import type { FixtureDef } from '../fixtures';

type More = Partial<FixtureDef>;
const k = (name: string): string => `fixture.${name}`;

export const chest = (
  dungeon: string,
  name: string,
  loot: NonNullable<FixtureDef['loot']>,
  more: More = {},
): FixtureDef => ({
  kind: k(name),
  type: 'chest',
  dungeon,
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...more,
});

/** A gate, and what opens it: a plate, a switch, a lens, a torch or a broken target. */
export const gate = (name: string, plate?: string, more: More = {}): FixtureDef => ({
  kind: k(name),
  type: 'gate',
  sprite: 'prop.gate',
  size: 16,
  ...(plate ? { plate: k(plate) } : {}),
  ...more,
});

/** A lever, wheel or chain. */
export const lever = (name: string, more: More = {}): FixtureDef => ({
  kind: k(name),
  type: 'switch',
  sprite: 'prop.plate',
  size: 12,
  ...more,
});

/** A lever that stays thrown, for whoever has the skill to throw it. */
export const skilled = (name: string, skill: string, points: number, more: More = {}): FixtureDef =>
  lever(name, { latch: true, needs: { skill: `skill.${skill}`, points }, ...more });

/** One bell of a group, by its place in the order. */
export const bell = (name: string, group: string, order: number, more: More = {}): FixtureDef =>
  lever(name, { bell: { group, order }, ...more });

/** A lamp by a dark room's door. Lit, it lights the room for good. */
export const waylight = (name: string): FixtureDef =>
  lever(name, { sprite: 'prop.dg_lantern', latch: true, glows: true });

export const plate = (name: string, holds?: FixtureDef['holds']): FixtureDef => ({
  kind: k(name),
  type: 'plate',
  sprite: 'prop.plate',
  ...(holds ? { holds } : {}),
});

/** A block that is solved once `solves` is open, and goes home when `room` is reset. */
export const block = (name: string, room: string, solves: string, more: More = {}): FixtureDef => ({
  kind: k(name),
  type: 'block',
  sprite: 'prop.block',
  size: 14,
  room,
  gate: k(solves),
  ...more,
});

/** A block that rolls until something stops it. */
export const cart = (name: string, room: string, solves: string): FixtureDef =>
  block(name, room, solves, { rolls: true });

/** A basket of coals on runners. */
export const basket = (name: string, room: string, solves: string): FixtureDef =>
  block(name, room, solves, { brazier: true, sprite: 'prop.dg_block_brazier' });

export type Dir = 0 | 2 | 4 | 6;

export const lamp = (name: string, dir: Dir, needs?: string): FixtureDef => ({
  kind: k(name),
  type: 'beam',
  sprite: 'prop.dg_beam',
  size: 14,
  beam: { dir, ...(needs ? { needs: k(needs) } : {}) },
});

export const mirror = (name: string): FixtureDef =>
  lever(name, { sprite: 'prop.dg_prism', prism: true });

export const lens = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'lens',
  sprite: 'prop.dg_lens',
  size: 14,
});

export const thrower = (name: string, dir: Dir): FixtureDef =>
  lever(name, { sprite: 'prop.dg_launcher', fires: { dir } });

export const target = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'breakable',
  sprite: 'prop.dg_target',
  size: 12,
  breaksBy: ['shot'],
});

/** A weak wall. */
export const crack = (
  name: string,
  breaksBy: NonNullable<FixtureDef['breaksBy']>,
  look: '' | '_earth' | '_ice' | '_coral' = '',
): FixtureDef => ({
  kind: k(name),
  type: 'breakable',
  sprite: `prop.dg_crack${look}`,
  size: 16,
  breaksBy,
});

/** A standing torch an Ember hit or a fire basket lights. */
export const torch = (name: string, more: More = {}): FixtureDef => ({
  kind: k(name),
  type: 'torch',
  sprite: 'prop.torch',
  size: 8,
  onElement: { ember: 'open' },
  ...more,
});

/** Water that comes and goes with a wheel: `low` drains to a way across, `high` floats a raft. */
export const flood = (
  name: string,
  wheel: string,
  when: 'low' | 'high',
  w: number,
  h: number,
  pool?: NonNullable<FixtureDef['flood']>['pool'],
): FixtureDef => ({
  kind: k(name),
  type: 'flood',
  water: { sluice: k(wheel), when },
  flood: { w, h, ...(pool ? { pool } : {}) },
});

/** One end of a dive (POW-M9-02): a dark hole in the water, and its pair in the same region. */
export const diveHole = (name: string, pair: string, end: 'a' | 'b'): FixtureDef => ({
  kind: k(name),
  type: 'dive',
  sprite: 'prop.dive_hole',
  size: 12,
  dive: { pair, end },
});

/** Something to read. Its words are in `strings/dungeonSigns`, by the same name. */
export const reading = (
  name: string,
  look: 'stone' | 'board' | 'ledger' | 'mural',
): FixtureDef => ({ kind: k(name), type: 'sign', sprite: `prop.dg_read_${look}`, size: 12 });

/** Old writing, read for Deciphering. */
export const tablet = (
  name: string,
  look: 'stone' | 'ledger' | 'mural' = 'ledger',
): FixtureDef => ({
  kind: k(name),
  type: 'tablet',
  sprite: `prop.dg_read_${look}`,
  size: 12,
});

/** Something that bursts from the floor on a beat. */
export const vent = (
  name: string,
  look: '' | '_spore' | '_steam' | '_bolt',
  v: NonNullable<FixtureDef['vent']>,
): FixtureDef => ({ kind: k(name), type: 'vent', sprite: `prop.dg_vent${look}`, vent: v });

/** A door and the key it takes. */
export const locked = (name: string, key: string): FixtureDef => ({
  kind: k(name),
  type: 'door',
  sprite: 'prop.door_locked',
  size: 16,
  key,
});

/** Rungs up a face or over a gap: Athletics and Stamina carry the climber two tiles on. */
export const rung = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'ledge',
  sprite: 'prop.dg_ledge',
  size: 12,
  climb: { skill: 'skill.athletics', points: 15, stamina: 25 },
});

/** A hearth lit by hand or by Ember, warm only while it burns (POW-M9-05). */
export const hearth = (name: string, warm = 5, more: More = {}): FixtureDef =>
  lever(name, {
    sprite: 'prop.fs_hearth',
    size: 16,
    latch: true,
    warm,
    warmLit: true,
    glows: true,
    onElement: { ember: 'open' },
    ...more,
  });

/** Where the carried flame is lit. It never goes out. */
export const shrine = (name: string): FixtureDef =>
  lever(name, {
    sprite: 'prop.fs_shrine',
    size: 16,
    flame: 'shrine',
    litAtStart: true,
    warm: 3,
    glows: true,
  });

/** A brazier that waits for the carried flame. */
export const flameBowl = (name: string, more: More = {}): FixtureDef =>
  lever(name, {
    sprite: 'prop.fs_bowl',
    size: 12,
    flame: 'brazier',
    warm: 4,
    warmLit: true,
    glows: true,
    ...more,
  });

/** A bank of snow across a way: dug quietly by a careful hand, or broken loudly with what that brings. */
export const drift = (
  name: string,
  points: number,
  loud: FixtureDef['falls'] | null = { radius: 70, pct: 22, cold: 420 },
): FixtureDef => ({
  kind: k(name),
  type: 'breakable',
  sprite: 'prop.fs_drift',
  size: 16,
  dig: { skill: 'skill.delving', points },
  ...(loud ? { breaksBy: ['heavy', 'stone', 'ember'], falls: loud } : {}),
});

/** A patch of slick ice under a brazier on a chain. */
export const thaw = (name: string, by: string, w = 1, h = 1): FixtureDef => ({
  kind: k(name),
  type: 'melt',
  melt: { w, h, by: k(by) },
  onElement: { ember: 'open', tide: 'close' },
});

/** Wind down a lane, on the beat. */
export const wind = (name: string, g: NonNullable<FixtureDef['gust']>): FixtureDef => ({
  kind: k(name),
  type: 'gust',
  sprite: 'prop.wind_flag',
  size: 8,
  gust: g,
});

export const windbreak = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'decor',
  sprite: 'prop.block',
  size: 14,
  shelter: true,
});
