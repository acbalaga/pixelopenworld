import { MIRE } from '../../content/balance/mire';
import { SWIM } from '../../content/balance/swim';
import { divePoint } from '../dive';
import { getComp } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { modPct, pathMods, statusMods, wornMods } from '../mods';
import { addXp, pointsOf } from '../skills';
import { arriveAt } from '../doorstep';
import type { SimState } from '../state';
import { swimDrain } from '../swim';
import { movedRooms, roomOfPos } from './fixtures';

/** Runs after movement: a breath of Stamina each tick, then up at the far hole or back at the near one. */
export function diveSystem(state: SimState): void {
  const d = state.dive;
  if (!d) return;
  const p = getComp(state.entities, d.who, 'pos');
  const pools = getComp(state.entities, d.who, 'pools');
  if (!p || !pools || getComp(state.entities, d.who, 'fighter')?.state === 'dead') {
    state.dive = undefined;
    return;
  }
  // Carried off by something else (map travel): the dive is over where they are.
  if (Math.hypot(p.x - d.from.x, p.y - d.from.y) > SUBPX * 32) {
    state.dive = undefined;
    return;
  }
  d.t++;
  const mods = pathMods(state, d.who);
  const pct =
    ((100 + modPct(mods, 'swimDrainPct')) *
      (100 + modPct([...statusMods(state, d.who), ...wornMods(state, d.who)], 'swimDrainPct')) *
      (100 + MIRE.dive.drainPct)) /
      10000 -
    100;
  const points = pointsOf(state, d.who, 'skill.athletics');
  pools.sta = Math.max(0, pools.sta - swimDrain(pools.staMax, points, state.tick, pct));
  pools.lastSpend = state.tick;
  if (d.t % MIRE.dive.bubbleEvery === 0) {
    const at = divePoint(d);
    emit(state.events, { type: 'bubbles', who: d.who, x: at.x / SUBPX, y: at.y / SUBPX });
  }
  if (d.t >= d.total) {
    const from = roomOfPos(state, p.x, p.y);
    p.x = d.to.x;
    p.y = d.to.y;
    state.dive = undefined;
    arriveAt(state, d.who);
    addXp(state, d.who, 'skill.athletics', Math.max(1, Math.round(d.tiles / SWIM.tilesPerXp)));
    movedRooms(state, d.who, from);
    emit(state.events, { type: 'dive', who: d.who, step: 'up' });
  } else if (pools.sta <= 0) {
    state.dive = undefined;
    emit(state.events, { type: 'dive', who: d.who, step: 'back' });
  }
}
