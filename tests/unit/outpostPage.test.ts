import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bringLateText } from '../../src/content/late';
import { CARAVANS, CARAVAN_TOWNS } from '../../src/content/balance/caravans';
import { FAR_STONE } from '../../src/content/balance/unwritten';
import { HOMESTEAD as HS } from '../../src/content/balance/housing';
import { FAR_FIXTURE } from '../../src/content/world/unwritten/finds';
import { SettingsStore } from '../../src/platform/settings';
import { MapImage } from '../../src/render/mapImage';
import { shortagesOf } from '../../src/sim/automation/caravan';
import { getComp } from '../../src/sim/kernel/entities';
import type { Command } from '../../src/sim/kernel/commands';
import { give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { farChunk } from '../../src/sim/world/far';
import { outpostOfCell } from '../../src/sim/world/far/outposts';
import { caravanPage, caravanSignature, resetCaravan } from '../../src/ui/dom/caravanPage';
import { farPage, farSignature } from '../../src/ui/dom/farPage';
import { resetLand } from '../../src/ui/dom/landPage';
import { LATE_PAGES } from '../../src/ui/dom/latePages';
import { MenuSheet } from '../../src/ui/dom/menu';
import { tallyPage, tallySheet } from '../../src/ui/dom/tallyPage';
import { caravansShown } from '../../src/ui/menu/caravanModel';
import { FarBot } from '../support/farBot';
import { T0 } from '../support/saves';
import { newCrowd } from '../../src/sim/travelers/crowd';
import { TinyPage, type TinyElement } from '../support/tinyDom';

/** The outposts' part of the Unwritten's page (POW-M11-06B) and the Caravans page (POW-M11-09), tapped through. */
bringLateText();
LATE_PAGES.far = { page: farPage, signature: farSignature };
LATE_PAGES.tally = { page: tallyPage, sheet: tallySheet };
LATE_PAGES.caravans = {
  page: caravanPage,
  signature: caravanSignature,
  shown: caravansShown,
  reset: resetCaravan,
};
const o = Array.from({ length: 256 }, (_, k) => outpostOfCell((k % 16) - 8, (k >> 4) - 8))
  .flatMap((x) => x ?? [])
  .find(
    (x) =>
      !farChunk(x.cx, x.cy).objects.some(
        (p) =>
          p.kind.startsWith('spawner.') &&
          Math.max(Math.abs(p.x + x.cx * 32 - x.x), Math.abs(p.y + x.cy * 32 - x.y)) <= 6,
      ),
  )!;

let page: TinyPage;
let sent: Command[];
let bot: FarBot;
let menu: MenuSheet;

const tap = (key: string): void => {
  const b = page.body.querySelector(`[data-key="${key}"]`) as TinyElement | null;
  if (!b) throw new Error(`no ${key} on the page`);
  b.click();
  // What was sent is done, and the Menu draws what changed.
  for (const c of sent.splice(0)) bot.tick(c);
  menu.refresh();
};
const has = (key: string): boolean => page.body.querySelector(`[data-key="${key}"]`) !== null;

function open(tab: 'chronicle' | 'routines'): void {
  menu = new MenuSheet(page.body as unknown as HTMLElement, {
    read: () => ({ state: bot.s, who: bot.me, player: 'Emberly' }),
    send: (c) => sent.push(c),
    settings: new SettingsStore({ prefersReducedMotion: () => false }),
    drawIcon: () => {},
    drawAvatar: () => {},
    onLogOut: () => {},
    onDeleteCharacter: () => {},
    trust: () => ({ state: 'intact', reasons: [] }) as never,
    backup: { hasSave: () => true } as never,
    region: 'unwritten',
    map: {
      ctx: {
        ...{ region: 'unwritten', regionName: 'The Unwritten', landmarks: [], waystones: [] },
        ...{ chunks: [], grounds: {} },
      } as never,
      image: new MapImage(4, 4),
      travel: () => {},
      fill: async () => {},
    },
  });
  menu.open(tab);
}

beforeEach(() => {
  page = new TinyPage();
  sent = [];
  for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  bot = new FarBot({ x: o.x, y: o.y + 2 });
  const { s, me } = bot;
  s.crowd = newCrowd(s.seed);
  s.clock = { nowMs: T0, tzOffsetMin: 0 } as never;
  getComp(s.entities, me, 'inventory')!.slots.push(...Array.from({ length: 60 }, () => null));
  for (const i of FAR_STONE.mends) give(s, me, i.item, i.qty, 'start');
  bot.use(FAR_FIXTURE.stone);
  earnCoin(s, me, 60_000, 'seed');
});
afterEach(() => vi.unstubAllGlobals());

describe('the outposts on the page of the Unwritten', () => {
  it('claims one, builds on it, and gives it up on the second tap', () => {
    const { s, me } = bot;
    bot.wait(40);
    resetLand();
    open('chronicle');
    tap('page-far');
    expect(page.body.textContent).toContain('0 of 3 held.');
    expect(page.body.textContent).toContain('Claim it for 5000 coin');
    tap('claim');
    expect(s.homestead.claims).toHaveLength(1);
    expect(page.body.textContent).toContain('1 of 3 held.');
    expect(has('claim')).toBe(false);
    for (const [item, n] of Object.entries(HS.kinds.store.tiers[0]!.items))
      give(s, me, item, n, 'seed');
    bot.move({ x: o.cx * 32 + 6, y: o.cy * 32 + 6 });
    menu.refresh();
    tap('kind-store');
    tap('land-build');
    expect(s.homestead.claims[0]!.built.map((b) => b.kind)).toEqual(['store']);
    expect(page.body.textContent).toContain('Storehouse. Tier 1');
    const more = page.body.querySelector('[data-key="kind-store"]') as unknown as TinyElement;
    expect(more.disabled).toBe(true);
    tap('give-up');
    expect(s.homestead.claims).toHaveLength(1);
    expect(page.body.textContent).toContain('Tap again to give it up');
    tap('give-up');
    expect(s.homestead.claims).toEqual([]);
  });
});

describe('the Caravans page', () => {
  it('sends one in steps, shows it on the road, and calls it off', () => {
    const { s, me } = bot;
    resetCaravan();
    s.entities.comps.skills[me]!.points['skill.bartering'] = CARAVANS.bartering;
    s.entities.comps.journal[me]!.renown = Object.fromEntries(
      CARAVAN_TOWNS.map((t) => [t.region, CARAVANS.renown]),
    );
    s.automation.workers.push({ id: 9, kind: 'hand', name: 'Wren', level: 0, paidDay: 999 });
    s.automation.next = 10;
    const [item] = shortagesOf(s, 'whisperwood') as [string];
    s.entities.comps.storage[me]!.slots[0] = { item, qty: 3 };
    open('routines');
    tap('page-caravans');
    expect(page.body.textContent).toContain('What each town is short of');
    expect(page.body.textContent).toContain('Port Brine');
    tap('caravan-new');
    tap('caravan-end-town:dawnmeadow');
    expect(has('caravan-end-town:dawnmeadow')).toBe(false);
    tap('caravan-end-town:whisperwood');
    expect(
      (page.body.querySelector('[data-key="caravan-go"]') as unknown as { disabled: boolean })
        .disabled,
    ).toBe(true);
    tap('caravan-load-*');
    tap('caravan-go');
    bot.wait(40);
    menu.refresh();
    const [r] = s.automation.routines;
    expect(r!.trip).toMatchObject({ from: 'town:dawnmeadow', to: 'town:whisperwood', leg: 'out' });
    expect(page.body.textContent).toContain('Wren. Caravan, Hearthford to Mossgate.');
    expect(page.body.textContent).toMatch(/On the way to Mossgate, about \d+ more minutes\./);
    tap(`caravan-stop-${r!.id}`);
    expect(s.automation.routines).toEqual([]);
  });
});
