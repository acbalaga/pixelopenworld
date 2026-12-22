import { describe, expect, it } from 'vitest';
import { ROLES } from '../../src/content/creatures/roles';
import { INDEX_CREATURES as REGION_INDEX, packsFor } from '../../src/content/regionIndex';
import { IRONVALE_CREATURES } from '../../src/content/regions/ironvale/creatures';
import { IRONVALE_ROAMERS, IRONVALE_ROOST } from '../../src/content/regions/ironvale/roamers';
import { ROSTERS } from '../../src/content/world/rosters';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { routeAt } from '../../src/sim/systems/roamers';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { CREATURES, SPAWNERS } from '../support/content';

/** Ironvale's roster, its rosters and Cinderwing (POW-M8-08 part A, regions/04 section 3). */
const ALL = Object.keys(IRONVALE_CREATURES);
const DUNGEON_ONLY = ['creature.tunnel_crawler', 'creature.deep_shrieker'];

describe('the roster', () => {
  it('is sixteen tier 4 creatures of the land, two dungeon-only, the Rimeback and Cinderwing', () => {
    expect(ALL).toHaveLength(20);
    for (const id of ALL) {
      const c = CREATURES[id]!;
      expect(c, id).toBeDefined();
      expect(c.tier, id).toBe(id === 'creature.rimeback' ? 5 : 4);
      expect(ROLES[id], id).toBeDefined();
      expect(REGION_INDEX.find((r) => r.id === id)?.region, id).toBe('ironvale');
    }
    // With the Slagback, Saltreach's creature here at home, 19 at tier 4 (section 3). Cinderwing is
    // the field boss (section 8), not one of the 19.
    const tier4 = ALL.filter((id) => CREATURES[id]!.tier === 4 && id !== 'creature.cinderwing');
    expect(tier4.length + 1).toBe(19);
    expect(ROLES['creature.cinderwing']).toBe('miniboss');
    expect(ROLES['creature.rimeback']).toBe('elite');
  });

  it('keeps the temperaments of section 3', () => {
    const t = (id: string) => CREATURES[`creature.${id}`]!;
    expect(t('stone_sentinel').temperament).toBe('territorial');
    expect(t('stone_sentinel').night).toBe('hostile');
    expect(t('hill_pony').temperament).toBe('skittish');
    expect(t('ore_hound').temperament).toBe('curious');
    expect(t('rock_beetle').temperament).toBe('defensive');
    expect(t('fell_wolf').pack).toBeDefined();
    expect(t('cinderwing').temperament).toBe('territorial');
    expect(t('cinderwing').phases).toHaveLength(1);
  });

  it('gives every zone a roster and every roster creature a spawner, and places each creature', () => {
    const placed = new Set<string>();
    for (const r of Object.values(ROSTERS).filter((x) => x.id.startsWith('roster.iv_'))) {
      expect(r.step, r.id).toBeDefined();
      for (const c of [...r.creatures, ...(r.night ?? [])]) {
        expect(CREATURES[c], c).toBeDefined();
        placed.add(c);
      }
    }
    expect(placed.has('creature.slagback')).toBe(true);
    // Tunnel Rats only from the depot's sheds; Cinderwing roams; two live only in dungeons.
    expect(placed.has('creature.tunnel_rat')).toBe(false);
    expect(SPAWNERS['spawner.iv_depot_rats']?.creature).toBe('creature.tunnel_rat');
    for (const id of ALL)
      if (![...DUNGEON_ONLY, 'creature.tunnel_rat', 'creature.cinderwing'].includes(id))
        expect(placed.has(id), id).toBe(true);
    expect(IRONVALE.zones.length).toBeGreaterThan(40);
    for (const z of IRONVALE.zones) expect(ROSTERS[z.roster], z.roster).toBeDefined();
  });

  it("loads Saltreach's pack in Ironvale, for the Slagback", () => {
    expect(packsFor('ironvale')).toEqual(['dawnmeadow', 'ironvale', 'saltreach']);
    expect(packsFor('saltreach')).toEqual(['dawnmeadow', 'saltreach']);
    expect(REGION_INDEX.find((r) => r.id === 'creature.slagback')?.region).toBe('saltreach');
  });
});

describe('spawn clearance (baked map)', () => {
  const files = bakeRegion(IRONVALE, STAMPS);
  const spawners: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^ironvale\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
    if (!m) continue;
    const c = decodeChunk(v as Uint8Array);
    for (const o of c.objects)
      if (o.kind.startsWith('spawner.'))
        spawners.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }
  /** Distance, tiles, from a point to the nearest edge of a rail corridor. */
  function fromRail(x: number, y: number): number {
    let best = Infinity;
    for (const c of IRONVALE.railCorridors ?? [])
      for (let i = 1; i < c.points.length; i++) {
        const a = c.points[i - 1]!;
        const b = c.points[i]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = dx * dx + dy * dy;
        const k = len === 0 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len));
        const d = Math.hypot(a.x + dx * k - x, a.y + dy * k - y) - c.width / 2;
        best = Math.min(best, d);
      }
    return best;
  }

  it('places zone spawners, none on or within 2 tiles of a rail', () => {
    const zone = spawners.filter((s) => /^spawner\.z[abc]_/.test(s.kind));
    expect(zone.length).toBeGreaterThan(30);
    for (const s of zone)
      expect(fromRail(s.x, s.y), `${s.kind} at ${s.x},${s.y}`).toBeGreaterThan(2);
  });

  it('places Cinderwing on its roost and the depot rats at the sheds', () => {
    expect(spawners.some((s) => s.kind === 'spawner.cinderwing')).toBe(true);
    expect(spawners.filter((s) => s.kind === 'spawner.iv_depot_rats')).toHaveLength(2);
  });
});

describe('Cinderwing', () => {
  const def = IRONVALE_ROAMERS['creature.cinderwing']!;

  it('roosts on the Ashhawk Spire through the night and is out over the hills by day', () => {
    for (const minute of [0, 2, 36, 40, 47]) expect(routeAt(def, minute)).toEqual(IRONVALE_ROOST);
    for (const minute of [10, 20, 28]) expect(routeAt(def, minute)).not.toEqual(IRONVALE_ROOST);
  });
});
