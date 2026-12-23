/**
 * The Tactics editor's model (POW-M7-05). Pure: reads the sim and a draft of rules, and says what
 * each row shows and what the pickers offer. Text from `content/strings/tactics.ts`.
 */
import {
  TACTIC_ACTIONS,
  TACTIC_CONDITIONS,
  TACTIC_SETS,
  TACTIC_SLOT_CHOICES,
  conditionDef,
  actionDef,
} from '../../content/automation/tactics';
import { AUTOMATION } from '../../content/balance/automation';
import { TECHNIQUES } from '../../content/combat/techniques';
import { ITEMS } from '../../content/items';
import { TACTICS_STRINGS as TS } from '../../content/strings/tactics';
import { TECHNIQUE_STRINGS } from '../../content/strings/techniques';
import type { TacticRule } from '../../sim/automationState';
import { tacticsRefused } from '../../sim/tactics/decide';
import { checkRules, combatAwake, tacticsSlots, unlockMet } from '../../sim/tactics/rules';
import type { SimState } from '../../sim/state';
import { companionBody } from '../../sim/taming';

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
  rows: {
    rule: TacticRule;
    /** The values the condition takes, or none. */
    values: number[] | null;
    /** Technique slots the action takes, or none. */
    slots: Pick[] | null;
    /** The actions this row offers: one that does nothing is listed only where a set has it. */
    actions: Pick[];
    /** Why this rule cannot work as things stand, in words, or null. */
    note: string | null;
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
  return fitRule({ when, act, value: 40 });
}

/** Keeps a rule's value and slot in step with its condition and action. */
export function fitRule(r: TacticRule): TacticRule {
  const out: TacticRule = { when: r.when, act: r.act };
  const vals = valuesOf(r.when);
  if (vals) out.value = r.value !== undefined && vals.includes(r.value) ? r.value : vals[0]!;
  if (actionDef(r.act)?.slot)
    out.slot = r.slot !== undefined && TACTIC_SLOT_CHOICES.includes(r.slot) ? r.slot : 1;
  return out;
}

/** The technique in a slot of the fighter's bar, by name, or null when the slot is empty. */
function techniqueIn(state: SimState, who: number, slot: number): string | null {
  const id = state.entities.comps.fighter[who]?.slots[slot];
  const t = id ? TECHNIQUES[id] : undefined;
  return t ? (TECHNIQUE_STRINGS[t.nameKey] ?? t.id) : null;
}

/** The slots a technique rule can name, each with what is in it now. */
function slotPicks(state: SimState, who: number): Pick[] {
  return TACTIC_SLOT_CHOICES.map((n) => {
    const name = techniqueIn(state, who, n);
    const label =
      n === 0
        ? name
          ? TS.signature.replace('{name}', name)
          : TS.signatureNone
        : name
          ? TS.slot.replace('{n}', String(n)).replace('{name}', name)
          : TS.slotEmpty.replace('{n}', String(n));
    return { id: String(n), label, locked: false };
  });
}

/** Why a rule would be passed over as things stand, in words, or null (POW-M8-29). Pure. */
export function ruleNote(state: SimState, who: number, r: TacticRule, last = true): string | null {
  const N = TS.notes;
  const bag = state.entities.comps.inventory[who]?.slots ?? [];
  const food = (fits: (f: { hp: number; foc: number }) => boolean): boolean =>
    bag.some((s) => {
      const f = s ? ITEMS[s.item]?.food : undefined;
      return !!f && fits(f);
    });
  if (r.when === 'companionHpBelow' && companionBody(state) === null) return N.noCompanion!;
  switch (r.act) {
    case 'eat':
      return food((f) => f.hp > 0) ? null : N.noFood!;
    case 'drink':
      return food((f) => f.hp === 0 && f.foc > 0) ? null : N.noPotion!;
    case 'technique': {
      const id = state.entities.comps.fighter[who]?.slots[r.slot ?? 0];
      const t = id ? TECHNIQUES[id] : undefined;
      if (!t) return N.noTechnique!;
      return t.kind === 'active' ? null : N.passive!;
    }
    case 'feedCompanion':
      return N.noFeed!;
    case 'attack':
      return r.when === 'always' && !last ? N.covers! : null;
    default:
      return null;
  }
}

/** What the Assist switch says: what Tactics is doing now (POW-M8-29). Pure. */
export function assistLine(
  state: SimState,
  who: number,
  on: boolean,
): { id: 'off' | 'ready' | 'boss' | 'dungeon'; text: string } {
  const st = TS.state;
  if (!on)
    return {
      id: 'off',
      text: (state.automation.tactics.rules.length > 0 ? st.off : st.offEmpty)!,
    };
  const id = tacticsRefused(state, who) ?? 'ready';
  const s = String(AUTOMATION.tactics.assistResumeTicks / 30);
  return { id, text: st[id]!.replace('{s}', s) };
}

/** The ready-made sets, cut to the rule slots the player has. */
export function readySets(
  state: SimState,
  who: number,
): { id: string; name: string; note: string; rules: TacticRule[] }[] {
  const n = tacticsSlots(state, who);
  return TACTIC_SETS.map((s) => ({
    id: s.id,
    name: TS.sets[s.id]?.name ?? s.id,
    note: TS.sets[s.id]?.note ?? '',
    rules: s.rules.slice(0, n).map((r) => fitRule({ ...r })),
  }));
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
  const why = checkRules(state, who, draft);
  return {
    slots: TS.slots.replace('{used}', String(draft.length)).replace('{total}', String(total)),
    total,
    full: draft.length >= total,
    conditions,
    rows: draft.map((rule, i) => ({
      rule,
      values: valuesOf(rule.when),
      slots: actionDef(rule.act)?.slot ? slotPicks(state, who) : null,
      actions: TACTIC_ACTIONS.filter((a) => !a.idle || a.id === rule.act).map((a) => ({
        id: a.id,
        label: TS.actions[a.id] ?? a.id,
        locked: false,
      })),
      note: ruleNote(state, who, rule, i === draft.length - 1),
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
