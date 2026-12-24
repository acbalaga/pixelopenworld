import { describe, expect, it } from 'vitest';
import { SM_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import { SM_COUNTING_PLATES, SM_YARD_AT } from '../../src/content/pois/sunkenMireSecrets';
import { DIVES } from '../../src/content/world/dives';
import { DIALOGUES } from '../support/content';
import { SUNKEN_MIRE_POIS } from '../../src/content/regions/sunken_mire/pois/pois';
import { SM_REGION_SECRETS } from '../../src/content/regions/sunken_mire/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { SUNKEN_MIRE } from '../../src/content/world/regions/sunken_mire/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { SM_YARD } from '../../src/content/world/stamps/sunkenMirePois';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

/** Sunken Mire's points of interest, secrets and lore slots (POW-M9-03 part B, regions/05 12 and 13). */
const files = bakeRegion(SUNKEN_MIRE, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `sunken_mire/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  SUNKEN_MIRE.placements.filter((p) => p.kind === kind);

describe('Sunken Mire points of interest (POW-M9-03 part B)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(SUNKEN_MIRE_POIS).toHaveLength(30);
    const count = (k: string): number => SUNKEN_MIRE_POIS.filter((p) => p.kind === k).length;
    expect(['shrine', 'vista', 'wreck', 'hermit', 'puzzle', 'oddity'].map(count)).toEqual([
      6, 6, 4, 4, 6, 4,
    ]);
    expect(new Set(SUNKEN_MIRE_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of SUNKEN_MIRE_POIS) {
      expect(p.region).toBe('sunken_mire');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(SUNKEN_MIRE.pois).toHaveLength(30);
  });

  it('stand each on open ground', () => {
    for (const p of SUNKEN_MIRE_POIS)
      expect.soft(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
  });
});

describe('Sunken Mire secrets (POW-M9-03 part B)', () => {
  it('are six in the open and four in the dungeons, a fifth or more by non-combat skills', () => {
    expect(SM_REGION_SECRETS).toHaveLength(6);
    expect(SUNKEN_MIRE.secrets).toHaveLength(10);
    const skilled = SM_REGION_SECRETS.filter((s) => s.skill).length;
    expect(skilled * 5).toBeGreaterThan(SUNKEN_MIRE.secrets!.length);
    for (const s of SM_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each, and a vigil for the ones that wake, on open ground', () => {
    const supply = REGIONS.find((r) => r.id === 'sunken_mire')!.supply.chests;
    for (const s of SM_REGION_SECRETS) {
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
    expect(FIXTURES['fixture.sec_sm_frog_choir_vigil']!.secret).toMatchObject({
      need: { skill: 'skill.performance', points: 50 },
    });
    expect(FIXTURES['fixture.sec_sm_culvert_vigil']!.secret).toMatchObject({
      need: { skill: 'skill.delving', points: 50 },
    });
    expect(FIXTURES['fixture.sec_sm_dry_circle_vigil']!.secret).toMatchObject({ weather: 'storm' });
    // Morwen's book waits on her: its flag is set in her dialogue, for the folded copy.
    expect(FIXTURES['fixture.sec_sm_locked_book_chest']!.needsFlag).toBe('secret.sm_book');
    expect(DIALOGUES['npc.morwen']!.nodes['greet']!.choices).toContainEqual(
      expect.objectContaining({
        do: [{ takeItem: 'item.court_rubbing', qty: 1 }, { setFlag: 'secret.sm_book' }],
      }),
    );
  });

  it("shut the counting floor's yard by its gap alone, opened by the last of four plates", () => {
    const gap = { x: SM_YARD_AT.x + SM_YARD.gap.x, y: SM_YARD_AT.y + SM_YARD.gap.y };
    expect(placed('fixture.sec_sm_floor_gate')).toEqual([expect.objectContaining(gap)]);
    expect(open(gap.x - 1, gap.y)).toBe(false);
    expect(open(gap.x + 1, gap.y)).toBe(false);
    const order = SM_COUNTING_PLATES.map((k) => FIXTURES[k]!.bell!.order);
    expect([...order].sort()).toEqual([1, 2, 3, 4]);
    expect(FIXTURES['fixture.sec_sm_floor_gate']!.plate).toBe(SM_COUNTING_PLATES[order.indexOf(4)]);
  });

  it('keep the pocket under the town for divers: open floor with no way in on foot', () => {
    const dive = DIVES.find((d) => d.id === 'lamp_deck')!;
    const seen = new Set<string>();
    const todo = [dive.b];
    while (todo.length > 0) {
      const p = todo.pop()!;
      const k = `${p.x},${p.y}`;
      if (seen.has(k) || !open(p.x, p.y)) continue;
      seen.add(k);
      expect(seen.size, 'the pocket leaks').toBeLessThan(40);
      for (const [x, y] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const)
        todo.push({ x: p.x + x, y: p.y + y });
    }
    const chest = SM_REGION_SECRETS.find((x) => x.id === 'sm_air_pocket')!.chest;
    expect(seen.has(`${chest.x},${chest.y}`)).toBe(true);
    expect(seen.has(`${dive.a.x},${dive.a.y}`)).toBe(false);
  });
});

describe('Sunken Mire lore fragment slots (POW-M9-03 part B)', () => {
  it('are the fourteen of the region doc, SM-F01 to SM-F14', () => {
    expect(SM_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 14 }, (_v, i) => `sm_f${String(i + 1).padStart(2, '0')}`),
    );
    expect(SM_FRAGMENT_SLOTS.filter((f) => f.pending)).toEqual([]);
  });

  it('put each open slot on open ground as exactly one marker', () => {
    for (const f of SM_FRAGMENT_SLOTS) {
      if (!f.at) {
        expect(placed(fragmentMarker(f.id)), f.id).toHaveLength(1);
        continue;
      }
      const outside = placed(fragmentMarker(f.id));
      expect(outside, f.id).toEqual([expect.objectContaining(f.at)]);
      expect.soft(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
    }
    for (const f of SM_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Sunken Mire discoverables', () => {
  it('list only land chunks that hold none yet, and the bake is clean', () => {
    expect(validateRegion(SUNKEN_MIRE, files)).toEqual([]);
  });
});
