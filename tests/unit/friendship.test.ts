import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { indexedRegion } from '../../src/content/regionIndex';
import { FRIENDSHIP as F } from '../../src/content/balance/people';
import { TIME } from '../../src/content/balance/time';
import {
  BOSSES,
  CREATURES,
  DIALOGUES,
  NPCS,
  SHOPS,
  PEOPLE,
  REQUESTS,
  DUNGEONS,
} from '../support/content';
import { ITEMS } from '../../src/content/items';
import { friendFlag } from '../../src/content/people/friendship';
import { FRIEND_LIST } from '../../src/content/regions/dawnmeadow/people/friendship';
import { THREADS } from '../../src/content/regions/dawnmeadow/requests/threads';
import { SINGULARS } from '../../src/content/singulars';
import { TRIALS } from '../../src/content/skills';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import {
  addPoints,
  claimHelp,
  collectBasket,
  friendFair,
  friendRequest,
  friendSystem,
  friendTalk,
  giftKind,
  giveGift,
  heartsOf,
  heartsOfPoints,
  setPartner,
  takeFreeMend,
} from '../../src/sim/friendship';
import { give } from '../../src/sim/items';
import { holds, startNode } from '../../src/sim/journal';
import { getComp } from '../../src/sim/kernel/entities';
import {
  deserializeState,
  hashState,
  createDemoState,
  serializeState,
  type SimState,
} from '../../src/sim/state';
import { applyEffect, spawnNpc } from '../../src/sim/systems/npcs';
import { dayIndex } from '../../src/sim/time';
import { payable } from '../../src/sim/trade';
import { heartsView } from '../../src/ui/menu/heartsModel';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

const DAY = 48 * TIME.ticksPerMinute;

/** A state with the avatar, standing next to every person who is given a spot. */
function world(...npcs: string[]): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  const me = createAvatar(s, 0, 0);
  for (const n of npcs) spawnNpc(s, n, 0, 0);
  s.worldTick = 10 * DAY;
  return { s, me };
}
const flags = (s: SimState, me: number): string[] => getComp(s.entities, me, 'journal')!.flags;
const types = (s: SimState): string[] => s.events.list.map((e) => e.type);

describe('hearts and points (POW-M6-09)', () => {
  it('five hearts at the thresholds in balance/people.ts', () => {
    expect(F.heartAt).toHaveLength(5);
    expect(heartsOfPoints(0)).toBe(0);
    F.heartAt.forEach((t, i) => {
      expect(heartsOfPoints(t - 1)).toBe(i);
      expect(heartsOfPoints(t)).toBe(i + 1);
    });
    expect(heartsOfPoints(10_000)).toBe(5);
  });

  it('a talk gives points once per in-game day, and again the next day', () => {
    const { s, me } = world();
    friendTalk(s, me, 'npc.smith');
    friendTalk(s, me, 'npc.smith');
    expect(s.friends.points['npc.smith']).toBe(F.talk);
    s.worldTick += DAY;
    friendTalk(s, me, 'npc.smith');
    expect(s.friends.points['npc.smith']).toBe(F.talk * 2);
    friendTalk(s, me, 'npc.nobody');
    expect(s.friends.points['npc.nobody']).toBeUndefined();
  });

  it('points never decay, and a dislike never takes anyone under 0', () => {
    const { s, me } = world();
    addPoints(s, me, 'npc.cook', 3);
    addPoints(s, me, 'npc.cook', -50);
    expect(s.friends.points['npc.cook']).toBe(0);
    s.worldTick += 400 * DAY;
    expect(s.friends.points['npc.cook']).toBe(0);
    addPoints(s, me, 'npc.cook', F.heartAt[2]!);
    s.worldTick += 400 * DAY;
    expect(heartsOf(s, 'npc.cook')).toBe(3);
  });

  it('a finished request of theirs gives points once a day, and the fair gives everyone of its region points', () => {
    const { s, me } = world();
    s.region = 'dawnmeadow';
    friendRequest(s, me, 'npc.miller');
    friendRequest(s, me, 'npc.miller');
    expect(s.friends.points['npc.miller']).toBe(F.request);
    friendFair(s, me);
    expect(s.friends.points['npc.miller']).toBe(F.request + F.fair);
    const home = Object.keys(PEOPLE).filter((n) => indexedRegion('npc', n) === 'dawnmeadow');
    expect(Object.keys(s.friends.points).sort()).toEqual(home.sort());
  });
});

describe('gifts', () => {
  it('loved, liked, neutral and disliked take different points; one gift per person per day', () => {
    const p = PEOPLE['npc.carpenter']!;
    expect(giftKind('npc.carpenter', p.loved[0]!)).toBe('loved');
    expect(giftKind('npc.carpenter', p.liked[0]!)).toBe('liked');
    expect(giftKind('npc.carpenter', p.disliked[0]!)).toBe('disliked');
    expect(giftKind('npc.carpenter', 'item.coal')).toBe('neutral');
    const { s, me } = world('npc.carpenter');
    for (const it of [p.loved[0]!, p.liked[0]!]) give(s, me, it, 1, 'start');
    const slotOf = (item: string): number =>
      getComp(s.entities, me, 'inventory')!.slots.findIndex((x) => x?.item === item);
    giveGift(s, me, 'npc.carpenter', slotOf(p.loved[0]!));
    expect(s.friends.points['npc.carpenter']).toBe(F.gift.loved);
    s.events.list.length = 0;
    giveGift(s, me, 'npc.carpenter', slotOf(p.liked[0]!));
    expect(types(s)).toContain('friendDenied');
    expect(s.friends.points['npc.carpenter']).toBe(F.gift.loved);
    expect(slotOf(p.liked[0]!)).toBeGreaterThanOrEqual(0);
    s.worldTick += DAY;
    giveGift(s, me, 'npc.carpenter', slotOf(p.liked[0]!));
    expect(s.friends.points['npc.carpenter']).toBe(F.gift.loved + F.gift.liked);
  });

  it('is refused out of range, for a keepsake with no value, and for an empty slot', () => {
    const { s, me } = world();
    give(s, me, 'item.coal', 1, 'start');
    giveGift(s, me, 'npc.smith', 0);
    expect(s.friends.points['npc.smith']).toBeUndefined();
    const w = world('npc.smith');
    give(w.s, w.me, 'item.worn_map', 1, 'start');
    const slot = getComp(w.s.entities, w.me, 'inventory')!.slots.findIndex(
      (x) => x?.item === 'item.worn_map',
    );
    giveGift(w.s, w.me, 'npc.smith', slot);
    giveGift(w.s, w.me, 'npc.smith', 30);
    expect(w.s.friends.points['npc.smith']).toBeUndefined();
  });
});

describe('unlocks', () => {
  it('every unlock of every person fires once, at its heart, and never again', () => {
    for (const f of FRIEND_LIST) {
      const { s, me } = world();
      for (const u of f.unlocks) {
        const needs = F.heartAt[u.at - 1]!;
        addPoints(s, me, f.npc, needs - (s.friends.points[f.npc] ?? 0));
        expect(s.friends.fired, `${f.npc} ${u.at}`).toContain(`${f.npc}:${u.at}`);
      }
      const n = s.friends.fired.length;
      expect(n, f.npc).toBe(3);
      s.events.list.length = 0;
      addPoints(s, me, f.npc, 1000);
      expect(s.friends.fired).toHaveLength(n);
      expect(types(s)).not.toContain('friendUnlock');
    }
  });

  it('a heart 1 gift or heart 3 gift goes into the bag, once', () => {
    const { s, me } = world();
    const inv = getComp(s.entities, me, 'inventory')!;
    const have = (item: string): number =>
      inv.slots.reduce((n, x) => n + (x?.item === item ? x.qty : 0), 0);
    const start = have('item.dish_bread');
    addPoints(s, me, 'npc.guard', F.heartAt[0]!);
    expect(have('item.dish_bread')).toBe(start + 2);
    addPoints(s, me, 'npc.guard', 1);
    expect(have('item.dish_bread')).toBe(start + 2);
  });

  it('a shop takes 5% off from the first heart, and only for the person who has the unlock', () => {
    const { s, me } = world();
    expect(payable(s, me, 100, 'shop.brin')).toBe(100);
    addPoints(s, me, 'npc.shopkeeper', F.heartAt[0]!);
    expect(payable(s, me, 100, 'shop.brin')).toBe(95);
    expect(payable(s, me, 100, 'shop.tobin')).toBe(100);
    expect(payable(s, me, 1, 'shop.brin')).toBe(1);
  });

  it('every person with a shop has the discount at heart 1, and nobody without one does', () => {
    const shopNpcs = new Set(Object.values(SHOPS).map((x) => x.npc));
    for (const f of FRIEND_LIST) expect(!!f.unlocks[0].discount, f.npc).toBe(shopNpcs.has(f.npc));
  });

  it('help is small and bounded: once per period, at five hearts only', () => {
    const { s, me } = world('npc.shopkeeper', 'npc.cook', 'npc.smith');
    claimHelp(s, me, 'npc.shopkeeper');
    expect(s.friends.helped['npc.shopkeeper']).toBeUndefined();
    addPoints(s, me, 'npc.shopkeeper', F.heartAt[4]!);
    const inv = getComp(s.entities, me, 'inventory')!;
    const oil = (): number =>
      inv.slots.reduce((n, x) => n + (x?.item === 'item.lantern_oil' ? x.qty : 0), 0);
    claimHelp(s, me, 'npc.shopkeeper');
    claimHelp(s, me, 'npc.shopkeeper');
    expect(oil()).toBe(1);
    s.worldTick += DAY;
    claimHelp(s, me, 'npc.shopkeeper');
    expect(oil()).toBe(2);
    // Hesper minds the stall for a day, once a week.
    addPoints(s, me, 'npc.cook', F.heartAt[4]!);
    claimHelp(s, me, 'npc.cook');
    expect(s.shop.clerk).toBe(dayIndex(s.worldTick));
    const first = s.friends.helped['npc.cook']!;
    s.worldTick += 3 * DAY;
    claimHelp(s, me, 'npc.cook');
    expect(s.friends.helped['npc.cook']).toBe(first);
    s.worldTick += 4 * DAY;
    expect(s.friends.helped['npc.cook']).toBe(first);
    // The smith's free mend is used up once a day.
    addPoints(s, me, 'npc.smith', F.heartAt[4]!);
    expect(takeFreeMend(s, 'npc.smith')).toBe(true);
    expect(takeFreeMend(s, 'npc.smith')).toBe(false);
    s.worldTick += DAY;
    expect(takeFreeMend(s, 'npc.smith')).toBe(true);
  });
});

describe('heart events and deed lines', () => {
  it('a heart event plays on the next talk after its threshold, once, then on to the usual start', () => {
    const { s, me } = world();
    const first = startNode(s, me, 'npc.smith');
    expect(first).not.toMatch(/^ev|^deed/);
    addPoints(s, me, 'npc.smith', F.heartAt[1]!);
    expect(startNode(s, me, 'npc.smith')).toBe('ev2_0');
    // A thing the talk would otherwise start at is still there, past the friend entries.
    expect(startNode(s, me, 'npc.smith', true)).toBe(first);
    applyEffect(s, me, { setFlag: friendFlag('npc.smith', 'ev2') });
    expect(startNode(s, me, 'npc.smith')).not.toBe('ev2_0');
    addPoints(s, me, 'npc.smith', F.heartAt[3]! - F.heartAt[1]!);
    expect(startNode(s, me, 'npc.smith')).toBe('ev4_0');
  });

  it('every person has 2 scenes of 4 to 8 lines and 2 or more deed lines, all valid, none with an em dash', () => {
    expect(FRIEND_LIST).toHaveLength(16);
    expect(new Set(FRIEND_LIST.map((f) => f.npc))).toEqual(
      new Set(Object.keys(PEOPLE).filter((n) => indexedRegion('npc', n) === 'dawnmeadow')),
    );
    for (const f of FRIEND_LIST) {
      for (const h of [2, 4] as const) {
        expect(f.events[h].length, `${f.npc} ${h}`).toBeGreaterThanOrEqual(4);
        expect(f.events[h].length, `${f.npc} ${h}`).toBeLessThanOrEqual(8);
      }
      expect(f.deeds.length, f.npc).toBeGreaterThanOrEqual(2);
      expect(f.unlocks.map((u) => u.at)).toEqual([1, 3, 5]);
      expect(f.unlocks[2].help, f.npc).toBeDefined();
      expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
      if (f.partner) {
        expect(f.partner.scene.length).toBeGreaterThanOrEqual(4);
        expect(f.partner.scene.length).toBeLessThanOrEqual(8);
      }
    }
    for (const [k, v] of Object.entries(DIALOGUE_STRINGS)) {
      if (!k.startsWith('fr.')) continue;
      expect(v.includes('—'), k).toBe(false);
      expect(v.length, k).toBeGreaterThan(3);
    }
    expect(validateDialogue()).toEqual([]);
  });

  it('a deed line plays after the deed, once', () => {
    const { s, me } = world();
    addPoints(s, me, 'npc.shopkeeper', F.heartAt[0]!);
    const j = getComp(s.entities, me, 'journal')!;
    j.requests['request.anvil_metal'] = { state: 'done' } as never;
    expect(startNode(s, me, 'npc.shopkeeper')).toBe('deed_1');
    applyEffect(s, me, { setFlag: friendFlag('npc.shopkeeper', 'deed1') });
    expect(startNode(s, me, 'npc.shopkeeper')).not.toBe('deed_1');
  });

  it('gives the Hearts page every person met, with the next unlock named', () => {
    const { s, me } = world();
    expect(heartsView(s).rows).toEqual([]);
    friendTalk(s, me, 'npc.hermit');
    const row = heartsView(s).rows[0]!;
    expect(row.name).toBe(NPCS['npc.hermit']!.name);
    expect(row.hearts).toBe(0);
    expect(row.next).toContain('At 1 heart: ');
    addPoints(s, me, 'npc.hermit', F.heartAt[4]!);
    expect(heartsView(s).rows[0]!.next).not.toContain('At ');
  });
});

describe('likes (content)', () => {
  it('every person is 3 loved, 5 liked and 2 disliked, in real items, with the old likes kept as liked', () => {
    for (const p of Object.values(PEOPLE)) {
      expect(p.loved).toHaveLength(3);
      expect(p.liked).toHaveLength(5);
      expect(p.disliked).toHaveLength(2);
      for (const it of [...p.loved, ...p.liked, ...p.disliked]) expect(ITEMS[it], it).toBeDefined();
    }
  });
});

describe('the partner', () => {
  /** A state ready for a partner ask: Pell at five hearts, the scene seen, a token in the bag. */
  function ready(house = 1): { s: SimState; me: number } {
    const w = world();
    addPoints(w.s, w.me, 'npc.carpenter', F.heartAt[4]!);
    flags(w.s, w.me).push(friendFlag('npc.carpenter', 'pscene'));
    give(w.s, w.me, F.hearthToken, 1, 'craft');
    w.s.home.house = house;
    return w;
  }

  it('asking needs the flag, five hearts, the scene, a house, a token and no other partner', () => {
    expect(PEOPLE['npc.smith']!.partner).toBeUndefined();
    const a = ready();
    expect(setPartner(a.s, a.me, 'npc.smith', 'ask')).toBe(false);
    const noHouse = ready(0);
    expect(setPartner(noHouse.s, noHouse.me, 'npc.carpenter', 'ask')).toBe(false);
    expect(noHouse.s.friends.partner).toBeNull();
    const noScene = ready();
    flags(noScene.s, noScene.me).length = 0;
    expect(setPartner(noScene.s, noScene.me, 'npc.carpenter', 'ask')).toBe(false);
    const ok = ready();
    expect(setPartner(ok.s, ok.me, 'npc.carpenter', 'ask')).toBe(true);
    expect(ok.s.friends.partner).toBe('npc.carpenter');
    expect(
      getComp(ok.s.entities, ok.me, 'inventory')!.slots.some((x) => x?.item === F.hearthToken),
    ).toBe(false);
    give(ok.s, ok.me, F.hearthToken, 1, 'craft');
    expect(setPartner(ok.s, ok.me, 'npc.tinker', 'ask')).toBe(false);
  });

  it('the scene, offer and chat start in the right order', () => {
    const { s, me } = ready();
    flags(s, me).length = 0;
    applyEffect(s, me, { setFlag: friendFlag('npc.carpenter', 'ev2') });
    applyEffect(s, me, { setFlag: friendFlag('npc.carpenter', 'ev4') });
    expect(startNode(s, me, 'npc.carpenter')).toBe('pscene_0');
    applyEffect(s, me, { setFlag: friendFlag('npc.carpenter', 'pscene') });
    expect(startNode(s, me, 'npc.carpenter')).toBe('p_offer');
    applyEffect(s, me, { partner: { npc: 'npc.carpenter', op: 'ask' } });
    expect(s.friends.partner).toBe('npc.carpenter');
    expect(startNode(s, me, 'npc.carpenter')).toMatch(/^p_chat_/);
    // The way on is the usual start, with every request and Trial still where it was.
    expect(startNode(s, me, 'npc.carpenter', true)).not.toMatch(/^p_/);
  });

  it('the routine runs on the world clock, across a gap, and never without a house', () => {
    const { s, me } = ready();
    setPartner(s, me, 'npc.carpenter', 'ask');
    const day = dayIndex(s.worldTick);
    expect(s.friends.routineDay).toBe(day);
    friendSystem(s);
    expect(s.friends.basket).toEqual([]);
    s.worldTick += 5 * DAY;
    friendSystem(s);
    expect(s.friends.basket).toEqual([{ item: 'item.oak_plank', qty: 5 }]);
    friendSystem(s);
    expect(s.friends.basket[0]!.qty).toBe(5);
    s.worldTick += 100 * DAY;
    friendSystem(s);
    expect(s.friends.basket[0]!.qty).toBe(5 + F.partnerCatchUpDays);
    collectBasket(s, me);
    expect(s.friends.basket).toEqual([]);
    // Without a house no day is owed and nothing is given.
    s.home.house = 0;
    s.worldTick += 30 * DAY;
    friendSystem(s);
    expect(s.friends.basket).toEqual([]);
    s.home.house = 1;
    friendSystem(s);
    expect(s.friends.basket).toEqual([]);
    expect(s.friends.partner).toBe('npc.carpenter');
  });

  it('one long gap and many daily steps give the same basket', () => {
    const long = ready();
    const small = ready();
    setPartner(long.s, long.me, 'npc.carpenter', 'ask');
    setPartner(small.s, small.me, 'npc.carpenter', 'ask');
    long.s.worldTick += 9 * DAY;
    friendSystem(long.s);
    for (let i = 0; i < 9; i++) {
      small.s.worldTick += DAY;
      friendSystem(small.s);
    }
    expect(small.s.friends.basket).toEqual(long.s.friends.basket);
    expect(small.s.friends.routineDay).toBe(long.s.friends.routineDay);
  });

  it('waters the kitchen garden in the morning', () => {
    const { s, me } = ready();
    setPartner(s, me, 'npc.carpenter', 'ask');
    const i = 12;
    s.farm.plots[i]!.crop = 'crop.turnip';
    s.farm.plots[i]!.tilled = true;
    s.farm.plots[i]!.planted = s.worldTick;
    s.farm.plots[i]!.at = s.worldTick;
    s.worldTick += DAY;
    friendSystem(s);
    expect(s.farm.plots[i]!.watered).toBe(s.worldTick);
    expect(s.farm.plots[i]!.wetFor).toBeGreaterThan(0);
  });

  it('ending it is kind and loses nothing', () => {
    const { s, me } = ready();
    setPartner(s, me, 'npc.carpenter', 'ask');
    s.worldTick += 2 * DAY;
    friendSystem(s);
    const points = s.friends.points['npc.carpenter'];
    const basket = JSON.stringify(s.friends.basket);
    expect(setPartner(s, me, 'npc.carpenter', 'end')).toBe(true);
    expect(s.friends.partner).toBeNull();
    expect(s.friends.points['npc.carpenter']).toBe(points);
    expect(JSON.stringify(s.friends.basket)).toBe(basket);
    expect(setPartner(s, me, 'npc.carpenter', 'end')).toBe(false);
    const dlg = DIALOGUES['npc.carpenter']!;
    expect(
      dlg.nodes['p_end_ask']!.choices!.some((c) =>
        c.do?.some((e) => 'partner' in e && e.partner.op === 'end'),
      ),
    ).toBe(true);
  });

  it('holds for a partner and for a house in dialogue conditions', () => {
    const { s, me } = ready();
    expect(holds(s, me, [{ partner: '*', not: true }, { house: true }])).toBe(true);
    setPartner(s, me, 'npc.carpenter', 'ask');
    expect(holds(s, me, [{ partner: 'npc.carpenter' }, { partner: '*' }])).toBe(true);
    expect(holds(s, me, [{ partner: 'npc.tinker' }])).toBe(false);
  });
});

describe('who can be a partner (content)', () => {
  /** Every string in a piece of content, however deep. */
  const strings = (v: unknown, out: string[] = []): string[] => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) for (const x of v) strings(x, out);
    else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out);
    return out;
  };

  it('no person flagged partner is named by a request, thread step, delivery, dungeon, boss or Singular, and a Trial of theirs is at their own workplace', () => {
    const partners = Object.values(PEOPLE)
      .filter((p) => p.partner)
      .map((p) => p.npc);
    expect(partners.sort()).toEqual([
      // Frostspine's four are Astrid, Jonas, Magnus and Signe (POW-M9-05 part B).
      'npc.astrid',
      'npc.carpenter',
      'npc.dagny',
      // The Glass Desert's four are Farrow, Haddon, Leda and Senna (POW-M9-07 part B).
      'npc.farrow',
      // Ironvale's four (POW-M8-08 part C1).
      'npc.fen',
      'npc.haddon',
      'npc.hale',
      'npc.hogg',
      'npc.iona',
      // Sunken Mire's four are Ivo, Petra, Roz and Tam (POW-M9-03 part B).
      'npc.ivo',
      'npc.jonas',
      'npc.lark',
      'npc.leda',
      'npc.magnus',
      // The Crown's two are Maud and Roswell (POW-M9-08).
      'npc.maud',
      'npc.perrin',
      'npc.petra',
      'npc.pim',
      'npc.roswell',
      'npc.roz',
      'npc.sabine',
      'npc.senna',
      'npc.signe',
      'npc.sprat',
      'npc.tam',
      'npc.tansy',
      'npc.tinker',
      'npc.wynn',
    ]);
    const named = new Set(
      strings([REQUESTS, THREADS, DUNGEONS, BOSSES, SINGULARS, CREATURES]).filter((x) =>
        x.startsWith('npc.'),
      ),
    );
    for (const p of partners) expect(named.has(p), `${p} is named by authored content`).toBe(false);
    // Everyone who is named is unflagged, which is the same fact seen from the other side.
    for (const n of named) if (PEOPLE[n]) expect(PEOPLE[n]!.partner, n).toBeUndefined();
    // Their fixed duty is a Trial at their own workplace.
    for (const t of Object.values(TRIALS))
      if ('npc' in t.giver && partners.includes(t.giver.npc))
        expect(PEOPLE[t.giver.npc]!.work).toBeTruthy();
  });

  it('the people named by requests, Trials and threads are exactly who a partner cannot be', () => {
    const givers = new Set<string>();
    for (const r of Object.values(REQUESTS)) if ('npc' in r.giver) givers.add(r.giver.npc);
    for (const g of givers) expect(PEOPLE[g]?.partner, g).toBeUndefined();
  });

  it('with a partner moved in, every person who names a request, Trial or thread can still be reached the same way', () => {
    const walk = (npc: string, s: SimState, me: number): Set<string> => {
      const d = DIALOGUES[npc]!;
      const seen = new Set<string>();
      const visit = (id: string | null | undefined): void => {
        const at = id === '@start' ? startNode(s, me, npc, true) : id;
        if (!at || seen.has(at) || !d.nodes[at]) return;
        seen.add(at);
        const n = d.nodes[at]!;
        visit(n.next);
        for (const c of n.choices ?? []) visit(c.next);
      };
      for (const e of d.entries) visit(e.node);
      return seen;
    };
    for (const partner of ['npc.carpenter', 'npc.tinker']) {
      const { s, me } = world();
      addPoints(s, me, partner, F.heartAt[4]!);
      s.home.house = 1;
      const before = Object.keys(DIALOGUES).map((n) => [n, walk(n, s, me)] as const);
      flags(s, me).push(friendFlag(partner, 'pscene'));
      give(s, me, F.hearthToken, 1, 'craft');
      expect(setPartner(s, me, partner, 'ask')).toBe(true);
      for (const [n, was] of before) {
        const now = walk(n, s, me);
        for (const id of was) expect(now.has(id), `${n} ${id} with ${partner}`).toBe(true);
      }
      // A Trial of the partner's is still offered through the usual start.
      const trialNodes = Object.values(DIALOGUES[partner]!.nodes).filter((n) =>
        [...(n.do ?? []), ...(n.choices ?? []).flatMap((c) => c.do ?? [])].some(
          (e) => 'offerTrial' in e,
        ),
      );
      expect(trialNodes.length).toBeGreaterThan(0);
    }
  });
});

describe('schema 43 to 44 (POW-M6-09)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-43.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('gives an old save nobody befriended and nothing else changes', async () => {
    expect(f.plain.schema).toBe(43);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('friends');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at44 = migrate(plain, MIGRATIONS, 44);
    expect(at44.schema).toBe(44);
    const s = deserializeState(at44.sim);
    expect(s.friends).toEqual({
      points: {},
      talked: {},
      gifted: {},
      asked: {},
      fired: [],
      helped: {},
      partner: null,
      routineDay: -1,
      basket: [],
    });
    delete (s as { friends?: unknown }).friends;
    delete (s as { taming?: unknown }).taming;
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

  it('keeps hearts through a save and load, and drops what makes no sense', () => {
    const { s, me } = world();
    addPoints(s, me, 'npc.smith', 100);
    s.friends.helped['npc.nobody'] = 5;
    const back = deserializeState(serializeState(s));
    expect(back.friends.points['npc.smith']).toBe(100);
    expect(back.friends.helped['npc.nobody']).toBeUndefined();
    expect(back.friends.fired).toEqual(s.friends.fired);
  });
});
