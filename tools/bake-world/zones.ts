import { inMirage } from '../../src/content/world/camps';
import { SPAWNS } from '../../src/content/balance/world';
import { NODES } from '../../src/content/items/recipes';
import { STATIONS } from '../../src/content/items/stations';
import { CREATURES, SPAWNERS } from '../../tests/support/content';
import { ROAMERS as DM_ROAMERS } from '../../src/content/regions/dawnmeadow/creatures/roamers';
import { WHISPERWOOD_ROAMERS } from '../../src/content/regions/whisperwood/roamers';
import { SALTREACH_ROAMERS } from '../../src/content/regions/saltreach/roamers';
import { IRONVALE_ROAMERS } from '../../src/content/regions/ironvale/roamers';
import { MIRE_ROAMERS } from '../../src/content/regions/sunken_mire/roamers';
import { FROST_ROAMERS } from '../../src/content/regions/frostspine/roamers';
import { DESERT_ROAMERS } from '../../src/content/regions/glass_desert/roamers';
import { CROWN_ROAMERS } from '../../src/content/regions/crown/roamers';
import { Terrain } from '../../src/content/world/tileset';
import { routeAt, tideRouteAt, TIDE_WALK_SHARE } from '../../src/sim/systems/roamers';
import { DAY_MINUTES } from '../../src/sim/time';
import { zoneSpawnerKind } from '../../src/content/world/zoneSpawners';
import { ROSTERS } from '../../src/content/world/rosters';
import { DOCKS } from '../../src/content/boats';
import { WAYSTONES } from '../../src/content/world/waystones';
import type { RegionSpec, TilePoint } from '../../src/content/world/regions/types';
import { BakeError } from '../../src/sim/world/bakeError';
import { CHUNK_TILES, Solid } from '../../src/sim/world/chunk';
import { collisionOfCell } from '../bake-assets/world';
import { Grid, Protect } from './grid';
import { h32 } from '../../src/sim/world/fill/roll';

const ROAMERS = {
  ...DM_ROAMERS,
  ...WHISPERWOOD_ROAMERS,
  ...SALTREACH_ROAMERS,
  ...IRONVALE_ROAMERS,
  ...MIRE_ROAMERS,
  ...FROST_ROAMERS,
  ...DESERT_ROAMERS,
  ...CROWN_ROAMERS,
};

const SALT = { jitterX: 0x5a01, jitterY: 0x5a02 } as const;

/** Even-odd test of a tile center against a polygon in tiles. */
function inPolygon(poly: readonly TilePoint[], x: number, y: number): boolean {
  const px = x + 0.5;
  const py = y + 0.5;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i] as TilePoint;
    const b = poly[j] as TilePoint;
    if (a.y > py !== b.y > py && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x)
      inside = !inside;
  }
  return inside;
}

/**
 * Tiles from the nearest road, rail corridor, wall or town (any stamped tile), wake point or Waystone, by king moves. A
 * king's step is never longer than a straight line, so this never overstates the distance. A
 * single placement (a Waystone, a spawner) marks its tile as stamped but is not a wall, so it does
 * not count.
 */
export function clearance(spec: RegionSpec, g: Grid): Uint16Array {
  const far = 0xffff;
  const dist = new Uint16Array(g.w * g.h).fill(far);
  const queue: number[] = [];
  const single = new Set(
    spec.placements.filter((p) => !p.stamp && g.inside(p.x, p.y)).map((p) => g.at(p.x, p.y)),
  );
  for (let i = 0; i < dist.length; i++)
    if (g.has(i, Protect.Road | Protect.Rail | Protect.Stamp) && !single.has(i)) {
      dist[i] = 0;
      queue.push(i);
    }
  // Wake points and Waystones, built or not (regions/02-whisperwood section 3), and the docks and
  // landings of a region with boats (regions/03-saltreach section 3).
  const docks = DOCKS.filter((d) => d.region === spec.id);
  for (const p of [...spec.wakePoints, ...(WAYSTONES[spec.id] ?? []), ...docks])
    if (g.inside(p.x, p.y) && dist[g.at(p.x, p.y)] !== 0) {
      dist[g.at(p.x, p.y)] = 0;
      queue.push(g.at(p.x, p.y));
    }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q] as number;
    const x = i % g.w;
    const y = (i - x) / g.w;
    const d = (dist[i] as number) + 1;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (!g.inside(nx, ny)) continue;
        const j = g.at(nx, ny);
        if ((dist[j] as number) > d) {
          dist[j] = d;
          queue.push(j);
        }
      }
  }
  return dist;
}

const REACH = Math.ceil(SPAWNS.radius / 16);
/** How far a zone spawner must stand from a road, wall or wake point: the rule plus its reach. */
export const ZONE_CLEAR = SPAWNS.clearTiles + REACH;
/** The same for a spawner of creatures that never start a fight. */
export const CALM_CLEAR = SPAWNS.calmClearTiles + REACH;

/** A tile a creature can stand on and walk away from: it and its eight neighbors are open land. */
export function openGround(g: Grid, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if (!g.inside(nx, ny)) return false;
      const i = g.at(nx, ny);
      if (g.has(i, Protect.River | Protect.Bank | Protect.Cliff)) return false;
      const ground = g.ground[i] as number;
      if (ground === 0) return false;
      if (collisionOfCell({ ground, object: g.object[i] as number }) !== Solid.None) return false;
    }
  return true;
}

/** A tile in the Mire's water with water of the same kind on all four sides (POW-M9-02). */
function openWater(g: Grid, x: number, y: number, habitat: 'wade' | 'deep'): boolean {
  const wet = (nx: number, ny: number): boolean => {
    if (!g.inside(nx, ny)) return false;
    const i = g.at(nx, ny);
    if (g.has(i, Protect.Stamp | Protect.Road) || g.object[i] !== 0) return false;
    const t = g.ground[i];
    return (
      t === Terrain.BlackWater || (habitat === 'wade' && (t === Terrain.Wade || t === Terrain.Murk))
    );
  };
  return wet(x, y) && wet(x + 1, y) && wet(x - 1, y) && wet(x, y + 1) && wet(x, y - 1);
}

/** The nearest open water to a lattice point that clears the full rule, or null. */
function waterSpot(
  g: Grid,
  dist: Uint16Array,
  poly: readonly TilePoint[],
  cx: number,
  cy: number,
  habitat: 'wade' | 'deep',
): TilePoint | null {
  for (let r = 0; r <= Math.floor(SPAWNS.spacingTiles / 2); r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = cx + dx;
        const y = cy + dy;
        if (!g.inside(x, y) || !inPolygon(poly, x, y)) continue;
        if ((dist[g.at(x, y)] as number) > ZONE_CLEAR && openWater(g, x, y, habitat))
          return { x, y };
      }
  return null;
}

/**
 * Places each zone's spawners (POW-M4-05). A lattice `SPAWNS.spacingTiles` apart covers the
 * region; each lattice point inside a zone is nudged by a seeded amount and then moved to the
 * nearest open tile that keeps clear of roads, walls and wake points. A point with none nearby is
 * left empty. Each spawner takes the next creature of the zone's day list, and the next of its night
 * list, so every listed creature appears in a zone that has room for it.
 */
export function placeZoneSpawners(spec: RegionSpec, g: Grid): void {
  if (spec.zones.length === 0) return;
  const dist = clearance(spec, g);
  const step = SPAWNS.spacingTiles;
  const j = SPAWNS.jitterTiles;
  const used = new Map<string, number>();
  for (let ly = Math.floor(step / 2); ly < g.h; ly += step)
    for (let lx = Math.floor(step / 2); lx < g.w; lx += step) {
      const zone = spec.zones.find((z) => inPolygon(z.polygon, lx, ly));
      if (!zone) continue;
      const roster = ROSTERS[zone.roster];
      if (!roster)
        throw new BakeError(
          `region ${spec.id}`,
          `zones ${zone.id}`,
          `unknown roster ${zone.roster}`,
        );
      const s = roster.step;
      if (!s) continue;
      const cx = lx + (h32(spec.seed, lx, ly, SALT.jitterX) % (2 * j + 1)) - j;
      const cy = ly + (h32(spec.seed, lx, ly, SALT.jitterY) % (2 * j + 1)) - j;
      // The nearest open tile that clears the full rule; failing that, the nearest calm one.
      let at: TilePoint | null = null;
      let calm: TilePoint | null = null;
      for (let r = 0; r <= j && !at; r++)
        for (let dy = -r; dy <= r && !at; dy++)
          for (let dx = -r; dx <= r && !at; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const x = cx + dx;
            const y = cy + dy;
            if (!g.inside(x, y) || !inPolygon(zone.polygon, x, y)) continue;
            const d = dist[g.at(x, y)] as number;
            if (d <= CALM_CLEAR || !openGround(g, x, y)) continue;
            if (d > ZONE_CLEAR) at = { x, y };
            else calm ??= { x, y };
          }
      const spot = at ?? calm;
      const homeOf = (c: string): 'wade' | 'deep' | null => {
        const h = CREATURES[c]?.habitat;
        return h === 'wade' || h === 'deep' ? h : null;
      };
      const wet = {
        wade: waterSpot(g, dist, zone.polygon, cx, cy, 'wade'),
        deep: waterSpot(g, dist, zone.polygon, cx, cy, 'deep'),
      };
      if (!spot && !wet.wade) continue;
      // Near a road or wall only creatures that never pick a fight may spawn.
      const lists: ['day' | 'night', readonly string[]][] = [['day', roster.creatures]];
      if (roster.night) lists.push(['night', roster.night]);
      for (const [when, all] of lists) {
        const hours = roster.night ? when : undefined;
        const list = all.filter((c) => {
          const h = homeOf(c);
          if (h) return wet[h] !== null;
          return spot !== null && (at !== null || !picksFights(c, hours));
        });
        if (list.length === 0) continue;
        // Each roster takes its creatures in turn across all its zones, so none is crowded out.
        const key = `${roster.id}:${when}:${at ? 'any' : 'calm'}`;
        const n = used.get(key) ?? 0;
        used.set(key, n + 1);
        const c = list[n % list.length] as string;
        const h = homeOf(c);
        const place = h ? wet[h] : spot;
        if (place) g.objects.push({ ...place, kind: zoneSpawnerKind(c, s, hours) });
      }
    }
  placeMissing(spec, g, dist);
}

/** Tiles between the spots tried for a creature the lattice left out, and how many it gets. */
const MISSING = { step: 3, spots: 3, apart: 40 } as const;

/**
 * The lattice takes a roster's creatures in turn, so in a land cut up by roads and walls one that picks
 * fights can find every spot that falls to it too near one, and never appear: six creatures in three
 * regions didn't (POW-M9-27). Whatever a zone lists and the lattice never placed gets up to three spots of
 * its own, wherever in its zones there is most room. Throws when there is no room at all, so that a
 * creature with nowhere to live fails the bake and not the player.
 */
function placeMissing(spec: RegionSpec, g: Grid, dist: Uint16Array): void {
  const ids = [...new Set(spec.zones.map((z) => z.roster))];
  // Out in the land: one that only a dungeon's room holds is still missing from its zone.
  const rows = (spec.surfaceRows ?? spec.chunks.h) * CHUNK_TILES;
  const here = new Set(
    g.objects
      .filter((o) => o.y < rows && o.kind.startsWith('spawner.z'))
      .map((o) => SPAWNERS[o.kind]?.creature),
  );
  for (const id of ids) {
    const roster = ROSTERS[id];
    if (!roster?.step) continue;
    const zones = spec.zones.filter((z) => z.roster === id);
    const lists: ['day' | 'night', readonly string[]][] = [['day', roster.creatures]];
    if (roster.night) lists.push(['night', roster.night]);
    for (const [when, list] of lists) {
      const hours = roster.night ? when : undefined;
      for (const c of list) {
        const h = CREATURES[c]?.habitat;
        if (here.has(c) || h) continue;
        const fights = picksFights(c, hours);
        // Room for its reach as well, as on the lattice; where a zone has none, the bare rule.
        const clear = fights ? SPAWNS.clearTiles : CALM_CLEAR;
        const spots: (TilePoint & { d: number })[] = [];
        for (let y = 1; y < g.h - 1; y += MISSING.step)
          for (let x = 1; x < g.w - 1; x += MISSING.step) {
            const d = dist[g.at(x, y)] as number;
            if (d <= clear || !openGround(g, x, y)) continue;
            // The first zone that holds a tile is the one it belongs to, as on the lattice.
            const zone = spec.zones.find((z) => inPolygon(z.polygon, x, y));
            if (zone && zones.includes(zone)) spots.push({ x, y, d });
          }
        spots.sort((a, b) => b.d - a.d || a.y - b.y || a.x - b.x);
        const roomy = spots.filter((p) => p.d > ZONE_CLEAR);
        if (fights && roomy.length > 0) spots.splice(0, spots.length, ...roomy);
        const taken: TilePoint[] = [];
        for (const p of spots) {
          if (taken.length >= MISSING.spots) break;
          if (taken.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < MISSING.apart)) continue;
          taken.push(p);
        }
        if (taken.length === 0)
          throw new BakeError(`region ${spec.id}`, `roster ${id}`, `${c} has nowhere to stand`);
        for (const { x, y } of taken)
          g.objects.push({ x, y, kind: zoneSpawnerKind(c, roster.step, hours) });
      }
    }
  }
}

/**
 * True if a creature will start a fight on its own (hostile or territorial) in the hours its
 * spawner keeps it out: by day its day temperament, by night its night one, at all hours either.
 */
function picksFights(creature: string, when?: 'day' | 'night'): boolean {
  const c = CREATURES[creature];
  if (!c) return false;
  const bad = (t: string | undefined): boolean => t === 'hostile' || t === 'territorial';
  if (when === 'day') return bad(c.temperament);
  if (when === 'night') return bad(c.night ?? c.temperament);
  return bad(c.temperament) || bad(c.night);
}

/**
 * The spawn check (POW-M4-05): no hostile or territorial spawner on open land within
 * `SPAWNS.clearTiles` of a wake point, a road or a wall. Spawners inside a stamp (a dungeon room, a
 * training yard) are authored on purpose and are not held to it. A spawner that keeps its
 * creatures out only by day or only by night is judged by their temperament in those hours: they go
 * to ground outside them. Returns every problem found.
 */
export function checkSpawnClearance(spec: RegionSpec, g: Grid): string[] {
  const dist = clearance(spec, g);
  const errors: string[] = [];
  // A single placement marks its own tile as stamped too, but it is not inside a stamp.
  const single = new Set(
    spec.placements.filter((p) => !p.stamp).map((p) => `${p.kind}@${p.x},${p.y}`),
  );
  for (const o of g.objects) {
    const def = SPAWNERS[o.kind];
    if (!def || !picksFights(def.creature, def.when) || !g.inside(o.x, o.y)) continue;
    // A sea creature cannot come ashore: its rule is the dock and landing clearance (`SEA.hostileClear`,
    // checked on the placements by the sea tests), not distance from a road or a stamp.
    if (CREATURES[def.creature]?.habitat !== undefined) continue;
    const i = g.at(o.x, o.y);
    const authored = g.has(i, Protect.Stamp) && !single.has(`${o.kind}@${o.x},${o.y}`);
    if (authored) continue;
    if ((dist[i] as number) <= SPAWNS.clearTiles)
      errors.push(
        `${spec.id}: ${o.kind} at ${o.x}, ${o.y} is within ${SPAWNS.clearTiles} tiles of a road, wall or wake point`,
      );
  }
  return errors;
}

/**
 * The route check (POW-M4-05): a roamer's route in this region, sampled every half minute of the
 * day, keeps to open ground at least `SPAWNS.clearTiles` from a road, wall, stamp or wake point, so
 * it never wanders into a settlement or onto a spawn point. Returns every problem found.
 */
export function checkRoamerRoutes(spec: RegionSpec, g: Grid): string[] {
  const dist = clearance(spec, g);
  const errors: string[] = [];
  for (const def of Object.values(ROAMERS)) {
    if (def.region !== spec.id) continue;
    const bad = new Set<string>();
    // A tide roamer's line is sampled end to end; the others every half minute of the day.
    const samples = def.tide ? 200 : DAY_MINUTES * 2;
    for (let s = 0; s < samples; s++) {
      const at = def.tide
        ? tideRouteAt(def, (s / (samples - 1)) * TIDE_WALK_SHARE)
        : routeAt(def, s / 2);
      const x = Math.round(at.x);
      const y = Math.round(at.y);
      const where = `${def.creature} route at ${x}, ${y}`;
      if (!g.inside(x, y) || !openGround(g, x, y)) bad.add(`${where} is not open ground`);
      else if ((dist[g.at(x, y)] as number) <= SPAWNS.clearTiles)
        bad.add(
          `${where} is within ${SPAWNS.clearTiles} tiles of a road, wall, stamp or wake point`,
        );
    }
    errors.push(...[...bad].map((e) => `${spec.id}: ${e}`));
    const home = spec.placements.some((p) => !p.stamp && p.kind === def.spawner);
    if (!home) errors.push(`${spec.id}: no ${def.spawner} placed for ${def.creature}`);
  }
  return errors;
}

/**
 * Where each creature is met above ground, for the map mark of a request about it (POW-M8-30): its
 * spawners' tiles as `x,y`, with `d` or `n` after one that keeps to the day or the night, joined by
 * `;`. Creatures met only in a dungeon are not listed: the map marks the dungeon's way in instead.
 * Nodes and stations are in the same table under their own kinds, for a request's goods (POW-M8-31).
 */
export function creatureGrounds(spec: RegionSpec, g: Grid): Record<string, string> {
  const floor = (spec.surfaceRows ?? SURFACE_ROWS) * CHUNK_TILES;
  const out = new Map<string, Set<string>>();
  for (const o of g.objects) {
    // The caravan city stands on ground of its own under the land, and the map shows it at its gate.
    if (o.y >= floor && !inMirage(spec.id, o.x, o.y)) continue;
    // Gathering nodes and crafting stations too (POW-M8-31), one of a kind for each cluster.
    // A camp pot is placed by its picture.
    const kind = o.kind === 'prop.camp_pot' ? 'camp_pot' : o.kind;
    if (NODES[kind] || STATIONS[kind]) {
      const kept = out.get(kind) ?? new Set<string>();
      const near = [...kept].some((t) => {
        const [x, y] = t.split(',').map(Number) as [number, number];
        return Math.hypot(x - o.x, y - o.y) < CLUSTER_TILES;
      });
      if (!near) out.set(kind, kept.add(`${o.x},${o.y}`));
      continue;
    }
    const def = SPAWNERS[o.kind];
    if (!def || CREATURES[def.creature]?.archetype === 'dummy') continue;
    const at = `${o.x},${o.y}${def.when === 'day' ? 'd' : def.when === 'night' ? 'n' : ''}`;
    out.set(def.creature, (out.get(def.creature) ?? new Set()).add(at));
  }
  return Object.fromEntries(
    [...out].sort(([a], [b]) => (a < b ? -1 : 1)).map(([c, tiles]) => [c, [...tiles].join(';')]),
  );
}
/** Nodes nearer to each other than this are one place to a map mark. */
const CLUSTER_TILES = 12;
/** The rows of open land in a region that does not say (Dawnmeadow: twelve, then the dungeons' rock). */
const SURFACE_ROWS = 12;
