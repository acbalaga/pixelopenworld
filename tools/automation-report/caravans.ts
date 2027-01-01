import { WORKERS } from '../../src/content/balance/automation';
import { CARAVANS, CARAVAN_TOWNS } from '../../src/content/balance/caravans';
import {
  roadTicks,
  shortagesOf,
  startCaravan,
  townEnd,
  WHATEVER,
} from '../../src/sim/automation/caravan';
import { automationSystem } from '../../src/sim/automation/system';
import { createAvatar } from '../../src/sim/avatar';
import { createDemoState } from '../../src/sim/state';
import { DAY_TICKS } from '../../src/sim/time';

/** A year of seasons, in in-game days, and a step of a real minute. */
const DAYS = 28;
const MINUTE = 1_800;

export interface Route {
  from: string;
  to: string;
  /** Minutes one way in fair weather. */
  minutes: number;
  trips: number;
  /** Coin a real hour, less the hand's wage. */
  coin: number;
}

/** Every road between two towns, run for four seasons from a store that always has what is wanted. */
export function caravanRoutes(seed = 7): Route[] {
  return CARAVAN_TOWNS.flatMap((a) =>
    CARAVAN_TOWNS.filter((b) => b !== a).map((b) => {
      const s = createDemoState(seed, 0, 'slice');
      const me = createAvatar(s, 0, 0);
      s.entities.comps.skills[me]!.points['skill.bartering'] = CARAVANS.bartering;
      s.entities.comps.journal[me]!.renown = Object.fromEntries(
        CARAVAN_TOWNS.map((t) => [t.region, CARAVANS.renown]),
      );
      const id = s.automation.next++;
      s.automation.workers.push({ id, kind: 'hand', name: 'Hand', level: 0, paidDay: 1_000_000 });
      const [from, to] = [townEnd(a.region), townEnd(b.region)];
      const r = startCaravan(s, me, id, from, to, [{ item: WHATEVER, qty: 1 }]);
      if (typeof r === 'string') throw new Error(`${from} to ${to}: ${r}`);
      const store = s.entities.comps.storage[me]!;
      for (let t = 0; t < DAYS * DAY_TICKS; t += MINUTE) {
        if (r.trip!.leg === 'home' || t % (10 * MINUTE) === 0) {
          const there = s.worldTick + roadTicks(from, to);
          const short = [...shortagesOf(s, b.region), ...shortagesOf(s, b.region, there)];
          store.slots = Array.from({ length: 60 }, (_, k) => ({
            ...{ item: short[k % short.length]!, qty: 20 },
          }));
          store.parts = store.slots.map(() => 'general');
        }
        s.tick += MINUTE;
        s.worldTick += MINUTE;
        automationSystem(s);
        s.events.list.length = 0;
      }
      const hours = (DAYS * DAY_TICKS) / (60 * MINUTE);
      const { earned, trips } = r.trip!;
      return {
        ...{ from: a.region, to: b.region, minutes: Math.round(roadTicks(from, to) / MINUTE) },
        ...{ trips, coin: (earned - DAYS * WORKERS.wage.hand) / hours },
      };
    }),
  );
}
