import { LANTERN_BALANCE as L } from '../../content/balance/lanterns';
import { findSpawner } from '../../content/registry';
import { liveLanterns, type HungLantern } from '../lanterns';
import { getComp, query } from '../kernel/entities';
import { px, SUBPX } from '../kernel/fixed';
import { currentRegion } from '../region';
import type { SimState } from '../state';
import { frozenAt } from '../world/stream';
import { createSpawner, removeSpawner } from './spawner';

/**
 * Lantern Moths (POW-M8-03). Each hung lantern in a moth region keeps one night spawner of Lantern
 * Moths at its trunk while its chunk is live. The spawner goes when the lantern does (taken down,
 * or the week ends) or when its chunk goes. It is never baked, so the stream keeps no change for it.
 */

/** The spawner kind each hung lantern gets. */
export const LANTERN_MOTH_SPAWNER = 'spawner.lantern_moth';

/** Runs every this many ticks: lanterns change by hand, so a short lag is fine. */
const EVERY = 30;

/** The spot a lantern's moth spawner stands on, in sub-pixel units: the middle of its trunk tile. */
function spotOf(l: HungLantern): { x: number; y: number } {
  return { x: px(l.x * 16 + 8), y: px(l.y * 16 + 8) };
}

/** Keeps one moth spawner at each live lantern of the region being played, and none elsewhere. */
export function lanternMothSystem(state: SimState): void {
  if (state.worldTick % EVERY !== 0 || !findSpawner(LANTERN_MOTH_SPAWNER)) return;
  const region = currentRegion(state);
  const wanted = (L.mothRegions as readonly string[]).includes(region)
    ? liveLanterns(state, region)
        // The Moth Lantern draws none (POW-M8-10).
        .filter((l) => !l.moth)
        .map(spotOf)
        .filter((s) => !frozenAt(state, s.x, s.y))
    : [];
  const have = new Set<string>();
  for (const id of query(state.entities, 'spawner', 'pos')) {
    if (getComp(state.entities, id, 'spawner')?.kind !== LANTERN_MOTH_SPAWNER) continue;
    const p = getComp(state.entities, id, 'pos');
    const key = p ? `${p.x},${p.y}` : '';
    if (p && !have.has(key) && wanted.some((w) => w.x === p.x && w.y === p.y)) have.add(key);
    else removeSpawner(state, id);
  }
  for (const w of wanted) {
    if (have.has(`${w.x},${w.y}`)) continue;
    createSpawner(state, LANTERN_MOTH_SPAWNER, w.x / SUBPX, w.y / SUBPX);
    have.add(`${w.x},${w.y}`);
  }
}
