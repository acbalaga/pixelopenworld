import { PILLAR, pillarSlot } from '../../content/world/shutRooms';
import { LATE } from '../../content/strings/late';
import type { EntityId } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';
import { feetTile } from '../../sim/tide';
import { hash01 } from '../../sim/travelers/dice';
import { identitiesOf } from '../../sim/travelers/generate';
import { localMinute } from '../../sim/travelers/schedule';
import { tierNow } from '../../sim/travelers/social';

/** What the guest book, the long hall and the chart have to show (POW-M10-06 to 08). Pure. */

const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Every name in the guest book, with a day and a month beside it and no year. */
export function guestRows(state: SimState): { name: string; last: string }[] {
  const w = LATE.rooms?.book;
  if (!w) return [];
  return identitiesOf(state.seed).map((t) => {
    const m = Math.floor(hash01(state.seed, t.slot, 1201, 0) * 12);
    const d = 1 + Math.floor(hash01(state.seed, t.slot, 1202, 0) * DAYS[m]!);
    return { name: t.handle, last: w.last.replace('{date}', `${d} ${w.months[m]}`) };
  });
}

const nowMin = (state: SimState): number =>
  state.clock ? localMinute(state.clock.nowMs, state.clock.tzOffsetMin) : 0;

/** Whose pillar a fixture is, by where it stands, or -1. */
export function pillarOf(state: SimState, id: EntityId): number {
  const f = state.entities.comps.fixture[id];
  if (f?.kind !== PILLAR) return -1;
  const t = feetTile(f.home);
  return pillarSlot(t.x, t.y);
}

/** How bright it stands, 0 to 3: how well the player knows its owner. */
export function pillarFrame(state: SimState, id: EntityId): string {
  const life = state.travelers?.[pillarOf(state, id)];
  const n = life ? tierNow(life, nowMin(state)) : 0;
  return n > 0 ? `lit_${n}` : 'base';
}

/** What is on a pillar: a name, and small numbers about its owner. */
export function pillarText(
  state: SimState,
  id: EntityId,
  player: string,
): { title: string; lines: string[] } | null {
  const w = LATE.rooms?.pillar;
  const slot = pillarOf(state, id);
  const t = identitiesOf(state.seed)[slot];
  if (!w || !t) return null;
  const lines = w.lines
    .map((l, i) => ({ l, k: hash01(state.seed, slot, 1210 + i, 0), i }))
    .sort((a, b) => a.k - b.k)
    .slice(0, 3)
    .map(({ l, i }) =>
      l.replace('{n}', String(3 + Math.floor(hash01(state.seed, slot, 1220 + i, 0) ** 2 * 1900))),
    );
  const life = state.travelers?.[slot];
  if (life && tierNow(life, nowMin(state)) >= 1) lines.push(w.known.replace('{player}', player));
  return { title: t.handle, lines };
}
