/**
 * The Vigil (POW-M9-05, regions/06-frostspine section 8): the way past the Whitemane with no fight. All
 * five of its braziers are lit as the night begins, and kept burning till dawn by someone with the
 * Survival for it. One may lie dark for a few breaths. Transient: a load begins the night again.
 */
import { FROST } from '../content/balance/frost';
import { findBoss } from '../content/registry';
import { firesOf } from './bossFires';
import { centerPx } from './combat/fighter';
import { len } from './combat/geometry';
import { getComp, query } from './kernel/entities';
import { emit } from './kernel/events';
import type { SimState } from './state';
import { pointsOf } from './skills';
import { dayPhase, phaseProgress } from './time';

const V = FROST.vigil;
const NIGHT_MINUTES = 10;

export interface NightWatch {
  boss: number;
  who: number;
  /** Ticks one of the fires has lain dark. */
  dark: number;
  /** Told once already that the skill is short. */
  short?: true;
}

export function nightWatchSystem(state: SimState): void {
  const who = query(state.entities, 'avatar', 'pos')[0];
  let kept = false;
  for (const id of query(state.entities, 'boss', 'pos', 'pools')) {
    const b = getComp(state.entities, id, 'boss');
    const def = b ? findBoss(b.id) : undefined;
    const pools = getComp(state.entities, id, 'pools');
    if (!b || !def?.vigil || b.resolved || !pools || who === undefined) continue;
    const at = centerPx(state, id);
    const me = centerPx(state, who);
    const here =
      !!at &&
      !!me &&
      getComp(state.entities, who, 'fighter')?.state !== 'dead' &&
      len({ x: at.x - me.x, y: at.y - me.y }) <= V.roomPx;
    const fires = firesOf(state, def);
    const all = fires.length === def.fires?.kinds.length && fires.every((f) => f.lit);
    const phase = dayPhase(state.worldTick);
    const run = state.nightWatch?.boss === id ? state.nightWatch : undefined;
    const lose = (): void => {
      state.nightWatch = undefined;
      emit(state.events, { type: 'nightWatch', who, step: 'lost' });
    };
    if (!run) {
      const { t } = phaseProgress(state.worldTick);
      if (phase !== 'night' || t * NIGHT_MINUTES > V.startMinutes) continue;
      if (!here || !all || pools.hp < pools.hpMax) continue;
      const able = pointsOf(state, who, def.vigil.skill) >= def.vigil.points;
      state.nightWatch = { boss: id, who, dark: 0, ...(able ? {} : { short: true as const }) };
      emit(state.events, { type: 'nightWatch', who, step: able ? 'begun' : 'skill' });
      kept = true;
      continue;
    }
    kept = true;
    if (run.short) {
      if (phase !== 'night') state.nightWatch = undefined;
      continue;
    }
    if (!here || pools.hp < pools.hpMax) {
      lose();
      continue;
    }
    if (phase === 'dawn') {
      const flags = getComp(state.entities, who, 'journal')?.flags;
      if (flags && !flags.includes(def.vigil.flag)) flags.push(def.vigil.flag);
      state.nightWatch = undefined;
      emit(state.events, { type: 'nightWatch', who, step: 'kept' });
      continue;
    }
    if (all) run.dark = 0;
    else if (++run.dark === 1) emit(state.events, { type: 'nightWatch', who, step: 'dark' });
    else if (run.dark > V.graceTicks) lose();
  }
  if (!kept) state.nightWatch = undefined;
}
