import { describe, expect, it } from 'vitest';
import { FS_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import { FS_CARVER_YARD_AT, FS_ICE_ROOM_AT } from '../../src/content/pois/frostspineSecrets';
import '../support/content';
import { FROSTSPINE_POIS } from '../../src/content/regions/frostspine/pois/pois';
import { FS_REGION_SECRETS } from '../../src/content/regions/frostspine/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { FROSTSPINE } from '../../src/content/world/regions/frostspine/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { FS_CARVER_YARD, FS_ICE_ROOM } from '../../src/content/world/stamps/frostspinePois';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

/** Frostspine's points of interest, secrets and lore slots (POW-M9-05 part B, regions/06 12 and 13). */
const files = bakeRegion(FROSTSPINE, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `frostspine/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  FROSTSPINE.placements.filter((p) => p.kind === kind);

describe('Frostspine points of interest (POW-M9-05 part B)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(FROSTSPINE_POIS).toHaveLength(30);
    const count = (k: string): number => FROSTSPINE_POIS.filter((p) => p.kind === k).length;
    expect(['shrine', 'vista', 'wreck', 'hermit', 'puzzle', 'oddity'].map(count)).toEqual([
      6, 6, 4, 4, 6, 4,
    ]);
    expect(new Set(FROSTSPINE_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of FROSTSPINE_POIS) {
      expect(p.region).toBe('frostspine');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(FROSTSPINE.pois).toHaveLength(30);
  });

  it('stand each on open ground', () => {
    for (const p of FROSTSPINE_POIS)
      expect.soft(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
  });
});

describe('Frostspine secrets (POW-M9-05 part B)', () => {
  it('are six in the open and four in the dungeons, a fifth or more by non-combat skills', () => {
    expect(FS_REGION_SECRETS).toHaveLength(6);
    expect(FROSTSPINE.secrets).toHaveLength(10);
    const skilled = FS_REGION_SECRETS.filter((s) => s.skill).length;
    expect(skilled * 5).toBeGreaterThan(FROSTSPINE.secrets!.length);
    for (const s of FS_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each, and a vigil for the ones that wake, on open ground', () => {
    const supply = REGIONS.find((r) => r.id === 'frostspine')!.supply.chests;
    for (const s of FS_REGION_SECRETS) {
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
    expect(vigil('fs_echo')).toMatchObject({ need: { skill: 'skill.performance', points: 50 } });
    expect(vigil('fs_last_step')).toMatchObject({ need: { skill: 'skill.athletics', points: 60 } });
    expect(vigil('fs_warm_stone')).toMatchObject({ weather: 'blizzard', still: 1800 });
    // Midday, while the sun is on the falls.
    const [from, to] = vigil('fs_falls')!.minutes!;
    expect(from).toBeGreaterThanOrEqual(4);
    expect(to).toBeLessThanOrEqual(34);
    expect(FIXTURES['fixture.sec_fs_carver_door']!.shown).toEqual({
      item: 'item.pine_carving',
      minQ: 1,
    });
  });

  it("shut the carver's back room and the room in the glacier by their one door alone", () => {
    const rooms = [
      [FS_CARVER_YARD_AT, FS_CARVER_YARD.door, FS_CARVER_YARD.chest, 'fixture.sec_fs_carver_door'],
      [FS_ICE_ROOM_AT, FS_ICE_ROOM.gap, FS_ICE_ROOM.chest, 'fixture.sec_fs_ice_gate'],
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

  it('melt the door in the glacier from the room below it, by its fire', () => {
    const fires = Object.values(FIXTURES).filter((f) => f.secret?.flag === 'secret.fs_ice_door');
    expect(fires).toHaveLength(1);
    expect(FIXTURES[fires[0]!.secret!.lit!]?.type).toBeTruthy();
    const baked = [...files].flatMap(([name, v]) =>
      /chunk-/.test(name) ? decodeChunk(v as Uint8Array).objects.map((o) => o.kind) : [],
    );
    for (const kind of [fires[0]!.kind, fires[0]!.secret!.lit!])
      expect(
        baked.filter((k) => k === kind),
        kind,
      ).toHaveLength(1);
  });
});

describe('Frostspine lore fragment slots (POW-M9-05 part B)', () => {
  it('are the twelve of the region doc, FS-F01 to FS-F12', () => {
    expect(FS_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 12 }, (_v, i) => `fs_f${String(i + 1).padStart(2, '0')}`),
    );
    expect(FS_FRAGMENT_SLOTS.filter((f) => f.pending)).toEqual([]);
  });

  it('put each open slot on open ground as exactly one marker', () => {
    for (const f of FS_FRAGMENT_SLOTS) {
      if (!f.at) {
        expect(placed(fragmentMarker(f.id)), f.id).toHaveLength(1);
        continue;
      }
      const outside = placed(fragmentMarker(f.id));
      expect(outside, f.id).toEqual([expect.objectContaining(f.at)]);
      expect.soft(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
    }
    for (const f of FS_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Frostspine discoverables', () => {
  it('list only land chunks that hold none yet, and the bake is clean', () => {
    expect(validateRegion(FROSTSPINE, files)).toEqual([]);
  });
});
