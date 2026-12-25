import type { FixtureDef } from '../world/fixtures';
import { GD_POTTER_YARD } from './yards';

/**
 * The Glass Desert's secrets (POW-M9-07 part B, regions/07-glass-desert). The four return-visit secrets
 * are in their dungeons; the region's own six are in its pack (`regions/glass_desert/pois/secrets.ts`).
 * Here are the world fixtures those place. None needs a fight.
 */

/** Top left of the potter's back yard, in region tiles. */
export const GD_POTTER_YARD_AT = { x: 277, y: 233 } as const;

export const GD_PUZZLE_SITES: readonly { kind: string; x: number; y: number }[] = [
  {
    kind: 'fixture.sec_gd_potter_door',
    x: GD_POTTER_YARD_AT.x + GD_POTTER_YARD.door.x,
    y: GD_POTTER_YARD_AT.y + GD_POTTER_YARD.door.y,
  },
];

const chest = (id: string, loot: NonNullable<FixtureDef['loot']>, flag?: string): FixtureDef => ({
  kind: `fixture.sec_${id}_chest`,
  type: 'chest',
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...(flag ? { needsFlag: flag } : {}),
});

const vigil = (
  kind: string,
  flag: string,
  more: Omit<NonNullable<FixtureDef['secret']>, 'flag' | 'radius'> = {},
  radius = 32,
): FixtureDef => ({ kind, type: 'vigil', secret: { radius, flag, ...more } });

export const GD_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest(
    'gd_sundial',
    { items: [{ item: 'item.sunstone', qty: 2 }], coin: 380 },
    'secret.gd_sundial',
  ),
  chest('gd_lone_door', { items: [{ item: 'item.lapis', qty: 2 }], coin: 360 }, 'secret.gd_door'),
  chest('gd_potter_yard', { items: [{ item: 'item.glass_resin', qty: 8 }], coin: 420 }),
  chest(
    'gd_storm_chair',
    { items: [{ item: 'item.elixir_cool', qty: 2 }], coin: 440 },
    'secret.gd_storm_chair',
  ),
  chest(
    'gd_glass_shrine',
    { items: [{ item: 'item.star_iron_ingot', qty: 3 }], coin: 360 },
    'secret.gd_glass_shrine',
  ),
  chest(
    'gd_glasses_tune',
    { items: [{ item: 'item.sunweave', qty: 2 }], coin: 380 },
    'secret.gd_tune',
  ),
  // At midday a sundial with a broken arm points at its own foot.
  vigil('fixture.sec_gd_sundial_vigil', 'secret.gd_sundial', { minutes: [17, 21] }),
  // The door with no house says what it is, to anyone who can read it.
  vigil('fixture.sec_gd_lone_door_vigil', 'secret.gd_door', {
    need: { skill: 'skill.deciphering', points: 60 },
  }),
  // Sat out, and not stirred from, while the desert goes by.
  vigil(
    'fixture.sec_gd_storm_chair_vigil',
    'secret.gd_storm_chair',
    { weather: 'sandstorm', still: 1800 },
    28,
  ),
  // The glass at the shrine has a rune under it, for a hand that knows what it wants.
  vigil('fixture.sec_gd_glass_shrine_vigil', 'secret.gd_glass_shrine', {
    need: { skill: 'skill.enchanting', points: 55 },
  }),
  // Seven glasses, and one tune in them.
  vigil('fixture.sec_gd_glasses_tune_vigil', 'secret.gd_tune', {
    need: { skill: 'skill.performance', points: 60 },
  }),
  // The potter opens the yard to somebody who can fill a bowl properly.
  {
    kind: 'fixture.sec_gd_potter_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    shown: { item: 'item.mirage_stew', minQ: 1 },
  },
];
