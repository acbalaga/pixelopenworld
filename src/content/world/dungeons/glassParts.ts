/**
 * The puzzle fixtures of the Glass Desert's dungeons (POW-M9-07): wax a beam burns through, hooks for the
 * House of Rules' signs, sand that runs from one hall to another, and a tune to walk. Named as the ones
 * in `parts` are, without their `fixture.`.
 */
import type { FixtureDef } from '../fixtures';
import { lamp, lever, type Dir } from './parts';

const k = (name: string): string => `fixture.${name}`;
type More = Partial<FixtureDef>;

/** A lamp whose beam burns. */
export const sunLamp = (name: string, dir: Dir, needs?: string): FixtureDef => ({
  ...lamp(name, dir),
  beam: { dir, burns: true, ...(needs ? { needs: k(needs) } : {}) },
});

/** A curtain of wax and thread across a way: a burning beam goes through it. */
export const veil = (name: string): FixtureDef => ({
  kind: k(name),
  type: 'breakable',
  sprite: 'prop.bg_veil',
  size: 16,
  breaksBy: ['light'],
});

/** What a sign says, by the item it is. */
export const SIGNS = {
  fall: 'item.rule_fall',
  small: 'item.rule_small',
  speak: 'item.rule_speak',
  quiet: 'item.rule_quiet',
} as const;
export type Sign = keyof typeof SIGNS;

/** A brass hook for a sign. Any sign of the house fits any hook in it. */
export const hook = (name: string, starts?: Sign): FixtureDef => ({
  kind: k(name),
  type: 'slot',
  sprite: 'prop.hr_hook',
  size: 12,
  slot: { takes: Object.values(SIGNS), ...(starts ? { starts: SIGNS[starts] } : {}) },
});

const under = (on: string, sign: Sign): Pick<FixtureDef, 'ruled'> => ({
  ruled: { hook: k(on), sign: SIGNS[sign] },
});

/** A drop to walk straight over while its hook says that nothing falls here. */
export const pit = (name: string, on: string, w: number, h: number): FixtureDef => ({
  kind: k(name),
  type: 'flood',
  flood: { w, h, pool: 'pit' },
  ...under(on, 'fall'),
});

/** Somebody large, in a doorway, while its hook does not say only the small. */
export const idol = (name: string, on: string): FixtureDef => ({
  kind: k(name),
  type: 'gate',
  sprite: 'prop.hr_idol',
  size: 16,
  ...under(on, 'small'),
});

/** A gate that minds a sign. */
export const signGate = (name: string, on: string, sign: Sign): FixtureDef => ({
  kind: k(name),
  type: 'gate',
  sprite: 'prop.gate',
  size: 16,
  ...under(on, sign),
});

/** A brass ear in the wall: it hears whoever stands under the right sign. */
export const ear = (name: string, on: string): FixtureDef =>
  lever(name, { sprite: 'prop.hr_ear', latch: true, ...under(on, 'speak') });

/**
 * Sand that runs with a glass (`turn`). `pit` is a hole it fills, `bank` a way it buries. With `when`
 * `off` that happens while the glass stands as it was made; with `on`, once it is turned.
 */
export const sand = (
  name: string,
  turn: string,
  what: 'pit' | 'bank',
  when: 'on' | 'off',
  w = 1,
  h = 1,
): FixtureDef => ({
  kind: k(name),
  type: 'flood',
  // Open is a pit filled or a bank run off. The level is `low` while the glass is turned.
  water: { sluice: k(turn), when: (what === 'pit') === (when === 'on') ? 'low' : 'high' },
  flood: { w, h, pool: 'sand', ...(what === 'bank' ? { bank: true as const } : {}) },
});

/** One plate of a tune. */
export const note = (name: string, group: string, order: number, more: More = {}): FixtureDef => ({
  kind: k(name),
  type: 'plate',
  sprite: 'prop.plate',
  tune: { group, order },
  ...more,
});

/**
 * Draws a room with a pane of glass across its middle: this side below it and the far side above. Both
 * are given from the glass outward, so row by row they lie the way they are walked. `|` is the glass.
 */
export const pane = (here: readonly string[], there: readonly string[]): string[] => [
  ...[...there].reverse(),
  [...(here[0] ?? '')].map((c, x) => (c === '#' && there[0]?.[x] === '#' ? '#' : '|')).join(''),
  ...here,
];

/** What `|` is in a room map with a pane in it. */
export const PANE_KEY = { '|': '=tile.mirror_pane' } as const;
