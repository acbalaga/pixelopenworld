import type { Mod } from '../items/affixes';
import { CONSUMABLES56 } from '../balance/consumables56';
import { STATUS_BALANCE as B } from '../balance/status';
import { TECHNIQUE_BALANCE as TB } from '../balance/techniques';
import { T75 } from '../balance/techniques75';
import { CONSUMABLES78 } from '../balance/consumables78';

/** The statuses of design/04 (Bleeding from design/14). Each has one icon with its own shape and one clear rule. */
export type StatusId =
  | 'burning'
  | 'wet'
  | 'chilled'
  | 'staggered'
  | 'poisoned'
  | 'hexed'
  | 'rooted'
  | 'dazed'
  | 'warded'
  | 'fed'
  /** A bake: a second meal beside the first (POW-M9-23). */
  | 'baked'
  | 'rested'
  | 'shaken'
  // Timed effects of techniques (M3-13).
  | 'tailwind'
  | 'courage'
  | 'mending'
  | 'hidden'
  // Bleeding, and the timed effects of the third technique band (POW-M8-09 part B).
  | 'bleeding'
  | 'gripping'
  | 'reflecting'
  | 'riposte'
  | 'stoneskin'
  | 'echoed'
  // An elixir at work (POW-M9-10A).
  | 'elixir'
  // Tier 7 and 8 flasks (POW-M9-10B): sand in the eyes, and a hush no spell gets out of.
  | 'blinded'
  | 'hushed'
  // The rank 75 techniques (POW-M9-10B).
  | 'cutting'
  | 'planted'
  | 'second_breath'
  | 'encore'
  // A poison on the weapon (POW-M12-20).
  | 'envenomed';

/** The six schools, as the element ids attacks and fixtures use. */
export type ElementId = 'ember' | 'tide' | 'gale' | 'stone' | 'mending' | 'hexing';

export interface StatusDef {
  id: StatusId;
  /** Sprite id in the ui atlas. Fed shows its meal's own icon instead. */
  iconKey: string;
  /** Default length in ticks. */
  ticks: number;
  /** `refresh`: applying again restarts the timer. `none`: applying again does nothing. */
  stacks: 'refresh' | 'none';
  mods?: readonly Mod[];
  tickEffect?: { every: number; damage?: number; heal?: number };
  /** Key in `UI_STRINGS.statusRules`: one sentence for Help. */
  rule: string;
}

/** Display order. At most `maxShown` are drawn, taken from the front of this list. */
export const STATUS_PRIORITY: readonly StatusId[] = [
  'staggered',
  'rooted',
  'burning',
  'poisoned',
  'bleeding',
  'hexed',
  'echoed',
  'chilled',
  'dazed',
  'blinded',
  'hushed',
  'second_breath',
  'wet',
  'warded',
  'stoneskin',
  'gripping',
  'reflecting',
  'riposte',
  'cutting',
  'planted',
  'encore',
  'envenomed',
  'fed',
  'baked',
  'elixir',
  'rested',
  'shaken',
  'hidden',
  'tailwind',
  'courage',
  'mending',
];

export const STATUSES: Readonly<Record<StatusId, StatusDef>> = {
  burning: {
    id: 'burning',
    iconKey: 'ui.status_burning',
    ticks: B.burning.ticks,
    stacks: 'refresh',
    tickEffect: { every: B.burning.every, damage: B.burning.damage },
    rule: 'burning',
  },
  wet: {
    id: 'wet',
    iconKey: 'ui.status_wet',
    ticks: B.wet.ticks,
    stacks: 'refresh',
    rule: 'wet',
  },
  chilled: {
    id: 'chilled',
    iconKey: 'ui.status_chilled',
    ticks: B.chilled.ticks,
    stacks: 'refresh',
    mods: [{ stat: 'moveSpeed', pct: B.chilled.slowPct }],
    rule: 'chilled',
  },
  staggered: {
    id: 'staggered',
    iconKey: 'ui.status_staggered',
    ticks: B.staggered.ticks,
    stacks: 'refresh',
    rule: 'staggered',
  },
  poisoned: {
    id: 'poisoned',
    iconKey: 'ui.status_poisoned',
    ticks: B.poisoned.ticks,
    stacks: 'refresh',
    tickEffect: { every: B.poisoned.every, damage: B.poisoned.damage },
    rule: 'poisoned',
  },
  bleeding: {
    id: 'bleeding',
    iconKey: 'ui.status_bleeding',
    ticks: B.bleeding.ticks,
    stacks: 'refresh',
    tickEffect: { every: B.bleeding.every, damage: B.bleeding.damage },
    rule: 'bleeding',
  },
  hexed: {
    id: 'hexed',
    iconKey: 'ui.status_hexed',
    ticks: B.hexed.ticks,
    stacks: 'refresh',
    mods: [{ stat: 'defense', add: B.hexed.defense }],
    rule: 'hexed',
  },
  rooted: {
    id: 'rooted',
    iconKey: 'ui.status_rooted',
    ticks: B.rooted.ticks,
    stacks: 'none',
    rule: 'rooted',
  },
  dazed: {
    id: 'dazed',
    iconKey: 'ui.status_dazed',
    ticks: B.dazed.ticks,
    stacks: 'none',
    rule: 'dazed',
  },
  warded: {
    id: 'warded',
    iconKey: 'ui.status_warded',
    ticks: B.warded.ticks,
    stacks: 'refresh',
    mods: [{ stat: 'defense', add: B.warded.defense }],
    rule: 'warded',
  },
  // Fed takes its pool bonuses from the meal that started it (see `statusMods`).
  fed: {
    id: 'fed',
    iconKey: 'ui.icon_context',
    ticks: B.fedTicks,
    stacks: 'refresh',
    rule: 'fed',
  },
  // So does a bake, which runs beside it.
  baked: {
    id: 'baked',
    iconKey: 'ui.status_baked',
    ticks: B.fedTicks,
    stacks: 'refresh',
    rule: 'baked',
  },
  // An elixir takes its mods from the bottle that started it, as Fed does.
  elixir: {
    id: 'elixir',
    iconKey: 'ui.status_elixir',
    ticks: CONSUMABLES56.elixirTicks,
    stacks: 'refresh',
    rule: 'elixir',
  },
  tailwind: {
    id: 'tailwind',
    iconKey: 'ui.icon_gust',
    ticks: TB.tailwind.ticks,
    stacks: 'refresh',
    mods: [
      { stat: 'moveSpeed', pct: TB.tailwind.speedPct },
      { stat: 'dodgeCost', pct: TB.tailwind.dodgeCostPct },
    ],
    rule: 'tailwind',
  },
  courage: {
    id: 'courage',
    iconKey: 'ui.icon_note',
    ticks: TB.courage.ticks,
    stacks: 'refresh',
    mods: [{ stat: 'staRegen', pct: TB.courage.regenPct }],
    rule: 'courage',
  },
  mending: {
    id: 'mending',
    iconKey: 'ui.icon_heart',
    ticks: TB.mending.ticks,
    stacks: 'refresh',
    tickEffect: { every: TB.mending.every, heal: TB.mending.heal },
    rule: 'mending',
  },
  hidden: {
    id: 'hidden',
    iconKey: 'ui.icon_hide',
    ticks: TB.hide.ticks,
    stacks: 'refresh',
    mods: [{ stat: 'moveSpeed', pct: TB.hide.speedPct - 100 }],
    rule: 'hidden',
  },
  gripping: {
    id: 'gripping',
    iconKey: 'ui.icon_counter_grip',
    ticks: TB.counterGrip.ticks,
    stacks: 'none',
    rule: 'gripping',
  },
  reflecting: {
    id: 'reflecting',
    iconKey: 'ui.icon_reflect',
    ticks: TB.reflect.ticks,
    stacks: 'none',
    rule: 'reflecting',
  },
  riposte: {
    id: 'riposte',
    iconKey: 'ui.icon_riposte',
    ticks: TB.riposte.ticks,
    stacks: 'refresh',
    rule: 'riposte',
  },
  /** Absorbs the next `TB.stoneskin.hits` hits; the entry's `n` counts what is left. */
  stoneskin: {
    id: 'stoneskin',
    iconKey: 'ui.icon_stoneskin',
    ticks: TB.stoneskin.ticks,
    stacks: 'refresh',
    mods: [{ stat: 'moveSpeed', pct: TB.stoneskin.speedPct }],
    rule: 'stoneskin',
  },
  /** The next damage this unit takes is dealt again at `TB.echo.pct` percent. */
  echoed: {
    id: 'echoed',
    iconKey: 'ui.icon_echo',
    ticks: TB.echo.ticks,
    stacks: 'refresh',
    rule: 'echoed',
  },
  shaken: {
    id: 'shaken',
    iconKey: 'ui.status_shaken',
    ticks: B.shaken.ticks,
    stacks: 'refresh',
    mods: [
      { stat: 'staMax', pct: B.shaken.poolPct - 100 },
      { stat: 'focMax', pct: B.shaken.poolPct - 100 },
    ],
    rule: 'shaken',
  },
  rested: {
    id: 'rested',
    iconKey: 'ui.status_rested',
    ticks: B.restedTicks,
    stacks: 'refresh',
    mods: [{ stat: 'xp', pct: B.restedXpPct }],
    rule: 'rested',
  },
  /** A creature with sand in its eyes finds nobody. */
  blinded: {
    id: 'blinded',
    iconKey: 'ui.status_blinded',
    ticks: CONSUMABLES78.bomb.sand.ticks,
    stacks: 'refresh',
    rule: 'blinded',
  },
  /** A creature in a hush casts, spits and shoots nothing. */
  hushed: {
    id: 'hushed',
    iconKey: 'ui.status_hushed',
    ticks: CONSUMABLES78.bomb.quiet.ticks,
    stacks: 'refresh',
    rule: 'hushed',
  },
  cutting: {
    id: 'cutting',
    iconKey: 'ui.icon_thousand_cuts',
    ticks: T75.thousand.maxTicks,
    stacks: 'refresh',
    rule: 'cutting',
  },
  planted: {
    id: 'planted',
    iconKey: 'ui.icon_hold_the_line',
    ticks: T75.hold.ticks,
    stacks: 'refresh',
    rule: 'planted',
  },
  second_breath: {
    id: 'second_breath',
    iconKey: 'ui.icon_second_breath',
    ticks: T75.breath.ticks,
    stacks: 'refresh',
    rule: 'second_breath',
  },
  /** The next blows of whoever has it poison. The entry's `item` is the poison. */
  envenomed: {
    id: 'envenomed',
    iconKey: 'ui.status_envenomed',
    ticks: B.envenomedTicks,
    stacks: 'refresh',
    rule: 'envenomed',
  },
  encore: {
    id: 'encore',
    iconKey: 'ui.icon_whole_room',
    ticks: T75.room.ticks,
    stacks: 'refresh',
    mods: [
      { stat: 'staRegen', pct: T75.room.staRegenPct },
      { stat: 'focRegen', pct: T75.room.focRegenPct },
      { stat: 'critPct', add: T75.room.critPct },
    ],
    rule: 'encore',
  },
};

/** The status an element hit applies when the attack's data says so. Gale and Stone have none: they trigger reactions. */
export const ELEMENT_STATUS: Readonly<Partial<Record<ElementId, StatusId>>> = {
  ember: 'burning',
  tide: 'wet',
  mending: 'warded',
  hexing: 'hexed',
};

/** The statuses Cleanse removes: everything that hurts or hinders (design/14 section 5). */
export const HARMFUL_STATUSES: readonly StatusId[] = [
  'burning',
  'wet',
  'chilled',
  'poisoned',
  'bleeding',
  'hexed',
  'rooted',
  'dazed',
  'shaken',
];

export function isElement(e: string | undefined): e is ElementId {
  return (
    e === 'ember' ||
    e === 'tide' ||
    e === 'gale' ||
    e === 'stone' ||
    e === 'mending' ||
    e === 'hexing'
  );
}

/** True for damage that follows a hit (a burn, poison, a reaction, an echo) rather than a blow. */
export const isAfterEffect = (tag: string): boolean =>
  tag === 'echo' || tag.startsWith('status.') || tag.startsWith('reaction.');
