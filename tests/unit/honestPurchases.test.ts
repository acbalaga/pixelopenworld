import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { FRIENDSHIP } from '../../src/content/balance/people';
import { QUAY } from '../../src/content/balance/quay';
import { TIME } from '../../src/content/balance/time';
import { RECIPES, expand } from '../../src/content/items/recipes';
import { sellerOf } from '../../src/content/items/recipeSellers';
import { QUAY_STALL_DATA } from '../../src/content/quay/stalls';
import { registerPack, resetRegistry } from '../../src/content/registry';
import { validateSave } from '../../src/save/integrity';
import { RECIPE_COIN_MAX, purchaseRange } from '../../src/save/integrity/bounds';
import { migrate, purchaseRepair } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { breakDown } from '../../src/sim/breakdown';
import { startCraft } from '../../src/sim/crafting';
import { bestPrice, buyPrice } from '../../src/sim/economy';
import type { Command } from '../../src/sim/kernel/commands';
import { give, learnRecipe } from '../../src/sim/items';
import { earnCoin, recordCraft, spendCoin } from '../../src/sim/ledger';
import { buyAtQuay, tableOf } from '../../src/sim/quay';
import { buyRecipe, soldBy } from '../../src/sim/recipeShop';
import { deserializeState, serializeState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { dayIndex } from '../../src/sim/time';
import { buy, haggle, haggleOf, keeper, openBuy } from '../../src/sim/trade';
import { playCraft } from '../support/craftHand';
import { SHOPS } from '../support/content';
import { DAWNMEADOW_PACK, registerBootPacks } from '../support/packs';
import { honestState, plainFor, tamper, withPairSlot } from '../support/saves';

/** Whatever a player buys, at whatever price the game asked, the save stays sealed (POW-M9-26). */
const T1 = 1_700_000_000_000;
const HOURS = 40;
const save = (s: SimState): SavePlain => plainFor(s, { createdAt: T1 + (HOURS + 1) * 3_600_000 });
const found = (s: SimState): string[] =>
  validateSave(save(s)).reasons.map((r) => `${r.code} ${r.detail}`);
const codes = (p: SavePlain): string[] => validateSave(p).reasons.map((r) => r.code);

function buyer(coin = 1_000_000): { s: SimState; me: number } {
  const s = honestState();
  s.tick = HOURS * 3600 * 30;
  const me = s.entities.comps.avatar.findIndex((a) => a);
  earnCoin(s, me, coin, 'seed');
  return { s, me };
}

/** Empties the bag and the quiver, so there is always room for the next thing. */
function makeRoom(s: SimState, me: number): void {
  s.entities.comps.inventory[me]!.slots.fill(null);
  s.entities.comps.avatar[me]!.quiver?.n.fill(0);
}

afterEach(() => registerBootPacks());

describe('a purchase never flags a save', () => {
  it('starts from a sealed one', () => {
    expect(found(buyer().s)).toEqual([]);
  });

  for (const shop of Object.values(SHOPS).filter((x) => x.stock.length > 0))
    it(`everything in ${shop.id}, at the opening price and at the least there is`, () => {
      for (const least of [false, true]) {
        const { s, me } = buyer();
        spawnNpc(s, shop.npc, 20, 21);
        const k = keeper(s, shop.id)!;
        const paths = s.entities.comps.paths[me]!;
        if (least) {
          s.friends.points[shop.npc] = FRIENDSHIP.heartAt[0];
          paths.worn.push('path.haggler');
        }
        for (const { item } of shop.stock) {
          makeRoom(s, me);
          // Some of the trading wagon's goods come from one well: have them all.
          k.npc.stock[item] = 1;
          const had = s.ledger.itemsMade.shop?.[item] ?? 0;
          const coin = s.entities.comps.avatar[me]!.coin;
          if (least) {
            haggle(s, me, { shop: shop.id, step: 'start', item, dir: 'buy' });
            const h = haggleOf(s, me)!;
            h.cur = bestPrice('buy', h.open);
            haggle(s, me, { shop: shop.id, step: 'accept' });
          } else buy(s, me, { shop: shop.id, item, qty: 1 });
          expect((s.ledger.itemsMade.shop?.[item] ?? 0) - had, item).toBe(1);
          const paid = coin - s.entities.comps.avatar[me]!.coin;
          const [lo, hi] = purchaseRange(item);
          expect(paid, item).toBeGreaterThanOrEqual(lo);
          expect(paid, item).toBeLessThanOrEqual(hi);
        }
        paths.worn.length = 0;
        expect(found(s)).toEqual([]);
      }
    });

  it('everything on the quay stalls', () => {
    const { s, me } = buyer();
    const got = new Set<string>();
    for (let t = 0; dayIndex(t) < 8; t += TIME.ticksPerMinute) {
      s.worldTick = t;
      QUAY_STALL_DATA.forEach((_, stall) => {
        for (const g of tableOf(s, stall)) {
          makeRoom(s, me);
          expect(buyAtQuay(s, me, stall, g.item, g.qty), g.item).toBe(true);
          got.add(g.item);
        }
      });
    }
    QUAY_STALL_DATA.slice(0, QUAY.fishFrom).forEach((x) =>
      x.pool.forEach((i) => expect(got).toContain(i)),
    );
    expect([...got].filter((i) => i.startsWith('item.fish_')).length).toBeGreaterThan(6);
    expect(found(s)).toEqual([]);
  });

  it('one recipe, as in the playtest of Dec 27', () => {
    const r = RECIPES['recipe.sword_steel']!;
    const { s, me } = buyer();
    spawnNpc(s, sellerOf(r)!, 20, 21);
    expect(buyRecipe(s, me, sellerOf(r)!, r.id)).toBe(true);
    expect(found(s)).toEqual([]);
  });

  it('every recipe there is for sale', () => {
    const { s, me } = buyer();
    for (const npc of new Set(Object.values(RECIPES).map(sellerOf))) {
      if (!npc) continue;
      const id = spawnNpc(s, npc, 20, 21);
      for (const r of soldBy(npc))
        if (!s.entities.comps.inventory[me]!.recipes.includes(r.id))
          expect(buyRecipe(s, me, npc, r.id), r.id).toBe(true);
      s.entities.comps.pos[id]!.x += 1_000_000;
    }
    expect(s.ledger.coinSpent.recipe).toBeGreaterThan(50_000);
    expect(found(s)).toEqual([]);
  });

  it('nor does gear broken down, nor a rune set by hand with its dust', () => {
    const { s, me } = buyer();
    s.region = 'crown';
    const inv = s.entities.comps.inventory[me]!;
    for (const k of ['skill.enchanting', 'skill.tinkering'])
      s.entities.comps.skills[me]!.points[k] = 90;
    const before = new Set(codes(save(s)));
    makeRoom(s, me);
    give(s, me, 'item.sword_skysteel', 1, 'craft');
    recordCraft(s, 'recipe.sword_skysteel');
    const bench = spawnFixture(s, 'fixture.tinker_bench', 20, 21);
    s.entities.comps.avatar[me]!.facing = 4;
    expect(breakDown(s, me, 0)).toBe(true);
    s.entities.comps.pos[bench]!.x += 1_000_000;
    const rune = RECIPES['recipe.enchant_power_8']!;
    learnRecipe(s, me, rune.id);
    give(s, me, 'item.sword_skysteel', 1, 'craft');
    recordCraft(s, 'recipe.sword_skysteel');
    const units = expand(rune.ingredients);
    for (const u of units) give(s, me, u, 1, 'seed');
    spawnFixture(s, 'fixture.rune_stone', 20, 21);
    const tick = (...commands: Command[]): void => void stepWorld(s, me, { commands });
    tick({ type: 'scheme', scheme: 'classic' });
    expect(startCraft(s, me, ['item.sword_skysteel', ...units])).toBe(true);
    playCraft(s, me, tick);
    expect(inv.slots.some((x) => (x?.affixes?.length ?? 0) > 0)).toBe(true);
    expect(codes(save(s)).filter((c) => !before.has(c))).toEqual([]);
  });
});

describe('a recipe found by trying never flags a save (POW-M12-15)', () => {
  it('found at the bench, or bought after others were found, or bought and then made', () => {
    const { s, me } = buyer();
    const tick = (...commands: Command[]): void => void stepWorld(s, me, { commands });
    tick({ type: 'scheme', scheme: 'classic' });
    spawnFixture(s, 'fixture.anvil', 20, 21);
    s.entities.comps.avatar[me]!.facing = 4;
    s.region = 'crown';
    for (const k of Object.keys(s.entities.comps.skills[me]!.points))
      s.entities.comps.skills[me]!.points[k] = 90;
    const before = new Set(codes(save(s)));
    const sold = Object.values(RECIPES).filter((r) => r.station === 'fixture.anvil' && sellerOf(r));
    const make = (r: (typeof sold)[number]): void => {
      makeRoom(s, me);
      const units = expand(r.ingredients);
      for (const u of units) give(s, me, u, 1, 'seed');
      expect(startCraft(s, me, units), r.id).toBe(true);
      playCraft(s, me, tick);
      expect(s.entities.comps.inventory[me]!.recipes).toContain(r.id);
    };
    const [first, second, ...rest] = sold.filter((r) => !s.ledger.crafts[r.id]);
    for (const r of rest.slice(0, 12)) make(r);
    // A wrong mix, which leaves nothing behind to account for.
    give(s, me, 'item.berry_red', 1, 'seed');
    expect(startCraft(s, me, ['item.berry_red'])).toBe(true);
    for (const r of [first!, second!]) {
      spawnNpc(s, sellerOf(r)!, 20, 21);
      expect(buyRecipe(s, me, sellerOf(r)!, r.id)).toBe(true);
    }
    expect(codes(save(s)).filter((c) => !before.has(c))).toEqual([]);
  });
});

describe('the check on purchases still finds', () => {
  const only = (p: SavePlain): string[] => codes(p).filter((c) => c === 'PURCHASE_MISMATCH');
  /** Moves `coin` from the purse to a sink, or back when it is less than nothing. */
  const paying = (sink: 'purchase' | 'recipe', coin: number, recipe?: string): SavePlain =>
    tamper(save(buyer().s), (s, me) => {
      // Tea is for sale too: this one learned nothing yet.
      s.entities.comps.inventory[me]!.recipes = [];
      if (recipe) learnRecipe(s, me, recipe);
      if (coin > 0) spendCoin(s, me, coin, sink);
      else {
        s.ledger.coinSpent[sink] = (s.ledger.coinSpent[sink] ?? 0) + coin;
        s.entities.comps.avatar[me]!.coin -= coin;
      }
    });

  it('coin gone on recipes nobody learned, or more than the dearest costs', () => {
    expect(only(paying('recipe', 1))).toHaveLength(1);
    expect(only(paying('recipe', RECIPE_COIN_MAX, 'recipe.sword_steel'))).toEqual([]);
    expect(only(paying('recipe', RECIPE_COIN_MAX + 1, 'recipe.sword_steel'))).toHaveLength(1);
    // One known from the start was never paid for.
    const start = Object.values(RECIPES).find((r) => r.learn === 'start')!;
    expect(only(paying('recipe', 1, start.id))).toHaveLength(1);
  });

  it('goods that cost less than any price in the game, or more', () => {
    // The honest save bought one loaf.
    const [lo, hi] = purchaseRange('item.dish_bread');
    const was = buyPrice('item.dish_bread');
    expect(only(paying('purchase', lo - was))).toEqual([]);
    expect(only(paying('purchase', lo - was - 1))).toHaveLength(1);
    expect(only(paying('purchase', hi - was + 1))).toHaveLength(1);
  });

  it('has no price below what the cheapest land asks of a friend, and none above the dearest', () => {
    for (const shop of Object.values(SHOPS))
      for (const { item } of shop.stock)
        expect(purchaseRange(item)[1], item).toBeGreaterThanOrEqual(openBuy(shop.id, item));
  });
});

/**
 * Schema 71 to 72. The fixture is what the game wrote on Dec 27: a player who had been to Whisperwood
 * bought a recipe from Tobin and one of each thing at Osric's counter, and the check flagged it.
 */
describe('schema 71 to 72', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-71.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;
  const marked = (p: SavePlain, ...reasons: SavePlain['trust']['reasons']): SavePlain => ({
    ...p,
    trust: { state: 'flagged', reasons, flaggedAt: 1 },
  });
  const edit = (p: SavePlain, f: (s: SimState) => void): SavePlain => {
    const s = deserializeState(p.sim);
    f(s);
    return { ...p, sim: serializeState(s) };
  };
  const clean = { state: 'intact', reasons: [], flaggedAt: null };

  it('seals the save again, finds nothing wrong with it, and changes nothing else', () => {
    const before = old();
    expect(before.schema).toBe(71);
    expect(before.trust).toMatchObject({ state: 'flagged', reasons: ['PURCHASE_MISMATCH'] });
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    expect(up.trust).toEqual(clean);
    expect(validateSave(up).reasons).toEqual([]);
    expect(up.sim).toBe(withPairSlot(before.sim));
    expect(up.ledger).toEqual(before.ledger);
  });

  it('clears it for each thing the check got wrong, and for nothing else', () => {
    const bare = edit(old(), (s) => {
      delete s.visited;
      s.friends.points = {};
      s.ledger.coinSpent.recipe = 0;
    });
    expect(purchaseRepair(bare)).toEqual(bare.trust);
    const recipe = edit(bare, (s) => void (s.ledger.coinSpent.recipe = 60));
    expect(purchaseRepair(recipe)).toEqual(clean);
    const away = edit(bare, (s) => void (s.visited = ['whisperwood']));
    expect(purchaseRepair(away)).toEqual(clean);
    const friend = edit(bare, (s) => void (s.friends.points['npc.smith'] = FRIENDSHIP.heartAt[0]));
    expect(purchaseRepair(friend)).toEqual(clean);
  });

  it('clears a mark an earlier repair left only because this one stood beside it', () => {
    expect(purchaseRepair(marked(old(), 'MALFORMED_STATE', 'PURCHASE_MISMATCH'))).toEqual(clean);
    const other = marked(old(), 'PURCHASE_MISMATCH', 'COIN_RECONCILE');
    expect(purchaseRepair(other)).toEqual(other.trust);
    const none = marked(old(), 'COIN_RECONCILE');
    expect(purchaseRepair(none)).toEqual(none.trust);
  });

  it('does not hide a save that is still wrong: the check straight after finds it again', () => {
    const bad = tamper(old(), (s) => {
      const me = s.entities.comps.avatar.findIndex((a) => a);
      s.ledger.coinSpent.purchase = 1;
      s.entities.comps.avatar[me]!.coin += 1000;
    });
    expect(codes(migrate(bad))).toContain('PURCHASE_MISMATCH');
  });

  it('reads the lands from the shops themselves, so a save that never left home needs only home', () => {
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    expect(purchaseRange('item.dish_bread')[1]).toBe(buyPrice('item.dish_bread'));
  });
});
