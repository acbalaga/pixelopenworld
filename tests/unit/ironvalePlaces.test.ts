import { describe, expect, it } from 'vitest';
import { IV_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import {
  IV_CANTEEN_BELLS,
  IV_DUNGEON_SECRETS,
  IV_ENGINEER_AT,
  IV_PIT_AT,
  IV_TURNTABLE,
} from '../../src/content/pois/ironvaleSecrets';
import { IRONVALE_POIS } from '../../src/content/regions/ironvale/pois/pois';
import { IV_REGION_SECRETS } from '../../src/content/regions/ironvale/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { IV_YARD } from '../../src/content/world/stamps/ironvalePois';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

/** Ironvale's points of interest, secrets and lore slots (POW-M8-08 part C2, regions/04 12 and 13). */
const files = bakeRegion(IRONVALE, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `ironvale/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  IRONVALE.placements.filter((p) => p.kind === kind);

describe('Ironvale points of interest (POW-M8-08C2)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(IRONVALE_POIS).toHaveLength(30);
    const count = (k: string): number => IRONVALE_POIS.filter((p) => p.kind === k).length;
    expect(['shrine', 'vista', 'wreck', 'hermit', 'puzzle', 'oddity'].map(count)).toEqual([
      6, 6, 4, 4, 6, 4,
    ]);
    expect(new Set(IRONVALE_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of IRONVALE_POIS) {
      expect(p.region).toBe('ironvale');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(IRONVALE.pois).toHaveLength(30);
  });

  it('stand each on open ground', () => {
    for (const p of IRONVALE_POIS)
      expect.soft(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
  });
});

describe('Ironvale secrets (POW-M8-08C2)', () => {
  it('are five in the open and four in the dungeons, a fifth or more by non-combat skills', () => {
    expect(IV_REGION_SECRETS).toHaveLength(5);
    expect(IV_DUNGEON_SECRETS).toHaveLength(4);
    expect(IRONVALE.secrets).toHaveLength(9);
    const skilled = IV_REGION_SECRETS.filter((s) => s.skill).length;
    expect(skilled * 5).toBeGreaterThan(IRONVALE.secrets!.length);
    for (const s of IV_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each, and a vigil for the ones that wake, on open ground', () => {
    const supply = REGIONS.find((r) => r.id === 'ironvale')!.supply.chests;
    for (const s of IV_REGION_SECRETS) {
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

  it('ask the ranks of the region doc', () => {
    const need = (id: string): number | undefined => FIXTURES[id]?.secret?.need?.points;
    expect(need('fixture.sec_iv_steam_organ_vigil')).toBe(30);
    expect(need('fixture.sec_iv_face_vein_vigil')).toBe(40);
    expect(FIXTURES['fixture.sec_iv_prospector_spot_vigil']?.secret?.phases).toEqual(['dawn']);
  });

  it('shut the two walled yards by their gap alone: a locked door and a gate', () => {
    for (const [at, kind] of [
      [IV_ENGINEER_AT, 'fixture.sec_iv_engineer_door'],
      [IV_PIT_AT, 'fixture.sec_iv_pit_gate'],
    ] as const) {
      const gap = { x: at.x + IV_YARD.gap.x, y: at.y + IV_YARD.gap.y };
      expect(placed(kind)).toEqual([expect.objectContaining(gap)]);
      expect.soft(open(gap.x - 1, gap.y), kind).toBe(false);
      expect.soft(open(gap.x + 1, gap.y), kind).toBe(false);
    }
    expect(FIXTURES['fixture.sec_iv_engineer_door']!.key).toBe('item.brass_fittings');
  });

  it("teach the turntable's order with the canteen's bells: the same order, and the last opens the pit", () => {
    const order = (kinds: readonly string[]): number[] =>
      kinds.map((k) => FIXTURES[k]!.bell!.order);
    expect(order(IV_TURNTABLE)).toEqual(order(IV_CANTEEN_BELLS));
    expect([...order(IV_TURNTABLE)].sort()).toEqual([1, 2, 3, 4]);
    const last = IV_TURNTABLE.find((k) => FIXTURES[k]!.bell!.order === 4)!;
    expect(FIXTURES['fixture.sec_iv_pit_gate']!.plate).toBe(last);
  });
});

describe('Ironvale lore fragment slots (POW-M8-08C2)', () => {
  it('are the eighteen of the region doc, IV-F01 to IV-F18, four waiting on their dungeons', () => {
    expect(IV_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 18 }, (_v, i) => `iv_f${String(i + 1).padStart(2, '0')}`),
    );
    expect(IV_FRAGMENT_SLOTS.filter((f) => f.pending).map((f) => f.id)).toEqual([
      'iv_f06',
      'iv_f07',
      'iv_f08',
      'iv_f09',
    ]);
  });

  it('put each open slot on open ground as exactly one marker', () => {
    for (const f of IV_FRAGMENT_SLOTS) {
      if (!f.at) continue;
      const outside = placed(fragmentMarker(f.id));
      expect(outside, f.id).toEqual([expect.objectContaining(f.at)]);
      expect.soft(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
    }
    for (const f of IV_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Ironvale discoverables', () => {
  it('list only land chunks that hold none yet, and the bake is clean', () => {
    expect(validateRegion(IRONVALE, files)).toEqual([]);
  });
});
