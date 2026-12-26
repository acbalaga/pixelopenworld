/**
 * The Long Straight (POW-M9-09): a stretch of doors, all the same but one. The odd one is the way on, and any
 * other is the way back to the beginning. Same Again minds nobody until there are two of it. And there is a
 * stair at the end, for whoever has their back to it.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { centerPx } from '../combat/center';
import { len } from '../combat/geometry';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { dirStep, SUBPX } from '../kernel/fixed';
import { int } from '../kernel/rng';
import { arriveAt } from '../doorstep';
import type { SimState } from '../state';
import { setGate } from '../systems/desertRooms';
import { nudge } from '../systems/movement';
import type { UnderRule } from '../../content/world/underRules';
import { deepOf, heroes, rulesOf, say, tileAt, way } from './deep';

type Door = Extract<UnderRule, { is: 'again' }>;
/** How many things there are that can be odd about a door. */
export const ODDITIES = 8;

/** Changes one thing about one door, and never the same thing twice running. */
function shuffle(state: SimState, r: Door, run: number): void {
  const halls = deepOf(state).halls;
  const was = halls[r.hall]?.what ?? 0;
  const what = ((was + int(state.rng.world, 1, ODDITIES - 1) - 1) % ODDITIES) + 1;
  halls[r.hall] = { run, odd: int(state.rng.world, 0, r.of - 1), what };
}

const doneWith = (state: SimState, who: EntityId, r: Door): boolean =>
  getComp(state.entities, who, 'journal')?.flags.includes(r.done) === true;

/** Goes through one of them. */
export function useDoor(state: SimState, who: EntityId, id: EntityId, r: Door): void {
  const p = getComp(state.entities, who, 'pos');
  const flags = getComp(state.entities, who, 'journal')?.flags;
  if (!p || !flags) return;
  if (doneWith(state, who, r)) return say(state, who, 'onlyDoor');
  const hall = deepOf(state).halls[r.hall];
  if (!hall) return;
  const right = hall.odd === r.nth;
  const run = right ? hall.run + 1 : 0;
  const o = tileAt(getComp(state.entities, id, 'pos')!);
  p.x = ((o.x + r.start[0]) * 16 + 8) * SUBPX;
  p.y = ((o.y + r.start[1] + 1) * 16 - 2) * SUBPX;
  arriveAt(state, who);
  if (run >= r.runs) {
    flags.push(r.done);
    emit(state.events, { type: 'flagSet', who, flag: r.done });
    return say(state, who, 'straight');
  }
  shuffle(state, r, run);
  say(state, who, right ? 'rightDoor' : 'wrongDoor', run);
}

export function straightSystem(state: SimState): void {
  const d = deepOf(state);
  for (const { rule } of rulesOf(state, 'again')) if (!d.halls[rule.hall]) shuffle(state, rule, 0);
  let still = false;
  for (const { id, rule } of rulesOf(state, 'shy')) {
    if (getComp(state.entities, id, 'fixture')!.open) continue;
    const at = getComp(state.entities, id, 'pos')!;
    for (const h of heroes(state)) {
      const off = len({ x: h.at.x - at.x / SUBPX, y: h.at.y - at.y / SUBPX });
      const v = getComp(state.entities, h.id, 'vel');
      const face = dirStep(getComp(state.entities, h.id, 'avatar')!.facing);
      const to = way(rule.dir);
      if (off > rule.px || !v || v.x !== 0 || v.y !== 0) continue;
      if (face.x * to.x + face.y * to.y >= 0) continue;
      still = true;
      if (++d.shy < rule.ticks) continue;
      setGate(state, id, true);
      say(state, h.id, 'stair');
    }
  }
  if (!still) d.shy = 0;
  // One is no trouble. Two have a good deal to say to each other, and to whoever brought them together.
  const all = query(state.entities, 'ai', 'pos').filter(
    (id) =>
      getComp(state.entities, id, 'ai')!.creature === 'creature.same_again' &&
      getComp(state.entities, id, 'fighter')?.state !== 'dead',
  );
  for (const id of all) {
    const ai = getComp(state.entities, id, 'ai')!;
    const me = centerPx(state, id);
    // It comes along behind whoever is about, at a polite distance.
    const h = heroes(state)[0];
    if (!me || !h || ai.state !== 'idle' || twoOf(state, id)) continue;
    const away = { x: h.at.x - me.x, y: h.at.y - me.y };
    const l = len(away);
    if (l < 44 || l > 150) continue;
    const f = getComp(state.entities, id, 'fighter');
    if (f) f.aim = away;
    follow(state, id, away, l);
  }
}

const follow = (state: SimState, id: EntityId, d: { x: number; y: number }, l: number): void =>
  void nudge(state, id, Math.round((d.x / l) * 300), Math.round((d.y / l) * 300));

/** Whether there is another one near enough to count. */
export function twoOf(state: SimState, id: EntityId): boolean {
  const me = centerPx(state, id);
  return (
    me !== null &&
    query(state.entities, 'ai', 'pos').some((o) => {
      if (o === id || getComp(state.entities, o, 'ai')!.creature !== 'creature.same_again')
        return false;
      if (getComp(state.entities, o, 'fighter')?.state === 'dead') return false;
      const at = centerPx(state, o);
      return at !== null && len({ x: at.x - me.x, y: at.y - me.y }) <= UC.twoPx;
    })
  );
}
