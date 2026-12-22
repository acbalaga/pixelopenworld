import { COMBAT as C } from '../../content/balance/combat';
import { ATTACKS } from '../../content/combat/attacks';
import { TECHNIQUES } from '../../content/combat/techniques';
import type { Command } from '../kernel/commands';
import { getComp, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { attackTiming } from './timing';

/**
 * Presses kept a moment (POW-M8-21). A dodge or a technique pressed while the body is busy used to
 * be dropped without a word: in Flow, where the avatar swings on its own, that was most of them.
 * Now the newest press waits up to `COMBAT.pressHold` ticks (a dodge, `dodgeHold`) and runs as soon
 * as it can. One press waits at a time, so mashing never queues a string of moves. Session only:
 * never saved.
 */
export type HeldPress = Extract<Command, { type: 'technique' | 'dodge' }>;

/** Keeps a press for `who`, in place of one already waiting. */
export function holdPress(state: SimState, who: EntityId, c: HeldPress): void {
  const wait = c.type === 'dodge' ? C.dodgeHold : C.pressHold;
  state.held = { who, c, until: state.tick + wait };
}

/** Forgets the press waiting for `who`: they fell, rode off, or did something else. */
export function dropPress(state: SimState, who: EntityId): void {
  if (state.held?.who === who) state.held = undefined;
}

/**
 * True when a new move may start: at rest, or in the tail of a basic swing that has already
 * landed. A technique's own tail is never cut short, so strong moves keep their cost.
 */
export function canAct(state: SimState, who: EntityId): boolean {
  const f = getComp(state.entities, who, 'fighter');
  if (!f) return false;
  if (f.state === 'idle') return true;
  const def = f.state === 'attack' && f.casting === null && f.atk ? ATTACKS[f.atk] : undefined;
  if (!def) return false;
  const t = attackTiming(state, who, def);
  return f.t >= t.windup + t.active;
}

/** Ends the tail of a basic swing so the next move can start now. */
export function cutTail(state: SimState, who: EntityId): void {
  const f = getComp(state.entities, who, 'fighter');
  if (!f || f.state !== 'attack') return;
  f.state = 'idle';
  f.t = 0;
  f.atk = null;
  f.hit = [];
  f.queued = false;
  f.dv = { x: 0, y: 0 };
}

/** The press waiting for `who` if it can run this tick, taken out of the wait. */
export function takePress(state: SimState, who: EntityId): HeldPress | null {
  const h = state.held;
  if (!h || h.who !== who) return null;
  const f = getComp(state.entities, who, 'fighter');
  if (!f || f.state === 'dead' || state.tick > h.until) {
    state.held = undefined;
    return null;
  }
  if (h.c.type === 'dodge') {
    if (f.state !== 'idle' && f.state !== 'attack') return null;
  } else {
    const tech = TECHNIQUES[f.slots[h.c.slot] ?? ''];
    if (tech && (!canAct(state, who) || (f.cooldowns[h.c.slot] ?? 0) > 0)) return null;
  }
  state.held = undefined;
  return h.c;
}
