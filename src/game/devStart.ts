import { BOAT_TIERS } from '../content/balance/boats';
import { TIME } from '../content/balance/time';
import { newBoat } from '../sim/boatState';
import { addItem } from '../sim/items';
import type { EntityId } from '../sim/kernel/entities';
import { madeItems } from '../sim/ledger';
import type { SimState } from '../sim/state';

/**
 * Ways to start a dev build somewhere in particular, for screenshots, tests and the frame-rate checks.
 * Every caller asks `import.meta.env.DEV` first, so none of this is in a player's build.
 */

/** `?time=dawn|day|dusk|night` freezes the world clock in the middle of that phase. */
export function frozenTime(params: URLSearchParams): number | null {
  const want = params.get('time');
  let at = 0;
  for (const p of TIME.phases) {
    if (p.phase === want)
      return Math.round((at + p.minutes / 2 - TIME.startMinute) * TIME.ticksPerMinute);
    at += p.minutes;
  }
  return null;
}

/**
 * `?localtime=HH:MM` sets the real local time the Travelers' schedules run on, without touching the
 * device clock (Gate G5a, POW-M5-13): how far to move the clock the crowd reads forward, ms, to the
 * next time it is that hour. `?localshift=<minutes>` moves it by a whole number of minutes, so a
 * screenshot can stand on a given weekday.
 */
export function localShift(params: URLSearchParams, now: number, tzOffsetMin: number): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(params.get('localtime') ?? '');
  const extra = Math.max(0, Math.floor(Number(params.get('localshift')) || 0)) * 60_000;
  if (!m) return extra;
  const target = Number(m[1]) * 60 + Number(m[2]);
  if (Number(m[1]) > 23 || Number(m[2]) > 59) return 0;
  const cur = (((Math.floor(now / 60_000) + tzOffsetMin) % 1440) + 1440) % 1440;
  return ((target - cur + 1440) % 1440) * 60_000 + extra;
}

/** `?kit=dev` adds a quick kit, recorded as seeded. `?boats=skiff,sloop,cutter` registers boats at their dock. */
export function giveKit(params: URLSearchParams, state: SimState, who: EntityId): void {
  const bag = params.get('kit') === 'dev' ? state.entities.comps.inventory[who] : null;
  if (bag) {
    for (const [item, qty] of [
      ['item.sword_iron', 1],
      ['item.outfit_leather', 1],
      ['item.shield_wood', 1],
      ['item.raw_meat', 2],
      // A tree cannot be felled without one.
      ['item.axe_copper', 1],
    ] as const) {
      addItem(bag, item, qty);
      madeItems(state, 'seed', item, qty);
    }
  }
  const wanted = params.get('boats')?.split(',') ?? [];
  for (const tier of BOAT_TIERS) if (wanted.includes(tier)) state.boats.owned[tier] = newBoat(tier);
}

/** `?aboard=<tier>` boards a boat, which needs the avatar at a dock. */
export function wantedBoat(params: URLSearchParams): (typeof BOAT_TIERS)[number] | undefined {
  return BOAT_TIERS.find((t) => t === params.get('aboard'));
}
