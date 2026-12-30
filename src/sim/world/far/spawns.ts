import { FAR, FAR_LIFE as L } from '../../../content/balance/unwritten';
import {
  FAR_ELITES,
  FAR_LIFE_OF,
  FAR_TIER_OF,
  type FarLife,
} from '../../../content/world/unwritten/life';
import { farSpawnerKind } from '../../../content/world/unwritten/spawners';
import { FAR_TWISTS, FAR_TWIST_IDS, type FarTwist } from '../../../content/world/unwritten/twists';
import { Terrain } from '../../../content/world/tileset';
import { CHUNK_TILES as T, tileIndex, type Chunk, type ChunkObject } from '../chunk';
import { h32 } from '../fill/roll';
import { farDistance, farTier, landAt, nearLanding, trackAt } from './place';

/** What lives in a made chunk and what can be gathered there (POW-M11-03), from the chunk's own place. */

const { seed } = FAR;
const SALT = { spot: 201, life: 202, second: 203, twist: 204, node: 205 } as const;
/** Tries at a spot before a chunk goes without. */
const TRIES = 40;

/** Ground nobody would stand on, or that is under water. */
const WET: ReadonlySet<number> = new Set([
  Terrain.Wade,
  Terrain.Murk,
  Terrain.BlackWater,
  Terrain.Sea,
  Terrain.Spring,
]);

const clear = (c: Chunk, x: number, y: number): boolean => {
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (x + dx < 0 || y + dy < 0 || x + dx >= T || y + dy >= T) return false;
      const i = tileIndex(x + dx, y + dy);
      if (c.collision[i] !== 0 || WET.has(c.ground[i] as number)) return false;
    }
  return true;
};
const apart = (a: ChunkObject, x: number, y: number): number =>
  Math.max(Math.abs(a.x - x), Math.abs(a.y - y));

/** A roll of 0 to `n` - 1 for the `k`th question about a chunk. */
const ask = (c: Chunk, k: number, salt: number, n: number): number =>
  h32(seed + k, c.cx, c.cy, salt) % n;

/** Twists for a creature of the Continent this far out. */
function twistsFor(c: Chunk, k: number, d: number): FarTwist[] {
  const { climb, eight, ten } = FAR.bands;
  if (d < climb) return [];
  const pct = d >= ten ? L.twist.ten : d >= eight ? L.twist.eight : L.twist.climb;
  if (ask(c, k * 8 + 1, SALT.twist, 100) >= pct) return [];
  const first = FAR_TWIST_IDS[ask(c, k * 8 + 2, SALT.twist, FAR_TWIST_IDS.length)] as FarTwist;
  if (d < ten || ask(c, k * 8 + 3, SALT.twist, 100) >= L.twist.two) return [first];
  const rest = FAR_TWIST_IDS.filter(
    (t) =>
      t !== first && !FAR_TWISTS[t].not?.includes(first) && !FAR_TWISTS[first].not?.includes(t),
  );
  return [first, rest[ask(c, k * 8 + 4, SALT.twist, rest.length)] as FarTwist];
}

/** How many of a creature that starts fights stand together this far out. */
function groupOf(c: Chunk, k: number, d: number): number {
  const most = d >= FAR.bands.ten ? L.group.ten : d >= FAR.bands.nine ? L.group.nine : L.group.near;
  return Math.max(1, ask(c, k, SALT.second, 100) < L.full ? most : most - 1);
}

/** A creature for a land at a tier, and the spawner that keeps it. */
function lifeFor(c: Chunk, k: number, life: FarLife): { kind: string; calm: boolean } {
  const d = farDistance(c.cx, c.cy);
  const tier = farTier(c.cx, c.cy);
  const fits = (id: string): boolean => (FAR_TIER_OF[id] ?? 9) <= tier;
  const calm = ask(c, k * 4, SALT.life, 100) < L.shy;
  const one = (list: readonly string[]): string =>
    list[ask(c, k * 4 + 1, SALT.life, list.length)] as string;
  if (calm)
    return {
      kind: farSpawnerKind({
        creature: one(life.shy.filter(fits)),
        tier,
        cap: L.group.shy,
        twists: [],
      }),
      calm,
    };
  // The land's own two come up as often as all the rest together, once it is their tier.
  const own = life.own.filter(fits);
  if (own.length > 0 && ask(c, k * 4 + 2, SALT.life, 2) === 0) {
    const creature = one(own);
    const cap = FAR_ELITES.has(creature) ? 1 : groupOf(c, k, d);
    return { kind: farSpawnerKind({ creature, tier, cap, twists: [] }), calm };
  }
  const twists = twistsFor(c, k, d);
  // A pair is two, and everything else that is old is alone.
  const cap = twists.includes('paired') ? 2 : twists.includes('old') ? 1 : groupOf(c, k, d);
  return {
    kind: farSpawnerKind({ creature: one(life.met.filter(fits)), tier, cap, twists }),
    calm,
  };
}

/** Adds the spawners and the things to gather to a made chunk. */
export function farLife(c: Chunk): void {
  const at = (x: number, y: number): FarLife => FAR_LIFE_OF[landAt(c.cx * T + x, c.cy * T + y)];
  const spawners = ask(c, 0, SALT.second, 100) < L.second ? 2 : 1;
  for (let k = 0; k < spawners; k++)
    for (let t = 0; t < TRIES; t++) {
      const span = T - 2 * L.inset;
      const x = L.inset + ask(c, k * 97 + t * 2, SALT.spot, span);
      const y = L.inset + ask(c, k * 97 + t * 2 + 1, SALT.spot, span);
      if (!clear(c, x, y) || c.objects.some((o) => apart(o, x, y) < L.apart)) continue;
      const { kind, calm } = lifeFor(c, k, at(x, y));
      const room = calm ? L.calmClear : L.clear;
      const [wx, wy] = [c.cx * T + x, c.cy * T + y];
      if (nearLanding(wx, wy, room) || trackAt(wx, wy, room)) continue;
      c.objects.push({ x, y, kind });
      break;
    }
  const nodes = L.nodes.least + ask(c, 1, SALT.node, L.nodes.more + 1);
  for (let k = 0; k < nodes; k++)
    for (let t = 0; t < TRIES; t++) {
      const x = 1 + ask(c, 1000 + k * 97 + t * 2, SALT.node, T - 2);
      const y = 1 + ask(c, 1001 + k * 97 + t * 2, SALT.node, T - 2);
      if (!clear(c, x, y) || c.objects.some((o) => apart(o, x, y) < 3)) continue;
      if (trackAt(c.cx * T + x, c.cy * T + y, 2) || nearLanding(c.cx * T + x, c.cy * T + y, 2))
        continue;
      const node = nodeFor(c, k, at(x, y));
      c.object[tileIndex(x, y)] = 0;
      c.objects.push({ x, y, kind: node });
      break;
    }
}

/** Something to gather, of the tier of the land or under it; and the harder the land, the better it is. */
function nodeFor(c: Chunk, k: number, life: FarLife): string {
  const tier = farTier(c.cx, c.cy);
  const rich = tier >= 10 ? L.rich.ten : tier >= 9 ? L.rich.nine : tier >= 8 ? L.rich.eight : 1;
  const list = life.nodes.flatMap((n) => {
    const t = FAR_TIER_OF[n] ?? 9;
    if (t > tier) return [];
    return Array.from({ length: t >= 7 ? rich : 1 }, () => n);
  });
  return list[ask(c, 500 + k, SALT.node, list.length)] as string;
}
