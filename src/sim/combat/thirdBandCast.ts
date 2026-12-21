import { TECHNIQUE_BALANCE as TB } from '../../content/balance/techniques';
import type { TechniqueEffect } from '../../content/combat/techniques';
import { getComp, query, setComp, spawn, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { dirStep, SUBPX, type Vec } from '../kernel/fixed';
import type { SimState } from '../state';

/**
 * The cast-time pieces of the third technique band (POW-M8-09 part B) that the technique runner
 * calls itself: Vault's leap and Fire Field's ground. The rest of the band runs in
 * `thirdBand.ts` off the tick's events, so this module stays a leaf of the runner.
 */

const TILE = 16;

/**
 * Where Vault lands, in sub-pixels, or null when the way is shut. It goes `px` along the facing
 * over units, but every tile under the leap and the landing must be open ground: no wall, no
 * water, no gap, and no solid fixture.
 */
export function vaultLanding(state: SimState, who: EntityId, px: number): Vec | null {
  const p = getComp(state.entities, who, 'pos');
  const a = getComp(state.entities, who, 'avatar');
  if (!p || !a) return null;
  const d = dirStep(a.facing);
  const grid = state.world;
  for (let step = 4; step <= px; step += 4) {
    const x = p.x / SUBPX + d.x * step;
    const y = p.y / SUBPX - 1 + d.y * step;
    if (grid && grid.solidAt(Math.floor(x / TILE), Math.floor(y / TILE)) !== 0) return null;
    for (const id of query(state.entities, 'fixture', 'body', 'pos')) {
      const b = getComp(state.entities, id, 'body')!;
      const q = getComp(state.entities, id, 'pos')!;
      if (!b.solid) continue;
      const half = b.w / SUBPX / 2;
      if (Math.abs(q.x / SUBPX - x) <= half && y <= q.y / SUBPX && y >= q.y / SUBPX - b.h / SUBPX)
        return null;
    }
  }
  return { x: p.x + d.x * px * SUBPX, y: p.y + d.y * px * SUBPX };
}

/** Applies one cast-time effect of the band. Others are left to `thirdBandSystem`. */
export function castThirdBand(state: SimState, who: EntityId, e: TechniqueEffect): void {
  if (e.kind === 'vault') {
    const to = vaultLanding(state, who, e.px);
    const p = getComp(state.entities, who, 'pos');
    const f = getComp(state.entities, who, 'fighter');
    if (!to || !p || !f) return;
    p.x = to.x;
    p.y = to.y;
    f.invuln = Math.max(f.invuln, e.iframes);
    emit(state.events, { type: 'vaulted', who });
  } else if (e.kind === 'fireField') {
    const p = getComp(state.entities, who, 'pos');
    const b = getComp(state.entities, who, 'body');
    const a = getComp(state.entities, who, 'avatar');
    if (!p) return;
    const d = dirStep(a?.facing ?? 4);
    const id = spawn(state.entities);
    setComp(state.entities, id, 'pos', {
      x: p.x + d.x * e.ahead * SUBPX,
      y: p.y - (b ? b.h >> 1 : 0) + d.y * e.ahead * SUBPX,
    });
    setComp(state.entities, id, 'cloud', {
      kind: 'fire',
      until: state.tick + e.ticks,
      radius: e.radius,
      src: who,
    });
    emit(state.events, { type: 'fireFieldSet', who, id });
  }
}

/** Stoneskin starts with its full count of hits, cast fresh or again. */
export function freshStoneskin(state: SimState, who: EntityId): void {
  const entry = getComp(state.entities, who, 'statuses')?.find((x) => x.id === 'stoneskin');
  if (entry) entry.n = TB.stoneskin.hits;
}
