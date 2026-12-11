/**
 * The Tactics editor's model (POW-M7-05). Pure: reads the sim and a draft of rules, and says what
 * each row shows and what the pickers offer. Text from `content/strings/tactics.ts`.
 */
import {
  TACTIC_ACTIONS,
  TACTIC_CONDITIONS,
  TACTIC_TECHNIQUE_SLOTS,
  conditionDef,
  actionDef,
} from '../../content/automation/tactics';
import { AUTOMATION } from '../../content/balance/automation';
import { TACTICS_STRINGS as TS } from '../../content/strings/tactics';
import type { TacticRule } from '../../sim/automationState';
import { checkRules, combatAwake, tacticsSlots, unlockMet } from '../../sim/tactics/rules';
import type { SimState } from '../../sim/state';

export interface Pick {
  id: string;
  label: string;
  /** A locked condition is listed but cannot be picked; `label` then says what opens it. */
  locked: boolean;
}

export interface TacticsView {
  slots: string;
  total: number;
  full: boolean;
  conditions: Pick[];
  actions: Pick[];
  rows: {
    rule: TacticRule;
    /** The values the condition takes, or none. */
    values: number[] | null;
    /** Technique slots the action takes, or none. */
    slots: number[] | null;
  }[];
  /** Why the draft cannot be saved, in words, or null. */
  why: string | null;
  /** The draft differs from the saved set. */
  dirty: boolean;
}

/** True once the editor shows: a weapon or magic skill has woken. */
export const tacticsShown = combatAwake;

/** The values a condition takes. */
export function valuesOf(when: string): number[] | null {
  const v = conditionDef(when)?.value;
  if (!v) return null;
  const out: number[] = [];
  for (let n = v.min; n <= v.max; n += v.step) out.push(n);
  return out;
}

/** A new rule with its first value and slot filled in, so it can be saved as it stands. */
export function freshRule(when = 'selfHpBelow', act = 'eat'): TacticRule {
  return fitRule({ when, act });
}

/** Keeps a rule's value and slot in step with its condition and action. */
export function fitRule(r: TacticRule): TacticRule {
  const out: TacticRule = { when: r.when, act: r.act };
  const vals = valuesOf(r.when);
  if (vals) out.value = r.value !== undefined && vals.includes(r.value) ? r.value : vals[0]!;
  if (actionDef(r.act)?.slot)
    out.slot = r.slot !== undefined && r.slot >= 1 && r.slot <= TACTIC_TECHNIQUE_SLOTS ? r.slot : 1;
  return out;
}

const same = (a: readonly TacticRule[], b: readonly TacticRule[]): boolean =>
  JSON.stringify(a.map(fitRule)) === JSON.stringify(b.map(fitRule));

export function tacticsView(
  state: SimState,
  who: number,
  draft: readonly TacticRule[],
): TacticsView {
  const total = tacticsSlots(state, who);
  const rank = AUTOMATION.tactics.unlockRank;
  const conditions = TACTIC_CONDITIONS.map((c) => {
    const open = unlockMet(state, who, c.unlock);
    const name = TS.conditions[c.id] ?? c.id;
    const unlock = (TS.unlocks[c.unlock] ?? '').replace('{n}', String(rank));
    return { id: c.id, label: open ? name : `${name} (${unlock})`, locked: !open };
  });
  const actions = TACTIC_ACTIONS.map((a) => ({
    id: a.id,
    label: TS.actions[a.id] ?? a.id,
    locked: false,
  }));
  const why = checkRules(state, who, draft);
  return {
    slots: TS.slots.replace('{used}', String(draft.length)).replace('{total}', String(total)),
    total,
    full: draft.length >= total,
    conditions,
    actions,
    rows: draft.map((rule) => ({
      rule,
      values: valuesOf(rule.when),
      slots: actionDef(rule.act)?.slot
        ? Array.from({ length: TACTIC_TECHNIQUE_SLOTS }, (_, i) => i + 1)
        : null,
    })),
    why: why ? (TS.refused[why] ?? why) : null,
    dirty: !same(draft, state.automation.tactics.rules),
  };
}

/** Moves a rule from one place to another. Returns a new list. */
export function moveRule(rules: readonly TacticRule[], from: number, to: number): TacticRule[] {
  const out = [...rules];
  if (from < 0 || from >= out.length) return out;
  const [r] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(out.length, to)), 0, r!);
  return out;
}
