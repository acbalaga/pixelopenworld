import { PIECES } from '../furniture/pieces';
import type { WorkAnim } from '../dolls/parts';

/** The crafts M3 builds on the engine, and the crafts M3-14 adds. */
export type Craft =
  'cooking' | 'smithing' | 'woodworking' | 'tailoring' | 'alchemy' | 'enchanting' | 'tinkering';

/** The manual step a station asks for: each has one of its own (POW-M9-12). */
export type StepKind =
  'strike' | 'bellows' | 'quench' | 'saw' | 'fit' | 'rhythm' | 'hold' | 'simmer' | 'trace' | 'rune';

/** A crafting station: what is made there and how the manual step is played. */
export interface StationDef {
  /** The interactable kind of the thing in the world. */
  kind: string;
  craft: Craft;
  step: StepKind;
  /** The avatar's work animation at this station. */
  workAnim: WorkAnim;
  /** The kinds of station whose recipes are made here: its own, and for a few some others. */
  serves: readonly string[];
  /** The lands that have one, lowest tier first. Absent: every land with a town. */
  lands?: readonly string[];
}

const BASE_STATIONS: Readonly<Record<string, StationDef>> = {
  camp_pot: {
    kind: 'camp_pot',
    craft: 'cooking',
    step: 'rhythm',
    workAnim: 'work_stir',
    serves: ['camp_pot'],
  },
  // The inn kitchen's oven (M6-04): bread, pies and roasts. Hold to the right heat.
  'fixture.oven': {
    kind: 'fixture.oven',
    craft: 'cooking',
    step: 'hold',
    workAnim: 'work_hands',
    serves: ['fixture.oven'],
  },
  'fixture.anvil': {
    kind: 'fixture.anvil',
    craft: 'smithing',
    step: 'strike',
    workAnim: 'work_swing',
    serves: ['fixture.anvil'],
  },
  // The great hearth of Highhearth, where froststeel is worked (POW-M9-10A). Its place in the world
  // comes with Frostspine.
  'fixture.great_hearth': {
    kind: 'fixture.great_hearth',
    craft: 'smithing',
    step: 'bellows',
    workAnim: 'work_swing',
    serves: ['fixture.great_hearth'],
    lands: ['frostspine', 'glass_desert', 'crown'],
  },
  // The ruined forge of the Crown, where skysteel is worked once it is lit again (POW-M9-08): each
  // piece is let cool to its own color, and quenched there. The Crown has no town, so its forge does
  // the work of every other: an anvil's, and the great hearth's (POW-M9-23).
  'fixture.crown_forge': {
    kind: 'fixture.crown_forge',
    craft: 'smithing',
    step: 'quench',
    workAnim: 'work_swing',
    serves: ['fixture.crown_forge', 'fixture.great_hearth', 'fixture.anvil'],
    lands: ['crown'],
  },
  'fixture.workbench': {
    kind: 'fixture.workbench',
    craft: 'woodworking',
    step: 'saw',
    workAnim: 'work_hands',
    serves: ['fixture.workbench'],
  },
  'fixture.loom': {
    kind: 'fixture.loom',
    craft: 'tailoring',
    step: 'trace',
    workAnim: 'work_hands',
    serves: ['fixture.loom'],
  },
  'fixture.alchemy_table': {
    kind: 'fixture.alchemy_table',
    craft: 'alchemy',
    step: 'simmer',
    workAnim: 'work_stir',
    serves: ['fixture.alchemy_table'],
  },
  'fixture.rune_stone': {
    kind: 'fixture.rune_stone',
    craft: 'enchanting',
    step: 'rune',
    workAnim: 'work_hands',
    serves: ['fixture.rune_stone'],
  },
  'fixture.tinker_bench': {
    kind: 'fixture.tinker_bench',
    craft: 'tinkering',
    step: 'fit',
    workAnim: 'work_hands',
    serves: ['fixture.tinker_bench'],
  },
};

/** The camp at the Cold Forge (POW-M9-08): the same stations, there once the camp has them. */
const CAMP_STATIONS: Readonly<Record<string, string>> = {
  'fixture.cr_camp_pot': 'camp_pot',
  'fixture.cr_camp_bench': 'fixture.workbench',
  'fixture.cr_camp_tinker': 'fixture.tinker_bench',
  'fixture.cr_camp_loom': 'fixture.loom',
  'fixture.cr_camp_table': 'fixture.alchemy_table',
  'fixture.cr_camp_rune': 'fixture.rune_stone',
};

/**
 * The stations of the world, and the furniture pieces that stand in for them (POW-M6-13). A piece
 * keeps the canonical `kind`, so its recipes are the station's recipes. What a station can make goes by
 * the land it stands in, at home as in a town (POW-M9-23, `sim/benchReach`).
 */
export const STATIONS: Readonly<Record<string, StationDef>> = {
  ...BASE_STATIONS,
  ...Object.fromEntries(
    Object.entries(CAMP_STATIONS).map(([k, base]) => [k, BASE_STATIONS[base] as StationDef]),
  ),
  // A vent of the Warm Ground boils what a pot does (design/17).
  'fixture.far_vent': BASE_STATIONS['camp_pot'] as StationDef,
  // The camp has no oven: its pot bakes too, in the coals (POW-M9-23).
  'fixture.cr_camp_pot': {
    ...(BASE_STATIONS['camp_pot'] as StationDef),
    serves: ['camp_pot', 'fixture.oven'],
  },
  ...Object.fromEntries(
    PIECES.filter((p) => p.station).flatMap((p) => {
      const base = BASE_STATIONS[p.station as string] as StationDef;
      return [
        [`fixture.furn_${p.id}`, base],
        [`fixture.furn_${p.id}_s`, base],
      ] as const;
    }),
  ),
};
