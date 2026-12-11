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
  /** The action takes a technique slot (1 to 3, the slots a loadout has). */
  slot: boolean;
}

const PCT = { min: 10, max: 90, step: 10 };

export const TACTIC_CONDITIONS: readonly ConditionDef[] = [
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
  { id: 'feedCompanion', slot: false },
  { id: 'backOff', slot: false },
];

/** Technique slots a rule may name: the three a loadout has (`assign` takes 1 to 3). */
export const TACTIC_TECHNIQUE_SLOTS = 3;

export const conditionDef = (id: string): ConditionDef | undefined =>
  TACTIC_CONDITIONS.find((c) => c.id === id);
export const actionDef = (id: string): ActionDef | undefined =>
  TACTIC_ACTIONS.find((a) => a.id === id);
