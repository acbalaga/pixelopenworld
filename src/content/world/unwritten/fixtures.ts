import { FARMING } from '../../balance/farming';
import { STORE_BODY } from '../../balance/housing';
import { HUSBANDRY } from '../../balance/husbandry';
import { FAR_FINDS as F, FAR_STONE, FAR_VENT, FAR_WIND } from '../../balance/unwritten';
import { NODES } from '../../items/recipes';
import type { FixtureDef } from '../fixtures';
import { FAR_PARTS } from './below';
import { FAR_FIXTURE, farChest, farHoard, farPack } from './finds';
import { ALL_CLUES, clueKind, trailChest } from './handmade';
import { CLUE_LOOK, LEAF_LOOK } from './ids';
import { FOE_LANDS, signKind, signLook, SIGNS } from './foes';
import { leafKind, ODD_SPOTS } from './odd';
import { FAR_TRAILS } from './trails';
import { FAR_LANDS, type FarLand } from './lands';
import { FAR_LIFE_OF, FAR_TIER_OF } from './life';

/**
 * What the ground and the wind do by themselves out there (POW-M11-02, design/17, Six lands): vents on the
 * Warm Ground that blow on a beat, and lanes of wind on the White Fells. They come with the region's pack.
 */

/** The way a lane blows: north, east, south, west, as facings are numbered. */
export const FAR_WINDS = [0, 2, 4, 6] as const;
export type FarWind = (typeof FAR_WINDS)[number];

export const FAR_VENT_KIND = 'fixture.far_vent';
export const farWindKind = (dir: FarWind): string => `fixture.far_wind_${dir}`;

/** Tiles a lane covers, from its top left. */
export const farLane = (dir: FarWind): { w: number; h: number } =>
  dir === 0 || dir === 4
    ? { w: FAR_WIND.wide, h: FAR_WIND.long }
    : { w: FAR_WIND.long, h: FAR_WIND.wide };

/** The tiers a find comes in: the land's own, to the last there are goods of. */
const TIERS = [5, 6, 7, 8] as const;

/** What a land's ground gives, the best first, of a tier or the one under it. */
function goods(land: FarLand | null, tier: number): string[] {
  const nodes = land ? FAR_LIFE_OF[land].nodes : Object.values(FAR_LIFE_OF).flatMap((l) => l.nodes);
  const of = (t: number): string[] =>
    [...new Set(nodes)]
      .filter((n) => FAR_TIER_OF[n] === t)
      .flatMap((n) => {
        // What a node mostly gives: its gems stay in the rock.
        const best = NODES[n]?.yields.reduce((a, b) => (b.weight > a.weight ? b : a));
        return best ? [best.item] : [];
      });
  // Every land has something of tier 5, so there is always a second.
  return [...new Set([8, 7, 6, 5].filter((t) => t <= tier).flatMap(of))];
}

const find = (
  kind: string,
  sprite: string,
  coin: number,
  items: readonly string[],
  qty: readonly number[],
): FixtureDef => ({
  ...{ kind, type: 'chest', sprite, find: true },
  loot: { coin, items: qty.map((n, i) => ({ item: items[i] as string, qty: n })) },
});

const FINDS: readonly FixtureDef[] = TIERS.flatMap((t) => [
  ...(Object.keys(FAR_LANDS) as FarLand[]).flatMap((land) => {
    const g = goods(land, t);
    return [
      find(farChest(land, t), 'prop.chest', F.coin.chest * t, g, F.chest),
      find(farHoard(land, t), 'prop.chest', F.coin.hoard * t, g, F.hoard),
    ];
  }),
  find(farPack(t), 'prop.far_pack', F.coin.pack * t, goods(null, t), F.pack),
]);

export const FAR_FIXTURES: readonly FixtureDef[] = [
  {
    kind: FAR_VENT_KIND,
    type: 'vent',
    sprite: 'prop.far_vent',
    vent: { ...FAR_VENT.blow, all: true },
    warm: FAR_VENT.warm,
  },
  ...FAR_WINDS.map((dir): FixtureDef => ({
    kind: farWindKind(dir),
    type: 'gust',
    sprite: 'prop.far_wind',
    gust: { ...farLane(dir), dir },
  })),
  ...FINDS,
  {
    kind: FAR_FIXTURE.stone,
    ...{ type: 'waystone', sprite: 'prop.far_stone' },
    ...{ mends: FAR_STONE.mends, ring: FAR_STONE.ring },
  },
  ...ALL_CLUES.map(({ trail, n, id }): FixtureDef => ({
    ...{ kind: clueKind(trail, n), type: 'look', sprite: 'prop.far_note', size: 10 },
    look: `${CLUE_LOOK}${id}`,
  })),
  ...FAR_TRAILS.map((t, i): FixtureDef => ({
    ...{ kind: trailChest(i), type: 'chest', sprite: 'prop.chest', find: true },
    loot: { coin: F.coin.trail, items: [{ item: t.piece, qty: 1 }] },
  })),
  // The signs of the great foes (POW-M11-08): which foe, which way and which words.
  ...FOE_LANDS.flatMap((land) =>
    Array.from({ length: 8 * SIGNS }, (_, i): FixtureDef => {
      const [dir, n] = [i % 8, Math.floor(i / 8)];
      return {
        ...{ kind: signKind(land, dir, n), type: 'look', sprite: `prop.far_sign_${dir}` },
        ...{ size: 12, flat: true, look: signLook(land, dir, n) },
      };
    }),
  ),
  // A leaf that lies here and there (POW-M11-05).
  ...ODD_SPOTS.map((_, n): FixtureDef => ({
    ...{ kind: leafKind(n), type: 'look', sprite: 'prop.far_note', size: 10 },
    look: `${LEAF_LOOK}${n}`,
  })),
  ...FAR_PARTS,
  {
    kind: FAR_FIXTURE.mouth,
    ...{ type: 'portal', sprite: 'prop.uc_stair_down', flat: true, far: 'down' },
  },
  { kind: FAR_FIXTURE.up, type: 'portal', sprite: 'prop.uc_stair_up', far: 'up' },
  // What the player builds on a claimed outpost (POW-M11-06B), by the rules of the homestead's: the same
  // kinds of thing, for the plots and pens that are the outposts'. Never placed by the map.
  ...Array.from({ length: FARMING.outpost.plots }, (_, k): FixtureDef => ({
    ...{ kind: `fixture.far_plot_${k}`, type: 'plot', plot: FARMING.outpost.first + k },
  })),
  ...Array.from({ length: HUSBANDRY.outpost.count }, (_, k): FixtureDef => ({
    ...{ kind: `fixture.far_pen_${k}`, type: 'pen', pen: HUSBANDRY.outpost.first + k },
  })),
  { kind: 'fixture.far_store', type: 'storage', ...STORE_BODY },
  // The signs that can be seen from far off have nothing on the ground: the land's own view draws them.
  { kind: FAR_FIXTURE.smoke, type: 'decor' },
  { kind: FAR_FIXTURE.birds, type: 'decor' },
  { kind: FAR_FIXTURE.lamp, type: 'decor' },
];
