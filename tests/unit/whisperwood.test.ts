import { describe, expect, it } from 'vitest';
import { NODES } from '../../src/content/items/recipes';
import { CREATURES, NPCS, SPAWNERS } from '../support/content';
import { WHISPERWOOD_ROAMERS as ROAMERS } from '../../src/content/regions/whisperwood/roamers';
import { ROSTERS } from '../../src/content/world/rosters';
import { rosterSpawnerKinds } from '../../src/content/world/zoneSpawners';
import { FIXTURES } from '../../src/content/world/fixtures';
import {
  MOSSGATE_ORIGIN,
  WHISPERWOOD,
  WHISPERWOOD_ARRIVALS,
} from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { MOSSGATE_PARTS, MOSSGATE_SIZE } from '../../src/content/world/stamps/whisperwood';
import { HUB_STONES, WAYSTONES } from '../../src/content/world/waystones';
import { CHUNK_TILES, Solid, decodeChunk, type Chunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { MIN_STREET, validateRegion } from '../../tools/bake-world/validateRegion';

const files = bakeRegion(WHISPERWOOD, STAMPS);
const chunks = new Map<string, Chunk>();
for (const [name, v] of files) {
  const m = /^whisperwood\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
  if (m) chunks.set(`${m[1]},${m[2]}`, decodeChunk(v as Uint8Array));
}
/** The chunk and in-chunk index of a world tile. */
const at = (x: number, y: number): { c: Chunk; i: number } => {
  const c = chunks.get(`${Math.floor(x / CHUNK_TILES)},${Math.floor(y / CHUNK_TILES)}`);
  if (!c) throw new Error(`no chunk at ${x}, ${y}`);
  return { c, i: (y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES) };
};
const objects = [...chunks.values()].flatMap((c) =>
  c.objects.map((o) => ({
    kind: o.kind,
    x: c.cx * CHUNK_TILES + o.x,
    y: c.cy * CHUNK_TILES + o.y,
  })),
);
const where = (kind: string) => objects.filter((o) => o.kind === kind);
const inRect = (
  o: { x: number; y: number },
  r: { x: number; y: number; w: number; h: number },
): boolean => o.x >= r.x && o.x < r.x + r.w && o.y >= r.y && o.y < r.y + r.h;
const partRect = (id: string) => {
  const p = MOSSGATE_PARTS.find((x) => x.id === id);
  if (!p) throw new Error(`no part ${id}`);
  return { ...p.rect, x: MOSSGATE_ORIGIN.x + p.rect.x, y: MOSSGATE_ORIGIN.y + p.rect.y };
};

describe('the Whisperwood spec (POW-M8-02 part A)', () => {
  it('is 12 by 12 chunks, with six Waystones, no wake points and Mossgate as its hub', () => {
    // 12 rows of land and sea, and 4 under them for the dungeons' rooms (POW-M8-03 part B).
    expect(WHISPERWOOD.chunks).toEqual({ w: 12, h: 16 });
    expect(WHISPERWOOD.surfaceRows).toBe(12);
    expect(WHISPERWOOD.biomes).toHaveLength(64);
    expect(WHISPERWOOD.elevation).toHaveLength(64);
    expect(WHISPERWOOD.wakePoints).toEqual([]);
    expect(WAYSTONES.whisperwood?.map((w) => w.id)).toEqual([
      'mossgate',
      'barkhollow',
      'glimmerpool',
      'wardens_lodge',
      'eaves',
      'fog_ring',
    ]);
    expect(HUB_STONES.whisperwood).toBe('mossgate');
  });

  it('bakes the same bytes twice, one file per chunk, and passes the region checks', () => {
    const again = bakeRegion(WHISPERWOOD, STAMPS);
    expect([...again.keys()]).toEqual([...files.keys()]);
    for (const [n, v] of files) expect(again.get(n), n).toEqual(v);
    expect(chunks.size).toBe(192);
    expect(validateRegion(WHISPERWOOD, files)).toEqual([]);
  });

  it('places only objects the game knows, and each Waystone has its object', () => {
    for (const o of objects) {
      const known =
        (o.kind.startsWith('fixture.') && FIXTURES[o.kind]) ||
        (o.kind.startsWith('node.') && NODES[o.kind]) ||
        (o.kind.startsWith('spawner.') && SPAWNERS[o.kind]) ||
        // The people (POW-M8-03C).
        (o.kind.startsWith('npc.') && NPCS[o.kind]) ||
        // Empty lore fragment slots in the dungeons (POW-M8-03 part B).
        o.kind.startsWith('marker.fragment.') ||
        o.kind === 'prop.camp_pot';
      expect(known, `${o.kind} at ${o.x}, ${o.y}`).toBeTruthy();
    }
    for (const w of WAYSTONES.whisperwood ?? [])
      expect(
        where('fixture.waystone').some((o) => o.x === w.x && o.y === w.y),
        w.id,
      ).toBe(true);
  });

  it('puts each arrival point on open, dry ground inside the map', () => {
    for (const [id, p] of Object.entries(WHISPERWOOD_ARRIVALS)) {
      const { c, i } = at(p.x, p.y);
      expect(c.collision[i], id).toBe(Solid.None);
    }
  });
});

describe('Mossgate', () => {
  it('is 80 tiles square with the districts of the hub rules', () => {
    expect(MOSSGATE_SIZE).toBe(80);
    const kinds = (k: string) => MOSSGATE_PARTS.filter((p) => p.kind === k);
    expect(kinds('square').map((p) => p.id)).toEqual(['root_square']);
    expect(kinds('gate')).toHaveLength(4);
    expect(kinds('home').filter((p) => p.id.startsWith('home_'))).toHaveLength(8);
    expect(kinds('home').map((p) => p.id)).toContain('house_plot');
    expect(
      kinds('craft_row')
        .map((p) => p.id)
        .sort(),
    ).toEqual(['apothecary', 'carpentry', 'smithy', 'tailor', 'tinker_shed']);
    for (const id of ['rune_house', 'inn', 'inn_yard', 'osric_counter', 'stalls'])
      expect(partRect(id)).toBeDefined();
  });

  it('every street is at least 3 tiles wide', () => {
    for (const p of MOSSGATE_PARTS.filter((x) => x.kind === 'street'))
      expect(Math.min(p.rect.w, p.rect.h), p.id).toBeGreaterThanOrEqual(MIN_STREET);
  });

  it('keeps Root Square free of stations, beds and counters, with its Waystone there', () => {
    const sq = partRect('root_square');
    const inSquare = objects.filter((o) => inRect(o, sq)).map((o) => o.kind);
    expect(inSquare).toContain('fixture.waystone');
    for (const k of inSquare)
      expect(/anvil|workbench|loom|alchemy|tinker|bed|counter|market_terminal/.test(k), k).toBe(
        false,
      );
  });

  it('puts every station on Burl Row in front of its workshop, and the inn things in the inn yard', () => {
    const row = partRect('burl_row');
    for (const k of [
      'fixture.anvil',
      'fixture.workbench',
      'fixture.tinker_bench',
      'fixture.loom',
      'fixture.alchemy_table',
    ]) {
      const hits = where(k).filter((o) => inRect(o, row));
      expect(hits, k).toHaveLength(1);
    }
    const yard = partRect('inn_yard');
    for (const k of ['fixture.bed', 'fixture.storage', 'prop.camp_pot', 'fixture.mirror'])
      expect(
        where(k).some((o) => inRect(o, yard)),
        k,
      ).toBe(true);
  });
});

describe('Whisperwood creatures (POW-M8-03)', () => {
  const ww = Object.values(ROSTERS).filter((r) => r.id.startsWith('roster.ww_'));

  it('has eight zone rosters, each with a step and day and night lists of known creatures', () => {
    expect(ww).toHaveLength(8);
    for (const r of ww) {
      expect(r.step).toMatch(/^[abc]$/);
      expect(r.creatures.length).toBeGreaterThan(0);
      expect(r.night?.length).toBeGreaterThan(0);
      for (const c of [...r.creatures, ...(r.night ?? [])]) expect(CREATURES[c]).toBeDefined();
    }
  });

  it('has a spawner for every creature, step and time of day its rosters name', () => {
    for (const r of ww)
      for (const kind of rosterSpawnerKinds(r.id)) expect(SPAWNERS[kind]?.kind).toBe(kind);
  });

  it("gives the Nutcache Squirrel's spawners the thief rule, and no other Whisperwood spawner", () => {
    const zone = Object.values(SPAWNERS).filter((s) =>
      ww.some((r) => rosterSpawnerKinds(r.id).includes(s.kind)),
    );
    for (const s of zone)
      expect(s.steals === true).toBe(s.creature === 'creature.nutcache_squirrel');
    expect(zone.some((s) => s.steals)).toBe(true);
  });

  it('walks Greymaw round a loop it can finish in a day, starting and ending at its den', () => {
    const g = ROAMERS['creature.greymaw']!;
    expect(g.region).toBe('whisperwood');
    expect(SPAWNERS[g.spawner]?.creature).toBe('creature.greymaw');
    const first = g.stops[0]!;
    const last = g.stops[g.stops.length - 1]!;
    expect(last.leave).toBeLessThanOrEqual(48);
    for (let i = 1; i < g.stops.length; i++)
      expect(g.stops[i]!.arrive).toBeGreaterThan(g.stops[i - 1]!.leave);
    // The last stop sits next to the den, a short walk back after midnight.
    expect(Math.abs(last.x - first.x) + Math.abs(last.y - first.y)).toBeLessThanOrEqual(16);
  });
});
