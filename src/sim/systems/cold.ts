import { T75 } from '../../content/balance/techniques75';
import { mastered } from '../combat/knowledge';
import { FROST } from '../../content/balance/frost';
import { blizzardStart } from '../../content/world/weather';
import { coldKept, exposureOf, fillPct, warmAt, warmBy } from '../cold';
import { countItem } from '../items';
import { getComp, query } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';
import { drain } from '../statuses';
import { dayIndex, minuteOfDay } from '../time';

const C = FROST.cold;

/** Runs after movement: the cold gauge, what it takes when it is full, and the blizzard bell. */
export function coldSystem(state: SimState): void {
  bell(state);
  const f = state.frost;
  if (state.tick % C.every !== 0 && state.tick % C.drainEvery !== 0) return;
  for (const id of query(state.entities, 'avatar', 'pos', 'fighter')) {
    const p = getComp(state.entities, id, 'pos');
    const fighter = getComp(state.entities, id, 'fighter');
    if (!p || !fighter) continue;
    if (fighter.state === 'dead') {
      // Whoever the cold brings down wakes warm.
      f.cold = 0;
      continue;
    }
    const exposed = exposureOf(state, id);
    if (exposed <= 0 && f.cold <= 0) continue;
    const share = C.every / 30;
    if (state.tick % C.every === 0) {
      const was = f.cold;
      if (exposed <= 0 || warmAt(state, p.x, p.y)) warmBy(state, C.warm * share);
      else {
        const gentle = state.gentleCold ? C.gentlePct / 100 : 1;
        // Nothing Out There (POW-M9-10B): weather wears a third more slowly.
        const hardy = mastered(state, id, 'skill.survival') ? T75.weatherPct / 100 : 1;
        const net =
          Math.max(0, exposed - coldKept(state, id)) * gentle * hardy * (fillPct(state, id) / 100);
        // Whole points only, and no half point lost or gained over time.
        const k = state.tick / C.every;
        const add = Math.floor((k + 1) * net * share) - Math.floor(k * net * share);
        f.cold = Math.min(C.full, f.cold + add);
      }
      if (was < C.half && f.cold >= C.half)
        emit(state.events, { type: 'cold', who: id, step: 'half' });
      if (was < C.full && f.cold >= C.full)
        emit(state.events, { type: 'cold', who: id, step: 'full' });
      if (was >= C.half && f.cold < C.half)
        emit(state.events, { type: 'cold', who: id, step: 'eased' });
    }
    if (f.cold >= C.full && state.tick % C.drainEvery === 0) {
      const max = getComp(state.entities, id, 'pools')?.hpMax ?? 0;
      drain(state, id, Math.ceil((max * C.drainPct) / 100), -1, 'cold');
    }
  }
}

/** The monastery bell, one in-game hour before a blizzard. */
function bell(state: SimState): void {
  if (state.region === undefined || state.weatherOverride) return;
  const start = blizzardStart(state.region, state.seed, dayIndex(state.worldTick));
  if (start === null) return;
  const minute = minuteOfDay(state.worldTick);
  const before = minuteOfDay(state.worldTick - 1);
  const early = start - FROST.blizzard.charmMinutes;
  if (minute >= early && before < early)
    for (const who of query(state.entities, 'avatar', 'inventory')) {
      const inv = getComp(state.entities, who, 'inventory');
      if (inv && countItem(inv, 'item.tenth_bell') > 0)
        emit(state.events, { type: 'charmBell', who });
    }
  const at = start - FROST.blizzard.warnMinutes;
  if (minute < at || before >= at) return;
  emit(state.events, { type: 'blizzardBell' });
}
