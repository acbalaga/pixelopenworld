import type { FixtureDef } from '../world/fixtures';
import { SM_YARD } from '../world/stamps/sunkenMirePois';

/**
 * Sunken Mire's secrets (POW-M9-03 part B, regions/05-sunken-mire section 13). The four return-visit
 * secrets are in their dungeons; the region's own six are in its pack
 * (`regions/sunken_mire/pois/secrets.ts`). Here are the world fixtures those place. None needs a
 * fight.
 */

/** Top left of the counting floor's walled yard, and of the floor itself, in region tiles. */
export const SM_YARD_AT = { x: 110, y: 102 } as const;
const FLOOR = { x: 107, y: 113 } as const;

/** The four plates of the counting floor, west to east: the third first, the first, the fourth, the second. */
const ORDER = [2, 4, 1, 3] as const;
export const SM_COUNTING_PLATES = [1, 2, 3, 4].map((n) => `fixture.sm_counting_plate_${n}`);
/** The plate trodden last opens the yard. */
const LAST = SM_COUNTING_PLATES[ORDER.indexOf(4)] as string;

export const SM_PUZZLE_SITES: readonly { kind: string; x: number; y: number }[] = [
  { kind: SM_COUNTING_PLATES[0]!, x: FLOOR.x + 1, y: FLOOR.y + 2 },
  { kind: SM_COUNTING_PLATES[1]!, x: FLOOR.x + 5, y: FLOOR.y + 2 },
  { kind: SM_COUNTING_PLATES[2]!, x: FLOOR.x + 1, y: FLOOR.y + 5 },
  { kind: SM_COUNTING_PLATES[3]!, x: FLOOR.x + 5, y: FLOOR.y + 5 },
  {
    kind: 'fixture.sec_sm_floor_gate',
    x: SM_YARD_AT.x + SM_YARD.gap.x,
    y: SM_YARD_AT.y + SM_YARD.gap.y,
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

export const SM_SECRET_FIXTURES: readonly FixtureDef[] = [
  chest('sm_air_pocket', { items: [{ item: 'item.amber', qty: 1 }], coin: 280 }),
  chest(
    'sm_frog_choir',
    { items: [{ item: 'item.candlefly_jar', qty: 1 }], coin: 300 },
    'secret.sm_choir',
  ),
  // Set by Morwen, once she has been shown a mark she had not seen (`regions/sunken_mire/dialogue`).
  chest('sm_locked_book', { items: [{ item: 'item.jet', qty: 2 }], coin: 260 }, 'secret.sm_book'),
  chest(
    'sm_dry_circle',
    { items: [{ item: 'item.elixir_breath', qty: 1 }], coin: 280 },
    'secret.sm_dry_circle',
  ),
  chest('sm_counting_floor', { items: [{ item: 'item.elixir_quiet', qty: 1 }], coin: 320 }),
  chest(
    'sm_culvert_room',
    { items: [{ item: 'item.bog_iron_ingot', qty: 2 }], coin: 300 },
    'secret.sm_culvert',
  ),
  // The frogs take up a song they are sung, if it is sung well.
  vigil('fixture.sec_sm_frog_choir_vigil', 'secret.sm_choir', {
    need: { skill: 'skill.performance', points: 50 },
    phases: ['dusk'],
  }),
  // Dry ground, while the sky does its worst.
  vigil('fixture.sec_sm_dry_circle_vigil', 'secret.sm_dry_circle', { weather: 'storm' }, 24),
  // A side room of the old culvert, for a hand that knows how stone was cut.
  vigil('fixture.sec_sm_culvert_vigil', 'secret.sm_culvert', {
    need: { skill: 'skill.delving', points: 50 },
  }),
  ...SM_COUNTING_PLATES.map((kind, i): FixtureDef => ({
    kind,
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    bell: { group: 'sm_counting', order: ORDER[i] as number },
  })),
  { kind: 'fixture.sec_sm_floor_gate', type: 'gate', sprite: 'prop.gate', size: 16, plate: LAST },
  // A copy of a mark, left folded in the straight ruins by whoever made it.
  {
    kind: 'fixture.sm_rubbing',
    type: 'chest',
    sprite: 'prop.satchel',
    size: 10,
    loot: { items: [{ item: 'item.court_rubbing', qty: 1 }] },
  },
];

/** Where the folded copy lies, in region tiles. */
export const SM_RUBBING_AT = { x: 98, y: 88 } as const;
