import { T100 } from '../../content/balance/techniques100';
import { WEAPONS } from '../../content/combat/attacks';
import { TECHNIQUES, type TechniqueDef } from '../../content/combat/techniques';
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
  // A magic weapon's signature comes with the weapon, whatever its holder has learned (POW-M9-19).
  if (t.requires?.weapon)
    return getComp(state.entities, who, 'combatant')?.weapon === t.requires.weapon;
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
 * True if the avatar has earned the technique, whatever is in its hands now (POW-M9-29): what the save
 * check asks of a technique on a button. A loadout keeps the moves of the weapon it was last used
 * with, so only `knows` may ask what is held. A magic weapon's signature is there for whoever picks
 * the weapon up, so it is always earned; using it still takes the weapon.
 */
export function earned(state: SimState, who: EntityId, t: TechniqueDef): boolean {
  if (t.requires?.weapon) return true;
  if (t.source !== 'innate') return knows(state, who, t);
  const s = getComp(state.entities, who, 'skills');
  return !!s && isAwake(s, t.skill) && (s.points[t.skill] ?? 0) >= t.band;
}

/**
 * True once the avatar has passed a skill's rank 75 Trial and so has its technique (POW-M9-10B).
 * The twenty-one that work by themselves are asked for here, each by the system it belongs to.
 */
export function mastered(state: SimState, who: EntityId, skill: string): boolean {
  const t = MASTERY[skill];
  return t !== undefined && knows(state, who, t);
}

/** The points of a Grandmaster: the rank 100 Trial is the only way to them. */
const CROWNED = 100;

/**
 * True for a Grandmaster of the skill, who has its capstone (POW-M9-10 part C). The capstones that are
 * plain numbers go through `sim/mods.ts` instead.
 */
export const crowned = (state: SimState, who: EntityId, skill: string): boolean =>
  (getComp(state.entities, who, 'skills')?.points[skill] ?? 0) >= CROWNED;

/** How long a gadget rests in these hands: What It Looks Like shortens it. */
export const restOf = (state: SimState, who: EntityId, ticks: number): number =>
  crowned(state, who, 'skill.tinkering')
    ? Math.floor((ticks * T100.tinkering.restPct) / 100)
    : ticks;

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

/** Slot 1 holds the technique of the weapon held, but only once it is known. */
export function syncSignature(state: SimState, who: EntityId): void {
  const f = getComp(state.entities, who, 'fighter');
  const cb = getComp(state.entities, who, 'combatant');
  if (!f || !cb) return;
  const sig = WEAPONS[cb.weapon]?.signature ?? null;
  const t = sig ? TECHNIQUES[sig] : undefined;
  f.slots[0] = t && knows(state, who, t) ? sig : null;
  const ld = getComp(state.entities, who, 'loadouts');
  if (ld) ld.sets[ld.active].slots = [...f.slots];
}
