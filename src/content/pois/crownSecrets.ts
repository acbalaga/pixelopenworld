import type { FixtureDef } from '../world/fixtures';
import { CR_COOK_YARD } from './yards';

/**
 * The Crown's secrets (POW-M9-08, regions/08-the-crown). The return-visit secrets come with its
 * dungeons in part B; the region's own six are in its pack (`regions/crown/pois/secrets.ts`). Here are
 * the world fixtures those place. None needs a fight.
 */

/** Top left of the last cook's yard, in region tiles. */
export const CR_COOK_YARD_AT = { x: 266, y: 329 } as const;

export const CR_PUZZLE_SITES: readonly { kind: string; x: number; y: number }[] = [
  {
    kind: 'fixture.sec_cr_cook_door',
    x: CR_COOK_YARD_AT.x + CR_COOK_YARD.door.x,
    y: CR_COOK_YARD_AT.y + CR_COOK_YARD.door.y,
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

export const CR_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest(
    'cr_sun_stair',
    { items: [{ item: 'item.star_sapphire', qty: 2 }], coin: 520 },
    'secret.cr_sun_stair',
  ),
  chest(
    'cr_lone_plinth',
    { items: [{ item: 'item.skysteel_ingot', qty: 3 }], coin: 500 },
    'secret.cr_lone_plinth',
  ),
  chest(
    'cr_empty_parade',
    { items: [{ item: 'item.storm_leather', qty: 3 }], coin: 540 },
    'secret.cr_empty_parade',
  ),
  chest('cr_cook_yard', { items: [{ item: 'item.crown_truffle', qty: 6 }], coin: 560 }),
  chest(
    'cr_weather_vanes',
    { items: [{ item: 'item.essence_gale_pure', qty: 1 }], coin: 600 },
    'secret.cr_weather_vanes',
  ),
  chest(
    'cr_locked_kennel',
    { items: [{ item: 'item.skycloth', qty: 2 }], coin: 520 },
    'secret.cr_locked_kennel',
  ),
  // For a few minutes at midday the stair has a shadow that goes somewhere.
  vigil('fixture.sec_cr_sun_stair_vigil', 'secret.cr_sun_stair', { minutes: [17, 21] }),
  // A plinth is only a stone that is waiting to be asked.
  vigil('fixture.sec_cr_lone_plinth_vigil', 'secret.cr_lone_plinth', {
    need: { skill: 'skill.stone', points: 60 },
  }),
  // They have been at attention for a very long time, and they know an officer when they see one.
  vigil('fixture.sec_cr_empty_parade_vigil', 'secret.cr_empty_parade', {
    need: { skill: 'skill.leadership', points: 60 },
  }),
  // Stood among them, and not stirred from, while the storm has its say.
  vigil(
    'fixture.sec_cr_weather_vanes_vigil',
    'secret.cr_weather_vanes',
    { weather: 'storm', still: 1800 },
    28,
  ),
  // Something in there still answers to the right sort of whistle.
  vigil('fixture.sec_cr_locked_kennel_vigil', 'secret.cr_locked_kennel', {
    need: { skill: 'skill.taming', points: 60 },
  }),
  // The last cook lets a person into the yard who can turn an omelette.
  {
    kind: 'fixture.sec_cr_cook_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    shown: { item: 'item.crown_omelette', minQ: 1 },
  },
];
