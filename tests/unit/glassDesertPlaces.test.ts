import { describe, expect, it } from 'vitest';
import { GD_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import { GD_POTTER_YARD_AT } from '../../src/content/pois/glassDesertSecrets';
import '../support/content';
import { GLASS_DESERT_POIS } from '../../src/content/regions/glass_desert/pois/pois';
import { GD_REGION_SECRETS } from '../../src/content/regions/glass_desert/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { GD_POTTER_YARD } from '../../src/content/pois/yards';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

/** The Glass Desert's points of interest, secrets and lore slots (POW-M9-07 part B, regions/07 12 and 13). */
const files = bakeRegion(GLASS_DESERT, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `glass_desert/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  GLASS_DESERT.placements.filter((p) => p.kind === kind);

describe('Glass Desert points of interest (POW-M9-07 part B)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(GLASS_DESERT_POIS).toHaveLength(30);
    const count = (k: string): number => GLASS_DESERT_POIS.filter((p) => p.kind === k).length;
    expect(['shrine', 'vista', 'wreck', 'hermit', 'puzzle', 'oddity'].map(count)).toEqual([
      6, 6, 4, 4, 6, 4,
    ]);
    expect(new Set(GLASS_DESERT_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of GLASS_DESERT_POIS) {
      expect(p.region).toBe('glass_desert');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(GLASS_DESERT.pois).toHaveLength(30);
  });

  it('stand each on open ground', () => {
    for (const p of GLASS_DESERT_POIS)
      expect.soft(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
  });
});

describe('Glass Desert secrets (POW-M9-07 part B)', () => {
  it('are six in the open and four in the dungeons, a fifth or more by non-combat skills', () => {
    expect(GD_REGION_SECRETS).toHaveLength(6);
    expect(GLASS_DESERT.secrets).toHaveLength(10);
    const skilled = GD_REGION_SECRETS.filter((s) => s.skill).length;
    expect(skilled * 5).toBeGreaterThan(GLASS_DESERT.secrets!.length);
    for (const s of GD_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each, and a vigil for the ones that wake, on open ground', () => {
    const supply = REGIONS.find((r) => r.id === 'glass_desert')!.supply.chests;
    for (const s of GD_REGION_SECRETS) {
      const kind = `fixture.sec_${s.id}_chest`;
      expect(FIXTURES[kind], kind).toBeDefined();
      expect(supply).toContain(kind);
      expect(placed(kind)).toEqual([expect.objectContaining(s.chest)]);
      expect.soft(open(s.chest.x, s.chest.y), `${s.id} chest`).toBe(true);
      if (!s.trigger) continue;
      expect(FIXTURES[kind]!.needsFlag).toBe(s.flag);
      expect(FIXTURES[s.vigil!]?.secret?.flag).toBe(s.flag);
      expect(placed(s.vigil!)).toEqual([expect.objectContaining(s.trigger)]);
      expect.soft(open(s.trigger.x, s.trigger.y), `${s.id} trigger`).toBe(true);
      if (s.skill) expect(FIXTURES[s.vigil!]?.secret?.need?.skill).toBe(s.skill);
    }
  });

  it('ask what the region doc asks', () => {
    const vigil = (id: string) => FIXTURES[`fixture.sec_${id}_vigil`]!.secret;
    expect(vigil('gd_lone_door')).toMatchObject({
      need: { skill: 'skill.deciphering', points: 60 },
    });
    expect(vigil('gd_glass_shrine')).toMatchObject({
      need: { skill: 'skill.enchanting', points: 55 },
    });
    expect(vigil('gd_glasses_tune')).toMatchObject({
      need: { skill: 'skill.performance', points: 60 },
    });
    expect(vigil('gd_storm_chair')).toMatchObject({ weather: 'sandstorm', still: 1800 });
    // The middle of the day, which runs from minute 4 to 34.
    expect(vigil('gd_sundial')!.minutes).toEqual([17, 21]);
    expect(FIXTURES['fixture.sec_gd_potter_door']!.shown).toEqual({
      item: 'item.mirage_stew',
      minQ: 1,
    });
  });

  it("shut the potter's back yard by its one door alone", () => {
    const rooms = [
      [GD_POTTER_YARD_AT, GD_POTTER_YARD.door, GD_POTTER_YARD.chest, 'fixture.sec_gd_potter_door'],
    ] as const;
    for (const [at, door, chest, kind] of rooms) {
      const gap = { x: at.x + door.x, y: at.y + door.y };
      expect(placed(kind), kind).toEqual([expect.objectContaining(gap)]);
      // Flood from the chest, with the door shut: it never gets far.
      const seen = new Set<string>([`${gap.x},${gap.y}`]);
      const todo = [{ x: at.x + chest.x, y: at.y + chest.y }];
      while (todo.length > 0) {
        const p = todo.pop()!;
        const k = `${p.x},${p.y}`;
        if (seen.has(k) || !open(p.x, p.y)) continue;
        seen.add(k);
        expect(seen.size, `${kind} leaks`).toBeLessThan(60);
        todo.push(
          { x: p.x + 1, y: p.y },
          { x: p.x - 1, y: p.y },
          { x: p.x, y: p.y + 1 },
          { x: p.x, y: p.y - 1 },
        );
      }
      expect(open(gap.x, gap.y) && open(gap.x, gap.y + 1), `${kind} has a way up to it`).toBe(true);
    }
  });
});

describe('Glass Desert lore fragment slots (POW-M9-07 part B)', () => {
  it('are the eighteen of the region doc, GD-F01 to GD-F18', () => {
    expect(GD_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 18 }, (_v, i) => `gd_f${String(i + 1).padStart(2, '0')}`),
    );
    expect(GD_FRAGMENT_SLOTS.filter((f) => f.pending)).toEqual([]);
  });

  it('put each open slot on open ground as exactly one marker', () => {
    for (const f of GD_FRAGMENT_SLOTS) {
      if (!f.at) {
        expect(placed(fragmentMarker(f.id)), f.id).toHaveLength(1);
        continue;
      }
      const outside = placed(fragmentMarker(f.id));
      expect(outside, f.id).toEqual([expect.objectContaining(f.at)]);
      expect.soft(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
    }
    for (const f of GD_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Glass Desert discoverables', () => {
  it('list only land chunks that hold none yet, and the bake is clean', () => {
    expect(validateRegion(GLASS_DESERT, files)).toEqual([]);
  });
});
