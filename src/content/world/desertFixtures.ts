import {
  CAMPS,
  CAMP_WAGONS,
  campGate,
  campGateKind,
  MIRAGE_AT,
  MIRAGE_WAY_OUT,
  type CampId,
} from './camps';
import type { FixtureDef } from './fixtures';

/**
 * What makes a Glass Desert fixture be there or not (POW-M9-06): the caravan city stands at one well at
 * a time, a storm changes which hatches the sand has left bare, and a mirage is only there by day,
 * until somebody walks up to it. `sim/fixturePresent.ts` answers each.
 */
export type FixtureWhen = { camp: CampId } | { sand: 0 | 1 | 2 } | { mirage: true };

/** Mirage's way out, in stamp tiles: under the arch at the south end of its street. */
export const MIRAGE_DOOR = { x: 47, y: 84 } as const;

/** A hatch the sand covers and uncovers, by which set of the three it belongs to. */
export interface SandHatch {
  id: string;
  x: number;
  y: number;
  sand: 0 | 1 | 2;
  loot: NonNullable<FixtureDef['loot']>;
}

const one = (item: string, qty = 1): { item: string; qty: number } => ({ item, qty });

export const SAND_HATCHES: readonly SandHatch[] = [
  { id: 'a1', x: 84, y: 148, sand: 0, loot: { items: [one('item.lapis')], coin: 180 } },
  { id: 'a2', x: 232, y: 60, sand: 0, loot: { items: [one('item.sunstone', 2)], coin: 140 } },
  { id: 'a3', x: 278, y: 212, sand: 0, loot: { items: [one('item.sunweave')], coin: 160 } },
  {
    id: 'b1',
    x: 52,
    y: 310,
    sand: 1,
    loot: { items: [one('item.star_iron_ingot', 3)], coin: 150 },
  },
  { id: 'b2', x: 272, y: 164, sand: 1, loot: { items: [one('item.lapis')], coin: 200 } },
  { id: 'b3', x: 242, y: 312, sand: 1, loot: { items: [one('item.glass_resin', 5)], coin: 170 } },
  { id: 'c1', x: 108, y: 200, sand: 2, loot: { items: [one('item.sunstone', 2)], coin: 180 } },
  { id: 'c2', x: 278, y: 300, sand: 2, loot: { items: [one('item.sunweave')], coin: 160 } },
  { id: 'c3', x: 206, y: 50, sand: 2, loot: { items: [one('item.caravan_feast', 2)], coin: 220 } },
];

export const DESERT_FIXTURES: readonly FixtureDef[] = [
  // The city's gate at each well, and the one way out of the city, which leads to whichever well it is at.
  ...CAMPS.map((c): FixtureDef => ({
    kind: campGateKind(c.id),
    type: 'portal',
    sprite: 'prop.mirage_gate',
    to: MIRAGE_WAY_OUT,
    arrive: [0, 26],
    at: campGate(c),
    when: { camp: c.id },
    warm: 6,
  })),
  {
    kind: MIRAGE_WAY_OUT,
    type: 'portal',
    sprite: 'prop.mirage_gate',
    toCamp: true,
    arrive: [0, -30],
    at: { x: MIRAGE_AT.x + MIRAGE_DOOR.x, y: MIRAGE_AT.y + MIRAGE_DOOR.y },
  },
  ...CAMPS.flatMap((c) =>
    CAMP_WAGONS.map((w, i): FixtureDef => ({
      kind: `fixture.mirage_ring_${c.id}_${i}`,
      type: 'decor',
      sprite: `prop.mirage_wagon_${w.look}`,
      size: 40,
      when: { camp: c.id },
    })),
  ),
  // The one way in with no way back: off Frostspine's summit on the wind, a long way north and down.
  {
    kind: 'fixture.fs_long_glide',
    type: 'portal',
    cross: { region: 'glass_desert', x: 336, y: 48 },
    crossNeeds: 'glide',
  },
  // The wagon on the plot that can be bought: drawn over its own door, which its stamp leaves open.
  {
    kind: 'fixture.gd_own_wagon',
    type: 'decor',
    sprite: 'prop.mirage_wagon_1',
    size: 0,
  },
  // A well: cool to stand at, and where a water skin is filled.
  { kind: 'fixture.gd_well', type: 'well', sprite: 'prop.gd_well', size: 24, warm: 6 },
  // What a sail over the road keeps off: its shade is drawn with tiles, and this stands under it.
  { kind: 'fixture.gd_sail_shade', type: 'decor', size: 0, warm: 4 },
  // The square's fire, and the lamps of Lantern Steps: warm at night, and no hotter by day.
  { kind: 'fixture.gd_fire', type: 'decor', size: 0, warm: 8 },
  // What isn't there. No tag, no use, no shadow.
  ...(['well', 'chest', 'traveler', 'palms'] as const).map((k): FixtureDef => ({
    kind: `fixture.gd_mirage_${k}`,
    type: 'decor',
    sprite: `prop.mirage_${k}`,
    size: 0,
    when: { mirage: true },
  })),
  ...SAND_HATCHES.map((h): FixtureDef => ({
    kind: `fixture.gd_hatch_${h.id}`,
    type: 'chest',
    sprite: 'prop.sand_hatch',
    size: 12,
    when: { sand: h.sand },
    loot: h.loot,
  })),
];
