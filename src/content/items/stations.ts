import { PIECES } from '../furniture/pieces';
import type { WorkAnim } from '../dolls/parts';

/** The crafts M3 builds on the engine, and the crafts M3-14 adds. */
export type Craft =
  'cooking' | 'smithing' | 'woodworking' | 'tailoring' | 'alchemy' | 'enchanting' | 'tinkering';

/** The manual step a station asks for: each has one of its own (POW-M9-12). */
export type StepKind =
  'strike' | 'bellows' | 'saw' | 'fit' | 'rhythm' | 'hold' | 'simmer' | 'trace' | 'rune';

/** A crafting station: what is made there and how the manual step is played. */
export interface StationDef {
  /** The interactable kind of the thing in the world. */
  kind: string;
  craft: Craft;
  step: StepKind;
  /** The avatar's work animation at this station. */
  workAnim: WorkAnim;
  /** A piece of furniture standing in for a station (POW-M6-13): only tier 1 and 2 recipes work at it. */
  home?: true;
}

const BASE_STATIONS: Readonly<Record<string, StationDef>> = {
  camp_pot: { kind: 'camp_pot', craft: 'cooking', step: 'rhythm', workAnim: 'work_stir' },
  // The inn kitchen's oven (M6-04): bread, pies and roasts. Hold to the right heat.
  'fixture.oven': { kind: 'fixture.oven', craft: 'cooking', step: 'hold', workAnim: 'work_hands' },
  'fixture.anvil': {
    kind: 'fixture.anvil',
    craft: 'smithing',
    step: 'strike',
    workAnim: 'work_swing',
  },
  // The great hearth of Highhearth, where froststeel is worked (POW-M9-10A). Its place in the world
  // comes with Frostspine.
  'fixture.great_hearth': {
    kind: 'fixture.great_hearth',
    craft: 'smithing',
    step: 'bellows',
    workAnim: 'work_swing',
  },
  // The ruined forge of the Crown, where skysteel is worked once it is lit again (POW-M9-10B). Its
  // place in the world comes with the Crown, and so does a step of its own: until then, the bellows.
  'fixture.crown_forge': {
    kind: 'fixture.crown_forge',
    craft: 'smithing',
    step: 'bellows',
    workAnim: 'work_swing',
  },
  'fixture.workbench': {
    kind: 'fixture.workbench',
    craft: 'woodworking',
    step: 'saw',
    workAnim: 'work_hands',
  },
  'fixture.loom': {
    kind: 'fixture.loom',
    craft: 'tailoring',
    step: 'trace',
    workAnim: 'work_hands',
  },
  'fixture.alchemy_table': {
    kind: 'fixture.alchemy_table',
    craft: 'alchemy',
    step: 'simmer',
    workAnim: 'work_stir',
  },
  'fixture.rune_stone': {
    kind: 'fixture.rune_stone',
    craft: 'enchanting',
    step: 'rune',
    workAnim: 'work_hands',
  },
  'fixture.tinker_bench': {
    kind: 'fixture.tinker_bench',
    craft: 'tinkering',
    step: 'fit',
    workAnim: 'work_hands',
  },
};

/**
 * The stations of the world, and the furniture pieces that stand in for them (POW-M6-13). A piece
 * keeps the canonical `kind`, so its recipes are the station's recipes, and is marked `home`.
 */
/** The camp at the Cold Forge (POW-M9-08): the same stations, there once the camp has them. */
const CAMP_STATIONS: Readonly<Record<string, string>> = {
  'fixture.cr_camp_pot': 'camp_pot',
  'fixture.cr_camp_bench': 'fixture.workbench',
  'fixture.cr_camp_tinker': 'fixture.tinker_bench',
  'fixture.cr_camp_loom': 'fixture.loom',
  'fixture.cr_camp_table': 'fixture.alchemy_table',
  'fixture.cr_camp_rune': 'fixture.rune_stone',
};

export const STATIONS: Readonly<Record<string, StationDef>> = {
  ...BASE_STATIONS,
  ...Object.fromEntries(
    Object.entries(CAMP_STATIONS).map(([k, base]) => [k, BASE_STATIONS[base] as StationDef]),
  ),
  ...Object.fromEntries(
    PIECES.filter((p) => p.station).flatMap((p) => {
      const base = BASE_STATIONS[p.station as string] as StationDef;
      const def: StationDef = { ...base, home: true };
      return [
        [`fixture.furn_${p.id}`, def],
        [`fixture.furn_${p.id}_s`, def],
      ] as const;
    }),
  ),
};
