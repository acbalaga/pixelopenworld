import { RUNES } from '../balance/runes';
import type { EquipSlot } from './types';

/** A number a gear affix, passive, Path gift or status can change. Grows by ticket. */
export type ModStat =
  | 'power'
  | 'defense'
  | 'hpMax'
  | 'staMax'
  | 'focMax'
  | 'critPct'
  | 'gatherYield'
  /** Walking speed, percent (statuses). */
  | 'moveSpeed'
  /** Skill XP, percent (Rested). */
  | 'xp'
  /** Stamina regeneration, percent (Hum of Courage). */
  | 'staRegen'
  /** Stamina cost of a dodge, percent (Tailwind). */
  | 'dodgeCost'
  /** Ticks added to the perfect dodge window (Light Feet). */
  | 'perfectWindow'
  // Path gifts (M3-08). Percent stats are `pct`, tick counts and flags `add`.
  | 'blockStaPct'
  | 'fedTicksPct'
  | 'rawFoodPct'
  | 'buyPct'
  | 'purseRegenPct'
  | 'songTicksPct'
  | 'hideSpeedPct'
  | 'wetTicksPct'
  | 'emberFocPct'
  | 'durabilityLossPct'
  | 'repairMaterialFree'
  | 'noAggroCreature'
  | 'tierDamagePct'
  | 'dodgeRecoverTicks'
  // M8 Path gifts (POW-M8-09 part D).
  /** Boat top speed, percent. */
  | 'boatSpeedPct'
  /** A dark room shows its exits (a flag; the dungeon renderer reads it). */
  | 'darkRoomExits'
  /** The map shows the next tides (a count of turns). */
  | 'tideForecast'
  /** Storms neither slow you nor wear your hull (a flag). */
  | 'stormProof'
  /** Slots added to a claim's crate. */
  | 'claimCrateSlots'
  /** Ticks added to a gathering sweep's sweet window (arg: the node tag). */
  | 'sweetWindowTicks'
  /** Raid pay, percent. */
  | 'raidPayPct'
  /** Points added to a craft's quality score toward Fine only. */
  | 'fineScore'
  /** Traveler buy order premiums, percent. */
  | 'orderPremiumPct'
  /** Your buy orders see a Market Day's sellers every day (a flag). */
  | 'orderWideListings'
  /** The canopy does not shorten the map's reach (a flag). */
  | 'canopyReveal'
  /** Hung lantern light radius, percent. */
  | 'lanternRadiusPct'
  /** Ticks earlier a boss's telegraph shows (the boss renderer reads it). */
  | 'telegraphLeadTicks'
  /** Friendship gains with creature-keepers, percent. */
  | 'keeperFriendPct'
  /** Stamina drained by swimming, percent. */
  | 'swimDrainPct'
  /** Stamina a ledge climb costs, percent. */
  | 'climbStaPct'
  // Elixirs (POW-M9-10A).
  /** Focus regeneration, percent (elixirs, and caster cloth since POW-M9-18). */
  | 'focRegen'
  /** How far off creatures notice this unit, percent. */
  | 'noticedPct'
  /** The unit cannot be Chilled (a flag). */
  | 'chillProof'
  // Tier 7 and 8 elixirs (POW-M9-10B).
  /** How fast the sun fills the gauge, percent. The Glass Desert reads it. */
  | 'heatFillPct'
  /** Hidden things nearby glint (a flag). */
  | 'glint'
  /** A fall costs no Health (a flag). */
  | 'fallProof'
  /** The next craft cannot fail; it uses the elixir up (a flag). */
  | 'sureCraft'
  // A mage's gear (POW-M9-18).
  /** Damage of spells and of a wand's, staff's or rod's own blows, percent. */
  | 'spellPct'
  /** Focus every technique costs, percent. */
  | 'focCostPct'
  // Off-hand pieces (POW-M9-22).
  /** Damage of blows of one weapon family, percent (arg: the family, `archery` for arrows). */
  | 'familyPct'
  /** What a weapon's blows add to a stagger bar, percent. */
  | 'staggerPct'
  /** The chance that a shot arrow is not used up, percent. */
  | 'arrowSavePct'
  // The last Paths (POW-M9-10 part C).
  /** Focus a weapon's own blow gives back, in tenths. */
  | 'strikeFocus'
  /** Health a foe felled gives back. */
  | 'killHp'
  /** How long Rested lasts, percent. */
  | 'restedPct'
  /** What the companion's blows are worth, percent. */
  | 'companionPct'
  /** Friendship gains with anybody, percent. */
  | 'friendPct'
  /** Map blocks more uncovered on every side. */
  | 'revealBlocks'
  /** Riding speed, percent. */
  | 'ridePct'
  /** What a potion gives, percent. */
  | 'potionPct'
  /** How long a fish takes to bite, percent. */
  | 'bitePct'
  /** Stamina a sprint costs, percent. */
  | 'sprintPct'
  // Accessories (POW-M12-20).
  /** Health a perfect dodge gives back. */
  | 'dodgeHp'
  /** What this unit's burns, bleeding and poison do, percent. */
  | 'dotPct'
  /** What this unit heals with Mending, percent. */
  | 'healPct';

/** One change to a stat: a flat `add`, a `pct` of the base, or both. Stamina and Focus in tenths. */
export interface Mod {
  stat: ModStat;
  /** Narrows the mod: a node tag, a creature kind, a creature tier. Absent means everywhere. */
  arg?: string;
  add?: number;
  pct?: number;
}

/**
 * An affix an item can carry (design/05). Enchanting applies them in M3-14. `slots` is where
 * the affix may sit, `tier` the gear tier it belongs to. Text is under `nameKey` in
 * `content/strings/items.ts`.
 */
export interface AffixDef {
  id: string;
  nameKey: string;
  slots: readonly EquipSlot[];
  tier: number;
  mods: readonly Mod[];
}

const WEARABLE: readonly EquipSlot[] = ['main', 'off', 'head', 'body', 'legs', 'accessory'];
const ARMOR: readonly EquipSlot[] = ['off', 'head', 'body', 'legs'];

/** A line of runes above tier 2 (POW-M9-23): one for each tier its table names. */
const runes = (
  line: 'power' | 'defense' | 'stamina' | 'focus' | 'crit',
  slots: readonly EquipSlot[],
  stat: ModStat,
): [string, AffixDef][] =>
  Object.entries(RUNES[line]).map(([tier, add]) => {
    const id = `affix.${line}_${tier}`;
    return [id, { id, nameKey: `${id}.name`, slots, tier: Number(tier), mods: [{ stat, add }] }];
  });

/** Every rune of the game. Tier 1 numbers are starting values for M3-12 to tune. */
export const AFFIXES: Readonly<Record<string, AffixDef>> = {
  'affix.power_1': {
    id: 'affix.power_1',
    nameKey: 'affix.power_1.name',
    slots: ['main'],
    tier: 1,
    mods: [{ stat: 'power', add: 2 }],
  },
  'affix.defense_1': {
    id: 'affix.defense_1',
    nameKey: 'affix.defense_1.name',
    slots: ARMOR,
    tier: 1,
    mods: [{ stat: 'defense', add: 1 }],
  },
  'affix.stamina_1': {
    id: 'affix.stamina_1',
    nameKey: 'affix.stamina_1.name',
    slots: WEARABLE,
    tier: 1,
    mods: [{ stat: 'staMax', add: 100 }],
  },
  'affix.focus_1': {
    id: 'affix.focus_1',
    nameKey: 'affix.focus_1.name',
    slots: WEARABLE,
    tier: 1,
    mods: [{ stat: 'focMax', add: 100 }],
  },
  'affix.crit_1': {
    id: 'affix.crit_1',
    nameKey: 'affix.crit_1.name',
    slots: ['main', 'accessory'],
    tier: 1,
    mods: [{ stat: 'critPct', add: 3 }],
  },
  'affix.gather_1': {
    id: 'affix.gather_1',
    nameKey: 'affix.gather_1.name',
    slots: ['accessory', 'body', 'legs'],
    tier: 1,
    mods: [{ stat: 'gatherYield', add: 1 }],
  },
  // Tier 2: stronger versions of the two staples (M3-14).
  'affix.power_2': {
    id: 'affix.power_2',
    nameKey: 'affix.power_2.name',
    slots: ['main'],
    tier: 2,
    mods: [{ stat: 'power', add: 4 }],
  },
  'affix.defense_2': {
    id: 'affix.defense_2',
    nameKey: 'affix.defense_2.name',
    slots: ARMOR,
    tier: 2,
    mods: [{ stat: 'defense', add: 2 }],
  },
  ...Object.fromEntries([
    ...runes('power', ['main'], 'power'),
    ...runes('defense', ARMOR, 'defense'),
    ...runes('stamina', WEARABLE, 'staMax'),
    ...runes('focus', WEARABLE, 'focMax'),
    ...runes('crit', ['main', 'accessory'], 'critPct'),
  ]),
};

/** The line a rune belongs to, whatever its tier: a piece holds one of a line (POW-M9-23). */
export const runeLine = (id: string): string => id.replace(/_\d+$/, '');

/**
 * An affix on a stack is stored as its id, or `id~q` when its enchant came out Fine (1), Superior
 * (2) or Masterwork (3): the strength follows the quality rule (`CRAFTING.affixStrengthPct`).
 */
export function parseAffix(key: string): { id: string; q: number } {
  const i = key.indexOf('~');
  if (i < 0) return { id: key, q: 0 };
  return { id: key.slice(0, i), q: Number(key.slice(i + 1)) };
}

/** The stored form of an affix at a quality. Common is the bare id. */
export function affixKey(id: string, q: number): string {
  return q > 0 ? `${id}~${q}` : id;
}

/** True if the stored key names a real affix at a real quality. */
export function validAffix(key: string): boolean {
  const { id, q } = parseAffix(key);
  return AFFIXES[id] !== undefined && Number.isInteger(q) && q >= 0 && q <= 3;
}
