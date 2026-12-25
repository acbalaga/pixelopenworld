import { ATTACKS, WEAPONS } from '../../content/combat/attacks';
import type { TechniqueDef } from '../../content/combat/techniques';
import { SKILLS } from '../../content/skills';
import { getComp, type EntityId } from '../kernel/entities';
import { activeMods, applyMods, modPct } from '../mods';
import type { SimState } from '../state';
import { SCHOOLS, schoolsOf } from './knowledge';

/**
 * How a spell's strength is worked out (POW-M9-18). A spell is as strong as its caster is in its
 * school, whatever is held. A wand's, staff's or rod's own blow is of its holder's strongest school.
 */

const tagOf = (skill: string): string => skill.replace('skill.', '');

/** The schools whose damage pays them. Mending is practiced by healing, never by a blow. */
const STRIKING: ReadonlySet<string> = new Set(
  SCHOOLS.filter((id) => SKILLS[id]?.sources.some((s) => s.on === 'damage')),
);

/** The school a magic weapon's own blow counts as: `ember`, `tide`... or `magic` with none awake. */
export function blowSchool(state: SimState, who: EntityId): string {
  const best = schoolsOf(state, who).find((id) => STRIKING.has(id));
  return best ? tagOf(best) : 'magic';
}

/** The rank behind a magic weapon's own blow: the holder's best in any school. */
export function magicRank(state: SimState, who: EntityId): number {
  const s = getComp(state.entities, who, 'skills');
  return s ? Math.max(0, ...SCHOOLS.map((id) => s.points[id] ?? 0)) : 0;
}

/**
 * The rank behind a blow of `element`: the caster's points in that school. Anything that is no
 * school of the caster's (an arrow, a creature's seed) uses the rank of the weapon held.
 */
export function rankFor(state: SimState, who: EntityId, element: string | undefined): number {
  const s = getComp(state.entities, who, 'skills');
  const skill = `skill.${element ?? ''}`;
  if (s && SKILLS[skill]?.family === 'magic') return s.points[skill] ?? 0;
  return getComp(state.entities, who, 'combatant')?.skillRank ?? 0;
}

/** `power` with what worn gear adds to spells. */
export function spellPower(state: SimState, who: EntityId, power: number): number {
  return Math.floor((power * (100 + modPct(activeMods(state, who), 'spellPct'))) / 100);
}

/** What a technique costs this unit now, in tenths: Focus costs follow its gear and its Path. */
export function techniqueCost(state: SimState, who: EntityId, t: TechniqueDef): number {
  if (!t.cost) return 0;
  if (t.cost.pool !== 'foc') return t.cost.amount;
  const mods = activeMods(state, who);
  // Emberhand makes Ember techniques cheaper in Focus.
  const base =
    t.skill === 'skill.ember' ? applyMods(t.cost.amount, 'emberFocPct', mods) : t.cost.amount;
  return Math.max(0, applyMods(base, 'focCostPct', mods));
}

/** True for a weapon that strikes from a distance, so it can be used from a cart or a deck. */
export function strikesFar(weapon: string | undefined): boolean {
  const w = WEAPONS[weapon ?? ''];
  return w !== undefined && ATTACKS[w.auto]?.projectile !== undefined;
}
