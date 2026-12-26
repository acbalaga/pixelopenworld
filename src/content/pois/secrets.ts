import type { FixtureDef } from '../world/fixtures';

/**
 * Dawnmeadow's secrets (POW-M4-11, regions/01-dawnmeadow section 13). The four return-visit
 * secrets are in their dungeons (the seeping wall, the sealed vein, the Rootway's root wall, the
 * keep's upper room). The six in the open world are in Dawnmeadow's pack
 * (`regions/dawnmeadow/pois/secrets.ts`); here are the world fixtures they place. Each is a chest
 * that stays shut until a condition is met: a vigil sets a flag when the way is right (the right
 * hour, a skill, being there at dawn, dusk and night), or a door wants an item. At least a fifth
 * of all of them are reached by a non-combat skill (checked by the bake).
 */

/** The return-visit secrets of the dungeons, with the skill each asks (listed for the bake's balance check). */
export const DUNGEON_SECRETS: readonly { id: string; skill?: string }[] = [
  { id: 'rootway_root_wall', skill: 'skill.heavy_arms' },
  { id: 'undermill_cistern', skill: 'skill.tide' },
  { id: 'deeps_sealed_vein', skill: 'skill.mining' },
  // Open to anyone since POW-M8-38: found by finding the keep.
  { id: 'thornwall_upper_room' },
];

const chest = (id: string, loot: NonNullable<FixtureDef['loot']>, flag?: string): FixtureDef => ({
  kind: `fixture.sec_${id}_chest`,
  type: 'chest',
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...(flag ? { needsFlag: flag } : {}),
});

/** The fixtures the secrets place: a chest each, a vigil for the ones that wake by being there, a door for the one that wants a cake. */
export const SECRET_FIXTURES: readonly FixtureDef[] = [
  chest('hedge_maze_centre', { items: [{ item: 'item.herbed_skewer', qty: 2 }], coin: 60 }),
  chest(
    'sundial_door',
    { items: [{ item: 'item.copper_ingot', qty: 2 }], coin: 70 },
    'secret.sundial',
  ),
  chest(
    'bell_stone',
    { items: [{ item: 'item.dish_bread', qty: 2 }], coin: 60 },
    'secret.bell_stone',
  ),
  chest(
    'lark_spring_grotto',
    { items: [{ item: 'item.fish_river', qty: 3 }], coin: 70 },
    'secret.lark_grotto',
  ),
  chest('beekeepers_back_garden', { items: [{ item: 'item.honey_cake', qty: 2 }], coin: 50 }),
  chest(
    'painters_last_canvas',
    { items: [{ item: 'item.lantern_oil', qty: 2 }], coin: 80 },
    'secret.painter',
  ),
  {
    kind: 'fixture.sec_sundial_vigil',
    type: 'vigil',
    secret: { radius: 24, flag: 'secret.sundial', minutes: [17, 21], weather: 'clear' },
  },
  {
    kind: 'fixture.sec_bell_vigil',
    type: 'vigil',
    secret: {
      radius: 24,
      flag: 'secret.bell_stone',
      need: { skill: 'skill.performance', points: 15 },
    },
  },
  {
    kind: 'fixture.sec_lark_vigil',
    type: 'vigil',
    secret: {
      radius: 40,
      flag: 'secret.lark_grotto',
      need: { skill: 'skill.athletics', points: 20 },
    },
  },
  {
    kind: 'fixture.sec_painter_vigil',
    type: 'vigil',
    secret: { radius: 40, flag: 'secret.painter', phases: ['dawn', 'dusk', 'night'] },
  },
  // The beekeeper's gate, shut till someone brings a honey cake.
  {
    kind: 'fixture.sec_bee_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.honey_cake',
  },
];

/** The tile of the beekeeper's gate in the garden fence. */
export const BEE_DOOR = { x: 306, y: 137 } as const;
