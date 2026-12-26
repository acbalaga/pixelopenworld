import { describe, expect, it } from 'vitest';
import { CR_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import { CR_COOK_YARD_AT } from '../../src/content/pois/crownSecrets';
import '../support/content';
import { CROWN_POIS } from '../../src/content/regions/crown/pois/pois';
import { CR_REGION_SECRETS } from '../../src/content/regions/crown/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { CROWN } from '../../src/content/world/regions/crown/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { CR_COOK_YARD } from '../../src/content/pois/yards';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

/** The Crown's points of interest, secrets and lore slots (POW-M9-08, regions/08 sections 12 and 13). */
const files = bakeRegion(CROWN, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `crown/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  CROWN.placements.filter((p) => p.kind === kind);

describe('Crown points of interest (POW-M9-08)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(CROWN_POIS).toHaveLength(30);
    const count = (k: string): number => CROWN_POIS.filter((p) => p.kind === k).length;
    expect(['shrine', 'vista', 'wreck', 'hermit', 'puzzle', 'oddity'].map(count)).toEqual([
      6, 6, 4, 4, 6, 4,
    ]);
    expect(new Set(CROWN_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of CROWN_POIS) {
      expect(p.region).toBe('crown');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(CROWN.pois).toHaveLength(30);
  });

  it('stand each on open ground', () => {
    for (const p of CROWN_POIS) expect.soft(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
  });
});

describe('Crown secrets (POW-M9-08)', () => {
  it('are six in the open, with four more to come in its dungeons, a fifth or more by non-combat skills', () => {
    expect(CR_REGION_SECRETS).toHaveLength(6);
    expect(CROWN.secrets).toHaveLength(6);
    const skilled = CR_REGION_SECRETS.filter((s) => s.skill).length;
    expect(skilled * 5).toBeGreaterThan(CROWN.secrets!.length);
    for (const s of CR_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each, and a vigil for the ones that wake, on open ground', () => {
    const supply = REGIONS.find((r) => r.id === 'crown')!.supply.chests;
    for (const s of CR_REGION_SECRETS) {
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
    const need = (id: string) => vigil(id)?.need;
    expect(need('cr_lone_plinth')).toEqual({ skill: 'skill.stone', points: 60 });
    expect(need('cr_empty_parade')).toEqual({ skill: 'skill.leadership', points: 60 });
    expect(need('cr_locked_kennel')).toEqual({ skill: 'skill.taming', points: 60 });
    expect(vigil('cr_weather_vanes')).toMatchObject({ weather: 'storm', still: 1800 });
    // The middle of the day, which runs from minute 4 to 34.
    expect(vigil('cr_sun_stair')!.minutes).toEqual([17, 21]);
    expect(FIXTURES['fixture.sec_cr_cook_door']!.shown).toEqual({
      item: 'item.crown_omelette',
      minQ: 1,
    });
  });

  it("shut the last cook's yard by its one door alone", () => {
    const rooms = [
      [CR_COOK_YARD_AT, CR_COOK_YARD.door, CR_COOK_YARD.chest, 'fixture.sec_cr_cook_door'],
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

describe('Crown lore fragment slots (POW-M9-08)', () => {
  it('are the eighteen of the region doc, CR-F01 to CR-F18', () => {
    expect(CR_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 18 }, (_v, i) => `cr_f${String(i + 1).padStart(2, '0')}`),
    );
    // The last four are in part B's dungeons.
    expect(CR_FRAGMENT_SLOTS.filter((f) => f.pending).map((f) => f.id)).toEqual([
      'cr_f15',
      'cr_f16',
      'cr_f17',
      'cr_f18',
    ]);
  });

  it('put each open slot on open ground as exactly one marker', () => {
    for (const f of CR_FRAGMENT_SLOTS) {
      if (!f.at) {
        expect(placed(fragmentMarker(f.id)), f.id).toHaveLength(f.pending ? 0 : 1);
        continue;
      }
      const outside = placed(fragmentMarker(f.id));
      expect(outside, f.id).toEqual([expect.objectContaining(f.at)]);
      expect.soft(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
    }
    for (const f of CR_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Crown discoverables', () => {
  it('list only land chunks that hold none yet, and the bake is clean', () => {
    expect(validateRegion(CROWN, files)).toEqual([]);
  });
});
