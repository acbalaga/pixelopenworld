import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FARMING as F } from '../../src/content/balance/farming';
import { HOME_KINDS, HOMESTEAD as HS, type HomeKind } from '../../src/content/balance/housing';
import { HUSBANDRY as HB } from '../../src/content/balance/husbandry';
import { TAMING as T } from '../../src/content/balance/taming';
import { DIALOGUES } from '../support/content';
import { CLAIMS } from '../../src/content/world/claims';
import { FIXTURES } from '../../src/content/world/fixtures';
import { stoneAtTile } from '../../src/content/world/waystones';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { dayStart, settlePen } from '../../src/sim/husbandry';
import { CROP_LIST } from '../../src/content/farming/crops';
import {
  DAY_TICKS,
  harvest,
  plant,
  till,
  water,
  growthNow,
  soilMaxOf,
} from '../../src/sim/farming';
import { TOTAL_PLOTS } from '../../src/sim/farmState';
import { TOTAL_PENS } from '../../src/sim/penState';
import { seasonOf } from '../../src/sim/time';
import {
  build,
  facilities,
  footprint,
  grantDeed,
  placeHomestead,
  postTiles,
  stableSlots,
  storeExtra,
  totalCoin,
  upgrade,
  whyNotBuild,
} from '../../src/sim/homestead';
import { validateCommand } from '../../src/sim/kernel/commands';
import { destroy, query } from '../../src/sim/kernel/entities';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { maxCompanions } from '../../src/sim/taming';
import { stoneOfFixture, travelTo } from '../../src/sim/systems/waystones';
import { applyEffect } from '../../src/sim/systems/npcs';
import {
  createDemoState,
  deserializeState,
  hashState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { px } from '../../src/sim/kernel/fixed';
import { Terrain } from '../../src/content/world/tileset';
import { createChunk } from '../../src/sim/world/chunk';
import { CHUNK_PX } from '../../src/sim/world/window';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { captureDelta } from '../../src/sim/world/deltas';
import { chunkKeyOfTile } from '../../src/sim/world/deltas';
import { plainFor } from '../support/saves';

/** The homestead (POW-M6-08): the deed, building, tiers, and the rules the land shares with the reeve's. */
const S = HS.site;
const NO_SOLID = { solidAt: (): number => 0 };

interface Rig {
  s: SimState;
  me: number;
}

/** A character with the Hedge Warden settled, rich enough to build anything, standing on the land. */
function rig(opts: { deed?: boolean; small?: boolean } = {}): Rig {
  const s = createDemoState(11, 0, 'slice');
  s.world = NO_SOLID;
  s.region = 'dawnmeadow';
  const me = createAvatar(s, feetAt(S.x + 10, S.y + 10).x, feetAt(S.x + 10, S.y + 10).y);
  // A big purse and bag for filling the land, or a small honest one that a save check will accept.
  earnCoin(s, me, opts.small ? 6_000 : 200_000, 'seed');
  if (!opts.small)
    s.entities.comps.inventory[me]!.slots.push(...Array.from({ length: 100 }, () => null));
  const stock = opts.small ? 40 : 200;
  for (const item of [
    'item.oak_plank',
    'item.iron_ingot',
    'item.clay',
    'item.leather',
    'item.quartz',
    'item.rune_dust',
  ])
    give(s, me, item, stock, 'seed');
  if (opts.deed !== false) {
    s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
    expect(grantDeed(s, me)).toBe(true);
  }
  return { s, me };
}

/** The next free spot on a coarse grid inside the land, for filling it. */
function spots(): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let y = S.y + 2; y < S.y + S.h - 8; y += 7)
    for (let x = S.x + 3; x < S.x + S.w - 8; x += 8) out.push({ x, y });
  return out;
}

/** Builds, saying why it could not when it cannot. */
function go(
  s: SimState,
  me: number,
  kind: string,
  x: number,
  y: number,
  station?: string,
): boolean {
  const why = whyNotBuild(s, me, kind, x, y, station);
  if (why !== null) throw new Error(`${kind} at ${x},${y}: ${why}`);
  return build(s, me, kind, x, y, station);
}

const standing = (s: SimState, kind: string): number =>
  query(s.entities, 'fixture').filter((id) => s.entities.comps.fixture[id]?.kind === kind).length;

describe('the deed', () => {
  it('is not given while the Hedge Warden is unsettled, and Edda gives it once it is', () => {
    const s = createDemoState(11, 0, 'slice');
    s.world = NO_SOLID;
    const me = createAvatar(s, 0, 0);
    expect(grantDeed(s, me)).toBe(false);
    expect(s.homestead.deed).toBe(false);
    // The choice is not offered before, and the node gives the deed after.
    // The door sits one step in, under "anything else" (POW-M7-03 made room for hands).
    const more = DIALOGUES['npc.reeve']!.nodes['more']!;
    const door = more.choices!.find((c) => c.text === 'dlg.reeve.c_deed')!;
    expect(door.if).toEqual([{ flag: HS.bossFlag }]);
    s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
    applyEffect(s, me, { deed: true });
    expect(s.homestead.deed).toBe(true);
    // A second deed changes nothing.
    expect(grantDeed(s, me)).toBe(false);
  });

  it('stands four posts on the corners of the land and a build is refused without it', () => {
    const { s, me } = rig({ deed: false });
    expect(whyNotBuild(s, me, 'plot', S.x + 5, S.y + 5)).toBe('deed');
    s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
    grantDeed(s, me);
    expect(standing(s, 'fixture.home_post')).toBe(4);
  });
});

describe('building', () => {
  it('pays the first tier in coin (a ledger sink) and materials, and stands the fixture', () => {
    const { s, me } = rig();
    const a = s.entities.comps.avatar[me]!;
    const before = a.coin;
    expect(go(s, me, 'plot', S.x + 5, S.y + 5)).toBe(true);
    const c = HS.kinds.plot.tiers[0]!;
    expect(a.coin).toBe(before - c.coin);
    expect(s.ledger.coinSpent.homestead).toBe(c.coin);
    expect(standing(s, 'fixture.home_plot_0')).toBe(1);
    expect(s.homestead.built[0]).toMatchObject({ kind: 'plot', ref: F.homestead.first, tier: 1 });
  });

  it('refuses with a reason: off the land, on another structure, solid ground, no coin, no materials', () => {
    const { s, me } = rig();
    expect(whyNotBuild(s, me, 'plot', S.x - 3, S.y + 5)).toBe('site');
    expect(whyNotBuild(s, me, 'plot', S.x + S.w - 1, S.y + 5)).toBe('site');
    expect(go(s, me, 'plot', S.x + 5, S.y + 5)).toBe(true);
    expect(whyNotBuild(s, me, 'plot', S.x + 6, S.y + 6)).toBe('blocked');
    s.world = { solidAt: (tx: number): number => (tx === S.x + 20 ? 1 : 0) };
    expect(whyNotBuild(s, me, 'plot', S.x + 19, S.y + 20)).toBe('ground');
    s.world = NO_SOLID;
    const a = s.entities.comps.avatar[me]!;
    const keep = a.coin;
    a.coin = 1;
    expect(whyNotBuild(s, me, 'plot', S.x + 30, S.y + 30)).toBe('coin');
    a.coin = keep;
    const inv = s.entities.comps.inventory[me]!;
    const held = inv.slots.map((x) => (x ? { ...x } : null));
    inv.slots.fill(null);
    expect(whyNotBuild(s, me, 'plot', S.x + 30, S.y + 30)).toBe('items');
    inv.slots.splice(0, held.length, ...held);
    expect(whyNotBuild(s, me, 'plot', S.x + 30, S.y + 30)).toBeNull();
    // Nothing is taken by a refusal.
    expect(s.homestead.built).toHaveLength(1);
  });

  it('holds every kind to its cap and fills a whole homestead', () => {
    const { s, me } = rig();
    const grid = spots();
    let i = 0;
    const at = (): { x: number; y: number } => grid[i++]!;
    for (let n = 0; n < HS.kinds.plot.max; n++) {
      const p = at();
      expect(go(s, me, 'plot', p.x, p.y), `plot ${n}`).toBe(true);
    }
    expect(whyNotBuild(s, me, 'plot', at().x, at().y)).toBe('cap');
    for (let n = 0; n < HS.kinds.pen.max; n++) {
      const p = at();
      expect(go(s, me, 'pen', p.x, p.y), `pen ${n}`).toBe(true);
    }
    expect(whyNotBuild(s, me, 'pen', at().x, at().y)).toBe('cap');
    const first = at();
    expect(go(s, me, 'workshop', first.x, first.y, 'fixture.workbench')).toBe(true);
    // The same station twice is refused, a different one is the second workshop.
    expect(whyNotBuild(s, me, 'workshop', at().x, at().y, 'fixture.workbench')).toBe('station');
    const second = at();
    expect(go(s, me, 'workshop', second.x, second.y, 'fixture.anvil')).toBe(true);
    expect(whyNotBuild(s, me, 'workshop', at().x, at().y, 'fixture.oven')).toBe('cap');
    for (const k of ['store', 'stable'] as const) {
      const p = at();
      expect(go(s, me, k, p.x, p.y), k).toBe(true);
    }
    expect(go(s, me, 'waystone', 0, 0)).toBe(true);
    // Everything fits and nothing overlaps.
    const rects = s.homestead.built.map(footprint);
    rects.forEach((a, k) =>
      rects.slice(0, k).forEach((b) => {
        expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(
          false,
        );
      }),
    );
    expect(s.homestead.built.length).toBeLessThanOrEqual(HS.maxBuilt);
    // The ledger holds exactly what the structures cost.
    expect(s.ledger.coinSpent.homestead).toBe(
      s.homestead.built.reduce((n, b) => n + totalCoin(b), 0),
    );
  });

  it('tags every structure with a facility for Routines', () => {
    const { s, me } = rig();
    const grid = spots();
    const want: Record<string, string> = {
      plot: 'plot',
      pen: 'pen',
      workshop: 'workshop',
      store: 'store',
      stable: 'stable',
    };
    for (const [i, k] of (['plot', 'pen', 'workshop', 'store', 'stable'] as const).entries())
      expect(
        build(s, me, k, grid[i]!.x, grid[i]!.y, k === 'workshop' ? 'fixture.workbench' : undefined),
      ).toBe(true);
    expect(facilities(s).map((f) => f.facility)).toEqual(Object.values(want));
    for (const k of HOME_KINDS) expect(HS.kinds[k].facility).toBeTruthy();
  });
});

describe('tiers', () => {
  it('raise a structure one tier at a time, each paying its own cost, up to three', () => {
    const { s, me } = rig();
    build(s, me, 'store', S.x + 4, S.y + 4);
    const b = s.homestead.built[0]!;
    const a = s.entities.comps.avatar[me]!;
    for (const tier of [2, 3]) {
      const before = a.coin;
      expect(upgrade(s, me, b.id)).toBe(true);
      expect(b.tier).toBe(tier);
      expect(a.coin).toBe(before - HS.kinds.store.tiers[tier - 1]!.coin);
    }
    expect(upgrade(s, me, b.id)).toBe(false);
    expect(s.ledger.coinSpent.homestead).toBe(totalCoin(b));
    for (const k of HOME_KINDS) expect(HS.kinds[k].tiers).toHaveLength(3);
  });

  it('give the storehouse slots, the stable companion slots and a plot a richer soil', () => {
    const { s, me } = rig();
    const grid = spots();
    build(s, me, 'store', grid[0]!.x, grid[0]!.y);
    build(s, me, 'stable', grid[1]!.x, grid[1]!.y);
    build(s, me, 'plot', grid[2]!.x, grid[2]!.y);
    const store = s.entities.comps.storage[me]!;
    const base = store.slots.length;
    expect(storeExtra(s)).toBe(HS.tierStoreSlots[0]);
    expect(stableSlots(s)).toBe(HS.tierStableSlots[0]);
    const ids = s.homestead.built.map((b) => b.id);
    upgrade(s, me, ids[0]!);
    upgrade(s, me, ids[1]!);
    expect(store.slots.length).toBeGreaterThan(base);
    expect(maxCompanions(s)).toBe(1 + T.stable.inn + HS.tierStableSlots[1]!);
    upgrade(s, me, ids[1]!);
    expect(maxCompanions(s)).toBe(1 + T.stable.inn + T.stable.homestead);
    // A plot's soil cap goes from 3 to 4 at its third tier.
    const plot = F.homestead.first;
    expect(soilMaxOf(plot, s)).toBe(HS.tierSoilMax[0]);
    upgrade(s, me, ids[2]!);
    upgrade(s, me, ids[2]!);
    expect(soilMaxOf(plot, s)).toBe(HS.tierSoilMax[2]);
    expect(soilMaxOf(plot, s)).toBe(F.millbrook.soilMax);
  });
});

describe('the Waystone', () => {
  it('stands on its fixed tile once built, is one of the stones the map knows, and can be travelled to', () => {
    const { s, me } = rig();
    expect(stoneAtTile('dawnmeadow', HS.waystoneAt.x, HS.waystoneAt.y)?.id).toBe('homestead');
    expect(standing(s, 'fixture.home_waystone')).toBe(0);
    expect(go(s, me, 'waystone', 1, 1)).toBe(true);
    const id = query(s.entities, 'fixture').find(
      (f) => s.entities.comps.fixture[f]?.kind === 'fixture.home_waystone',
    )!;
    expect(stoneOfFixture(s, id)).toBe('homestead');
    expect(s.homestead.built[0]).toMatchObject({ x: HS.waystoneAt.x, y: HS.waystoneAt.y });
    // Touch it, then travel back to it from elsewhere.
    s.entities.comps.journal[me]!.flags.push('x');
    s.map.waystones.push('dawnmeadow:homestead');
    const p = s.entities.comps.pos[me]!;
    p.x = feetAt(10, 10).x;
    p.y = feetAt(10, 10).y;
    s.entities.comps.avatar[me]!.coin = 1000;
    s.tick += 600;
    s.entities.comps.pools[me]!.lastCombat = -1000;
    expect(travelTo(s, me, 'homestead')).toBe(true);
  });
});

describe('plots and pens follow the reeve rules exactly', () => {
  it('a homestead plot grows a crop exactly as a leased reeve plot does, with no lease', () => {
    const { s, me } = rig();
    const reeve = 0;
    // Spring, clear weather, a hand who can plant anything of the first tier.
    let t = 0;
    while (seasonOf(t) !== 'spring') t += DAY_TICKS;
    s.worldTick = t + DAY_TICKS / 2;
    s.weatherOverride = 'clear';
    s.entities.comps.skills[me]!.points['skill.farming'] = 50;
    // A leased reeve plot beside a built homestead plot, the same crop planted the same tick.
    s.farm.plots[reeve]!.paidUntil = s.worldTick + 100 * DAY_TICKS;
    go(s, me, 'plot', S.x + 5, S.y + 5);
    const home = F.homestead.first;
    expect(s.farm.plots[home]!.paidUntil).toBeGreaterThan(s.worldTick + 1000 * DAY_TICKS);
    give(s, me, 'item.hoe', 1, 'seed');
    give(s, me, 'item.watering_can', 1, 'seed');
    const crop = CROP_LIST.find((c) => c.tier === 1 && c.seasons.includes('spring'))!;
    give(s, me, crop.seed, 4, 'seed');
    s.farm.plots[home]!.soil = s.farm.plots[reeve]!.soil;
    const inv = s.entities.comps.inventory[me]!;
    const slot = (): number => inv.slots.findIndex((x) => x?.item === crop.seed);
    for (const i of [reeve, home]) {
      expect(till(s, me, i), `till ${i}`).toBe(true);
      expect(plant(s, me, i, slot()), `plant ${i}`).toBe(true);
      expect(water(s, me, i), `water ${i}`).toBe(true);
    }
    const days = 3;
    const later = s.worldTick + days * DAY_TICKS;
    expect(growthNow(s, s.farm.plots[home]!, later)).toBe(
      growthNow(s, s.farm.plots[reeve]!, later),
    );
    s.worldTick = later + 20 * DAY_TICKS;
    for (const i of [reeve, home]) expect(harvest(s, me, i), `harvest ${i}`).toBe(true);
    expect(s.farm.plots[home]!.soil).toBe(s.farm.plots[reeve]!.soil);
  });

  it('a homestead pen settles days exactly as a leased reeve pen does', () => {
    const { s, me } = rig();
    build(s, me, 'pen', S.x + 5, S.y + 5);
    const home = HB.homestead.first;
    const hens = (): (typeof s.husbandry.pens)[number] => ({
      kind: 'animal.hen',
      animals: [
        {
          kind: 'animal.hen',
          name: 'A',
          mood: 80,
          goodDays: 0,
          progress: 0,
          fedAt: -1,
          pettedAt: -1,
          brushedAt: -1,
        },
      ],
      feed: 30,
      water: 30,
      day: 9,
      paidUntil: dayStart(40),
      cleanedAt: -1,
      ready: [],
    });
    s.husbandry.pens[0] = hens();
    const mine = hens();
    mine.paidUntil = s.husbandry.pens[home]!.paidUntil;
    s.husbandry.pens[home] = mine;
    settlePen(s, me, 0, dayStart(14));
    settlePen(s, me, home, dayStart(14));
    const a = s.husbandry.pens[0]!;
    const b = s.husbandry.pens[home]!;
    expect({ ...b, paidUntil: 0 }).toEqual({ ...a, paidUntil: 0 });
    expect(a.ready.length).toBeGreaterThan(0);
  });
});

describe('the land stays within the save and the chunks', () => {
  it('a full homestead is a few small records and adds no chunk delta', () => {
    const { s, me } = rig();
    const grid = spots();
    let i = 0;
    for (const [kind, n] of [
      ['plot', 24],
      ['pen', 4],
    ] as const)
      for (let k = 0; k < n; k++) build(s, me, kind, grid[i]!.x, grid[i++]!.y);
    for (const st of ['fixture.workbench', 'fixture.anvil'])
      build(s, me, 'workshop', grid[i]!.x, grid[i++]!.y, st);
    build(s, me, 'store', grid[i]!.x, grid[i++]!.y);
    build(s, me, 'stable', grid[i]!.x, grid[i]!.y);
    build(s, me, 'waystone', 0, 0);
    expect(s.homestead.built).toHaveLength(HS.maxBuilt);
    // The record is small next to the 500 KB save budget (tech/04): well under 2 percent of it.
    expect(JSON.stringify(s.homestead).length).toBeLessThan(8_000);
    // Every fixture a build stood is exactly as freshly placed, so folding its chunk into a delta
    // writes nothing: the save holds no per-object entry for the land.
    let checked = 0;
    for (const id of query(s.entities, 'fixture', 'pos')) {
      const f = s.entities.comps.fixture[id]!;
      if (
        !f.kind.startsWith('fixture.home_') &&
        !['fixture.workbench', 'fixture.anvil'].includes(f.kind)
      )
        continue;
      const p = s.entities.comps.pos[id]!;
      const tx = Math.floor(p.x / 256 / 16);
      const ty = Math.floor(p.y / 256 / 16) - 1;
      expect(captureDelta(s, id, 'fixture', f.kind, tx, ty), f.kind).toBeNull();
      checked++;
    }
    expect(checked).toBeGreaterThan(30);
    expect(Object.keys(s.deltas)).toEqual([]);
  });

  it('stands again with its chunk: placing a chunk once restores it, and a second time adds nothing', () => {
    const { s, me } = rig();
    go(s, me, 'plot', S.x + 5, S.y + 5);
    go(s, me, 'store', S.x + 40, S.y + 40);
    const homeIds = (): number[] =>
      query(s.entities, 'fixture').filter((id) =>
        s.entities.comps.fixture[id]?.kind.startsWith('fixture.home_'),
      );
    const before = homeIds().length;
    // Four posts and two structures, and a sign at each of the Meadow's four claims (POW-M12-35).
    const signs = Object.values(CLAIMS).filter((c) => c.region === undefined);
    expect(before).toBe(6 + signs.length);
    // The chunk goes away: everything the land stood there goes with it.
    for (const id of homeIds()) destroy(s.entities, id);
    expect(homeIds()).toHaveLength(0);
    const keys = new Set(
      [
        ...s.homestead.built,
        ...postTiles().map(({ tx, ty }) => ({ x: tx, y: ty })),
        ...signs.map(({ at: [x, y] }) => ({ x, y })),
      ].map((b) => chunkKeyOfTile(b.x, b.y)),
    );
    let added = 0;
    for (const k of keys) added += placeHomestead(s, k);
    expect(added).toBe(before);
    expect(homeIds()).toHaveLength(before);
    for (const k of keys) expect(placeHomestead(s, k)).toBe(0);
  });
});

describe('commands', () => {
  it('validates a build and an upgrade, and runs them through the sim', () => {
    expect(
      validateCommand({ type: 'homestead', op: 'build', kind: 'plot', x: 300, y: 170 }),
    ).toMatchObject({ ok: true });
    expect(
      validateCommand({ type: 'homestead', op: 'build', kind: 'plot', x: 1.5, y: 2 }),
    ).toMatchObject({
      ok: false,
    });
    expect(validateCommand({ type: 'homestead', op: 'upgrade', id: -1 })).toMatchObject({
      ok: false,
    });
    expect(validateCommand({ type: 'homestead', op: 'burn' })).toMatchObject({ ok: false });
    const { s, me } = rig();
    stepWorld(s, me, {
      commands: [{ type: 'homestead', op: 'build', kind: 'store', x: S.x + 6, y: S.y + 6 }],
      worldTick: s.tick,
    });
    expect(s.homestead.built).toHaveLength(1);
    stepWorld(s, me, {
      commands: [{ type: 'homestead', op: 'upgrade', id: s.homestead.built[0]!.id }],
      worldTick: s.tick,
    });
    expect(s.homestead.built[0]!.tier).toBe(2);
  });

  it('every fixture the homestead stands exists in the content', () => {
    for (const k of HOME_KINDS as readonly HomeKind[]) void k;
    for (const kind of [
      'fixture.home_store',
      'fixture.home_stable',
      'fixture.home_post',
      'fixture.home_waystone',
      'fixture.home_plot_0',
      'fixture.home_plot_23',
      'fixture.home_pen_0',
      'fixture.home_pen_3',
      ...HS.stations,
    ])
      expect(FIXTURES[kind], kind).toBeDefined();
  });
});

describe('the save', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-45.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('schema 45 to 46 gives an old save no deed, no structures, and nothing else changes', async () => {
    expect(f.plain.schema).toBe(45);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('homestead');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at46 = migrate(plain, MIGRATIONS, 46);
    expect(at46.schema).toBe(46);
    const s = deserializeState(at46.sim);
    expect(s.homestead).toEqual({ deed: false, next: 1, built: [], claims: [], gone: 0 });
    expect(s.farm.plots).toHaveLength(TOTAL_PLOTS);
    for (const p of s.farm.plots.slice(F.homestead.first)) expect(p.paidUntil).toBe(0);
    expect(s.husbandry.pens).toHaveLength(TOTAL_PENS);
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    s.farm.plots.length = 16;
    s.husbandry.pens.length = 2;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('a built homestead round-trips through the save and an honest one passes integrity', () => {
    const { s, me } = rig({ small: true });
    s.entities.comps.journal[me]!.renown = {};
    const grid = spots();
    build(s, me, 'plot', grid[0]!.x, grid[0]!.y);
    build(s, me, 'pen', grid[1]!.x, grid[1]!.y);
    build(s, me, 'workshop', grid[2]!.x, grid[2]!.y, 'fixture.loom');
    upgrade(s, me, s.homestead.built[0]!.id);
    const back = deserializeState(serializeState(s));
    expect(back.homestead).toEqual(s.homestead);
    expect(hashState(back)).toBe(hashState(s));
    expect(validateSave(plainFor(s)).reasons).toEqual([]);
  });

  it('a save that was edited to hold what was never paid for is caught', () => {
    const { s, me } = rig({ small: true });
    const grid = spots();
    build(s, me, 'plot', grid[0]!.x, grid[0]!.y);
    const codes = (m: (t: SimState) => void): string[] => {
      const t = deserializeState(serializeState(s));
      m(t);
      return validateSave(plainFor(t)).reasons.map((r) => r.code);
    };
    // Coin edited down, a tier added, a structure moved off the land, one overlapping another, a
    // plot leased without a structure, a structure without the deed.
    expect(codes((t) => (t.ledger.coinSpent.homestead = 1))).toContain('HOMESTEAD_UNPAID');
    expect(codes((t) => (t.homestead.built[0]!.tier = 3))).toContain('HOMESTEAD_UNPAID');
    expect(codes((t) => (t.homestead.built[0]!.x = 5))).toContain('HOMESTEAD_UNPAID');
    expect(
      codes((t) => {
        t.homestead.built.push({ ...t.homestead.built[0]!, id: 99, ref: F.homestead.first + 1 });
        t.ledger.coinSpent.homestead = t.homestead.built.reduce((n, b) => n + totalCoin(b), 0);
      }),
    ).toContain('HOMESTEAD_UNPAID');
    expect(codes((t) => (t.farm.plots[F.homestead.first + 5]!.paidUntil = 999_999))).toContain(
      'HOMESTEAD_UNPAID',
    );
    expect(codes((t) => (t.homestead.deed = false))).toContain('HOMESTEAD_UNPAID');
  });
});

describe('streaming', () => {
  it('takes the structures away with their chunk, writes no delta for them, and stands them again', () => {
    const chunks = [];
    for (let cx = 0; cx < 12; cx++)
      for (let cy = 0; cy < 8; cy++) {
        const c = createChunk(cx, cy);
        c.ground.fill(Terrain.Grass);
        chunks.push(c);
      }
    const w = new TileWorld(chunks);
    const s = createDemoState(11, 0, 'slice');
    s.world = w;
    s.region = 'dawnmeadow';
    s.stream = newStream(w, false);
    const me = createAvatar(s, px(S.x * 16 + 80), px(S.y * 16 + 80));
    earnCoin(s, me, 5_000, 'seed');
    give(s, me, 'item.oak_plank', 20, 'seed');
    s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
    stepWorld(s, me, { commands: [], worldTick: 0 });
    expect(grantDeed(s, me)).toBe(true);
    expect(go(s, me, 'plot', S.x + 5, S.y + 5)).toBe(true);
    expect(standing(s, 'fixture.home_plot_0')).toBe(1);
    const far = (): void => {
      const p = s.entities.comps.pos[me]!;
      p.x = px(CHUNK_PX * 0 + 100);
      p.y = px(100);
      stepWorld(s, me, { commands: [], worldTick: 0 });
    };
    far();
    expect(standing(s, 'fixture.home_plot_0')).toBe(0);
    expect(standing(s, 'fixture.home_post')).toBe(0);
    expect(s.deltas).toEqual({});
    const p = s.entities.comps.pos[me]!;
    p.x = px(S.x * 16 + 80);
    p.y = px(S.y * 16 + 80);
    stepWorld(s, me, { commands: [], worldTick: 0 });
    expect(standing(s, 'fixture.home_plot_0')).toBe(1);
    expect(standing(s, 'fixture.home_post')).toBe(4);
  });
});
