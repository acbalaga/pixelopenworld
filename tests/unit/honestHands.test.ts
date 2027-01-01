import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAGIC_SIGNATURES } from '../../src/content/combat/magicSignatures';
import { TECHNIQUES, TECHNIQUE_LIST } from '../../src/content/combat/techniques';
import { ITEMS } from '../../src/content/items';
import { EQUIP_SLOTS } from '../../src/content/items/types';
import { PATHS } from '../../src/content/paths';
import { SKILLS } from '../../src/content/skills';
import { validateSave } from '../../src/save/integrity';
import type { ReasonCode, Trust } from '../../src/save/integrity/reasons';
import { heldRepair, migrate, refitPools } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { earned, knows, learnedFlag } from '../../src/sim/combat/knowledge';
import { assign, fireTechnique, swapLoadout } from '../../src/sim/combat/techniques';
import { addItem, applyItemCommand, equip, recomputeGear, unequip } from '../../src/sim/items';
import { createStream, int, pick } from '../../src/sim/kernel/rng';
import { earnCoin, madeItems } from '../../src/sim/ledger';
import { deserializeState, serializeState, type SimState } from '../../src/sim/state';
import { pathsSystem, wearPath } from '../../src/sim/systems/deeds';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { buy, mend } from '../../src/sim/trade';
import { SHOPS } from '../support/content';
import { picksView } from '../../src/ui/menu/skillsModel';
import { honestState, plainFor, tamper, withPairSlot } from '../support/saves';

/** Whatever a player holds, wears or has mended, the save stays sealed (POW-M9-29). */
const T1 = 1_700_000_000_000;
const HOURS = 5;
const save = (s: SimState): SavePlain => plainFor(s, { createdAt: T1 + (HOURS + 1) * 3_600_000 });
const codes = (p: SavePlain): string[] => validateSave(p).reasons.map((r) => r.code);
/** The two rules that look at hands and worn things. */
const flagged = (s: SimState): string[] =>
  validateSave(save(s))
    .reasons.filter((r) => r.code === 'TECHNIQUE_UNKNOWN' || r.code === 'POOL_MAX_MISMATCH')
    .map((r) => `${r.code} ${r.detail}`);

const WAND = 'item.wand_oak';
const ROD = 'item.spell_rod_copper';
const QUICKFIRE = 'technique.wand_quickfire';
const SIPHON = 'technique.rod_siphon';

interface Rig {
  s: SimState;
  me: number;
}
function rig(): Rig {
  const s = honestState();
  s.tick = HOURS * 3600 * 30;
  return { s, me: s.entities.comps.avatar.findIndex((a) => a) };
}
const at = ({ s, me }: Rig, item: string): number =>
  s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === item);
const put = (r: Rig, item: string): void => {
  addItem(r.s.entities.comps.inventory[r.me]!, item, 1);
  madeItems(r.s, 'shop', item, 1);
};
const hold = (r: Rig, item: string): void => {
  if (at(r, item) < 0) put(r, item);
  expect(equip(r.s, r.me, at(r, item)), item).toBe(true);
};
const slots = (r: Rig): (string | null)[] => r.s.entities.comps.fighter[r.me]!.slots;

/** The playtest of Dec 28 as it was played, with everything bought and paid for. */
function playtest(): Rig {
  const r = rig();
  const { s, me } = r;
  earnCoin(s, me, 200, 'seed');
  const shop = Object.values(SHOPS).find((x) => x.stock.some((y) => y.item === WAND))!;
  spawnNpc(s, shop.npc, 20, 21);
  for (const item of [WAND, ROD]) buy(s, me, { shop: shop.id, item, qty: 1 });
  hold(r, WAND);
  expect(swapLoadout(s, me)).toBe(true);
  hold(r, ROD);
  return r;
}

describe('what is held never flags a save', () => {
  it('an Oak Wand, the other loadout, then a Copper Rod, as in the playtest of Dec 28', () => {
    const r = playtest();
    const { s, me } = r;
    const other = (): string | null | undefined =>
      s.entities.comps.loadouts[me]!.sets[s.entities.comps.loadouts[me]!.active === 0 ? 1 : 0]
        .slots[0];
    expect(slots(r)[0]).toBe(SIPHON);
    expect(other()).toBe(QUICKFIRE);
    expect(codes(save(s))).toEqual([]);
    // Swapping back changes the buttons, not the weapon, and the first button follows the weapon.
    expect(swapLoadout(s, me)).toBe(true);
    expect(slots(r)[0]).toBe(SIPHON);
    expect(codes(save(s))).toEqual([]);
  });

  it('every pair of things for the hands, with every loadout, on three hundred walks through them', () => {
    const gear = Object.values(ITEMS).filter((i) => i.equip && i.tier <= 8);
    const inHand = gear.filter((i) => i.equip!.slot === 'main' || i.equip!.slot === 'off');
    expect(inHand.length).toBeGreaterThan(80);
    let signatures = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const rng = createStream(seed, 'loot');
      const r = rig();
      const { s, me } = r;
      const inv = s.entities.comps.inventory[me]!;
      // One who has learned everything, so any technique can go on any button.
      const sk = s.entities.comps.skills[me]!;
      for (const id of Object.keys(SKILLS)) {
        sk.points[id] = 100;
        if (!sk.awake.includes(id)) sk.awake.push(id);
      }
      for (const t of TECHNIQUE_LIST) s.entities.comps.journal[me]!.flags.push(learnedFlag(t.id));
      recomputeGear(s, me);
      for (let i = 0; i < 40; i++) {
        const what = int(rng, 0, 9);
        if (what < 5) {
          inv.slots.fill(null);
          hold(r, pick(rng, i % 3 === 0 ? gear : inHand).id);
        } else if (what < 7) swapLoadout(s, me);
        else if (what < 8) {
          inv.slots.fill(null);
          unequip(s, me, pick(rng, EQUIP_SLOTS));
        } else {
          const t = pick(rng, Object.values(TECHNIQUES));
          if (assign(s, me, int(rng, 1, 3), t.id) && t.requires?.weapon) signatures++;
        }
        const f = flaggedIn(s, me);
        if (f.length) expect(f, `seed ${seed} step ${i}`).toEqual([]);
      }
      expect(flagged(s), `seed ${seed}`).toEqual([]);
    }
    expect(signatures).toBeGreaterThan(0);
  });

  /** The technique rule alone, cheap enough to ask at every step. */
  function flaggedIn(s: SimState, me: number): string[] {
    const ld = s.entities.comps.loadouts[me]!;
    return [...slots({ s, me }), ...ld.sets.flatMap((x) => x.slots)].filter(
      (id): id is string => id !== null && !earned(s, me, TECHNIQUES[id]!),
    );
  }

  it("the Skills tab offers no weapon's own move for another button", () => {
    const r = rig();
    for (const item of [WAND, 'item.staff_oak', ROD]) {
      hold(r, item);
      const offered = picksView(r.s, r.me).map((p) => p.id);
      for (const t of MAGIC_SIGNATURES) expect(offered).not.toContain(t.id);
    }
  });

  it('and a move whose weapon is put away is refused, and costs nothing', () => {
    const r = rig();
    const { s, me } = r;
    hold(r, WAND);
    expect(assign(s, me, 1, QUICKFIRE)).toBe(true);
    hold(r, ROD);
    expect(slots(r).slice(0, 2)).toEqual([SIPHON, QUICKFIRE]);
    expect(knows(s, me, TECHNIQUES[QUICKFIRE]!)).toBe(false);
    const foc = s.entities.comps.pools[me]!.foc;
    s.events.list.length = 0;
    fireTechnique(s, me, 1, null);
    expect(s.events.list).toEqual([{ type: 'denied', id: me, reason: 'requires' }]);
    expect(s.entities.comps.pools[me]!.foc).toBe(foc);
    expect(assign(s, me, 2, QUICKFIRE)).toBe(false);
    expect(flagged(s)).toEqual([]);
  });
});

describe('the check on techniques still finds', () => {
  const withSlot = (where: 'active' | 'other', slot: number, id: string): SavePlain =>
    tamper(save(playtest().s), (s, me) => {
      if (where === 'active') s.entities.comps.fighter[me]!.slots[slot] = id;
      else s.entities.comps.loadouts[me]!.sets[0].slots[slot] = id;
    });

  it('every technique the player has not earned, on a button or in the other loadout', () => {
    const { s, me } = playtest();
    const open = TECHNIQUE_LIST.filter((t) => !knows(s, me, t));
    expect(open.length).toBeGreaterThan(70);
    for (const t of open)
      for (const where of ['active', 'other'] as const)
        expect(codes(withSlot(where, 0, t.id)), `${t.id} ${where}`).toEqual(['TECHNIQUE_UNKNOWN']);
    expect(codes(withSlot('other', 2, 'technique.nope'))).toEqual(['TECHNIQUE_UNKNOWN']);
  });

  it('asks nothing new of what is known: only the three magic signatures are earned by anyone', () => {
    const { s, me } = rig();
    const free = Object.values(TECHNIQUES).filter((t) => earned(s, me, t) && !knows(s, me, t));
    expect(free.map((t) => t.id).sort()).toEqual(MAGIC_SIGNATURES.map((t) => t.id).sort());
  });
});

describe('Health, Stamina and Focus follow what is worn at once', () => {
  const pools = (r: Rig) => r.s.entities.comps.pools[r.me]!;
  const POOL = ['hpMax', 'staMax', 'focMax'] as const;
  const giving = Object.values(PATHS).filter((p) =>
    p.gift.some((m) => (POOL as readonly string[]).includes(m.stat)),
  );

  it('when a Path that raises one is put on or taken off', () => {
    expect(giving.length).toBeGreaterThan(0);
    for (const p of giving) {
      const r = rig();
      const before = { ...pools(r) };
      r.s.entities.comps.paths[r.me]!.earned.push(p.id);
      expect(wearPath(r.s, r.me, p.id, true)).toBe(true);
      expect(
        POOL.some((k) => pools(r)[k] > before[k]),
        p.id,
      ).toBe(true);
      expect(flagged(r.s)).toEqual([]);
      expect(wearPath(r.s, r.me, p.id, false)).toBe(true);
      for (const k of POOL) expect(pools(r)[k]).toBe(before[k]);
      expect(flagged(r.s)).toEqual([]);
    }
  });

  it('when one is earned and goes on by itself', () => {
    for (const p of giving) {
      const r = rig();
      const { s, me } = r;
      for (const [id, n] of Object.entries(p.requires.deeds ?? {}))
        s.entities.comps.deeds[me]!.counts[id] = n;
      for (const [id, n] of Object.entries(p.requires.skills ?? {}))
        s.entities.comps.skills[me]!.points[id] = n;
      recomputeGear(s, me);
      const before = { ...pools(r) };
      pathsSystem(s);
      expect(s.entities.comps.paths[me]!.worn).toContain(p.id);
      expect(
        POOL.some((k) => pools(r)[k] > before[k]),
        p.id,
      ).toBe(true);
      expect(flagged(s)).toEqual([]);
    }
  });

  const robe = Object.values(ITEMS).find(
    (i) =>
      i.durability && i.equip?.slot === 'body' && i.equip.mods?.some((m) => m.stat === 'focMax'),
  )!;
  /** Someone whose robe has worn out on them. */
  function threadbare(): Rig {
    const r = rig();
    hold(r, robe.id);
    r.s.entities.comps.inventory[r.me]!.equipment.body!.dur = 0;
    recomputeGear(r.s, r.me);
    expect(flagged(r.s)).toEqual([]);
    return r;
  }

  it('when a broken piece is mended by a shopkeeper while worn', () => {
    const r = threadbare();
    const { s, me } = r;
    const had = pools(r).focMax;
    const shop = Object.values(SHOPS).find((x) => x.repairs)!;
    earnCoin(s, me, 10_000, 'seed');
    spawnNpc(s, shop.npc, 20, 21);
    mend(s, me, { shop: shop.id, from: 'worn', slot: EQUIP_SLOTS.indexOf('body') });
    expect(s.entities.comps.inventory[me]!.equipment.body!.dur).toBe(robe.durability);
    expect(pools(r).focMax).toBeGreaterThan(had);
    expect(flagged(s)).toEqual([]);
  });

  it('when a repair kit mends it', () => {
    const r = threadbare();
    const had = pools(r).focMax;
    const kit = Object.values(ITEMS).find((i) => i.gadget === 'repair')!;
    put(r, kit.id);
    applyItemCommand(r.s, r.me, { type: 'use', slot: at(r, kit.id) });
    expect(at(r, kit.id)).toBe(-1);
    expect(pools(r).focMax).toBeGreaterThan(had);
    expect(flagged(r.s)).toEqual([]);
  });
});

/**
 * Schema 75 to 76. The fixture is what the game wrote on Dec 28 after the playtest above: a wand, the
 * other loadout, a rod, and the flag the check put on it.
 */
describe('schema 75 to 76', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-75.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;
  const marked = (p: SavePlain, ...reasons: ReasonCode[]): SavePlain => ({
    ...p,
    trust: { state: 'flagged', reasons, flaggedAt: 1 },
  });
  const edit = (p: SavePlain, f: (s: SimState, me: number) => void): SavePlain => {
    const s = deserializeState(p.sim);
    f(
      s,
      s.entities.comps.avatar.findIndex((a) => a),
    );
    return { ...p, sim: serializeState(s) };
  };
  const clean: Trust = { state: 'intact', reasons: [], flaggedAt: null };

  it('seals the save again, finds nothing wrong with it, and changes nothing else', () => {
    const before = old();
    expect(before.schema).toBe(75);
    expect(before.trust).toMatchObject({ state: 'flagged', reasons: ['TECHNIQUE_UNKNOWN'] });
    const up = migrate(before);
    expect(up).toEqual({
      ...before,
      schema: CURRENT_SCHEMA,
      trust: clean,
      sim: withPairSlot(before.sim),
    });
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('seals it too when the player has swapped back and forth since', () => {
    const later = edit(old(), (s, me) => {
      swapLoadout(s, me);
      swapLoadout(s, me);
      swapLoadout(s, me);
    });
    expect(deserializeState(later.sim).entities.comps.loadouts.find((l) => l)!.active).toBe(0);
    expect(migrate(later).trust).toEqual(clean);
  });

  /** The same player with the loadouts never swapped, and `button` on the second one. */
  const unswapped = (button: string | null): SavePlain =>
    edit(old(), (s, me) => {
      const ld = s.entities.comps.loadouts[me]!;
      const slots = [SIPHON, button, null, null];
      ld.active = 0;
      ld.sets[0].slots = [...slots];
      ld.sets[1].slots = [null, null, null, null];
      s.entities.comps.fighter[me]!.slots = slots;
    });

  it("seals it with no loadout swap: the wand's move left on a button, or cleared from it since", () => {
    for (const button of [QUICKFIRE, null]) {
      const up = migrate(unswapped(button));
      expect(up.trust).toEqual(clean);
      expect(codes(up)).toEqual([]);
    }
    // One that was never earned is found again at once.
    expect(codes(migrate(unswapped('technique.heavy_whirl')))).toContain('TECHNIQUE_UNKNOWN');
  });

  it('knows of the magic weapon wherever it came from, and of every one there is', () => {
    const from = (source: string, item: string): SavePlain =>
      edit(unswapped(null), (s) => {
        for (const made of Object.values(s.ledger.itemsMade))
          for (const i of [WAND, ROD]) delete made[i];
        (s.ledger.itemsMade[source] ??= {})[item] = 1;
      });
    for (const source of ['start', 'seed', 'loot', 'chest', 'craft', 'routine', 'shop', 'buyback'])
      expect(heldRepair(from(source, WAND)), source).toEqual(clean);
    for (const source of ['market', 'mailGift', 'request', 'guildRequest', 'dialogue', 'grant'])
      expect(heldRepair(from(source, WAND)), source).toEqual(clean);
    const magic = Object.values(ITEMS).filter((i) =>
      ['wand', 'staff', 'rod'].includes(i.equip?.weapon ?? ''),
    );
    expect(magic.length).toBeGreaterThanOrEqual(24);
    for (const i of magic) expect(heldRepair(from('craft', i.id)), i.id).toEqual(clean);
    const sword = from('craft', 'item.sword_iron');
    expect(heldRepair(sword)).toEqual(sword.trust);
  });

  it('clears the mark only where the save holds what set the fault off', () => {
    const never = edit(old(), (s) => {
      for (const made of Object.values(s.ledger.itemsMade))
        for (const i of [WAND, ROD]) delete made[i];
    });
    expect(heldRepair(never)).toEqual(never.trust);
    const pool = marked(old(), 'POOL_MAX_MISMATCH');
    expect(heldRepair(pool)).toEqual(pool.trust);
    const robed = edit(pool, (s) => void (s.ledger.itemsMade.shop!['item.outfit_scholar'] = 1));
    expect(heldRepair(robed)).toEqual(clean);
  });

  it('clears a mark an earlier repair left only because this one stood beside it', () => {
    const away = edit(old(), (s) => void (s.visited = ['whisperwood']));
    expect(heldRepair(marked(away, 'TECHNIQUE_UNKNOWN', 'PURCHASE_MISMATCH'))).toEqual(clean);
    const other = marked(old(), 'TECHNIQUE_UNKNOWN', 'COIN_RECONCILE');
    expect(heldRepair(other)).toEqual(other.trust);
    const none = marked(old(), 'PURCHASE_MISMATCH');
    expect(heldRepair(none)).toEqual(none.trust);
  });

  it('does not hide a save that is still wrong: the check straight after finds it again', () => {
    const bad = edit(old(), (s, me) => {
      s.entities.comps.fighter[me]!.slots[2] = 'technique.heavy_whirl';
    });
    expect(codes(migrate(bad))).toEqual(['TECHNIQUE_UNKNOWN']);
  });

  it('works out pools a Path had left behind, and leaves one no Path explains to be found', () => {
    const path = Object.values(PATHS).find((p) => p.gift.some((m) => m.stat === 'hpMax'))!;
    const gift = path.gift.find((m) => m.stat === 'hpMax')!.add!;
    // Earned and worn, and Health never told: the save as the old game wrote it.
    const worn = edit(old(), (s, me) => {
      const p = s.entities.comps.paths[me]!;
      p.earned.push(path.id);
      p.worn.push(path.id);
      for (const [id, n] of Object.entries(path.requires.deeds ?? {}))
        s.entities.comps.deeds[me]!.counts[id] = n;
    });
    const was = deserializeState(worn.sim).entities.comps.pools.find((p) => p)!.hpMax;
    const up = migrate(marked(worn, 'POOL_MAX_MISMATCH'));
    expect(deserializeState(up.sim).entities.comps.pools.find((p) => p)!.hpMax).toBe(was + gift);
    expect(up.trust).toEqual(clean);
    expect(codes(up)).toEqual([]);

    const raised = (by: number): SimState => {
      const s = deserializeState(old().sim);
      const me = s.entities.comps.avatar.findIndex((a) => a);
      s.entities.comps.paths[me]!.earned.push(path.id);
      s.entities.comps.pools[me]!.hpMax += by;
      return s;
    };
    expect(refitPools(raised(gift))).toBe(true);
    expect(refitPools(raised(gift + 1))).toBe(false);
    expect(refitPools(raised(0))).toBe(false);
  });
});
