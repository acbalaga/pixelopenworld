import { FORGE_FLAG, IRON_DOOR_FLAG } from '../balance/crown';
import { stairFootKind, stairHeadKind, UNDER_SPOTS } from './drift';
import type { FixtureDef } from './fixtures';

/**
 * What the Crown stands about its land (POW-M9-08, regions/08): the stairs between the undercity and
 * the land, the Cold Forge with what it wants before it burns, the camp that grows round it as the
 * quest line The Fire in the Middle goes on, and the back of Ironvale's iron door.
 */

/** The relit forge's camp: each piece comes with a step of the quest line, and stays. */
export const CAMP_STEPS = {
  pot: 'request.cr_fire_pot',
  bed: 'request.cr_fire_bed',
  chest: 'request.cr_fire_bed',
  bench: 'request.cr_fire_bench',
  loom: 'request.cr_fire_bench',
  table: 'request.cr_fire_table',
  rune: 'request.cr_fire_table',
} as const;

const camp = (
  id: string,
  type: FixtureDef['type'],
  sprite: string,
  step: keyof typeof CAMP_STEPS,
): FixtureDef => ({
  kind: `fixture.cr_camp_${id}`,
  type,
  sprite,
  present: { request: CAMP_STEPS[step] },
});

export const CROWN_FIXTURES: readonly FixtureDef[] = [
  ...UNDER_SPOTS.flatMap((s): FixtureDef[] => [
    {
      kind: stairHeadKind(s.id),
      type: 'portal',
      sprite: 'prop.cr_stair_down',
      flat: true,
      to: stairFootKind(s.id),
      arrive: [0, 26],
      at: s.head,
    },
    {
      kind: stairFootKind(s.id),
      type: 'portal',
      sprite: 'prop.cr_stair_up',
      to: stairHeadKind(s.id),
      arrive: [0, 26],
      at: s.foot,
    },
  ]),
  // The forge: cold until somebody brings it what it wants, and then never again.
  {
    kind: 'fixture.cr_forge_cold',
    type: 'site',
    sprite: 'prop.cold_forge',
    present: { until: FORGE_FLAG },
    offering: {
      flag: FORGE_FLAG,
      items: [
        { item: 'item.white_coal', qty: 12 },
        { item: 'item.essence_ember_pure', qty: 1 },
        { item: 'item.essence_tide_pure', qty: 1 },
        { item: 'item.essence_gale_pure', qty: 1 },
        { item: 'item.essence_stone_pure', qty: 1 },
      ],
    },
  },
  {
    kind: 'fixture.cr_forge_lit',
    type: 'decor',
    sprite: 'prop.cold_forge_lit',
    size: 0,
    present: { from: FORGE_FLAG },
    warm: 12,
  },
  {
    kind: 'fixture.crown_forge',
    type: 'station',
    sprite: 'prop.sky_anvil',
    present: { from: FORGE_FLAG },
  },
  // The camp.
  camp('pot', 'station', 'furn.cook_pot', 'pot'),
  camp('bed', 'bed', 'prop.bedroll', 'bed'),
  camp('chest', 'storage', 'prop.chest', 'chest'),
  camp('bench', 'station', 'prop.workbench', 'bench'),
  camp('tinker', 'station', 'prop.tinker_bench', 'bench'),
  camp('loom', 'station', 'prop.loom', 'loom'),
  camp('table', 'station', 'prop.alchemy_table', 'table'),
  camp('rune', 'station', 'prop.rune_stone', 'rune'),
  // The iron door, whose handle is on this side.
  {
    kind: 'fixture.cr_iron_door',
    type: 'site',
    sprite: 'prop.iron_door_back',
    present: { until: IRON_DOOR_FLAG },
    turns: 'ironDoor',
  },
  {
    kind: 'fixture.cr_iron_door_open',
    type: 'decor',
    sprite: 'prop.iron_door_back_open',
    size: 0,
    present: { from: IRON_DOOR_FLAG },
  },
  // Off the scarp with the wind under you, or a Skimmer: all the way down to Dawnmeadow's downs.
  {
    kind: 'fixture.cr_long_glide',
    type: 'portal',
    cross: { region: 'dawnmeadow', x: 300, y: 300 },
    crossNeeds: 'soar',
  },
];
