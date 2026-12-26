/**
 * Fight simulator builds (POW-M3-12). A build is data: the skill it trains, the gear it wears at
 * each par rank, and for magic the spells it casts. One per weapon family, and three magic builds.
 *
 * Each build is run at the par ranks of tier 1 and tier 2 (`parRank` in `balance/skills.ts`: 0
 * and 15), wearing the best gear of that tier the content has. A family that has no tier 2 weapon
 * yet wears its tier 1 one at both ranks.
 */
import type { OffHandKind } from '../../src/content/balance/offHand';

/** The gear tiers a build can be dressed at. Tiers 3 and 4 are run by `--tier34`
 * (POW-M8-09A), 5 and 6 by `--tier56` (POW-M9-10A), 7 and 8 by
 * `--tier78` (POW-M9-10B). */
export type SimTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface Build {
  id: string;
  label: string;
  /** The skill whose rank the build is run at. */
  skill: string;
  kind: 'weapon' | 'magic';
  /** Main-hand weapon by tier. Missing means bare hands. */
  weapon?: Partial<Record<SimTier, string>>;
  /** Worn in place of `ARMOR`: mages wear caster cloth (POW-M9-18). */
  armor?: Partial<Record<SimTier, string[]>>;
  /** What the character carries besides bread, by tier: mages carry Focus potions. */
  potion?: { 1: string; 2: string } & Partial<Record<SimTier, string>>;
  /**
   * Spells to learn and slot, best first, by tier. The harness casts the first affordable one. A
   * tier with none listed casts the tier 2 set. Rank 30 (POW-M8-09B) is tier 4's par, so only
   * tier 4 lists the third band.
   */
  spells?: { 1: string[]; 2: string[] } & Partial<Record<SimTier, string[]>>;
}

/** Caster cloth by tier. Nothing at tier 1, as every build. */
export const CLOTH: Record<SimTier, string[]> = {
  1: [],
  2: ['item.hood_silk', 'item.robe_silk', 'item.skirt_silk'],
  3: ['item.hood_sailcloth', 'item.robe_sailcloth', 'item.skirt_sailcloth'],
  4: ['item.hood_heat', 'item.robe_heat', 'item.skirt_heat'],
  5: ['item.hood_waxed', 'item.robe_waxed', 'item.skirt_waxed'],
  6: ['item.hood_snowfelt', 'item.robe_snowfelt', 'item.skirt_snowfelt'],
  7: ['item.hood_sunweave', 'item.robe_sunweave', 'item.skirt_sunweave'],
  8: ['item.hood_skycloth', 'item.robe_skycloth', 'item.skirt_skycloth'],
};

export const BUILDS: readonly Build[] = [
  {
    id: 'blades',
    label: 'Blades (sword)',
    skill: 'skill.blades',
    kind: 'weapon',
    weapon: {
      1: 'item.sword_rusty',
      2: 'item.sword_iron',
      3: 'item.sword_cobalt',
      4: 'item.sword_deepiron',
      5: 'item.sword_bog_iron',
      6: 'item.sword_froststeel',
      7: 'item.sword_star_iron',
      8: 'item.sword_skysteel',
    },
  },
  {
    id: 'polearms',
    label: 'Polearms (spear)',
    skill: 'skill.polearms',
    kind: 'weapon',
    weapon: {
      1: 'item.spear_ash',
      2: 'item.spear_iron',
      3: 'item.spear_cobalt',
      4: 'item.spear_deepiron',
      5: 'item.spear_bog_iron',
      6: 'item.spear_froststeel',
      7: 'item.spear_star_iron',
      8: 'item.spear_skysteel',
    },
  },
  {
    id: 'heavy',
    label: 'Heavy Arms (maul)',
    skill: 'skill.heavy_arms',
    kind: 'weapon',
    weapon: {
      1: 'item.maul_oak',
      2: 'item.maul_iron',
      3: 'item.maul_cobalt',
      4: 'item.maul_deepiron',
      5: 'item.maul_bog_iron',
      6: 'item.maul_froststeel',
      7: 'item.maul_star_iron',
      8: 'item.maul_skysteel',
    },
  },
  {
    id: 'archery',
    label: 'Archery (bow)',
    skill: 'skill.archery',
    kind: 'weapon',
    weapon: {
      1: 'item.bow_short',
      2: 'item.bow_long',
      3: 'item.bow_black_pine',
      4: 'item.bow_larch',
      5: 'item.bow_bog_oak',
      6: 'item.bow_cloud_pine',
      7: 'item.bow_ironpalm',
      8: 'item.bow_crownwood',
    },
  },
  {
    id: 'unarmed',
    label: 'Unarmed (cloth wraps)',
    skill: 'skill.unarmed',
    kind: 'weapon',
    weapon: {
      1: 'item.wraps_cloth',
      2: 'item.wraps_leather',
      3: 'item.wraps_sharkskin',
      4: 'item.wraps_heavy',
      5: 'item.wraps_eelskin',
      6: 'item.wraps_rime',
      7: 'item.wraps_viper',
      8: 'item.wraps_storm',
    },
  },
  {
    id: 'ember',
    label: 'Ember (fire)',
    skill: 'skill.ember',
    kind: 'magic',
    // Since POW-M9-18 a mage carries a magic weapon and wears caster cloth. Ember has the staff.
    weapon: {
      1: 'item.staff_oak',
      2: 'item.staff_ash',
      3: 'item.staff_black_pine',
      4: 'item.staff_larch',
      5: 'item.staff_bog_oak',
      6: 'item.staff_cloud_pine',
      7: 'item.staff_ironpalm',
      8: 'item.staff_crownwood',
    },
    armor: CLOTH,
    potion: {
      1: 'item.potion_focus',
      2: 'item.potion_focus_m',
      3: 'item.potion_focus_l',
      4: 'item.potion_focus_xl',
      5: 'item.potion_focus_5',
      6: 'item.potion_focus_6',
      7: 'item.potion_focus_7',
      8: 'item.potion_focus_8',
    },
    spells: {
      1: ['technique.ember_bolt'],
      2: ['technique.ember_flame_ring', 'technique.ember_bolt'],
      // Rank 30 is tier 4's par: Fire Field joins (POW-M8-09B).
      4: ['technique.ember_fire_field', 'technique.ember_flame_ring', 'technique.ember_bolt'],
      5: ['technique.ember_fire_field', 'technique.ember_flame_ring', 'technique.ember_bolt'],
      6: ['technique.ember_fire_field', 'technique.ember_flame_ring', 'technique.ember_bolt'],
      7: ['technique.ember_fire_field', 'technique.ember_flame_ring', 'technique.ember_bolt'],
      8: ['technique.ember_fire_field', 'technique.ember_flame_ring', 'technique.ember_bolt'],
    },
  },
  {
    id: 'tide',
    label: 'Tide (water)',
    skill: 'skill.tide',
    kind: 'magic',
    // Tide has the wand.
    weapon: {
      1: 'item.wand_oak',
      2: 'item.wand_ash',
      3: 'item.wand_black_pine',
      4: 'item.wand_larch',
      5: 'item.wand_bog_oak',
      6: 'item.wand_cloud_pine',
      7: 'item.wand_ironpalm',
      8: 'item.wand_crownwood',
    },
    armor: CLOTH,
    potion: {
      1: 'item.potion_focus',
      2: 'item.potion_focus_m',
      3: 'item.potion_focus_l',
      4: 'item.potion_focus_xl',
      5: 'item.potion_focus_5',
      6: 'item.potion_focus_6',
      7: 'item.potion_focus_7',
      8: 'item.potion_focus_8',
    },
    spells: {
      1: ['technique.tide_splash'],
      2: ['technique.tide_undertow', 'technique.tide_splash'],
      4: ['technique.tide_bubble', 'technique.tide_undertow', 'technique.tide_splash'],
      5: ['technique.tide_bubble', 'technique.tide_undertow', 'technique.tide_splash'],
      6: ['technique.tide_bubble', 'technique.tide_undertow', 'technique.tide_splash'],
      7: ['technique.tide_bubble', 'technique.tide_undertow', 'technique.tide_splash'],
      8: ['technique.tide_bubble', 'technique.tide_undertow', 'technique.tide_splash'],
    },
  },
  {
    id: 'stone',
    label: 'Stone (earth)',
    skill: 'skill.stone',
    kind: 'magic',
    // Stone Fist is thrown from close by, so Stone has the spell rod.
    weapon: {
      1: 'item.spell_rod_copper',
      2: 'item.spell_rod_iron',
      3: 'item.spell_rod_cobalt',
      4: 'item.spell_rod_deepiron',
      5: 'item.spell_rod_bog_iron',
      6: 'item.spell_rod_froststeel',
      7: 'item.spell_rod_star_iron',
      8: 'item.spell_rod_skysteel',
    },
    armor: CLOTH,
    potion: {
      1: 'item.potion_focus',
      2: 'item.potion_focus_m',
      3: 'item.potion_focus_l',
      4: 'item.potion_focus_xl',
      5: 'item.potion_focus_5',
      6: 'item.potion_focus_6',
      7: 'item.potion_focus_7',
      8: 'item.potion_focus_8',
    },
    spells: { 1: ['technique.stone_fist'], 2: ['technique.stone_fist'] },
  },
];

/**
 * What every weapon build wears: nothing at tier 1 (a new character has no armor), and head, body and
 * legs of iron at tier 2, which is what the first map is meant to lead to.
 */
export const ARMOR: Record<SimTier, string[]> = {
  1: [],
  2: ['item.helm_iron', 'item.cuirass_iron', 'item.greaves_iron'],
  // POW-M8-09A: the metal sets of tiers 3 and 4.
  3: ['item.helm_cobalt', 'item.cuirass_cobalt', 'item.greaves_cobalt'],
  4: ['item.helm_deepiron', 'item.cuirass_deepiron', 'item.greaves_deepiron'],
  // POW-M9-10A: tiers 5 and 6.
  5: ['item.helm_bog_iron', 'item.cuirass_bog_iron', 'item.greaves_bog_iron'],
  6: ['item.helm_froststeel', 'item.cuirass_froststeel', 'item.greaves_froststeel'],
  // POW-M9-10B: tiers 7 and 8.
  7: ['item.helm_star_iron', 'item.cuirass_star_iron', 'item.greaves_star_iron'],
  8: ['item.helm_skysteel', 'item.cuirass_skysteel', 'item.greaves_skysteel'],
};

const weaponOf = (id: string): NonNullable<Build['weapon']> =>
  BUILDS.find((b) => b.id === id)!.weapon!;
const caster = (
  id: string,
  label: string,
  weapon: string,
  low: string[],
  mid: string[],
  high: string[],
): Build => ({
  id,
  label,
  skill: `skill.${id}`,
  kind: 'magic',
  weapon: weaponOf(weapon),
  armor: CLOTH,
  potion: BUILDS.find((b) => b.id === 'ember')!.potion!,
  spells: { 1: low, 2: mid, 4: high, 5: high, 6: high, 7: high, 8: high },
});

/**
 * The three schools the other reports leave out: they are for moving, cursing and healing, and are
 * held to no time band. `--playstyles` measures them beside the rest (POW-M9-22).
 */
export const MORE_BUILDS: readonly Build[] = [
  caster(
    'gale',
    'Gale (wind)',
    'tide',
    ['technique.gale_gust'],
    ['technique.gale_gust'],
    ['technique.gale_cyclone', 'technique.gale_gust'],
  ),
  caster(
    'hexing',
    'Hexing (curses)',
    'ember',
    ['technique.hexing_hex'],
    ['technique.hexing_drain', 'technique.hexing_hex'],
    ['technique.hexing_echo', 'technique.hexing_drain', 'technique.hexing_hex'],
  ),
  caster(
    'mending',
    'Mending (healing)',
    'stone',
    ['technique.mending_mend'],
    ['technique.mending_mend', 'technique.mending_ward'],
    ['technique.mending_mend', 'technique.mending_ward'],
  ),
];

/** The off-hand piece each build is measured with (POW-M9-22). */
export const OFF_HAND_FOR: Readonly<Record<string, OffHandKind>> = {
  blades: 'sideblade',
  polearms: 'sideblade',
  heavy: 'bracer',
  archery: 'quiver',
  unarmed: 'bracer',
  ember: 'orb',
  tide: 'tome',
  stone: 'tome',
  gale: 'orb',
  hexing: 'orb',
  mending: 'tome',
};
