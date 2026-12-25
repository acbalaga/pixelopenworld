import { WEAPONS } from '../../content/combat/attacks';
import { TECHNIQUE_LIST, TECHNIQUES, type TechniqueDef } from '../../content/combat/techniques';
import { MASTERY } from '../../content/combat/techniques75';
import { SKILLS } from '../../content/skills';
import { getComp, type EntityId } from '../kernel/entities';
import { isAwake } from '../skills';
import type { SimState } from '../state';
import { hasShield } from './guard';

/** The flag the journal holds once a technique is learned (insight, taught or read). */
export const learnedFlag = (id: string): string => `learned.${id}`;

/**
 * True if the avatar knows the technique (design/03, Awakening and sources): its skill is awake,
 * the points reach its band, and its source is satisfied. `innate` needs the weapon or shield of
 * that family held. `insight`, `taught` and `manual` need the learned flag, which an insight
 * count writes when it is reached. `trial` is the rank itself: points never reach a band above 0
 * without its Trial passed.
 */
export function knows(state: SimState, who: EntityId, t: TechniqueDef): boolean {
  const s = getComp(state.entities, who, 'skills');
  if (!s || !isAwake(s, t.skill) || (s.points[t.skill] ?? 0) < t.band) return false;
  if (t.source === 'trial') return true;
  if (t.source === 'innate') {
    const cb = getComp(state.entities, who, 'combatant');
    if (t.requires?.main && WEAPONS[cb?.weapon ?? '']?.family !== t.requires.main) return false;
    if (t.requires?.off === 'shield' && !hasShield(state, who)) return false;
    return true;
  }
  return getComp(state.entities, who, 'journal')?.flags.includes(learnedFlag(t.id)) === true;
}

/**
 * True once the avatar has passed a skill's rank 75 Trial and so has its technique (POW-M9-10B).
 * The twenty-one that work by themselves are asked for here, each by the system it belongs to.
 */
export function mastered(state: SimState, who: EntityId, skill: string): boolean {
  const t = MASTERY[skill];
  return t !== undefined && knows(state, who, t);
}

/** The six schools of magic, in table order. */
export const SCHOOLS: readonly string[] = Object.values(SKILLS)
  .filter((s) => s.family === 'magic')
  .map((s) => s.id);

/** The schools the unit has awake, strongest first. Ties keep table order. */
export function schoolsOf(state: SimState, who: EntityId): string[] {
  const s = getComp(state.entities, who, 'skills');
  if (!s) return [];
  return SCHOOLS.filter((id) => isAwake(s, id)).sort(
    (a, b) => (s.points[b] ?? 0) - (s.points[a] ?? 0),
  );
}

/**
 * The spell slot 1 holds with a magic weapon in hand: the first spell of the strongest school that
 * is on no other button. Null when every one it knows is slotted already.
 */
export function firstSpell(state: SimState, who: EntityId): string | null {
  const f = getComp(state.entities, who, 'fighter');
  for (const skill of schoolsOf(state, who)) {
    const t = TECHNIQUE_LIST.find((x) => x.skill === skill && x.band === 0 && x.kind === 'active');
    if (t && knows(state, who, t) && !f?.slots.some((s, i) => i > 0 && s === t.id)) return t.id;
  }
  return null;
}

/**
 * Slot 1 holds the technique of the weapon held, but only once it is known. A wand, staff or rod has
 * none of its own: it holds a spell of its holder's (`firstSpell`, POW-M9-18).
 */
export function syncSignature(state: SimState, who: EntityId): void {
  const f = getComp(state.entities, who, 'fighter');
  const cb = getComp(state.entities, who, 'combatant');
  if (!f || !cb) return;
  const w = WEAPONS[cb.weapon];
  const sig = w?.family === 'magic' ? firstSpell(state, who) : (w?.signature ?? null);
  const t = sig ? TECHNIQUES[sig] : undefined;
  f.slots[0] = t && knows(state, who, t) ? sig : null;
  const ld = getComp(state.entities, who, 'loadouts');
  if (ld) ld.sets[ld.active].slots = [...f.slots];
}
