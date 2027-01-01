import { farSpawnerKind } from '../../content/world/unwritten/spawners';
import type { FarTwist } from '../../content/world/unwritten/twists';
import { getComp, query } from '../kernel/entities';
import type { SimState } from '../state';
import type { Chunk } from '../world/chunk';

/** What a bounty in hand asks for is put where the board said it is, as the ground comes in (POW-M11-08). */
export function huntsIn(state: SimState, c: Chunk): void {
  const who = query(state.entities, 'avatar', 'journal')[0];
  const jobs = who === undefined ? undefined : getComp(state.entities, who, 'journal')?.requests;
  for (const r of Object.values(jobs ?? {})) {
    const h = r.gen?.hunt;
    const o = r.gen?.solutions[0]?.steps[0];
    if (!h || r.state !== 'active' || o?.kind !== 'defeat' || !o.creature || !o.twist) continue;
    if (Math.floor(h.x / 32) !== c.cx || Math.floor(h.y / 32) !== c.cy) continue;
    const twists = [o.twist as FarTwist];
    c.objects.push({
      ...{ x: h.x - c.cx * 32, y: h.y - c.cy * 32 },
      kind: farSpawnerKind({ creature: o.creature, tier: h.tier, cap: 1, twists }),
    });
  }
}
