import { FIXTURES } from '../content/world/fixtures';
import { ChunkStreamer } from '../platform/world/streamer';
import { TILE_PX } from '../render/chunks';
import { farSim } from '../sim/far/hook';
import type { EntityId } from '../sim/kernel/entities';
import { railNet } from '../sim/railRide';
import { type SimState } from '../sim/state';
import { feetTile } from '../sim/tide';
import { CHUNK_TILES } from '../sim/world/chunk';

/** Loads the far side of whatever the avatar is about to go through, so the step across is instant. */
export function createLoadAhead(state: SimState, who: EntityId, streamer: ChunkStreamer) {
  let nextPortalScan = 0;
  const load = (x: number, y: number): void =>
    void streamer
      .preload(Math.floor(x / CHUNK_TILES), Math.floor(y / CHUNK_TILES))
      .catch(() => undefined);
  /** Portals whose far side is not loaded (the Rootway, under the region), while the avatar is near. */
  const portals = (x: number, y: number): void => {
    for (const id of state.entities.comps.fixture.keys()) {
      const f = state.entities.comps.fixture[id];
      const p = state.entities.comps.pos[id];
      const def = f ? FIXTURES[f.kind] : undefined;
      if (def?.type !== 'portal' || !p) continue;
      if (Math.hypot(p.x / 256 - x, p.y / 256 - y) > 160) continue;
      const on = feetTile(p);
      const to = def.far
        ? farSim(state)?.through(on.x, on.y, def.far)
        : def.to && FIXTURES[def.to]?.at;
      if (to) load(to.x, to.y);
    }
  };
  /** A cart tunnel's far mouth, while the avatar is near this one. */
  const tunnels = (x: number, y: number): void => {
    const rails = state.rail?.rider === who ? railNet(state) : undefined;
    for (const t of rails?.tracks ?? []) {
      const [a, b] = t.tiles;
      if (!t.tunnel || !a || !b) continue;
      for (const [here, far] of [
        [a, b],
        [b, a],
      ] as const)
        if (Math.hypot(here.x * TILE_PX - x, here.y * TILE_PX - y) < 480) load(far.x, far.y);
    }
  };
  return (x: number, y: number, now: number): void => {
    if (now > nextPortalScan) {
      nextPortalScan = now + 250;
      portals(x, y);
    }
    tunnels(x, y);
  };
}
