import { describe, expect, it } from 'vitest';
import { WW_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import {
  WW_CARVER_DOOR,
  WW_DUNGEON_SECRETS,
  WW_SECRET_FIXTURES,
} from '../../src/content/pois/whisperwoodSecrets';
import { WHISPERWOOD_POIS } from '../../src/content/regions/whisperwood/pois/pois';
import { WW_REGION_SECRETS } from '../../src/content/regions/whisperwood/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { DUNGEONS } from '../../src/content/world/dungeons';
import { FOG_RING_KEY_FLAG } from '../../src/content/world/dungeons/whisperwoodMinis';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { WHISPERWOOD_CLUSTERS } from '../../src/content/world/regions/whisperwood/clusters';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { WW_CARVER_PARTS, WW_POI_STAMP_AT } from '../../src/content/world/stamps/whisperwoodPois';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';

const files = bakeRegion(WHISPERWOOD, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `whisperwood/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  WHISPERWOOD.placements.filter((p) => p.kind === kind);

describe('Whisperwood points of interest (POW-M8-03C3)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(WHISPERWOOD_POIS).toHaveLength(30);
    const count = (k: string): number => WHISPERWOOD_POIS.filter((p) => p.kind === k).length;
    expect([
      count('shrine'),
      count('vista'),
      count('wreck'),
      count('hermit'),
      count('puzzle'),
      count('oddity'),
    ]).toEqual([6, 6, 4, 4, 6, 4]);
    expect(new Set(WHISPERWOOD_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of WHISPERWOOD_POIS) {
      expect(p.region).toBe('whisperwood');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(WHISPERWOOD.pois).toHaveLength(30);
  });

  it('stand each on open ground, with its stamp placed so the point is its open middle', () => {
    for (const p of WHISPERWOOD_POIS) {
      expect(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
      if (!p.stamp) continue;
      const at = WW_POI_STAMP_AT[p.stamp.id]!;
      expect({ x: p.stamp.x + at.x, y: p.stamp.y + at.y }, p.id).toEqual({ x: p.x, y: p.y });
      expect(
        WHISPERWOOD.placements.some(
          (q) => q.stamp === p.stamp!.id && q.x === p.stamp!.x && q.y === p.stamp!.y,
        ),
        p.id,
      ).toBe(true);
    }
  });
});

describe('Whisperwood secrets (POW-M8-03C3)', () => {
  it('are six in the open and four in the dungeons, a fifth or more by non-combat skills', () => {
    expect(WW_REGION_SECRETS).toHaveLength(6);
    expect(WW_DUNGEON_SECRETS).toHaveLength(4);
    expect(WHISPERWOOD.secrets).toHaveLength(10);
    expect(validateRegion(WHISPERWOOD, files).filter((e) => e.includes('secrets'))).toEqual([]);
    for (const s of WW_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each on open ground, and a vigil or a door for the ones that wake', () => {
    const supply = REGIONS.find((r) => r.id === 'whisperwood')!.supply.chests;
    for (const s of WW_REGION_SECRETS) {
      const kind = `fixture.sec_${s.id}_chest`;
      expect(FIXTURES[kind], kind).toBeDefined();
      expect(supply).toContain(kind);
      expect(placed(kind)).toEqual([expect.objectContaining(s.chest)]);
      expect(open(s.chest.x, s.chest.y), `${s.id} chest`).toBe(true);
      if (!s.trigger) continue;
      expect(FIXTURES[kind]!.needsFlag).toBe(s.flag);
      expect(FIXTURES[s.vigil!]?.type).toBe('vigil');
      expect(FIXTURES[s.vigil!]?.secret?.flag).toBe(s.flag);
      expect(placed(s.vigil!)).toEqual([expect.objectContaining(s.trigger)]);
      expect(open(s.trigger.x, s.trigger.y), `${s.id} trigger`).toBe(true);
      if (s.skill) expect(FIXTURES[s.vigil!]?.secret?.need?.skill).toBe(s.skill);
    }
  });

  it('ask the ranks of the region doc: Cartography 30, Performance 30, Athletics 25', () => {
    const need = (id: string): number | undefined =>
      WW_SECRET_FIXTURES.find((f) => f.kind === id)?.secret?.need?.points;
    expect(need('fixture.sec_ww_glade_vigil')).toBe(30);
    expect(need('fixture.sec_ww_echo_vigil')).toBe(30);
    expect(need('fixture.sec_ww_falls_vigil')).toBe(25);
  });

  it("open the Fog Ring's approach to the m12 key, or to standing there with the fog down", () => {
    expect(FIXTURES['fixture.sec_ww_fog_approach_chest']!.needsFlag).toBe(FOG_RING_KEY_FLAG);
    expect(FIXTURES['fixture.sec_ww_fog_vigil']!.secret).toMatchObject({
      flag: FOG_RING_KEY_FLAG,
      weather: 'clear',
    });
  });

  it("keep the woodcarver's workshop behind a door in his fence, his chest inside", () => {
    const carver = WHISPERWOOD_POIS.find((p) => p.id === 'poi.woodcarver')!.stamp!;
    const at = (o: { x: number; y: number }): { x: number; y: number } => ({
      x: carver.x + o.x,
      y: carver.y + o.y,
    });
    expect(WW_CARVER_DOOR).toEqual(at(WW_CARVER_PARTS.door));
    expect(WW_REGION_SECRETS.find((s) => s.id === 'ww_carver_workshop')!.chest).toEqual(
      at(WW_CARVER_PARTS.chest),
    );
    expect(placed('fixture.sec_ww_carver_door')).toEqual([expect.objectContaining(WW_CARVER_DOOR)]);
    expect(open(WW_CARVER_DOOR.x, WW_CARVER_DOOR.y)).toBe(true);
    expect(FIXTURES['fixture.sec_ww_carver_door']).toMatchObject({
      type: 'door',
      key: 'item.lute_oak',
    });
    // The door is the only way in: the tiles beside it are fence.
    expect(open(WW_CARVER_DOOR.x - 1, WW_CARVER_DOOR.y)).toBe(false);
    expect(open(WW_CARVER_DOOR.x + 1, WW_CARVER_DOOR.y)).toBe(false);
  });
});

describe('Whisperwood lore fragment slots (POW-M8-03C3)', () => {
  it('are the eighteen of the region doc, WW-F01 to WW-F18, each once', () => {
    expect(WW_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 18 }, (_v, i) => `ww_f${String(i + 1).padStart(2, '0')}`),
    );
  });

  it('put each slot on open ground, or in a room of its dungeon, as exactly one marker', () => {
    for (const f of WW_FRAGMENT_SLOTS) {
      const kind = fragmentMarker(f.id);
      const outside = placed(kind);
      const rooms = Object.values(DUNGEONS).flatMap((d) =>
        d.rooms.flatMap((r) =>
          (r.stamp.objects ?? []).filter((o) => o.kind === kind).map(() => d.id),
        ),
      );
      expect(f.pending, f.id).toBeUndefined();
      expect(outside.length + rooms.length, f.id).toBe(1);
      if (f.at) {
        expect(outside[0]).toMatchObject(f.at);
        expect(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
      } else expect(rooms[0], f.id).toBe(f.dungeon);
    }
  });

  it('leave no player-facing string: a marker has no text', () => {
    for (const f of WW_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Whisperwood discoverables (POW-M8-03C3)', () => {
  it('leave no land chunk without one, so the pending list is empty', () => {
    expect(WHISPERWOOD.pendingDiscoverables).toEqual([]);
    expect(validateRegion(WHISPERWOOD, files)).toEqual([]);
  });

  it('fill the rest with clusters of the region supply nodes, on open ground', () => {
    const supply = new Set(REGIONS.find((r) => r.id === 'whisperwood')!.supply.nodes);
    expect(WHISPERWOOD_CLUSTERS.length % 3).toBe(0);
    for (const n of WHISPERWOOD_CLUSTERS) {
      expect(supply.has(n.kind), n.kind).toBe(true);
      expect(open(n.x, n.y), `${n.kind} at ${n.x}, ${n.y}`).toBe(true);
    }
  });
});
