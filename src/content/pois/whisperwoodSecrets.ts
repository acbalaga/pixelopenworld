import type { FixtureDef } from '../world/fixtures';
import { FOG_RING_KEY_FLAG } from '../world/dungeons/whisperwoodMinis';

/**
 * Whisperwood's secrets (POW-M8-03C3, regions/02-whisperwood section 13). The four return-visit
 * secrets are in their dungeons; the six in the open world are in Whisperwood's pack
 * (`regions/whisperwood/pois/secrets.ts`). Here are the world fixtures those six place.
 */

/** The return-visit secrets of the dungeons, with the skill each asks (for the bake's balance check). */
export const WW_DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // The Wending's room that is there only while the fog is down.
  { id: 'wending_fogless_room' },
  // Spinner's Deep: the silk vault behind a sealed cocoon (Tailoring 25).
  { id: 'spinners_silk_vault', skill: 'skill.tailoring' },
  // The Hollow Oak: the heartwood drop (Athletics).
  { id: 'hollow_oak_heartwood', skill: 'skill.athletics' },
  // The Greywater Causeway: the toll-keeper's room, by the Reedwalk from outside.
  { id: 'greywater_toll_room' },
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

export const WW_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest('ww_glade', { items: [{ item: 'item.dew_vial', qty: 3 }], coin: 140 }, 'secret.ww_glade'),
  chest(
    'ww_echo_chamber',
    { items: [{ item: 'item.potion_swift', qty: 2 }], coin: 120 },
    'secret.ww_echo',
  ),
  chest(
    'ww_falls_cave',
    { items: [{ item: 'item.oil_keenness', qty: 2 }], coin: 110 },
    'secret.ww_falls',
  ),
  chest('ww_carver_workshop', { items: [{ item: 'item.lantern_oil', qty: 3 }], coin: 100 }),
  chest(
    'ww_fog_approach',
    { items: [{ item: 'item.glowcap', qty: 4 }], coin: 130 },
    FOG_RING_KEY_FLAG,
  ),
  chest(
    'ww_gatehouse_cellar',
    { items: [{ item: 'item.mushroom_soup', qty: 2 }], coin: 120 },
    'secret.ww_cellar',
  ),
  vigil('fixture.sec_ww_glade_vigil', 'secret.ww_glade', {
    need: { skill: 'skill.cartography', points: 30 },
  }),
  vigil('fixture.sec_ww_echo_vigil', 'secret.ww_echo', {
    need: { skill: 'skill.performance', points: 30 },
  }),
  vigil('fixture.sec_ww_falls_vigil', 'secret.ww_falls', {
    need: { skill: 'skill.athletics', points: 25 },
  }),
  vigil('fixture.sec_ww_fog_vigil', FOG_RING_KEY_FLAG, { weather: 'clear' }),
  vigil('fixture.sec_ww_cellar_vigil', 'secret.ww_cellar', {
    need: { skill: 'skill.tide', points: 20 },
  }),
  // The woodcarver's door, shut till someone brings him a carved lute.
  {
    kind: 'fixture.sec_ww_carver_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.lute_oak',
  },
];

/** The woodcarver's door, in the gap of his workshop fence (the carver stamp's `WW_CARVER_PARTS.door`). */
export const WW_CARVER_DOOR = { x: 110, y: 205 } as const;
