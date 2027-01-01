import { beforeAll, describe, expect, it } from 'vitest';
import { FAR_FOE } from '../../src/content/balance/unwritten';
import { ITEMS } from '../../src/content/items';
import { FOE_ITEMS } from '../../src/content/items/unwritten';
import { bringLateText } from '../../src/content/late';
import { findCreature } from '../../src/content/registry';
import { FAR_VENT_KIND } from '../../src/content/world/unwritten/fixtures';
import { FAR_FOES, FOE_LANDS, signLook } from '../../src/content/world/unwritten/foes';
import type { FarLand } from '../../src/content/world/unwritten/lands';
import { validateSave } from '../../src/save/integrity';
import { absent, foesIn, hearFoe, heard } from '../../src/sim/far/foes';
import { countItem, give } from '../../src/sim/items';
import { getComp, query, type EntityId } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';
import { drain } from '../../src/sim/statuses';
import { DAY_TICKS } from '../../src/sim/time';
import { farChunk } from '../../src/sim/world/far';
import { foeSpawner, lairOf } from '../../src/sim/world/far/lairs';
import { farDistance, farTier, landAt } from '../../src/sim/world/far/place';
import { farNotice } from '../../src/ui/messages/farNotice';
import { farPage, signOf } from '../../src/ui/menu/farModel';
import { FarBot } from '../support/farBot';
import { plainFor } from '../support/saves';

beforeAll(() => bringLateText());

/** Somebody a good way from a foe's den, and the foe itself. */
class Hunter extends FarBot {
  readonly events: SimEvent[] = [];
  constructor(readonly land: FarLand) {
    const l = lairOf(land, 0);
    super({ x: l.x, y: l.y });
    this.heard = (e) => void this.events.push(e);
    this.wait(5);
  }
  /** Somebody who stirs, unless they hold still on purpose. */
  still = false;
  override tick(cmd?: unknown): void {
    const f = getComp(this.s.entities, this.me, 'fighter')!;
    if (!this.still) f.still = 0;
    // One blow would end it, and this is about something else.
    f.invuln = 5;
    super.tick(cmd);
  }
  override spares(id: EntityId): boolean {
    return getComp(this.s.entities, id, 'ai')!.creature === FAR_FOES[this.land]?.creature;
  }
  get foe(): EntityId | undefined {
    return query(this.s.entities, 'ai').find(
      (id) => getComp(this.s.entities, id, 'ai')!.creature === FAR_FOES[this.land].creature,
    );
  }
  said(type: SimEvent['type']): SimEvent[] {
    return this.events.filter((e) => e.type === type);
  }
  get settled(): { n: number; day: number } | undefined {
    return this.s.far?.foes?.[this.land];
  }
  has(item: string): number {
    return countItem(getComp(this.s.entities, this.me, 'inventory')!, item);
  }
  drop(item: string): void {
    const bag = getComp(this.s.entities, this.me, 'inventory')!;
    this.tick({ type: 'drop', slot: bag.slots.findIndex((s) => s?.item === item) });
  }
}

describe('the great foes (POW-M11-08)', () => {
  it('keep to a den of their own land, where it is tier 8 or 9, and another each time', () => {
    for (const land of FOE_LANDS) {
      const all = [0, 1, 2, 3, 4, 5].map((n) => lairOf(land, n));
      for (const s of all) {
        expect(s.kind).toBe('den');
        expect(landAt(s.x, s.y)).toBe(land);
        expect([8, 9]).toContain(farTier(s.cx, s.cy));
        expect(farDistance(s.cx, s.cy)).toBeGreaterThanOrEqual(FAR_FOE.from);
      }
      expect(new Set(all.map((s) => `${s.cx},${s.cy}`)).size).toBeGreaterThanOrEqual(4);
      for (let n = 1; n < all.length; n++) expect(all[n]).not.toBe(all[n - 1]);
      expect(foeSpawner(land, 0)).not.toMatch(/\.\w+\.\w+$/);
      expect(foeSpawner(land, 1)).toMatch(/\.\w+\.\w+$/);
    }
  });

  it('have a body to fight, a piece there is one of, and things that exist to want', () => {
    for (const land of FOE_LANDS) {
      const f = FAR_FOES[land];
      expect(findCreature(f.creature)?.tier).toBe(8);
      expect(FOE_ITEMS.map((i) => i.id)).toContain(f.piece);
      if (f.past.kind === 'give') for (const i of f.past.items) expect(ITEMS[i], i).toBeDefined();
    }
  });

  it('leave signs round the den that lead to it and say two or three things', () => {
    const s = createDemoState(5, 0, 'slice');
    for (const land of FOE_LANDS) {
      const l = lairOf(land, 0);
      let n = 0;
      const said = new Set<string>();
      for (let j = -8; j <= 8; j += 2)
        for (let i = -8; i <= 8; i += 2) {
          const c = farChunk(l.cx + i, l.cy + j);
          foesIn(s, c);
          for (const o of c.objects.filter((o) => o.kind.includes(`far_sign_${land}`))) {
            const [, dir, k] = /_(\d)_(\d)$/.exec(o.kind)!;
            n++;
            said.add(k!);
            const at = { x: c.cx * 32 + o.x, y: c.cy * 32 + o.y };
            const way = Math.atan2(l.x - at.x, -(l.y - at.y));
            const off = Math.abs(way - (Number(dir) * Math.PI) / 4) % (2 * Math.PI);
            expect(Math.min(off, 2 * Math.PI - off)).toBeLessThan(Math.PI / 6);
          }
        }
      expect(n, land).toBeGreaterThan(15);
      expect(said.size).toBe(3);
      for (const k of [0, 1, 2]) expect(signOf(signLook(land, 4, k))?.lines[1]).toMatch(/south/);
    }
  });

  it('are alone in the den, and a fight settles one: it leaves its piece and is gone for a week', () => {
    const h = new Hunter('red_waste');
    const id = h.foe!;
    expect(id).toBeDefined();
    drain(h.s, id, 10_000_000, h.me, 'hazard');
    h.wait(3);
    expect(h.settled).toEqual({ n: 1, day: 0 });
    expect(h.has('item.noon_scale')).toBe(1);
    h.wait(600);
    expect(h.foe).toBeUndefined();
    const at = { ...getComp(h.s.entities, h.me, 'pos')! };
    const def = { creature: 'creature.noontide' } as Parameters<typeof absent>[1];
    expect(absent(h.s, def, at)).toBe(true);
    // A week on there is one again, and not here.
    h.s.worldTick += DAY_TICKS * FAR_FOE.days;
    const l = lairOf('red_waste', 1);
    const c = farChunk(l.cx, l.cy);
    foesIn(h.s, c);
    expect(c.objects.filter((o) => o.kind.startsWith('spawner.')).map((o) => o.kind)).toEqual([
      foeSpawner('red_waste', 1),
    ]);
  });

  it('takes five fish, one at a time, and goes', () => {
    const h = new Hunter('grey_marsh');
    give(h.s, h.me, 'item.fish_mudfish', 3, 'gather');
    give(h.s, h.me, 'item.fish_loach', 4, 'gather');
    h.drop('item.fish_mudfish');
    expect(h.said('foeTook')).toMatchObject([{ left: 2 }]);
    expect(farNotice(h.me, h.said('foeTook')[0]!)).toBe('Old Sump takes it, and wants 2 more.');
    h.drop('item.fish_loach');
    expect(h.said('foeSettled')).toMatchObject([{ how: 'past', first: true }]);
    expect(h.has('item.sump_stone')).toBe(1);
    expect(h.has('item.silver_sap')).toBeGreaterThan(0);
    h.wait(FAR_FOE.leave + 5);
    expect(h.foe).toBeUndefined();
    expect(h.settled?.n).toBe(1);
  });

  it('hears a song out, and a still hand is not seen', () => {
    const h = new Hunter('white_fells');
    heard(h.s, h.me);
    expect(h.settled?.n).toBe(1);
    const n = new Hunter('red_waste');
    expect(n.settled).toBeUndefined();
    n.still = true;
    n.wait(200);
    expect(n.said('foeSettled')).toMatchObject([{ how: 'past', land: 'red_waste' }]);
  });

  it('plays until it is tired, but not with somebody who strikes it', () => {
    const run = (struck: boolean): boolean => {
      const h = new Hunter('long_grass');
      for (let i = 0; i < 1400 && !h.settled; i++) {
        if (struck && i % 300 === 250 && h.foe) drain(h.s, h.foe, 600, h.me, 'hazard');
        h.tick();
      }
      return h.settled?.n === 1;
    };
    expect(run(false)).toBe(true);
    expect(run(true)).toBe(false);
  });

  it('wants a vent, and there is always one beside its den', () => {
    const h = new Hunter('warm_ground');
    const vent = query(h.s.entities, 'fixture')
      .filter((v) => getComp(h.s.entities, v, 'fixture')!.kind === FAR_VENT_KIND)
      .map((v) => getComp(h.s.entities, v, 'pos')!)
      .sort((a, b) => off(a) - off(b))[0]!;
    function off(p: { x: number; y: number }): number {
      const l = lairOf('warm_ground', 0);
      return Math.hypot(p.x / 4096 - l.x, p.y / 4096 - l.y);
    }
    expect(off(vent)).toBeLessThan(12);
    for (let i = 0; i < 400 && !h.settled; i++) {
      if (h.foe) Object.assign(getComp(h.s.entities, h.foe, 'pos')!, vent);
      h.tick();
    }
    expect(h.said('foeSettled')).toMatchObject([{ how: 'past' }]);
  });

  it('is heard by a Waystone that is near enough, and the page tells what is known', () => {
    const h = new Hunter('stone_wood');
    hearFoe(h.s, h.me);
    const e = h.s.events.list.find((x) => x.type === 'foeHeard')!;
    expect(farNotice(h.me, e)).toMatch(
      /^The Waystone hums\. Something great keeps about \d+ steps/,
    );
    h.wait(40);
    expect(farPage(h.s)!.foes).toMatchObject([{ name: 'Something great, in the Stone Wood' }]);
    give(h.s, h.me, 'item.moonwort', 5, 'gather');
    h.drop('item.moonwort');
    expect(farPage(h.s)!.foes).toEqual([
      {
        land: 'stone_wood',
        name: 'The Last Step',
        note: 'Settled once. It will be about again in 7 days, somewhere else.',
      },
    ]);
    expect(farPage(h.s)!.lands).toBe('1 of 6: Stone Wood.');
  });

  it('keeps a clean save, and a save with a piece from a foe never met is not', () => {
    const h = new Hunter('grey_marsh');
    give(h.s, h.me, 'item.fish_loach', 5, 'gather');
    h.drop('item.fish_loach');
    h.wait(5);
    h.s.tick = 5400;
    const back = (): typeof h.s => deserializeState(serializeState(h.s));
    const reasons = (s: typeof h.s): string[] =>
      validateSave(plainFor(s)).reasons.map((r) => `${r.code} ${r.detail}`);
    expect(reasons(back())).toEqual([]);
    const s = back();
    delete s.far!.foes;
    expect(reasons(s).join()).toMatch(/FAR_IMPLAUSIBLE item.sump_stone/);
    const t = back();
    t.far!.foes!.grey_marsh!.n = 40;
    expect(reasons(t).join()).toMatch(/foe settled 40 times/);
  });
});
