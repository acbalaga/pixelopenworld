import type { FixtureDef } from '../world/fixtures';
import { IV_YARD } from '../world/stamps/ironvalePois';

/**
 * Ironvale's secrets (POW-M8-08 part C2, regions/04-ironvale section 13). The four return-visit
 * secrets are in their dungeons; the region's own are in Ironvale's pack
 * (`regions/ironvale/pois/secrets.ts`). Here are the world fixtures those place. The gorge door
 * opens with the key from the Switchyard's lost terminus (part B2a).
 */

/** The return-visit secrets of the dungeons, with the skill each asks (for the bake's balance check). */
export const IV_DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  // Number Nine's sealed lowest level, by the deep rail line.
  { id: 'number_nine_sealed_level' },
  // The Switchyard's lost terminus, by riding the whole network in one run.
  { id: 'switchyard_terminus' },
  // The master smith's anvil in the Forge of Ash, woken by a Fine tier 4 hammer.
  { id: 'master_anvil' },
  // The Highgate engineers' room, by the ice chimney.
  { id: 'highgate_engineers_room' },
];

/** Top left of the two walled yards (`iv_poi_yard`), in region tiles. */
export const IV_ENGINEER_AT = { x: 205, y: 104 } as const;
export const IV_PIT_AT = { x: 225, y: 224 } as const;
/** The gorge door's walled yard against the gorge's wall, its fragment slot IV-F12 inside. */
export const IV_GORGE_AT = { x: 77, y: 262 } as const;

/**
 * The rail turntable's four tracks and the canteen's four bells share one order, west to east:
 * the third first, then the first, the fourth and the second. The canteen's bells teach it; the
 * turntable's opens the pit when its last track is turned in turn.
 */
const ORDER = [3, 1, 4, 2] as const;
export const IV_TURNTABLE = [1, 2, 3, 4].map((n) => `fixture.iv_turntable_${n}`);
export const IV_CANTEEN_BELLS = [1, 2, 3, 4].map((n) => `fixture.iv_canteen_bell_${n}`);
/** The track whose turn comes last: its switch opens the pit's gate. */
const LAST = IV_TURNTABLE[ORDER.indexOf(4)] as string;

/** Where the bells and tracks stand: a row west to east, in region tiles. */
export const IV_PUZZLE_SITES: readonly { kind: string; x: number; y: number }[] = [
  ...IV_TURNTABLE.map((kind, i) => ({ kind, x: 223 + i * 3, y: 232 })),
  ...IV_CANTEEN_BELLS.map((kind, i) => ({ kind, x: 101 + i * 3, y: 254 })),
  {
    kind: 'fixture.sec_iv_pit_gate',
    x: IV_PIT_AT.x + IV_YARD.gap.x,
    y: IV_PIT_AT.y + IV_YARD.gap.y,
  },
  {
    kind: 'fixture.sec_iv_engineer_door',
    x: IV_ENGINEER_AT.x + IV_YARD.gap.x,
    y: IV_ENGINEER_AT.y + IV_YARD.gap.y,
  },
  {
    kind: 'fixture.sec_iv_gorge_door',
    x: IV_GORGE_AT.x + IV_YARD.gap.x,
    y: IV_GORGE_AT.y + IV_YARD.gap.y,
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

const bell = (kind: string, group: string, i: number): FixtureDef => ({
  kind,
  type: 'switch',
  sprite: 'prop.plate',
  size: 12,
  bell: { group, order: ORDER[i] as number },
});

export const IV_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest(
    'iv_steam_organ',
    { items: [{ item: 'item.potion_stamina_xl', qty: 1 }], coin: 260 },
    'secret.iv_organ',
  ),
  chest(
    'iv_face_vein',
    { items: [{ item: 'item.deepiron_ore', qty: 4 }], coin: 220 },
    'secret.iv_face',
  ),
  chest('iv_engineer_workshop', { items: [{ item: 'item.brass_fittings', qty: 3 }], coin: 240 }),
  chest(
    'iv_prospector_spot',
    { items: [{ item: 'item.fire_opal', qty: 2 }], coin: 200 },
    'secret.iv_prospector',
  ),
  chest('iv_turntable_pit', { items: [{ item: 'item.rivets', qty: 8 }], coin: 280 }),
  chest('iv_gorge_door', {
    items: [
      { item: 'item.deepiron_ore', qty: 3 },
      { item: 'item.fire_opal', qty: 1 },
    ],
    coin: 300,
  }),
  vigil('fixture.sec_iv_steam_organ_vigil', 'secret.iv_organ', {
    need: { skill: 'skill.performance', points: 30 },
  }),
  vigil('fixture.sec_iv_face_vein_vigil', 'secret.iv_face', {
    need: { skill: 'skill.mining', points: 40 },
  }),
  // Following the prospector at first light without being seen: Stealth at dawn on his trail.
  vigil('fixture.sec_iv_prospector_spot_vigil', 'secret.iv_prospector', {
    need: { skill: 'skill.stealth', points: 30 },
    phases: ['dawn'],
  }),
  // The retired engineer's door, shut till someone brings him good brass.
  {
    kind: 'fixture.sec_iv_engineer_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.brass_fittings',
  },
  // The gorge door, iron in the gorge's wall: the key from the Switchyard's lost terminus opens it.
  {
    kind: 'fixture.sec_iv_gorge_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.gorge_key',
  },
  ...IV_TURNTABLE.map((kind, i) => bell(kind, 'iv_turntable', i)),
  ...IV_CANTEEN_BELLS.map((kind, i) => bell(kind, 'iv_canteen', i)),
  { kind: 'fixture.sec_iv_pit_gate', type: 'gate', sprite: 'prop.gate', size: 16, plate: LAST },
];
