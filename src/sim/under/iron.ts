/**
 * The Lodestone Halls (POW-M9-09): a stone that is awake has whatever is iron in its lane. Cloth walks free. A
 * sword alone can be walked against, and plate can't, but plate is carried clean over a drop.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { MOVEMENT } from '../../content/balance/movement';
import type { UnderRule } from '../../content/world/underRules';
import { getComp, type EntityId } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import { signOn } from '../slots';
import { Solid } from '../world/chunk';
import type { SimState } from '../state';
import { shiftBlock } from '../systems/fixtures';
import { nudge } from '../systems/movement';
import { heroes, inLane, rulesOf, say, tileAt, way } from './deep';

const TILE = 16;

/** What a thing is worth in iron: 2 for a breastplate, 1 for anything else with a clang to it. */
export const ironIn = (item: string | undefined): number =>
  item === undefined ? 0 : UC.iron.two.test(item) ? 2 : UC.iron.one.test(item) ? 1 : 0;

/** All the iron somebody has on them, with or without what is in the hand. */
export function ironOn(state: SimState, who: EntityId, armorOnly = false): number {
  const eq = getComp(state.entities, who, 'inventory')?.equipment;
  if (!eq) return 0;
  return Object.entries(eq).reduce(
    (n, [slot, s]) =>
      n + (armorOnly && (slot === 'main' || slot.startsWith('accessory')) ? 0 : ironIn(s?.item)),
    0,
  );
}

/** How hard a stone has somebody, percent of a walk. */
export const pullOn = (state: SimState, who: EntityId): number =>
  UC.iron.pullPct[Math.min(ironOn(state, who), UC.iron.pullPct.length - 1)] ?? 0;

/** Whether a stone has hold of anything now. */
export function awake(state: SimState, r: Extract<UnderRule, { is: 'lode' }>): boolean {
  if (r.when) return signOn(state, { hook: r.when.dial, sign: r.when.at });
  return !r.beat || Math.floor(state.worldTick / r.beat.ticks) % r.beat.of === r.beat.nth;
}

/** Over a drop, if there is one next and floor in the lane past it. */
function flung(
  state: SimState,
  who: EntityId,
  from: EntityId,
  r: Extract<UnderRule, { is: 'lode' }>,
) {
  const p = getComp(state.entities, who, 'pos')!;
  const t = tileAt(p);
  const d = way(r.dir);
  let n = 1;
  const at = (k: number) => ({ x: t.x + d.x * k, y: t.y + d.y * k });
  if (state.world?.solidAt(at(1).x, at(1).y) !== Solid.Chasm) return;
  while (
    inLane(state, from, r.lane, at(n)) &&
    state.world.solidAt(at(n).x, at(n).y) === Solid.Chasm
  )
    n++;
  if (!inLane(state, from, r.lane, at(n)) || state.world.solidAt(at(n).x, at(n).y) !== 0) return;
  p.x += d.x * n * TILE * SUBPX;
  p.y += d.y * n * TILE * SUBPX;
  say(state, who, 'flung');
}

export function ironSystem(state: SimState): void {
  const slide = state.tick % UC.iron.slideTicks === 0;
  for (const { id, rule } of rulesOf(state, 'lode')) {
    if (!awake(state, rule)) continue;
    const d = way(rule.dir);
    for (const h of heroes(state)) {
      if (!inLane(state, id, rule.lane, h.tile)) continue;
      const pull = pullOn(state, h.id);
      if (pull === 0) continue;
      const n = Math.round((MOVEMENT.walkSpeed * pull) / 100);
      const went = nudge(state, h.id, d.x * n, d.y * n);
      if (went.x === 0 && went.y === 0 && ironOn(state, h.id) >= UC.iron.flung)
        flung(state, h.id, id, rule);
    }
    if (!slide) continue;
    for (const b of rulesOf(state, 'iron')) {
      const t = tileAt(getComp(state.entities, b.id, 'pos')!);
      const to = { x: t.x + d.x, y: t.y + d.y };
      if (inLane(state, id, rule.lane, t) && inLane(state, id, rule.lane, to))
        shiftBlock(state, b.id, d.x, d.y);
    }
  }
}
