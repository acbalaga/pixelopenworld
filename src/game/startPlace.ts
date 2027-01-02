import { wakesFor } from '../content/world/origins';
import { WAKE_TABLES } from '../content/world/wake';
import { HUB_STONES } from '../content/world/waystones';
import { ChunkStreamer } from '../platform/world/streamer';
import { TILE_PX } from '../render/chunks';
import { type SimState } from '../sim/state';
import { CHUNK_TILES } from '../sim/world/chunk';
import { chooseWake } from '../sim/world/wake';
import { TileWorld } from '../sim/world/world';

import type { RegionManifest } from '../platform/world/chunkSource';

export interface StartDeps {
  state: SimState;
  regionId: string;
  regionManifest: RegionManifest;
  world: TileWorld;
  streamer: ChunkStreamer;
  /** The tile asked for with `?at=`. */
  at: { x: number; y: number } | null;
  /** Where the avatar of a loaded save stands, sub-pixel units. */
  saved: { x: number; y: number } | null;
  /** A new character's origin, which has its own places to wake. */
  origin: string | undefined;
}

/** The tile the game starts on, with the ground round it loaded, and how a new character wakes there. */
export async function chooseStart(deps: StartDeps) {
  const { state, regionId, regionManifest, world, streamer, at, saved, origin } = deps;
  // A new character wakes at one of the wake points, outside town and facing it (M4-14). A
  // developer `?at=` overrides that. A region with no wake table (dev regions) starts at its
  // first wake point.
  const wake =
    origin !== undefined && WAKE_TABLES[regionId]
      ? chooseWake(state, wakesFor(origin), regionId)
      : null;
  // A start with no choice behind it (`?skip=1`, a dev path) stands by the region's hub Waystone
  // (Hearthford, Mossgate) when it has one, else at its first wake point.
  const hubId = HUB_STONES[regionId] ?? 'hearthford';
  const hub = regionManifest.waystones?.find((w) => w.id === hubId);
  const regionWake = hub ? { x: hub.x, y: hub.y + 2 } : regionManifest.wakePoints?.[0];
  const savedTile = saved && {
    x: Math.floor(saved.x / 256 / TILE_PX),
    y: Math.floor((saved.y / 256 - 1) / TILE_PX),
  };
  const { x, y } = at ?? wake ?? savedTile ?? regionWake ?? { x: 48, y: 48 };
  const spawnTile = { x, y };
  // Stream in the window around the start before the first frame, so there is never a loading
  // screen after this point. The slice's default start is an object in the map, found once its
  // chunks are in.
  const settleAt = async (tx: number, ty: number): Promise<void> => {
    streamer.update(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
    await streamer.whenReady();
  };
  await settleAt(spawnTile.x, spawnTile.y);
  if (!saved && !at && !wake && !regionWake) {
    for (const k of [...Array(regionManifest.chunks.w * regionManifest.chunks.h).keys()]) {
      const c = world.chunk(k % regionManifest.chunks.w, Math.floor(k / regionManifest.chunks.w));
      const o = c?.objects.find((ob) => ob.kind === 'spawn.player');
      if (c && o) {
        spawnTile.x = c.cx * CHUNK_TILES + o.x;
        spawnTile.y = c.cy * CHUNK_TILES + o.y;
        await settleAt(spawnTile.x, spawnTile.y);
        break;
      }
    }
  }
  return { spawnTile, wake };
}
