import { describe, expect, it } from 'vitest';
import {
  ACCESSORIES as A,
  NEW_ACCESSORY_KINDS,
  type AccessoryKind,
  type AccessoryTier,
} from '../../src/content/balance/accessories';
import { COMBAT } from '../../src/content/balance/combat';
import { STATUS_BALANCE } from '../../src/content/balance/status';
import { ITEMS } from '../../src/content/items';
import {
  ACCESSORY_ITEMS,
  ACCESSORY_RECIPES,
  accessoryMods,
} from '../../src/content/items/accessories';
import { RECIPES, expand, ingredientKey } from '../../src/content/items/recipes';
import { VENOM_RECIPES } from '../../src/content/items/venoms';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { slotFor, wearsAccessory } from '../../src/sim/accessories';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { dealDamage } from '../../src/sim/combat/fighter';
import { warnEarly } from '../../src/sim/greatFoe';
import { equip, give, newStack } from '../../src/sim/items';
import { clearEvents, emit } from '../../src/sim/kernel/events';
import { activeMods, modAdd, modPct } from '../../src/sim/mods';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus, hasStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { thirdBandSystem } from '../../src/sim/combat/thirdBand';
import { craftRecipes } from '../../src/sim/travelers/crowd';
import { useGadget } from '../../src/sim/gadgets';

const KINDS: AccessoryKind[] = ['ring', 'belt', 'charm', ...NEW_ACCESSORY_KINDS];
const tiers: AccessoryTier[] = [1, 2, 3, 4, 5, 6, 7, 8];
const pieces = Object.values(ITEMS).filter((i) => i.equip?.kind);
const of = (kind: AccessoryKind, tier: number) =>
  pieces.find((i) => i.equip!.kind === kind && i.tier === tier)!;

/** An avatar on open ground beside a creature that cannot fall. */
function rig() {
  const s = createDemoState(5, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const inv = s.entities.comps.inventory[me]!;
  const pools = s.entities.comps.pools[me]!;
  const at = (id: string): number => {
    if (!inv.slots.some((x) => x?.item === id)) give(s, me, id, 1, 'start');
    return inv.slots.findIndex((x) => x?.item === id);
  };
  const wear = (id: string, to?: string): void => {
    expect(equip(s, me, at(id), to), id).toBe(true);
  };
  const p = s.entities.comps.pos[me]!;
  const foe = spawnEnemy(s, 'creature.mossling', Math.round(p.x / 256) + 18, Math.round(p.y / 256));
  s.entities.comps.pools[foe]!.hpMax = 100_000;
  s.entities.comps.pools[foe]!.hp = 100_000;
  return { s, me, inv, pools, foe, at, wear };
}

/** What a status of the player's takes from the creature while it lasts. */
function dot(r: ReturnType<typeof rig>, id: 'burning' | 'bleeding' | 'poisoned'): number {
  const { s, me, foe } = r;
  const pools = s.entities.comps.pools[foe]!;
  delete s.entities.comps.ai[foe];
  const before = pools.hp;
  applyStatus(s, foe, id, me);
  for (let i = 0; i < 2000 && hasStatus(s, foe, id); i++) stepWorld(s, me, { commands: [] });
  return before - pools.hp;
}

const withPower = (s: SimState, me: number, power: number): void => {
  s.entities.comps.combatant[me]!.power = power;
};

describe('accessory content', () => {
  it('has one of every kind at every tier, each made at the tinker bench', () => {
    for (const kind of KINDS)
      for (const t of tiers) {
        const d = of(kind, t);
        expect(d, `${kind} ${t}`).toBeDefined();
        expect(d.equip!.mods, d.id).toEqual(accessoryMods(kind, t));
        const made = Object.values(RECIPES).filter((x) => x.result === d.id);
        expect(made, d.id).toHaveLength(1);
        expect(made[0]!.station, d.id).toBe('fixture.tinker_bench');
        expect(made[0]!.craft, d.id).toBe('tinkering');
      }
    expect(pieces).toHaveLength(KINDS.length * tiers.length);
  });

  it('gets better with every tier or stays as good, and never worse', () => {
    for (const kind of KINDS)
      for (const t of tiers.slice(1)) {
        const sum = (x: AccessoryTier): number =>
          accessoryMods(kind, x).reduce(
            (n, m) => n + Math.abs(m.add ?? 0) + Math.abs(m.pct ?? 0),
            0,
          );
        expect(sum(t), `${kind} ${t}`).toBeGreaterThanOrEqual(sum((t - 1) as AccessoryTier));
        expect(of(kind, t).value).toBeGreaterThan(of(kind, t - 1).value);
      }
  });

  it('has a mix of its own for each, and words without a dash or a made-up number', () => {
    const keys = Object.values(RECIPES)
      .filter((x) => x.craft === 'tinkering')
      .map((x) => ingredientKey(expand(x.ingredients)));
    expect(new Set(keys).size).toBe(keys.length);
    for (const d of ACCESSORY_ITEMS) {
      expect(ITEM_STRINGS[d.nameKey]!.length, d.id).toBeLessThanOrEqual(28);
      expect(ITEM_STRINGS[d.descKey], d.id).not.toMatch(/[—–%]|\d/);
    }
  });
});

describe('Travelers', () => {
  it('make none of the new pieces, whose tiers they have not reached', () => {
    const made = new Set(craftRecipes.map((r) => r.result));
    expect(made.size).toBeGreaterThan(20);
    for (const r of [...ACCESSORY_RECIPES, ...VENOM_RECIPES])
      expect(made.has(r.result), r.id).toBe(false);
  });
});

describe('two slots', () => {
  it('fills the first, then the second, and both count', () => {
    const r = rig();
    r.wear(of('ring', 1).id);
    r.wear(of('belt', 1).id);
    expect(r.inv.equipment.accessory!.item).toBe(of('ring', 1).id);
    expect(r.inv.equipment.accessory2!.item).toBe(of('belt', 1).id);
    expect(modAdd(activeMods(r.s, r.me), 'critPct')).toBe(A.ring.critPct[1]);
    expect(r.pools.hpMax).toBe(COMBAT.pools.hpMax + A.belt.hpMax[1]);
  });

  it('never wears two of a kind: a better ring takes the place of the ring, whichever slot is asked for', () => {
    const r = rig();
    r.wear(of('belt', 1).id);
    r.wear(of('ring', 1).id);
    r.wear(of('ring', 2).id, 'accessory');
    expect(r.inv.equipment.accessory!.item).toBe(of('belt', 1).id);
    expect(r.inv.equipment.accessory2!.item).toBe(of('ring', 2).id);
    expect(r.inv.slots.some((x) => x?.item === of('ring', 1).id)).toBe(true);
  });

  it('goes where the player puts it when both are full, and in the first otherwise', () => {
    const r = rig();
    r.wear(of('belt', 1).id);
    r.wear(of('ring', 1).id);
    expect(slotFor(r.inv.equipment, of('veil', 1).id, 'accessory2')).toBe('accessory2');
    expect(slotFor(r.inv.equipment, of('veil', 1).id)).toBe('accessory');
    // A word that names no accessory slot is not obeyed, and other gear goes where it belongs.
    expect(slotFor(r.inv.equipment, of('veil', 1).id, 'main')).toBe('accessory');
    expect(slotFor(r.inv.equipment, 'item.helm_iron', 'accessory2')).toBe('head');
  });

  it('a piece found once works from either slot', () => {
    const r = rig();
    r.wear(of('ring', 1).id);
    expect(wearsAccessory(r.s, r.me, 'item.north_ring')).toBe(false);
    r.wear('item.north_ring');
    expect(r.inv.equipment.accessory2!.item).toBe('item.north_ring');
    expect(wearsAccessory(r.s, r.me, 'item.north_ring')).toBe(true);
  });

  it('takes the Health of a belt away with the belt, and never below one point', () => {
    const r = rig();
    r.wear(of('belt', 8).id);
    r.pools.hp = r.pools.hpMax;
    r.inv.slots[0] = newStack(of('belt', 1).id, 1);
    expect(equip(r.s, r.me, 0)).toBe(true);
    expect(r.pools.hpMax).toBe(COMBAT.pools.hpMax + A.belt.hpMax[1]);
    expect(r.pools.hp).toBeLessThanOrEqual(r.pools.hpMax);
  });
});

describe('what the new kinds do', () => {
  it('a feather gives Health back on a perfect dodge, and only then', () => {
    const r = rig();
    r.pools.hp = 50;
    emit(r.s.events, { type: 'perfectDodge', id: r.me, src: r.foe });
    thirdBandSystem(r.s);
    expect(r.pools.hp).toBe(50);
    r.wear(of('feather', 4).id);
    clearEvents(r.s.events);
    emit(r.s.events, { type: 'perfectDodge', id: r.me, src: r.foe });
    thirdBandSystem(r.s);
    expect(r.pools.hp).toBe(50 + A.feather.dodgeHp[4]);
  });

  it('a whistle makes a companion hit harder, and its wearer no harder', () => {
    const hit = (worn: boolean, own: boolean): number => {
      const r = rig();
      if (worn) r.wear(of('whistle', 8).id);
      const src = own ? r.me : spawnEnemy(r.s, 'creature.mossling', 400, 330);
      if (!own) {
        r.s.companionRt = { ...(r.s.companionRt ?? {}), ent: src } as never;
        r.s.entities.comps.fighter[src]!.team = 0;
      }
      const pf = r.s.entities.comps.pools[r.foe]!;
      const was = pf.hp;
      dealDamage(r.s, r.foe, {
        src,
        from: { x: 0, y: 0 },
        power: 1000,
        rank: 0,
        mult: 100,
        stagger: 0,
        knock: 0,
        element: 100,
        heavy: false,
        tag: own ? 'blades' : 'creature',
      });
      return was - pf.hp;
    };
    expect(hit(true, true)).toBe(hit(false, true));
    expect(hit(true, false) / hit(false, false)).toBeCloseTo(
      1 + A.whistle.companionPct[8] / 100,
      1,
    );
  });

  it('a clasp, a bell, a veil pin and a loupe reach the rules that read them', () => {
    const r = rig();
    r.wear(of('clasp', 3).id);
    r.wear(of('bell', 3).id);
    expect(modPct(activeMods(r.s, r.me), 'blockStaPct')).toBe(A.clasp.blockStaPct[3]);
    expect(modPct(activeMods(r.s, r.me), 'songTicksPct')).toBe(A.bell.songTicksPct[3]);
    r.wear(of('veil', 3).id, 'accessory');
    r.wear(of('loupe', 3).id, 'accessory2');
    expect(modPct(activeMods(r.s, r.me), 'noticedPct')).toBe(A.veil.noticedPct[3]);
    expect(modAdd(activeMods(r.s, r.me), 'sweetWindowTicks', 'ore')).toBe(
      A.loupe.sweetWindowTicks[3],
    );
    expect(modPct(activeMods(r.s, r.me), 'blockStaPct')).toBe(0);
  });
});

describe('burning, bleeding and poison', () => {
  it('grow with the weapon, and never bite less than they did', () => {
    for (const id of ['burning', 'bleeding', 'poisoned'] as const) {
      const weak = rig();
      withPower(weak.s, weak.me, 4);
      const strong = rig();
      withPower(strong.s, strong.me, 90);
      const low = dot(weak, id);
      expect(low, id).toBeGreaterThan(0);
      expect(dot(strong, id), id).toBeGreaterThan(low * 3);
      // What a creature puts on the player stays as it was.
      const hit = rig();
      applyStatus(hit.s, hit.me, id, hit.foe);
      expect(hit.s.entities.comps.statuses[hit.me]!.find((x) => x.id === id)!.dot).toBeUndefined();
    }
  });

  it('are worth more with a thorn', () => {
    const plain = rig();
    withPower(plain.s, plain.me, 60);
    const sharp = rig();
    sharp.wear(of('thorn', 8).id);
    withPower(sharp.s, sharp.me, 60);
    expect(dot(sharp, 'bleeding') / dot(plain, 'bleeding')).toBeCloseTo(
      1 + A.thorn.dotPct[8] / 100,
      1,
    );
  });

  it('a poison on the weapon goes on with its blows, not with a spell, and is used up', () => {
    const r = rig();
    const slot = r.at('item.venom_nightshade');
    expect(useGadget(r.s, r.me, slot)).toBe(true);
    expect(r.inv.slots.some((x) => x?.item === 'item.venom_nightshade')).toBe(false);
    expect(hasStatus(r.s, r.me, 'envenomed')).toBe(true);
    const blow = (tag: string): boolean => {
      r.s.entities.comps.statuses[r.foe] = [];
      clearEvents(r.s.events);
      emit(r.s.events, {
        type: 'damageDealt',
        src: r.me,
        dst: r.foe,
        amount: 5,
        tag,
      } as never);
      thirdBandSystem(r.s);
      return hasStatus(r.s, r.foe, 'poisoned');
    };
    expect(blow('blades')).toBe(true);
    expect(blow('archery')).toBe(true);
    expect(blow('ember')).toBe(false);
    expect(blow('status.bleeding')).toBe(false);
    for (let i = 0; i <= STATUS_BALANCE.envenomedTicks; i++) stepWorld(r.s, r.me, { commands: [] });
    expect(hasStatus(r.s, r.me, 'envenomed')).toBe(false);
    expect(blow('blades')).toBe(false);
  });
});

describe('the gift that shows a boss mark sooner', () => {
  it('holds the blow of a boss back by the gift, and leaves every other creature alone', () => {
    const lead = (kind: string, gift: boolean): number => {
      const r = rig();
      if (gift) r.s.entities.comps.paths[r.me]!.worn = ['path.bossbreaker'];
      const id = spawnEnemy(r.s, kind, 400, 330);
      r.s.entities.comps.fighter[id]!.t = 0;
      warnEarly(r.s, id);
      return -r.s.entities.comps.fighter[id]!.t;
    };
    expect(lead('creature.veiled_stag', false)).toBeCloseTo(0);
    expect(lead('creature.veiled_stag', true)).toBeGreaterThan(0);
    expect(lead('creature.mossling', true)).toBeCloseTo(0);
  });
});
