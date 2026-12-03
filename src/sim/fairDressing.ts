import { query, getComp } from './kernel/entities';
import { fairNow } from './festival';
import { spawnFixture } from './systems/fixtures';
import type { SimState } from './state';

/**
 * The fair's dressing (POW-M6-10): while a baked festival is on, its hub gets its stalls, stage and
 * bunting as temporary fixtures (never saved, gone with their chunk, raised again here). Checked twice
 * a second, so a loaded game or a reloaded chunk is dressed again at once.
 */
export function fairDressingSystem(state: SimState): void {
  if (state.worldTick % 15 !== 0) return;
  const fair = fairNow(state.worldTick);
  if (!fair) return;
  const have = new Set<string>();
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.temp && f.kind.startsWith('fixture.fair_')) {
      have.add(`${f.kind}@${Math.round(f.home.x)},${Math.round(f.home.y)}`);
    }
  }
  for (const d of fair.def.dressing) {
    const id = spawnFixtureOnce(state, have, d.kind, d.x, d.y);
    const f = id === null ? undefined : getComp(state.entities, id, 'fixture');
    if (f) {
      f.temp = true;
      f.until = fair.end;
    }
  }
}

function spawnFixtureOnce(
  state: SimState,
  have: Set<string>,
  kind: string,
  x: number,
  y: number,
): number | null {
  // The home position of a fixture spawned at tile x is px(x * 16 + 8) in sub-pixels.
  const key = `${kind}@${(x * 16 + 8) * 256},${(y * 16 + 16) * 256}`;
  if (have.has(key)) return null;
  return spawnFixture(state, kind, x, y);
}
