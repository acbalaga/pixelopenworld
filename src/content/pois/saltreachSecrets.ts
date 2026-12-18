import type { FixtureDef } from '../world/fixtures';

/**
 * Saltreach's secrets (POW-M8-06 part C2c, regions/03 section 13). The four return-visit secrets
 * are in their dungeons; the six in the open are in Saltreach's pack
 * (`regions/saltreach/pois/secrets.ts`). Here are the world fixtures those six place.
 */

/** The return-visit secrets of the dungeons, with the skill each asks (for the bake's balance check). */
export const SR_DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Tidewell's deepest grotto, open only at the week's lowest tide.
  { id: 'tidewell_grotto' },
  // The Merrow's captain's chest, reached by tilting the flagship.
  { id: 'merrow_chest' },
  // The eye of the stack, open only in a storm, the door held by Gale 30.
  { id: 'stacks_eye', skill: 'skill.gale' },
  // The Wyrmstair keepers' room, by the goat path.
  { id: 'wyrmstair_keepers_room' },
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

export const SR_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest(
    'sr_stack_bells',
    { items: [{ item: 'item.potion_swift', qty: 2 }], coin: 180 },
    'secret.sr_bells',
  ),
  chest(
    'sr_tide_door',
    { items: [{ item: 'item.lantern_oil', qty: 3 }], coin: 160 },
    'secret.sr_tide_door',
  ),
  chest('sr_captain_chart', { items: [{ item: 'item.potion_swift', qty: 1 }], coin: 150 }),
  chest(
    'sr_twins_cove',
    { items: [{ item: 'item.oil_keenness', qty: 2 }], coin: 170 },
    'secret.sr_cove',
  ),
  chest(
    'sr_crystal_room',
    { items: [{ item: 'item.salt', qty: 6 }], coin: 200 },
    'secret.sr_crystal',
  ),
  chest(
    'sr_old_floor',
    { items: [{ item: 'item.mushroom_soup', qty: 2 }], coin: 220 },
    'secret.sr_old_floor',
  ),
  vigil('fixture.sec_sr_stack_bells_vigil', 'secret.sr_bells', {
    need: { skill: 'skill.performance', points: 30 },
  }),
  // Open at the week's lowest tide.
  vigil('fixture.sec_sr_tide_door_vigil', 'secret.sr_tide_door', { tide: 'lowest' }),
  vigil('fixture.sec_sr_twins_cove_vigil', 'secret.sr_cove', {
    need: { skill: 'skill.cartography', points: 30 },
  }),
  vigil('fixture.sec_sr_crystal_room_vigil', 'secret.sr_crystal', {
    need: { skill: 'skill.mining', points: 30 },
  }),
  vigil('fixture.sec_sr_old_floor_vigil', 'secret.sr_old_floor', {
    need: { skill: 'skill.bartering', points: 50 },
  }),
  // The retired captain's door, shut till someone brings him a fish pie.
  {
    kind: 'fixture.sec_sr_captain_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.fish_pie',
  },
];

/** Where the captain's house stands (top left), so its door and chest fall on the tiles the secret lists. */
export const SR_CAPTAIN_AT = { x: 118, y: 167 } as const;
