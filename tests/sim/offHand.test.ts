import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OFF_HAND, type OffHandKind } from '../../src/content/balance/offHand';
import { MAGIC } from '../../src/content/balance/magic';
import { COMBAT } from '../../src/content/balance/combat';
import { ITEMS } from '../../src/content/items';
import { OFF_HAND_ITEMS, OFF_HAND_RECIPES } from '../../src/content/items/offHand';
import { RECIPES } from '../../src/content/items/recipes';
import { SKILLS } from '../../src/content/skills';
import { SPRITES } from '../../src/content/sprites';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { validateSave } from '../../src/save/integrity';
import { migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { dealDamage } from '../../src/sim/combat/fighter';
import { hasShield, setGuard } from '../../src/sim/combat/guard';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { equip, give, unequip } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { giveAmmo, takeArrows } from '../../src/sim/quiver';
import { createDemoState, deserializeState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { BUILDS, MORE_BUILDS, OFF_HAND_FOR } from '../../tools/fight-sim/builds';

const KINDS: OffHandKind[] = ['orb', 'tome', 'sideblade', 'quiver', 'bracer'];
const of = (kind: OffHandKind, tier: number) =>
  OFF_HAND_ITEMS.find((i) => i.tier === tier && i.equip!.doll!.offHand === kind)!;

/** An avatar on open ground beside a creature that cannot fall, wearing `ids`. */
function rig(...ids: string[]) {
  const s = createDemoState(5, 0, 'slice');
  s.weatherOverride = 'clear';
  s.world = { solidAt: () => 0 };
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const inv = s.entities.comps.inventory[me]!;
  const pools = s.entities.comps.pools[me]!;
  const wear = (id: string): void => {
    if (!inv.slots.some((x) => x?.item === id)) give(s, me, id, 1, 'start');
    expect(
      equip(
        s,
        me,
        inv.slots.findIndex((x) => x?.item === id),
      ),
    ).toBe(true);
  };
  ids.forEach(wear);
  const p = s.entities.comps.pos[me]!;
  const foe = spawnEnemy(s, 'creature.mossling', Math.round(p.x / 256) + 18, Math.round(p.y / 256));
  s.entities.comps.pools[foe]!.hpMax = 100_000;
  s.entities.comps.pools[foe]!.hp = 100_000;
  /** What one blow of a family does: Health lost, and points on the stagger bar. */
  const blow = (tag: string): { hp: number; stagger: number } => {
    const pf = s.entities.comps.pools[foe]!;
    const st = s.entities.comps.stagger[foe]!;
    st.cur = 0;
    st.max = 1000;
    const hp = pf.hp;
    dealDamage(s, foe, {
      src: me,
      from: { x: 0, y: 0 },
      power: 100,
      rank: 0,
      mult: 100,
      stagger: 10,
      knock: 0,
      element: 100,
      heavy: false,
      tag,
    });
    return { hp: hp - pf.hp, stagger: st.cur };
  };
  const step = (...commands: Command[]): void => stepWorld(s, me, { commands });
  return { s, me, inv, pools, foe, wear, blow, step };
}

describe('the off-hand pieces (POW-M9-22)', () => {
  it('one of each kind at every tier, named, drawn and made by hand', () => {
    const drawn = new Set(SPRITES.map((x) => x.id));
    for (let tier = 1; tier <= 8; tier++)
      expect(
        OFF_HAND_ITEMS.filter((i) => i.tier === tier).map((i) => i.equip!.doll!.offHand),
      ).toEqual(KINDS);
    for (const i of OFF_HAND_ITEMS) {
      expect(ITEMS[i.id], i.id).toBe(i);
      expect(i.equip!.slot).toBe('off');
      expect(ITEM_STRINGS[i.nameKey]!.length, i.id).toBeLessThan(20);
      expect(ITEM_STRINGS[i.descKey], i.id).toBeTruthy();
      expect(drawn.has(i.icon), i.icon).toBe(true);
      expect(OFF_HAND_RECIPES.some((r) => r.result === i.id)).toBe(true);
    }
    for (const k of KINDS)
      for (const b of ['a', 'b']) expect(drawn.has(`doll.off_${k}_${b}`)).toBe(true);
  });

  it('no two things made at one bench take the same materials', () => {
    const key = (r: (typeof OFF_HAND_RECIPES)[number]): string =>
      `${r.station}:${r.ingredients
        .map((i) => `${i.item}x${i.qty}`)
        .sort()
        .join('+')}`;
    const all = Object.values(RECIPES).filter((r) => !r.enchant);
    for (const r of OFF_HAND_RECIPES)
      expect(
        all.filter((o) => key(o) === key(r)).map((o) => o.id),
        r.id,
      ).toEqual([r.id]);
  });

  it('a higher tier never does less, and a shield keeps the most defense and the only guard', () => {
    for (const k of KINDS)
      for (let t = 2; t <= 8; t++) {
        const lo = of(k, t - 1).equip!;
        const hi = of(k, t).equip!;
        hi.mods!.forEach((m, i) => {
          const was = lo.mods![i]!;
          const size = Math.abs(m.pct ?? m.add ?? 0);
          expect(size, `${k} ${t} ${m.stat}`).toBeGreaterThanOrEqual(
            Math.abs(was.pct ?? was.add ?? 0),
          );
        });
        expect(hi.defense!).toBeGreaterThanOrEqual(lo.defense!);
      }
    const shields = Object.values(ITEMS).filter((i) => i.equip?.doll?.offHand === 'shield');
    for (let t = 1; t <= 8; t++) {
      const least = Math.min(...shields.filter((x) => x.tier === t).map((x) => x.equip!.defense!));
      for (const k of KINDS)
        expect(of(k, t).equip!.defense!, `${k} ${t}`).toBeLessThanOrEqual(least);
    }
    const r = rig('item.sideblade_iron');
    expect(hasShield(r.s, r.me)).toBe(false);
    setGuard(r.s, r.me, true);
    expect(r.s.entities.comps.fighter[r.me]!.guard).toBe(false);
  });

  it('a quiver makes arrows hit harder and nothing else, and gives some back', () => {
    const plain = rig();
    const q = rig('item.quiver_storm');
    const pct = 100 + OFF_HAND.quiver.arrowPct[8];
    // The same seed rolls the same crits, so only the quiver tells them apart.
    const a = Array.from({ length: 40 }, () => [plain.blow('archery').hp, q.blow('archery').hp]);
    for (const [was, now] of a) expect(Math.abs(now! - (was! * pct) / 100)).toBeLessThanOrEqual(1);
    expect(rig('item.quiver_storm').blow('blades')).toEqual(rig().blow('blades'));
    const spent = (r: ReturnType<typeof rig>): number => {
      giveAmmo(r.s, r.me, 'item.arrow_t0', 900, 'start');
      const n = r.s.entities.comps.avatar[r.me]!.quiver!.n;
      const had = n[0]!;
      for (let i = 0; i < 400; i++) expect(takeArrows(r.s, r.me, 1).taken).toBe(1);
      return had - n[0]!;
    };
    expect(spent(rig())).toBe(400);
    const kept = 100 - (100 * spent(rig('item.quiver_storm'))) / 400;
    expect(Math.abs(kept - OFF_HAND.quiver.arrowSavePct[8])).toBeLessThan(8);
  });

  it('a bracer fills a stagger bar faster by hand, not by spell or arrow', () => {
    const plain = rig();
    const b = rig('item.bracer_iron');
    const more = (tag: string): number => b.blow(tag).stagger / plain.blow(tag).stagger;
    expect(more('heavy')).toBeCloseTo(1 + OFF_HAND.bracer.staggerPct[2] / 100, 1);
    expect(more('blades')).toBeGreaterThan(1);
    expect(more('ember')).toBe(1);
    expect(more('archery')).toBe(1);
  });

  it('a sideblade makes a dodge cheaper', () => {
    const cost = (...ids: string[]): number => {
      const r = rig(...ids);
      const had = r.pools.sta;
      r.step({ type: 'dodge', dir: 2 });
      return had - r.pools.sta;
    };
    expect(cost()).toBe(COMBAT.dodge.cost);
    expect(cost('item.sideblade_iron')).toBe(
      (COMBAT.dodge.cost * (100 + OFF_HAND.sideblade.dodgeCost[2])) / 100,
    );
  });

  it('a tome and caster cloth give Health', () => {
    const r = rig('item.tome_silk', 'item.robe_silk', 'item.hood_silk', 'item.skirt_silk');
    expect(r.pools.hpMax).toBe(COMBAT.pools.hpMax + OFF_HAND.tome.hpMax[2] + MAGIC.cloth.hpMax[2]);
    // A full pool stays full.
    expect(r.pools.hp).toBe(r.pools.hpMax);
  });

  it('taking a piece off and putting it on again never heals', () => {
    const r = rig('item.tome_skycloth');
    r.pools.hp = 50;
    r.pools.foc = 100;
    for (let i = 0; i < 5; i++) {
      expect(unequip(r.s, r.me, 'off')).toBe(true);
      r.wear('item.tome_skycloth');
    }
    expect(r.pools.hp).toBe(50);
    expect(r.pools.foc).toBe(100);
    // Nor in a fight, for a wound smaller than what the piece gives.
    r.pools.lastCombat = r.s.tick;
    r.pools.hp = r.pools.hpMax - 5;
    const had = r.pools.hp;
    expect(unequip(r.s, r.me, 'off')).toBe(true);
    r.wear('item.tome_skycloth');
    expect(r.pools.hp).toBeLessThanOrEqual(had);
  });
});

describe('the fight simulator', () => {
  it('trains every build in a skill that exists (a maul was once trained in none)', () => {
    for (const b of [...BUILDS, ...MORE_BUILDS]) {
      expect(SKILLS[b.skill], b.id).toBeDefined();
      expect(KINDS).toContain(OFF_HAND_FOR[b.id]);
    }
  });
});

describe('schema 70 to 71', () => {
  it('gives a saved mage in silk the Health of the cloth and the new recipes, and flags nothing', () => {
    const before = (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-70.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;
    expect(before.schema).toBe(70);
    const was = deserializeState(before.sim);
    const me = was.entities.comps.avatar.findIndex((a) => a);
    expect(was.entities.comps.inventory[me]!.equipment.body!.item).toBe('item.robe_silk');
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const now = deserializeState(up.sim);
    expect(now.entities.comps.pools[me]!.hpMax).toBeGreaterThan(
      was.entities.comps.pools[me]!.hpMax,
    );
    const known = now.entities.comps.inventory[me]!.recipes;
    for (const r of OFF_HAND_RECIPES.filter((x) => x.learn === 'start'))
      expect(known).toContain(r.id);
    expect(validateSave(up).reasons).toEqual([]);
  });
});
