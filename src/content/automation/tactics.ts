/**
 * The Tactics vocabulary (POW-M7-05, design/06 Tactics). Data only: what each condition reads and
 * each action does lives in `sim/tactics/decide.ts`. Text lives in `content/strings/tactics.ts`.
 */

/** Who opens a condition: from the start, any arms or magic skill at the unlock rank, or Taming. */
export type TacticsUnlock = 'start' | 'combat' | 'taming';

export interface ConditionDef {
  id: string;
  /** The value a rule picks, or none. */
  value: { min: number; max: number; step: number } | null;
  unlock: TacticsUnlock;
}

export interface ActionDef {
  id: string;
  /** The action takes a technique slot: 0 the weapon's signature move, 1 to 3 a loadout's. */
  slot: boolean;
  /** Nothing does this yet: kept so older sets still load, not offered in the editor. */
  idle?: boolean;
}

const PCT = { min: 10, max: 90, step: 10 };

export const TACTIC_CONDITIONS: readonly ConditionDef[] = [
  // Holds every tick, for a rule like "use technique 1 when affordable" (G7 design call 5).
  { id: 'always', value: null, unlock: 'start' },
  { id: 'selfHpBelow', value: PCT, unlock: 'start' },
  { id: 'selfStaBelow', value: PCT, unlock: 'start' },
  { id: 'telegraphNear', value: null, unlock: 'start' },
  { id: 'selfFocBelow', value: PCT, unlock: 'combat' },
  { id: 'targetStatus', value: null, unlock: 'combat' },
  { id: 'foesNear', value: { min: 2, max: 4, step: 1 }, unlock: 'combat' },
  { id: 'companionHpBelow', value: PCT, unlock: 'taming' },
];

export const TACTIC_ACTIONS: readonly ActionDef[] = [
  { id: 'attack', slot: false },
  { id: 'technique', slot: true },
  { id: 'dodgeAway', slot: false },
  { id: 'eat', slot: false },
  { id: 'drink', slot: false },
  // No command feeds the companion that is out: a rule with it is always skipped.
  { id: 'feedCompanion', slot: false, idle: true },
  { id: 'backOff', slot: false },
];

/**
 * Technique slots a rule may name: 0 the weapon's signature move, then the three a loadout has
 * (`assign` takes 1 to 3). The owner picked the signature in (G7 design call 2).
 */
export const TACTIC_TECHNIQUE_SLOTS = 3;
export const TACTIC_SLOT_CHOICES: readonly number[] = [0, 1, 2, 3];

export const conditionDef = (id: string): ConditionDef | undefined =>
  TACTIC_CONDITIONS.find((c) => c.id === id);
export const actionDef = (id: string): ActionDef | undefined =>
  TACTIC_ACTIONS.find((a) => a.id === id);

/**
 * Ready-made sets (POW-M8-29), for a first set in one tap. Rules are in order of worth: a player
 * with fewer rule slots gets the first ones. Only conditions open from the start are used.
 */
export const TACTIC_SETS: readonly {
  id: string;
  rules: readonly { when: string; value?: number; act: string; slot?: number }[];
}[] = [
  {
    id: 'careful',
    rules: [
      { when: 'telegraphNear', act: 'dodgeAway' },
      { when: 'selfHpBelow', value: 50, act: 'eat' },
      { when: 'selfStaBelow', value: 20, act: 'backOff' },
    ],
  },
  {
    id: 'strong',
    rules: [
      { when: 'selfHpBelow', value: 30, act: 'eat' },
      { when: 'always', act: 'technique', slot: 1 },
      { when: 'always', act: 'technique', slot: 0 },
    ],
  },
];
