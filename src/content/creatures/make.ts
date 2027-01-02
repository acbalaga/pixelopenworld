import type { CreatureDef, DropDef } from './types';

/** Helpers for a region's roster file: a drop, a purse, and a creature with the common parts filled in. */
export const drop = (item: string, chance: number, min = 1, max = min): DropDef => ({
  item,
  chance,
  min,
  max,
});
export const coin = (chance: number, min: number, max = min): DropDef =>
  drop('item.coin', chance, min, max);

export type Entry = Omit<CreatureDef, 'tier' | 'wander' | 'staggerMax' | 'sounds' | 'sprite'> & {
  tier?: number;
  wander?: boolean;
  staggerMax?: number;
  voice: string;
  /** Another creature's picture, for the same beast met in another region. */
  sprite?: string;
};

export function make(c: Entry): CreatureDef {
  const { voice, ...rest } = c;
  return {
    tier: 4,
    wander: true,
    staggerMax: 50,
    ...rest,
    sprite: c.sprite ?? c.id,
    sounds: { notice: `sfx.${voice}_notice`, die: `sfx.${voice}_die` },
  } as CreatureDef;
}

/** A ring of tiles round the boss's home, `r` tiles out. */
export const ring = (r: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = -r; i <= r; i++) out.push([i, -r], [i, r]);
  for (let i = -r + 1; i <= r - 1; i++) out.push([-r, i], [r, i]);
  return out;
};
