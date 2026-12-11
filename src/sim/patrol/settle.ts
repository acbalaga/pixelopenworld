/**
 * Offline Patrol (POW-M7-06, design/06 Offline gains). Settlement moves Patrol over a span by
 * formula: the zone's kills an hour from `reports/patrol-rates.json`, times the efficiency, with
 * the fraction of a kill banked so many short spans equal one long one. Each kill picks its
 * creature by the zone's kill mix (what online Patrol killed) and rolls only the common drops, from an RNG seeded by the save's
 * seed and the kill's number, so the same span always gives the same goods. No food, no risk.
 */
import { AUTOMATION } from '../../content/balance/automation';
import { commonDrops, killMix, killsPerHour } from '../../content/automation/patrol';
import { ITEMS } from '../../content/items';
import type { EntityId } from '../kernel/entities';
import { createStream, weighted } from '../kernel/rng';
import { earnCoin, madeItems } from '../ledger';
import { addStack, newStack, rollDrops } from '../items';
import type { ItemStack, SimState } from '../state';
import { stopPatrol } from './state';

/** What offline Patrol did over a span, for the welcome-back panel. */
export interface PatrolLine {
  zone: string;
  kills: number;
  items: Record<string, number>;
  coin: number;
  /** Why it stopped during the span, or null if it still runs. */
  stop: string | null;
  /** Ticks into the span when it stopped, if it did. */
  stoppedAt?: number;
}

const COIN = 'item.coin';

/** The RNG of the `n`th offline Patrol kill. */
const killRng = (seed: number, n: number): ReturnType<typeof createStream> =>
  createStream((seed ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0, 'loot');

/**
 * Moves Patrol `ticks` sim ticks at `permille` efficiency (500 offline). Kills land in
 * `ledger.kills` and `autoKills`, goods in the bag and coin in the purse, both under `patrol`.
 * A bag too full for a kill's goods stops Patrol with `bagFull` at that kill.
 */
export function advancePatrol(
  state: SimState,
  who: EntityId,
  ticks: number,
  permille: number = AUTOMATION.patrol.offlinePermille,
): PatrolLine | null {
  const p = state.automation.patrol;
  const zone = p.zone;
  if (zone === null || ticks <= 0) return null;
  const line: PatrolLine = { zone, kills: 0, items: {}, coin: 0, stop: null };
  const rate = killsPerHour(zone);
  const hour = AUTOMATION.hourTicks;
  // Milli-kills, so the fraction of a kill carries to the next span.
  const total = p.banked + Math.floor((rate * ticks * permille) / hour);
  const kills = Math.floor(total / 1000);
  const shares = Object.entries(killMix(zone)).filter(([, w]) => w > 0);
  const inv = state.entities.comps.inventory[who];
  const table = shares.map(([c, w]) => [c, Math.round(w * 1000)] as const);
  let done = 0;
  for (; done < kills && table.length > 0; done++) {
    const rng = killRng(state.seed, p.rolled);
    const creature = weighted(rng, table);
    const drops = rollDrops(rng, commonDrops(creature));
    const goods = drops.filter((d) => d.item !== COIN);
    if (inv && goods.some((d) => !fits(inv.slots, d.item, d.qty))) {
      line.stop = 'bagFull';
      break;
    }
    p.rolled++;
    for (const d of drops) {
      if (d.item === COIN) {
        earnCoin(state, who, d.qty, 'patrol');
        line.coin += d.qty;
        continue;
      }
      if (inv) addStack(inv.slots, newStack(d.item, d.qty));
      madeItems(state, 'patrol', d.item, d.qty);
      line.items[d.item] = (line.items[d.item] ?? 0) + d.qty;
    }
    state.ledger.kills[creature] = (state.ledger.kills[creature] ?? 0) + 1;
    p.autoKills[creature] = (p.autoKills[creature] ?? 0) + 1;
  }
  line.kills = done;
  if (line.stop === null) {
    p.banked = total - kills * 1000;
    p.ticks += ticks;
  } else {
    // Patrol ran until the kill that did not fit: its share of the span.
    const ran = kills > 0 ? Math.floor((ticks * done) / kills) : 0;
    p.banked = 0;
    p.ticks += ran;
    line.stoppedAt = ran;
    stopPatrol(state, who, line.stop);
  }
  return line;
}

/** Whether `qty` of `item` fits in the bag now, without changing it. */
function fits(slots: readonly (ItemStack | null)[], item: string, qty: number): boolean {
  const copy = slots.map((s) => (s ? { ...s } : null));
  return addStack(copy, newStack(item, qty)) === 0;
}

/** Coin value of a line's goods at their base value. */
export const lineValue = (line: PatrolLine): number =>
  line.coin + Object.entries(line.items).reduce((n, [i, q]) => n + (ITEMS[i]?.value ?? 0) * q, 0);
