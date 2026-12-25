import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { COMBAT as C } from '../../src/content/balance/combat';
import { FARMING as F } from '../../src/content/balance/farming';
import { ATTACKS } from '../../src/content/combat/attacks';
import { RECIPES } from '../../src/content/items/recipes';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { startAttack } from '../../src/sim/combat/fighter';
import { startCraft } from '../../src/sim/crafting';
import { equip, give } from '../../src/sim/items';
import { earnCoin } from '../../src/sim/ledger';
import { launchProjectile } from '../../src/sim/systems/projectile';
import {
  giveAmmo,
  newQuiver,
  noteBow,
  pinTier,
  quiverOf,
  takeArrows,
  tierInUse,
} from '../../src/sim/quiver';
import { createDemoState, deserializeState, hashState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { plainFor, tamper } from '../support/saves';

/** The quiver and fletching (POW-M6-32). */
function world(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  stepWorld(s, me, { commands: [{ type: 'scheme', scheme: 'classic' }] });
  return { s, me };
}
const arm = (s: SimState, me: number): void => {
  // The grant is its own thing, tested below: a bow here brings no arrows.
  quiverOf(s, me)!.granted = true;
  give(s, me, 'item.bow_short', 1, 'seed');
  const inv = s.entities.comps.inventory[me]!;
  equip(
    s,
    me,
    inv.slots.findIndex((x) => x?.item === 'item.bow_short'),
  );
};
const q = (s: SimState, me: number) => quiverOf(s, me)!;

describe('fletching', () => {
  const batch = (recipe: string, items: string[]): { s: SimState; me: number } => {
    const { s, me } = world();
    spawnFixture(s, 'fixture.workbench', 20, 21);
    stepWorld(s, me, { commands: [{ type: 'move', dir: 4 }] });
    stepWorld(s, me, { commands: [{ type: 'move', dir: null }] });
    for (let i = 0; i < 6; i++) stepWorld(s, me, { commands: [] });
    for (const it of items) give(s, me, it, 1, 'seed');
    expect(RECIPES[recipe]).toBeDefined();
    expect(startCraft(s, me, items, { skipStep: true })).toBe(true);
    return { s, me };
  };
  it('each recipe makes 100 of its tier into the quiver, not the bag', () => {
    const planks = 'item.oak_plank';
    const t0 = batch('recipe.arrow_t0', [planks, planks, planks, planks]);
    expect(q(t0.s, t0.me).n).toEqual([100, 0, 0, 0, 0, 0, 0]);
    const t1 = batch('recipe.arrow_t1', [planks, 'item.copper_ingot', 'item.copper_ingot']);
    expect(q(t1.s, t1.me).n).toEqual([0, 100, 0, 0, 0, 0, 0]);
    const t2 = batch('recipe.arrow_t2', [
      'item.ash_plank',
      'item.ash_plank',
      'item.ash_plank',
      'item.iron_ingot',
    ]);
    expect(q(t2.s, t2.me).n).toEqual([0, 0, 100, 0, 0, 0, 0]);
    const bag = t0.s.entities.comps.inventory[t0.me]!.slots;
    expect(bag.some((x) => x?.item.startsWith('item.arrow'))).toBe(false);
    expect(t0.s.ledger.itemsMade.craft?.['item.arrow_t0']).toBe(100);
  });
  it('the cap holds at 999 per tier', () => {
    const { s, me } = world();
    for (let i = 0; i < 12; i++) giveAmmo(s, me, 'item.arrow_t0', 100, 'craft');
    expect(q(s, me).n[0]).toBe(C.quiver.cap);
    expect(giveAmmo(s, me, 'item.arrow_t0', 100, 'craft')).toBe(0);
  });
});

describe('shooting', () => {
  it('a shot spends one arrow of the highest tier, a pinned tier is used while it has arrows', () => {
    const { s, me } = world();
    arm(s, me);
    giveAmmo(s, me, 'item.arrow_t0', 10, 'craft');
    giveAmmo(s, me, 'item.arrow_t2', 10, 'craft');
    expect(tierInUse(q(s, me))).toBe(2);
    expect(takeArrows(s, me, 1)).toEqual({ tier: 2, taken: 1 });
    pinTier(s, me, 0);
    expect(takeArrows(s, me, 1)).toEqual({ tier: 0, taken: 1 });
    expect(q(s, me).n).toEqual([9, 0, 9, 0, 0, 0, 0]);
    pinTier(s, me, 1);
    expect(tierInUse(q(s, me))).toBe(2);
  });

  it('a real bow shot spends one arrow, Volley spends three, and a higher tier hits harder', () => {
    const { s, me } = world();
    arm(s, me);
    giveAmmo(s, me, 'item.arrow_t0', 20, 'craft');
    const shot = ATTACKS['attack.bow_shot']!;
    s.entities.comps.fighter[me]!.aim = { x: 1, y: 0 };
    launchProjectile(s, me, shot, shot.projectile!);
    expect(q(s, me).n[0]).toBe(19);
    const volley = Object.values(ATTACKS).find((a) => a.volley)!;
    launchProjectile(s, me, volley, volley.projectile!);
    expect(q(s, me).n[0]).toBe(16);
    const mult = (tier: number): number => {
      const w = world();
      arm(w.s, w.me);
      giveAmmo(w.s, w.me, `item.arrow_t${tier}`, 5, 'craft');
      w.s.entities.comps.fighter[w.me]!.aim = { x: 1, y: 0 };
      launchProjectile(w.s, w.me, shot, shot.projectile!);
      const id = Object.keys(w.s.entities.comps.projectile).find(
        (k) => w.s.entities.comps.projectile[Number(k)],
      )!;
      return w.s.entities.comps.projectile[Number(id)]!.mult;
    };
    expect(mult(1)).toBeGreaterThan(mult(0));
    expect(mult(2)).toBeGreaterThan(mult(1));
  });

  it('an empty quiver refuses the shot and says so once', () => {
    const { s, me } = world();
    arm(s, me);
    const denials = (): number => s.events.list.filter((e) => e.type === 'denied').length;
    expect(startAttack(s, me, 'attack.bow_shot', { x: 400, y: 320 })).toBe(false);
    expect(denials()).toBe(1);
    s.events.list.length = 0;
    expect(startAttack(s, me, 'attack.bow_shot', { x: 400, y: 320 })).toBe(false);
    expect(denials()).toBe(0);
    giveAmmo(s, me, 'item.arrow_t0', 3, 'craft');
    expect(startAttack(s, me, 'attack.bow_shot', { x: 400, y: 320 })).toBe(true);
  });
});

describe('buying and the first bow', () => {
  it('Brin sells T0 in bundles of 50 into the quiver, and a coin sink records it', () => {
    const { s, me } = world();
    spawnNpc(s, 'npc.shopkeeper', 20, 19);
    s.entities.comps.avatar[me]!.coin = 0;
    earnCoin(s, me, 500, 'seed');
    const bag = s.entities.comps.inventory[me]!.slots.filter(Boolean).length;
    stepWorld(s, me, {
      commands: [{ type: 'buy', shop: 'shop.brin', item: 'item.arrow_bundle', qty: 2 }],
    });
    expect(q(s, me).n[0]).toBe(100);
    expect(s.entities.comps.inventory[me]!.slots.filter(Boolean).length).toBe(bag);
    expect(s.ledger.coinSpent.purchase).toBeGreaterThan(0);
    expect(s.ledger.itemsMade.shop?.['item.arrow_bundle']).toBe(2);
  });
  it("a character's first bow brings 50 plain arrows, once", () => {
    const { s, me } = world();
    noteBow(s, me, 'item.bow_short');
    noteBow(s, me, 'item.bow_long');
    expect(q(s, me).n).toEqual([C.quiver.firstBow, 0, 0, 0, 0, 0, 0]);
    expect(s.ledger.itemsMade.grant?.['item.arrow_t0']).toBe(C.quiver.firstBow);
    // Anything else is not a bow.
    const w = world();
    noteBow(w.s, w.me, 'item.sword_rusty');
    expect(w.s.entities.comps.avatar[w.me]!.quiver).toBeUndefined();
    expect(newQuiver().pin).toBe(-1);
  });
});

describe('the save (POW-M6-32)', () => {
  const load = (name: string): { plain: SavePlain; expectedHash: string } =>
    JSON.parse(readFileSync(join(__dirname, '..', 'fixtures', 'saves', name), 'utf8'));
  const decode = (p: SavePlain): Promise<SavePlain> =>
    new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(p)));

  it('schema 40 to 41: an old save with a bow loads with 200 plain arrows and a grant in the ledger', async () => {
    const f = load('schema-40-bow.json');
    expect(f.plain.schema).toBe(40);
    const at40 = migrate(await decode(f.plain), MIGRATIONS, 41);
    expect(at40.schema).toBe(41);
    const s = deserializeState(at40.sim);
    const me = Number(
      Object.keys(s.entities.comps.avatar).find((k) => s.entities.comps.avatar[Number(k)]),
    );
    expect(s.entities.comps.avatar[me]!.quiver!.n).toEqual([
      C.quiver.migrationGrant,
      0,
      0,
      0,
      0,
      0,
      0,
    ]);
    expect(s.ledger.itemsMade.grant?.['item.arrow_t0']).toBe(C.quiver.migrationGrant);
    expect(validateSave(migrate(await decode(f.plain))).reasons).toEqual([]);
  });

  it('one without a bow loads with no quiver and nothing else changes', async () => {
    const f = load('schema-40.json');
    const at40 = migrate(await decode(f.plain), MIGRATIONS, 41);
    const s = deserializeState(at40.sim);
    for (const a of s.entities.comps.avatar) expect(a?.quiver).toBeUndefined();
    // The gardens and the house came later (M6-13): a schema 40 hash knows neither.
    s.farm.plots.length = F.plots + F.millbrook.plots;
    delete (s.home as { house?: number }).house;
    delete (s.home as { nextVisit?: number }).nextVisit;
    delete (s.home as { visit?: unknown }).visit;
    delete (s as { shop?: unknown }).shop;
    delete (s as { friends?: unknown }).friends;
    delete (s as { taming?: unknown }).taming;
    delete (s as { homestead?: unknown }).homestead;
    delete (s as { festival?: unknown }).festival;
    delete (s as { perform?: unknown }).perform;
    delete (s as { automation?: unknown }).automation;
    s.husbandry.pens.length = 2;
    expect(hashState(s)).toBe(f.expectedHash);
    const now = migrate(await decode(f.plain));
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('arrows edited into the quiver are caught, and honest ones pass', () => {
    const { s, me } = world();
    arm(s, me);
    giveAmmo(s, me, 'item.arrow_t0', 100, 'craft');
    s.tick = 3000;
    const honest = plainFor(s, { playSeconds: 100 });
    expect(validateSave(honest).reasons.map((r) => r.code)).not.toContain('QUIVER_IMPLAUSIBLE');
    const bad = tamper(honest, (st, who) => {
      st.entities.comps.avatar[who]!.quiver!.n[2] = 900;
    });
    expect(validateSave(bad).reasons.map((r) => r.code)).toContain('QUIVER_IMPLAUSIBLE');
    const more = tamper(honest, (st, who) => {
      st.entities.comps.avatar[who]!.quiver!.n[0] = 999;
    });
    expect(validateSave(more).reasons.map((r) => r.code)).toContain('QUIVER_IMPLAUSIBLE');
  });
});
