import { describe, expect, it } from 'vitest';
import { SR_FRAGMENT_SLOTS, fragmentMarker } from '../../src/content/pois/fragments';
import {
  SR_CAPTAIN_AT,
  SR_DUNGEON_SECRETS,
  SR_SECRET_FIXTURES,
} from '../../src/content/pois/saltreachSecrets';
import { SALTREACH_POIS } from '../../src/content/regions/saltreach/pois/pois';
import { SR_REGION_SECRETS } from '../../src/content/regions/saltreach/pois/secrets';
import { poiTable, secretList } from '../../src/content/registry';
import { POI_STRINGS } from '../../src/content/strings/pois';
import { DUNGEONS } from '../../src/content/world/dungeons';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGIONS } from '../../src/content/world/regions';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { SR_CAPTAIN_PARTS, SR_POI_STAMP_AT } from '../../src/content/world/stamps/saltreachPois';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateRegion } from '../../tools/bake-world/validateRegion';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { dungeonSystem } from '../../src/sim/systems/dungeon';
import { lowestOfWeek } from '../../src/sim/tide';
import { weekOf } from '../../src/sim/time';

const files = bakeRegion(SALTREACH, STAMPS);
const open = (x: number, y: number): boolean => {
  const c = decodeChunk(
    files.get(
      `saltreach/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
    ) as Uint8Array,
  );
  return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
};
const placed = (kind: string): { x: number; y: number }[] =>
  SALTREACH.placements.filter((p) => p.kind === kind);

describe('Saltreach points of interest (POW-M8-06C2c)', () => {
  it('are the thirty of the region doc, by kind, each once and in the registry', () => {
    expect(SALTREACH_POIS).toHaveLength(30);
    const count = (k: string): number => SALTREACH_POIS.filter((p) => p.kind === k).length;
    expect(['shrine', 'vista', 'wreck', 'hermit', 'puzzle', 'oddity'].map(count)).toEqual([
      6, 6, 4, 4, 6, 4,
    ]);
    expect(new Set(SALTREACH_POIS.map((p) => p.id)).size).toBe(30);
    for (const p of SALTREACH_POIS) {
      expect(p.region).toBe('saltreach');
      expect(poiTable()[p.id], p.id).toBeDefined();
      expect(POI_STRINGS[p.id], p.id).toBeTruthy();
      expect(POI_STRINGS[p.id], p.id).not.toMatch(/[—–]/);
    }
    expect(SALTREACH.pois).toHaveLength(30);
  });

  it('stand each on open ground, with its stamp placed so the point is its open middle', () => {
    for (const p of SALTREACH_POIS) {
      expect(open(p.x, p.y), `${p.id} at ${p.x}, ${p.y}`).toBe(true);
      if (!p.stamp) continue;
      const at = SR_POI_STAMP_AT[p.stamp.id]!;
      expect({ x: p.stamp.x + at.x, y: p.stamp.y + at.y }, p.id).toEqual({ x: p.x, y: p.y });
    }
  });

  it('give each of the four islands at least two discoverables', () => {
    const islands = {
      twins: { x: [324, 345], y: [138, 160] },
      wreck: { x: [292, 320], y: [196, 222] },
      gannet: { x: [264, 285], y: [260, 282] },
      lampwick: { x: [200, 225], y: [232, 258] },
    };
    const things = [
      ...SALTREACH_POIS,
      ...SR_REGION_SECRETS.map((s) => ({ id: s.id, ...s.chest })),
      ...SR_FRAGMENT_SLOTS.flatMap((f) => (f.at ? [{ id: f.id, ...f.at }] : [])),
    ];
    for (const [name, r] of Object.entries(islands)) {
      const n = things.filter(
        (t) => t.x >= r.x[0]! && t.x <= r.x[1]! && t.y >= r.y[0]! && t.y <= r.y[1]!,
      ).length;
      expect(n, name).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('Saltreach secrets (POW-M8-06C2c)', () => {
  it('are six in the open and four in the dungeons, a fifth or more by non-combat skills', () => {
    expect(SR_REGION_SECRETS).toHaveLength(6);
    expect(SR_DUNGEON_SECRETS).toHaveLength(4);
    expect(SALTREACH.secrets).toHaveLength(10);
    expect(validateRegion(SALTREACH, files)).toEqual([]);
    for (const s of SR_REGION_SECRETS) expect(secretList().some((x) => x.id === s.id)).toBe(true);
  });

  it('place a chest each on open ground, and a vigil for the ones that wake', () => {
    const supply = REGIONS.find((r) => r.id === 'saltreach')!.supply.chests;
    for (const s of SR_REGION_SECRETS) {
      const kind = `fixture.sec_${s.id}_chest`;
      expect(FIXTURES[kind], kind).toBeDefined();
      expect(supply).toContain(kind);
      expect(placed(kind)).toEqual([expect.objectContaining(s.chest)]);
      if (!s.trigger) continue;
      expect(FIXTURES[kind]!.needsFlag).toBe(s.flag);
      expect(FIXTURES[s.vigil!]?.type).toBe('vigil');
      expect(FIXTURES[s.vigil!]?.secret?.flag).toBe(s.flag);
      expect(placed(s.vigil!)).toEqual([expect.objectContaining(s.trigger)]);
      expect(open(s.trigger.x, s.trigger.y), `${s.id} trigger`).toBe(true);
      if (s.skill) expect(FIXTURES[s.vigil!]?.secret?.need?.skill).toBe(s.skill);
    }
    for (const s of SR_REGION_SECRETS)
      if (s.id !== 'sr_captain_chart') expect(open(s.chest.x, s.chest.y)).toBe(true);
  });

  it('ask the ranks of the region doc', () => {
    const need = (id: string): number | undefined =>
      SR_SECRET_FIXTURES.find((f) => f.kind === id)?.secret?.need?.points;
    expect(need('fixture.sec_sr_stack_bells_vigil')).toBe(30);
    expect(need('fixture.sec_sr_twins_cove_vigil')).toBe(30);
    expect(need('fixture.sec_sr_crystal_room_vigil')).toBe(30);
    expect(need('fixture.sec_sr_old_floor_vigil')).toBe(50);
  });

  it("keep the captain's chest behind a door that a fish pie opens", () => {
    const chest = SR_REGION_SECRETS.find((s) => s.id === 'sr_captain_chart')!.chest;
    expect(chest).toEqual({
      x: SR_CAPTAIN_AT.x + SR_CAPTAIN_PARTS.chest.x,
      y: SR_CAPTAIN_AT.y + SR_CAPTAIN_PARTS.chest.y,
    });
    const door = placed('fixture.sec_sr_captain_door');
    expect(door).toEqual([
      expect.objectContaining({
        x: SR_CAPTAIN_AT.x + SR_CAPTAIN_PARTS.door.x,
        y: SR_CAPTAIN_AT.y + SR_CAPTAIN_PARTS.door.y,
      }),
    ]);
    expect(FIXTURES['fixture.sec_sr_captain_door']!.key).toBe('item.fish_pie');
    // The door is the one way in: the walls either side of it are solid.
    expect(open(door[0]!.x - 1, door[0]!.y)).toBe(false);
    expect(open(door[0]!.x + 1, door[0]!.y)).toBe(false);
  });

  it("wake the tide-gated door only at the week's lowest tide", () => {
    const s = createDemoState(11, 0, 'slice');
    s.region = 'saltreach';
    s.world = { solidAt: () => 0 };
    const f = feetAt(20, 20);
    const me = createAvatar(s, f.x, f.y);
    spawnFixture(s, 'fixture.sec_sr_tide_door_vigil', 20, 20);
    const flags = (): string[] => s.entities.comps.journal[me]!.flags;
    s.worldTick =
      lowestOfWeek(weekOf(40 * 86400)) +
      4 * 60 * 3600 +
      15 -
      ((lowestOfWeek(weekOf(40 * 86400)) + 4 * 60 * 3600 + 15) % 15);
    dungeonSystem(s);
    expect(flags()).not.toContain('secret.sr_tide_door');
    s.worldTick = lowestOfWeek(weekOf(40 * 86400)) - (lowestOfWeek(weekOf(40 * 86400)) % 15);
    dungeonSystem(s);
    expect(flags()).toContain('secret.sr_tide_door');
  });
});

describe('Saltreach lore fragment slots (POW-M8-06C2c)', () => {
  it('are the eighteen of the region doc, SR-F01 to SR-F18, each once', () => {
    expect(SR_FRAGMENT_SLOTS.map((f) => f.id)).toEqual(
      Array.from({ length: 18 }, (_v, i) => `sr_f${String(i + 1).padStart(2, '0')}`),
    );
  });

  it('put each slot on open ground, or in a room of its dungeon, as exactly one marker', () => {
    for (const f of SR_FRAGMENT_SLOTS) {
      const kind = fragmentMarker(f.id);
      const outside = placed(kind);
      const rooms = Object.values(DUNGEONS).flatMap((d) =>
        d.rooms.flatMap((r) =>
          (r.stamp.objects ?? []).filter((o) => o.kind === kind).map(() => d.id),
        ),
      );
      expect(outside.length + rooms.length, f.id).toBe(1);
      if (f.at) {
        expect(outside[0]).toMatchObject(f.at);
        expect(open(f.at.x, f.at.y), `${f.id} at ${f.at.x}, ${f.at.y}`).toBe(true);
      } else expect(rooms[0], f.id).toBe(f.dungeon);
    }
  });

  it('leave no player-facing string: a marker has no text', () => {
    for (const f of SR_FRAGMENT_SLOTS) expect(Object.keys(f)).not.toContain('text');
  });
});

describe('Saltreach discoverables', () => {
  it('list only land chunks that hold none yet, and the bake is clean', () => {
    expect(validateRegion(SALTREACH, files)).toEqual([]);
  });
});
