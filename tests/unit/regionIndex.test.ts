import { createHash } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { PLACE_NAMES } from '../../src/content/chat/names';
import { resetRegistry } from '../../src/content/registry';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { PACKS, registerBootPacks } from '../support/packs';
import {
  CREATURE_IDS,
  INDEX_BOSSES,
  INDEX_CREATURES,
  INDEX_NPCS,
  INDEX_PLACES,
  INDEX_POIS,
  INDEX_REGIONS,
  PLACE_IDS,
  indexOf,
  type IndexEntry,
} from '../../src/content/regionIndex';
import { POI_STRINGS } from '../../src/content/strings/pois';

/**
 * The region index (POW-M8-00) is kept by hand and stays in the boot bundle. These hold it to the
 * packs: every id a pack has is in the index under that pack's region, with its name and tier, and
 * the index has nothing a pack does not.
 */

// The saved orders: a Traveler's memory names a creature by its place in the list, and a
// Traveler's place is an index into the place list, so these only ever grow at the end.
const SAVED_CREATURE_ORDER = [
  'creature.meadow_hare',
  'creature.hedge_sparrow',
  'creature.moor_wisp',
  'creature.downs_ram',
  'creature.grain_rat',
  'creature.fox',
  'creature.strawman',
  'creature.burrow_mole',
  'creature.thistle_wasp',
  'creature.barrow_bones',
  'creature.reed_crab',
  'creature.marsh_leech',
  'creature.rubblet',
  'creature.crag_hawk',
  'creature.moorhound',
  'creature.thornling_scout',
  'creature.hollowhorn',
  'creature.root_grub',
  'creature.glowcap',
  'creature.boarlet',
  'creature.millrace_eel',
  'creature.foremans_engine',
  'creature.hedge_warden',
  'creature.mossling',
  'creature.spitbloom',
  'creature.bramble_boar',
  'creature.thornling',
  'creature.fogcap',
  'creature.cinderback_boar',
  'creature.training_dummy',
  'creature.old_bramblehide',
];

const SAVED_PLACE_ORDER = [
  'hearthford.square',
  'hearthford.market_street',
  'hearthford.brin_shop',
  'hearthford.smithy',
  'hearthford.carpentry',
  'hearthford.tailor',
  'hearthford.apothecary',
  'hearthford.tinker_shed',
  'hearthford.rune_house',
  'hearthford.bell_tower',
  'hearthford.guard_yard',
  'hearthford.inn',
  'millbrook.mill',
  'millbrook.farm_one',
  'millbrook.fields',
  'reedmouth.jetty',
  'reedmouth.hut',
  'stonecrop.quarry',
  'stonecrop.foreman_tent',
  'cairnmoor.well',
  'cairnmoor.shelter',
  'wayside.chapel',
  'wayside.river_camp',
  'wayside.meadow_camp',
  'stonecrop.pit',
  'hearthford.hall_lantern',
  'hearthford.hall_hearth',
  'hearthford.inn_back_room',
  'hearthford.gate_n',
  'wayside.woods_camp',
];

const tierOf = (region: string): number => INDEX_REGIONS.find((r) => r.id === region)!.tier;
const byId = (list: readonly IndexEntry[]): Map<string, IndexEntry> =>
  new Map(list.map((e) => [e.id, e]));
const readable = (id: string): string => (id.split('.').pop() ?? id).replace(/_/g, ' ');

describe('the region index', () => {
  it('names every region that has a pack, once', () => {
    const ids = INDEX_REGIONS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PACKS) expect(ids, p.region).toContain(p.region);
  });

  it('has every creature of every pack, with its region, name and tier, and nothing else', () => {
    const index = byId(INDEX_CREATURES);
    let n = 0;
    for (const p of PACKS)
      for (const c of Object.values(p.creatures.defs)) {
        n++;
        expect(index.get(c.id), c.id).toEqual({
          id: c.id,
          region: p.region,
          name: c.name,
          tier: c.tier,
        });
      }
    expect(INDEX_CREATURES.length).toBe(n);
    expect(index.size).toBe(n);
  });

  it('has every boss of every pack, named and tiered as its creature', () => {
    const index = byId(INDEX_BOSSES);
    const creatures = byId(INDEX_CREATURES);
    let n = 0;
    for (const p of PACKS)
      for (const b of Object.values(p.creatures.bosses)) {
        n++;
        const c = creatures.get(b.creature)!;
        expect(c, b.creature).toBeDefined();
        expect(index.get(b.id), b.id).toEqual({
          id: b.id,
          region: p.region,
          name: c.name,
          tier: c.tier,
        });
      }
    expect(INDEX_BOSSES.length).toBe(n);
  });

  it('has every place and POI of every pack, with its region, name and the region tier', () => {
    const places = byId(INDEX_PLACES);
    const pois = byId(INDEX_POIS);
    let np = 0;
    let nq = 0;
    for (const p of PACKS) {
      for (const id of Object.keys(p.places.defs)) {
        np++;
        expect(places.get(id), id).toEqual({
          id,
          region: p.region,
          name: PLACE_NAMES[id] ?? readable(id),
          tier: tierOf(p.region),
        });
      }
      for (const id of Object.keys(p.pois.defs)) {
        nq++;
        expect(pois.get(id), id).toEqual({
          id,
          region: p.region,
          name: POI_STRINGS[id] ?? id,
          tier: tierOf(p.region),
        });
      }
    }
    expect(INDEX_PLACES.length).toBe(np);
    expect(INDEX_POIS.length).toBe(nq);
  });

  it('keeps the saved creature and place orders, only ever appending', () => {
    expect(CREATURE_IDS.slice(0, SAVED_CREATURE_ORDER.length)).toEqual(SAVED_CREATURE_ORDER);
    expect(PLACE_IDS.slice(0, SAVED_PLACE_ORDER.length)).toEqual(SAVED_PLACE_ORDER);
    // A pack's places keep the saved order too. Places are appended to the index in the order they
    // were added, so a pack's places are its region's index entries, in index order.
    for (const p of PACKS)
      expect(Object.keys(p.places.defs), p.region).toEqual(
        PLACE_IDS.filter((id) => INDEX_PLACES.find((e) => e.id === id)!.region === p.region),
      );
  });

  it('lists a region by kind in index order', () => {
    expect(indexOf('whisperwood', 'creature').map((e) => e.id)).toEqual(
      CREATURE_IDS.filter(
        (id) => INDEX_CREATURES.find((e) => e.id === id)!.region === 'whisperwood',
      ),
    );
    expect(indexOf('whisperwood', 'creature').length).toBeGreaterThan(0);
  });

  it('has every named person of every pack, in pack order, with its region and name', () => {
    // Traveler handles keep clear of these names, so the order and the names are load-bearing.
    const fromPacks = PACKS.flatMap((p) =>
      Object.values(p.dialogue.npcs).map((n) => ({
        id: n.id,
        region: p.region,
        name: n.name,
        tier: tierOf(p.region),
      })),
    );
    expect([...INDEX_NPCS]).toEqual(fromPacks);
  });
});

describe('Traveler handles', () => {
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  // Hashes of each seed's handles, read from the index with no pack loaded. POW-M8-00A pinned
  // them; POW-M8-03C put Whisperwood's people in the index, which rerolled the handles that drew a
  // name now taken (Wynn at seed 1 slot 181, seed 42 slot 72 and seed 99991 slot 61, and xKestrelx
  // at seed 42 slot 167). POW-M8-06 part C1 put Saltreach's people and places in it, which did the
  // same to seeds 1 and 99991 (Quill, Maren, Perrin and Juno are Traveler names too). POW-M8-08 part C1
  // put Ironvale's people in it, which rerolled seeds 1 and 42 the same way. Seed 99991 held.
  // POW-M9-03 part B put Sunken Mire's people in it: Silas, Ivo and Morwen were Traveler names too, so
  // two or three handles of each seed were drawn again. POW-M9-05 part B put Frostspine's in it: Sunniva
  // and Jonas were too, so one or two handles of each seed were.
  const PART_A: Record<number, string> = {
    1: '0f23003aafbc6649942bd6595ae08483fdf73dfdac8e369c49dcd158a313e841',
    42: 'd6ceb328ce4ae7786c1112de48ee3314207b4480163ff9fad8fed3ee428e9cc7',
    99991: '9d53333c045bed4ec8e0594d3b9bca5c86398657337e211a20d9eb36e1143763',
  };

  it('are the same as before packs loaded with their region, with no pack registered', () => {
    resetRegistry();
    for (const [seed, hash] of Object.entries(PART_A)) {
      const handles = identitiesOf(Number(seed))
        .map((t) => t.handle)
        .join(',');
      expect(createHash('sha256').update(handles).digest('hex'), `seed ${seed}`).toBe(hash);
    }
  });
});
