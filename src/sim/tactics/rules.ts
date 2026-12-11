import { AUTOMATION } from '../../content/balance/automation';
import {
  actionDef,
  conditionDef,
  TACTIC_TECHNIQUE_SLOTS,
  type TacticsUnlock,
} from '../../content/automation/tactics';
import { SKILLS } from '../../content/skills';
import type { TacticRule } from '../automationState';
import { emit } from '../kernel/events';
import type { EntityId } from '../kernel/entities';
import { pointsOf } from '../skills';
import type { SimState } from '../state';

const T = AUTOMATION.tactics;

/** The best rank of any arms or magic skill (POW-M7-05). */
export function bestCombatRank(state: SimState, who: EntityId): number {
  let best = 0;
  for (const s of Object.values(SKILLS))
    if (s.family === 'arms' || s.family === 'magic')
      best = Math.max(best, pointsOf(state, who, s.id));
  return best;
}

/** True once a combat skill has woken: the Tactics editor shows from then on. */
export function combatAwake(state: SimState, who: EntityId): boolean {
  const sk = state.entities.comps.skills[who];
  if (!sk) return false;
  return Object.values(SKILLS).some(
    (s) =>
      (s.family === 'arms' || s.family === 'magic') &&
      (sk.awake.includes(s.id) || (sk.points[s.id] ?? 0) > 0 || (sk.xp[s.id] ?? 0) > 0),
  );
}

/** Rule slots: 3, then one more at each listed rank of the best combat skill and of Leadership. */
export function tacticsSlots(state: SimState, who: EntityId): number {
  const best = bestCombatRank(state, who);
  const lead = pointsOf(state, who, 'skill.leadership');
  const n =
    T.slots.base +
    T.slots.arms.filter((r) => best >= r).length +
    T.slots.leadership.filter((r) => lead >= r).length;
  return Math.min(T.slots.max, n);
}

/** Whether an unlock is met. */
export function unlockMet(state: SimState, who: EntityId, u: TacticsUnlock): boolean {
  if (u === 'start') return true;
  if (u === 'combat') return bestCombatRank(state, who) >= T.unlockRank;
  return pointsOf(state, who, 'skill.taming') >= T.unlockRank;
}

/** Why a set cannot be saved, or null. A set over the slots or with a locked condition is refused whole. */
export function checkRules(
  state: SimState,
  who: EntityId,
  rules: readonly TacticRule[],
): string | null {
  if (rules.length > tacticsSlots(state, who)) return 'slots';
  for (const r of rules) {
    const c = conditionDef(r.when);
    const a = actionDef(r.act);
    if (!c || !a) return 'unknown';
    if (!unlockMet(state, who, c.unlock)) return 'locked';
    if (c.value) {
      const v = r.value;
      if (
        v === undefined ||
        !Number.isInteger(v) ||
        v < c.value.min ||
        v > c.value.max ||
        (v - c.value.min) % c.value.step !== 0
      )
        return 'value';
    } else if (r.value !== undefined) return 'value';
    if (a.slot) {
      if (
        r.slot === undefined ||
        !Number.isInteger(r.slot) ||
        r.slot < 1 ||
        r.slot > TACTIC_TECHNIQUE_SLOTS
      )
        return 'slot';
    } else if (r.slot !== undefined) return 'slot';
  }
  return null;
}

/** The `tactics` command: saves the set, or refuses it whole. */
export function setTactics(state: SimState, who: EntityId, rules: readonly TacticRule[]): boolean {
  const why = checkRules(state, who, rules);
  if (why) {
    emit(state.events, { type: 'tacticsRefused', who, why });
    return false;
  }
  state.automation.tactics = { rules: rules.map((r) => ({ ...r })) };
  emit(state.events, { type: 'tacticsSaved', who, rules: rules.length });
  return true;
}
