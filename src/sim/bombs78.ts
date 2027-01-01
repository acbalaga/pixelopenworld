import { CONSUMABLES78 } from '../content/balance/consumables78';
import { centerPx, foes } from './combat/fighter';
import { len } from './combat/geometry';
import { getComp, isAlive, query, setComp, spawn, type EntityId } from './kernel/entities';
import { SUBPX, type Vec } from './kernel/fixed';
import type { SimState } from './state';
import { applyStatus, drain } from './statuses';
import { isGreatFoe } from './greatFoe';
import { loseTrack } from './systems/ai';

/**
 * The tier 7 and 8 flasks (POW-M9-10B, design/16 section 4): Sand blinds a group, Glass leaves sharp
 * ground, Storm jumps from foe to foe, Quiet stops spells and shots. Where a flask lands is
 * `gadgets.ts`'s to say. Only foes are hurt, as with the flasks of tiers 5 and 6.
 */
const B = CONSUMABLES78.bomb;

function cloud(
  state: SimState,
  who: EntityId,
  kind: string,
  at: Vec,
  r: number,
  ticks: number,
): void {
  const id = spawn(state.entities);
  setComp(state.entities, id, 'pos', { x: Math.round(at.x * SUBPX), y: Math.round(at.y * SUBPX) });
  setComp(state.entities, id, 'cloud', { kind, until: state.tick + ticks, radius: r, src: who });
}

const teamOf = (state: SimState, id: EntityId): 0 | 1 =>
  getComp(state.entities, id, 'fighter')?.team ?? 0;

function near(state: SimState, who: EntityId, at: Vec, r: number): EntityId[] {
  return foes(state, teamOf(state, who)).filter((id) => {
    const c = centerPx(state, id);
    return !!c && len({ x: c.x - at.x, y: c.y - at.y }) <= r;
  });
}

/** Lightning from foe to foe: the nearest to the last one, each once, weaker at every jump. */
function storm(state: SimState, who: EntityId, at: Vec): void {
  const S = B.storm;
  const hit = new Set<EntityId>();
  let from = at;
  let power: number = S.power;
  for (let n = 0; n <= S.jumps; n++) {
    let next: EntityId | null = null;
    let best: number = S.reach;
    for (const id of near(state, who, from, S.reach)) {
      if (hit.has(id)) continue;
      const c = centerPx(state, id)!;
      const d = len({ x: c.x - from.x, y: c.y - from.y });
      if (d < best) {
        best = d;
        next = id;
      }
    }
    const to = next === null ? null : centerPx(state, next);
    if (next === null || !to) break;
    hit.add(next);
    cloud(state, who, 'storm', to, 12, S.showTicks);
    drain(state, next, Math.max(1, Math.floor(power)), who, 'bomb.storm');
    power = (power * S.keepPct) / 100;
    from = to;
  }
  if (hit.size === 0) cloud(state, who, 'storm', at, 12, S.showTicks);
}

/** What a flask does where it broke (px). */
function broke(state: SimState, who: EntityId, kind: string, at: Vec): void {
  if (kind === 'sand') {
    cloud(state, who, 'sand', at, B.sand.radius, B.sand.showTicks);
    for (const id of near(state, who, at, B.sand.radius)) {
      // Too big to be blinded, a boss only blinks.
      if (isGreatFoe(state, id)) applyStatus(state, id, 'dazed', who, { ticks: B.sand.greatTicks });
      else {
        applyStatus(state, id, 'blinded', who, { ticks: B.sand.ticks });
        loseTrack(state, id);
      }
    }
  } else if (kind === 'glass') cloud(state, who, 'glass', at, B.glass.radius, B.glass.ticks);
  else if (kind === 'storm') storm(state, who, at);
  else if (kind === 'quiet') {
    cloud(state, who, 'quiet', at, B.quiet.radius, B.quiet.showTicks);
    for (const id of near(state, who, at, B.quiet.radius))
      applyStatus(state, id, 'hushed', who, {
        ticks: isGreatFoe(state, id) ? B.quiet.greatTicks : B.quiet.ticks,
      });
  }
}

/** The flasks that broke this tick, and sharp ground: a foe that stands on it bleeds. */
export function bombs78System(state: SimState): void {
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (e?.type === 'bombBroke') broke(state, e.who, e.kind, { x: e.x, y: e.y });
  }
  if (state.tick % B.glass.every !== 0) return;
  for (const id of query(state.entities, 'cloud', 'pos')) {
    const c = getComp(state.entities, id, 'cloud');
    const p = getComp(state.entities, id, 'pos');
    if (c?.kind !== 'glass' || !p || !isAlive(state.entities, c.src)) continue;
    for (const foe of near(state, c.src, { x: p.x / SUBPX, y: p.y / SUBPX }, c.radius))
      applyStatus(state, foe, 'bleeding', c.src);
  }
}
