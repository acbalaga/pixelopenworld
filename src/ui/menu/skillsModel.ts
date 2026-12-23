import { TECHNIQUES, TECHNIQUE_LIST, type TechniqueDef } from '../../content/combat/techniques';
import { SKILLS } from '../../content/skills';
import { fill } from '../../content/strings/skills';
import { TECHNIQUE_STRINGS } from '../../content/strings/techniques';
import { UI_STRINGS } from '../../content/strings/ui';
import { knows, requirementsMet } from '../../sim/combat/techniques';
import type { SimState } from '../../sim/state';
import { skillsView, type SkillRowView } from './model';

/** The Skills tab (POW-M8-29): the action bar, what can go on it, and the ways to order skills. */

const T = UI_STRINGS.skillsTab;

export interface BarButtonView {
  /** 1 to 4, as the buttons are numbered on the HUD and in every hint. */
  n: number;
  name: string | null;
  icon: string | null;
  /** Said under an empty first button, or when the technique cannot be used as things stand. */
  note: string;
}

export interface BarView {
  /** The loadout in use, 1 or 2. */
  loadout: number;
  buttons: BarButtonView[];
}

/** What a technique asks for that is not in hand now, in words, or ''. */
function lacks(state: SimState, who: number, t: TechniqueDef): string {
  if (requirementsMet(state, who, t)) return '';
  const cb = state.entities.comps.combatant[who];
  const r = t.requires;
  // Only what the player wields is said: a target or a fight comes and goes by itself.
  if (r?.main && !requirementsMet(state, who, { ...t, requires: { main: r.main } }) && cb)
    return fill(T.needsMain, { what: T.families[r.main] ?? r.main });
  if (r?.off && !requirementsMet(state, who, { ...t, requires: { off: r.off } }))
    return T.needsOff[r.off];
  return '';
}

export function barView(state: SimState, who: number): BarView {
  const f = state.entities.comps.fighter[who];
  const ld = state.entities.comps.loadouts[who];
  return {
    loadout: (ld?.active ?? 0) + 1,
    buttons: [0, 1, 2, 3].map((i): BarButtonView => {
      const id = f?.slots[i];
      const t = id ? TECHNIQUES[id] : undefined;
      return {
        n: i + 1,
        name: t ? (TECHNIQUE_STRINGS[t.nameKey] ?? t.id) : null,
        icon: t?.icon ?? null,
        note: t ? lacks(state, who, t) : i === 0 ? T.follows : '',
      };
    }),
  };
}

export interface PickView {
  id: string;
  name: string;
  desc: string;
  icon: string;
  skill: string;
  /** The button it is on now, 2 to 4, or 0. */
  on: number;
  note: string;
}

/** Every technique the player could put on button 2, 3 or 4: usable ones first, then by skill. */
export function picksView(state: SimState, who: number): PickView[] {
  const f = state.entities.comps.fighter[who];
  const order = Object.keys(SKILLS);
  const at = (t: TechniqueDef): number => order.indexOf(t.skill);
  return TECHNIQUE_LIST.filter((t) => t.kind === 'active' && knows(state, who, t))
    .sort((a, b) => at(a) - at(b))
    .map((t) => ({
      id: t.id,
      name: TECHNIQUE_STRINGS[t.nameKey] ?? t.id,
      desc: TECHNIQUE_STRINGS[t.descKey] ?? '',
      icon: t.icon,
      skill: SKILLS[t.skill]?.name ?? t.skill,
      on: (f?.slots.findIndex((x, i) => i > 0 && x === t.id) ?? -1) + 1,
      note: lacks(state, who, t),
    }))
    .sort((a, b) => Number(a.note !== '') - Number(b.note !== ''));
}

export type SkillSort = 'family' | 'rank' | 'next';
export const SKILL_SORTS: readonly SkillSort[] = ['family', 'rank', 'next'];

/** Every awake skill in one list, by rank or by how near the next point is. */
export function sortedSkills(state: SimState, who: number, by: SkillSort): SkillRowView[] {
  const rows = skillsView(state, who).flatMap((f) => f.rows);
  // A skill at the top has no next point, so it comes last there.
  const near = (r: SkillRowView): number => (r.xp ? r.progressPct : -1);
  return [...rows].sort((a, b) =>
    by === 'next'
      ? near(b) - near(a) || b.points - a.points
      : b.points - a.points || near(b) - near(a),
  );
}

/** Skills waiting on a Trial: the player has something to do for them. */
export const trialsWaiting = (state: SimState, who: number): SkillRowView[] =>
  skillsView(state, who)
    .flatMap((f) => f.rows)
    .filter((r) => r.trial !== null);
