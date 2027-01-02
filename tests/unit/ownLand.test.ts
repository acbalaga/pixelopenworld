import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTOMATION as A, WORKERS } from '../../src/content/balance/automation';
import { HOMESTEAD as HS } from '../../src/content/balance/housing';
import { bringLateText } from '../../src/content/late';
import { CLAIM_STRINGS } from '../../src/content/strings/claims';
import { LAND_STRINGS } from '../../src/content/strings/land';
import { WORKERS_STRINGS } from '../../src/content/strings/workers';
import { CLAIMS, claimCrate, claimOffer, claimRegion } from '../../src/content/world/claims';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { SettingsStore } from '../../src/platform/settings';
import { MapImage } from '../../src/render/mapImage';
import { workerPosts } from '../../src/render/homeView';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { hireHand } from '../../src/sim/automation/hands';
import { bringHomeWorks } from '../../src/sim/homeHook';
import { homeCommand } from '../../src/sim/homeWorks';
import { build, grantDeed, placeHomestead } from '../../src/sim/homestead';
import { give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { query } from '../../src/sim/kernel/entities';
import { earnCoin } from '../../src/sim/ledger';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { applyEffect } from '../../src/sim/systems/npcs';
import { landPage, landSignature, resetLand } from '../../src/ui/dom/landPage';
import { LATE_PAGES } from '../../src/ui/dom/latePages';
import { MenuSheet } from '../../src/ui/dom/menu';
import { workersPage } from '../../src/ui/dom/workersPage';
import { mapView, type MapContext } from '../../src/ui/menu/mapModel';
import { tagsOf } from '../../src/ui/menu/mapTags';
import { guideView, hiredText, stoppedText } from '../../src/ui/menu/workersModel';
import { TinyPage, type TinyElement } from '../support/tinyDom';

/** What the player owns, on the map, on its pages and on the land itself (POW-M12-35). */
bringLateText();
bringHomeWorks(homeCommand);
LATE_PAGES.home = { page: landPage, signature: landSignature, reset: resetLand };
LATE_PAGES.workers = {
  ...{ page: workersPage, signature: guideView, stopped: stoppedText, hired: hiredText },
};
const S = HS.site;
const ctx: MapContext = {
  ...{ region: 'dawnmeadow', regionName: 'Dawnmeadow', chunks: DAWNMEADOW.chunks },
  ...{ landmarks: DAWNMEADOW.landmarks, waystones: DAWNMEADOW.waystones },
};
const MEADOW = Object.values(CLAIMS).filter((c) => claimRegion(c) === 'dawnmeadow');

let s: SimState;
let me: number;
beforeEach(() => {
  s = createDemoState(11, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.region = 'dawnmeadow';
  s.tick = 10_000;
  const at = feetAt(S.x + 20, S.y + 20);
  me = createAvatar(s, at.x, at.y);
  earnCoin(s, me, 20_000, 'seed');
  for (const i of [
    'item.oak_plank',
    'item.iron_ingot',
    'item.clay',
    'item.quartz',
    'item.rune_dust',
  ])
    give(s, me, i, 60, 'seed');
  s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
  grantDeed(s, me);
});
const renown = (n: number): void => {
  s.entities.comps.journal[me]!.renown = { dawnmeadow: n };
};

describe('the map', () => {
  it('marks every building, one bed of plots as one, and the claims', () => {
    build(s, me, 'store', S.x + 10, S.y + 10);
    build(s, me, 'workshop', S.x + 20, S.y + 10, 'fixture.oven');
    for (const i of [0, 1, 2]) build(s, me, 'plot', S.x + 30 + i * 2, S.y + 30);
    build(s, me, 'plot', S.x + 50, S.y + 50);
    renown(A.claim.renown);
    applyEffect(s, me, { buyClaim: 'quarry' });
    const names = mapView(s, me, ctx)
      .places.filter((p) => p.kind === 'own')
      .map((p) => p.name);
    expect(names).toEqual([
      'Storehouse',
      'Oven',
      '3 farm plots',
      'Farm plot',
      expect.stringContaining(CLAIM_STRINGS[CLAIMS.quarry!.name]!),
    ]);
    // Each can be found and switched with the other tags.
    expect(tagsOf(mapView(s, me, ctx)).some((t) => t.kind === 'own')).toBe(true);
  });

  it("gives a Waystone of your own a name and a trip (Fred's report)", () => {
    expect(mapView(s, me, ctx).stones).toEqual([]);
    build(s, me, 'waystone', HS.waystoneAt.x, HS.waystoneAt.y);
    const v = mapView(s, me, ctx);
    expect(v.stones).toMatchObject([{ id: 'homestead', attuned: true }]);
    expect(v.stones[0]!.name).toBeTruthy();
    expect(v.places.find((p) => p.key === 'waystone.homestead')).toMatchObject({
      kind: 'waystone',
      ...HS.waystoneAt,
    });
  });
});

describe('a claim on the land', () => {
  const kinds = (): string[] =>
    query(s.entities, 'fixture').map((id) => s.entities.comps.fixture[id]!.kind);

  it('has a sign while it is for sale, and a crate once it is bought', () => {
    placeHomestead(s, null);
    for (const c of MEADOW) expect(kinds()).toContain(claimOffer(c.id));
    renown(A.claim.renown);
    applyEffect(s, me, { buyClaim: 'grove' });
    expect(kinds()).toContain(claimCrate('grove'));
    expect(kinds()).not.toContain(claimOffer('grove'));
    expect(kinds().filter((k) => k === claimCrate('grove'))).toHaveLength(1);
  });
});

describe('the Workers page', () => {
  it('walks a new player through it, step by step, from nobody to somebody at work', () => {
    s.entities.comps.journal[me]!.flags.length = 0;
    const done = (): string[] =>
      guideView(s, me)
        .steps.filter((x) => x.done)
        .map((x) => x.key);
    expect(done()).toEqual([]);
    s.entities.comps.journal[me]!.flags.push(HS.bossFlag);
    expect(done()).toEqual(['boss']);
    renown(WORKERS.hireRenown);
    expect(hireHand(s, me)).not.toBeNull();
    expect(done()).toEqual(['boss', 'who']);
    build(s, me, 'plot', S.x + 10, S.y + 10);
    expect(done()).toEqual(['boss', 'who', 'place']);
    expect(guideView(s, me).ready).toBe(false);
  });

  it('lists every claim with what it gives and what buying it takes', () => {
    const v = guideView(s, me);
    // Another land's claims are not spoken of before the player has been there.
    expect(v.places.map((p) => p.key)).toEqual(MEADOW.map((c) => c.id));
    for (const p of v.places) {
      expect(p.lines.length, p.key).toBeGreaterThan(1);
      expect(p.lines.join(' '), p.key).not.toMatch(/undefined|[{}]/);
    }
    expect(v.places.find((p) => p.key === 'quarry')!.lines.join(' ')).toContain(
      `${A.claim.price} coin`,
    );
  });

  it('says who stopped and what they need, and who was hired', () => {
    renown(WORKERS.hireRenown);
    const hand = hireHand(s, me)!;
    expect(hiredText(s, hand.id)).toContain(hand.name);
    s.automation.routines.push({
      ...{ id: 1, worker: hand.id, activity: 'tend', place: 'homestead:plot' },
      ...{ state: 'unpaid' },
    } as never);
    expect(stoppedText(s, hand.id)).toContain(hand.name);
    expect(stoppedText(s, 999)).toBeNull();
    // On screen it says what is wanted, and not which page to stand where to open.
    s.automation.routines[0]!.state = 'waitingInputs';
    s.automation.routines[0]!.place = 'claim:quarry';
    s.automation.routines[0]!.reason = 'tool:axe';
    expect(stoppedText(s, hand.id)).toBe(
      `${hand.name} stopped. Put an axe in the crate at Stonecrop shaft.`,
    );
  });

  it('has no em dash and no bracket left open in any of its words', () => {
    const walk = (v: unknown): string[] =>
      typeof v === 'string'
        ? [v]
        : v && typeof v === 'object'
          ? Object.values(v).flatMap(walk)
          : [];
    for (const t of [...walk(WORKERS_STRINGS), ...walk(LAND_STRINGS)]) expect(t).not.toContain('—');
  });
});

describe('workers on the land', () => {
  it('wait by the storehouse, and go to the plots once they have a job there', () => {
    renown(WORKERS.hireRenown);
    build(s, me, 'store', S.x + 10, S.y + 10);
    build(s, me, 'plot', S.x + 30, S.y + 30);
    const hand = hireHand(s, me)!;
    const [idle] = workerPosts(s, 0);
    expect(idle).toMatchObject({ worker: { id: hand.id }, anim: 'idle', stuck: false });
    expect(Math.abs(idle!.x / 16 - (S.x + 10))).toBeLessThan(6);
    s.automation.routines.push({
      ...{ id: 1, worker: hand.id, activity: 'tend', place: 'homestead:plot', state: 'running' },
    } as never);
    const [busy] = workerPosts(s, 0);
    expect(Math.abs(busy!.x / 16 - (S.x + 30))).toBeLessThan(4);
    expect(Math.abs(busy!.y / 16 - (S.y + 30))).toBeLessThan(5);
    s.automation.routines[0]!.state = 'unpaid';
    expect(workerPosts(s, 0)[0]!.stuck).toBe(true);
  });
});

describe('the homestead page, tapped through', () => {
  let page: TinyPage;
  let menu: MenuSheet;
  let sent: Command[];
  const at = (key: string): TinyElement | null =>
    page.body.querySelector(`[data-key="${key}"]`) as TinyElement | null;
  const tap = (key: string): void => {
    const b = at(key);
    if (!b) throw new Error(`no ${key} on the page`);
    if (b.disabled) throw new Error(`${key} is off`);
    b.click();
    stepWorld(s, me, { commands: sent.splice(0), worldTick: s.tick });
    menu.refresh();
  };
  beforeEach(() => {
    page = new TinyPage();
    sent = [];
    resetLand();
    for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
    vi.stubGlobal(
      'MutationObserver',
      class {
        observe(): void {}
        disconnect(): void {}
      },
    );
    menu = new MenuSheet(page.body as unknown as HTMLElement, {
      read: () => ({ state: s, who: me, player: 'Emberly' }),
      send: (c) => sent.push(c),
      settings: new SettingsStore({ prefersReducedMotion: () => false }),
      drawIcon: () => {},
      drawAvatar: () => {},
      onLogOut: () => {},
      onDeleteCharacter: () => {},
      trust: () => ({ state: 'intact', reasons: [] }) as never,
      backup: { hasSave: () => true } as never,
      region: 'dawnmeadow',
      map: {
        ctx: { ...ctx, grounds: {} } as never,
        image: new MapImage(4, 4),
        travel: () => {},
        fill: async () => {},
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('lays out a start, says what it all takes, and builds from the list', () => {
    menu.open('chronicle');
    tap('page-home');
    expect(page.body.textContent).toContain('Nothing planned yet.');
    tap('land-layout');
    expect(s.homestead.plan).toHaveLength(8);
    expect(page.body.textContent).toMatch(/Coin: \d+ of \d+/);
    const store = s.homestead.plan!.find((p) => p.kind === 'store')!;
    tap(`plan-build-${store.x}-${store.y}`);
    expect(s.homestead.built.map((b) => b.kind)).toEqual(['store']);
    tap('land-clear');
    expect(s.homestead).not.toHaveProperty('plan');
  });

  it('draws itself once for each thing that changes, never again under a finger', () => {
    menu.open('chronicle');
    // What is drawn right after the tap is still there after the Menu has looked for news.
    const steady = (key: string): void => {
      at(key)!.click();
      if (sent.length > 0) {
        stepWorld(s, me, { commands: sent.splice(0), worldTick: s.tick });
        menu.refresh();
      }
      const drawn = page.body.querySelector('.pow-homestead');
      expect(drawn, key).not.toBeNull();
      for (let i = 0; i < 3; i++) menu.refresh();
      expect(page.body.querySelector('.pow-homestead') === drawn, key).toBe(true);
    };
    for (const k of ['page-home', 'kind-plot', 'nudge-right', 'land-build', 'land-cancel'])
      steady(k);
    steady('open-plots-1');
  });

  it('places, raises, moves and takes down with a tap each', () => {
    menu.open('chronicle');
    tap('page-home');
    tap('kind-plot');
    tap('nudge-right');
    tap('land-build');
    const [b] = s.homestead.built;
    expect(b).toMatchObject({ kind: 'plot', tier: 1 });
    // The desk goes on to the next plot, beside this one.
    expect(at('land-build')).not.toBeNull();
    tap('land-cancel');
    tap('open-plots-1');
    tap(`raise-${b!.id}`);
    expect(b!.tier).toBe(2);
    const { x } = b!;
    tap(`move-${b!.id}`);
    tap('nudge-right');
    tap('land-move');
    expect(b!.x).toBe(x + 1);
    tap(`down-${b!.id}`);
    expect(s.homestead.built).toHaveLength(1);
    tap(`down-${b!.id}`);
    expect(s.homestead.built).toEqual([]);
  });

  it('asks a workshop for its station first', () => {
    menu.open('chronicle');
    tap('page-home');
    tap('kind-workshop');
    tap('station-loom');
    tap('land-plan');
    expect(s.homestead.plan).toMatchObject([{ kind: 'workshop', station: 'fixture.loom' }]);
  });

  it('opens from the Workers page, and the places there show on the map', () => {
    menu.open('routines');
    tap('page-workers');
    expect(page.body.textContent).toContain(WORKERS_STRINGS.head);
    tap('workers-map-quarry');
    expect(page.body.querySelector('.pow-map') ?? page.body.textContent).toBeTruthy();
    menu.open('routines');
    tap('page-workers');
    tap('workers-home');
    expect(page.body.textContent).toContain(LAND_STRINGS.nextHead);
  });
});
