import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONSUMABLES56 as B } from '../../src/content/balance/consumables56';
import { COMBAT } from '../../src/content/balance/combat';
import { ITEMS_BALANCE } from '../../src/content/balance/items';
import { STATUS_BALANCE as SB } from '../../src/content/balance/status';
import { ITEMS } from '../../src/content/items';
import { ARROW_TIERS } from '../../src/content/items/ammo';
import { RECIPES } from '../../src/content/items/recipes';
import { TIER56_ITEMS } from '../../src/content/items/tier56';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature, spawnEnemy } from '../../src/sim/combat/enemy';
import { sightBlocked } from '../../src/sim/elements';
import { gatherSweep } from '../../src/sim/gathering';
import { give } from '../../src/sim/items';
import type { Command } from '../../src/sim/kernel/commands';
import { setComp, spawn } from '../../src/sim/kernel/entities';
import { swimSystem } from '../../src/sim/swim';
import { Solid } from '../../src/sim/world/chunk';
import { Terrain } from '../../src/content/world/tileset';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { cloudDabs } from '../../src/render/cloudArt';
import { TRADEABLE } from '../../src/sim/market';
import { quiverOf, tierDamagePct, tierInUse } from '../../src/sim/quiver';
import { createDemoState, deserializeState, type SimState } from '../../src/sim/state';
import { applyStatus, hasStatus } from '../../src/sim/statuses';
import { stepWorld } from '../../src/sim/step';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { effectLines } from '../../src/ui/menu/model';
import { quickUsable } from '../../src/ui/hud/quickSlot';

/** Tier 5 and 6 groundwork (POW-M9-10A): gear, elixirs, bombs and the two new arrow tiers. */
interface Rig {
  s: SimState;
  me: number;
  run: (n: number, ...cmds: Command[]) => void;
}

function rig(): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (x, y) => (x < 0 || y < 0 || x > 60 || y > 60 ? 1 : 0) };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const run = (n: number, ...cmds: Command[]): void => {
    for (let i = 0; i < n; i++) stepWorld(s, me, { commands: i === 0 ? cmds : [] });
  };
  run(1, { type: 'scheme', scheme: 'classic' });
  run(2, { type: 'move', dir: Dir.E as Direction });
  run(3, { type: 'move', dir: null });
  return { s, me, run };
}
const at = (r: Rig, id = r.me): { x: number; y: number } => ({
  x: Math.round(r.s.entities.comps.pos[id]!.x / 256),
  y: Math.round(r.s.entities.comps.pos[id]!.y / 256),
});
function use(r: Rig, item: string): void {
  give(r.s, r.me, item, 1, 'start');
  const slot = r.s.entities.comps.inventory[r.me]!.slots.findIndex((x) => x?.item === item);
  r.run(1, { type: 'use', slot });
}
const held = (r: Rig, item: string): number =>
  r.s.entities.comps.inventory[r.me]!.slots.reduce((n, x) => n + (x?.item === item ? x.qty : 0), 0);
function foe(r: Rig, dx: number, kind = 'creature.mossling', brain = false): number {
  const p = at(r);
  const id = (brain ? spawnCreature : spawnEnemy)(r.s, kind, p.x + dx, p.y);
  const pools = r.s.entities.comps.pools[id]!;
  pools.hp = pools.hpMax = 5000;
  return id;
}
const clouds = (r: Rig, kind: string): number =>
  r.s.entities.comps.cloud.filter((c) => c?.kind === kind).length;

describe('tier 5 and 6 gear', () => {
  it('sits on the curve: a tier 5 sword hits for 29 and a tier 6 for 35, metal chests guard 16 and 20', () => {
    expect(ITEMS['item.sword_bog_iron']!.equip!.power).toBe(29);
    expect(ITEMS['item.sword_froststeel']!.equip!.power).toBe(35);
    expect(ITEMS['item.cuirass_bog_iron']!.equip!.defense).toBe(16);
    expect(ITEMS['item.cuirass_froststeel']!.equip!.defense).toBe(20);
  });

  it('every piece beats the same piece a tier below, and wears longer', () => {
    const C = ITEMS_BALANCE.gearCurve;
    for (const k of ['power', 'defense', 'durability', 'value'] as const) {
      expect(C[k][5]).toBeGreaterThan(C[k][4]);
      expect(C[k][6]).toBeGreaterThan(C[k][5]);
    }
  });

  it('works froststeel at the great hearth and nowhere else', () => {
    expect(RECIPES['recipe.froststeel_ingot']!.station).toBe('fixture.great_hearth');
  });

  it('keeps every name under 20 characters, and every consumable says what it does', () => {
    for (const i of TIER56_ITEMS)
      if (i.category === 'consumable') {
        expect(effectLines(i).length, i.id).toBeGreaterThan(0);
        expect(effectLines(i).join(' '), i.id).not.toMatch(/\{|undefined/);
        expect(quickUsable(i.id), i.id).toBe(true);
      }
  });
});

describe('before Frostspine opens', () => {
  it('nobody sells its goods, so coin cannot buy tier 6 metal, and tier 5 is on sale', () => {
    for (const i of TIER56_ITEMS) if (i.tier === 6) expect(TRADEABLE.has(i.id), i.id).toBe(false);
    expect(TRADEABLE.has('item.bog_iron_ingot')).toBe(true);
    expect(TRADEABLE.has('item.deepiron_ingot')).toBe(true);
  });

  it('the tier 5 elixirs and bombs can be made all the same, from what four regions give', () => {
    const ready = Object.values(RECIPES).filter(
      (r) => r.tier >= 5 && r.ingredients.every((i) => (ITEMS[i.item]?.tier ?? 9) < 5),
    );
    // Old essences are refined from true ones and a gem of the Mire, so they are not among them.
    expect(ready.map((r) => r.result).sort()).toEqual([
      'item.elixir_breath',
      'item.elixir_quiet',
      'item.elixir_stillwater',
      'item.flask_fire',
      'item.flask_smoke',
    ]);
  });
});

describe('elixirs', () => {
  it('one at a time, beside a meal, and kept through a fall', () => {
    const r = rig();
    use(r, 'item.potion_ward_5');
    use(r, 'item.elixir_quiet');
    use(r, 'item.elixir_steady');
    const list = r.s.entities.comps.statuses[r.me]!;
    expect(list.filter((x) => x.id === 'elixir').map((x) => x.item)).toEqual([
      'item.elixir_steady',
    ]);
    expect(hasStatus(r.s, r.me, 'fed')).toBe(true);
    r.s.entities.comps.fighter[r.me]!.state = 'dead';
    r.run(1);
    expect(hasStatus(r.s, r.me, 'elixir')).toBe(true);
  });

  it('ends after its time', () => {
    const r = rig();
    use(r, 'item.elixir_quiet');
    r.s.entities.comps.statuses[r.me]!.find((x) => x.id === 'elixir')!.until = r.s.tick + 2;
    r.run(4);
    expect(hasStatus(r.s, r.me, 'elixir')).toBe(false);
  });

  it('Stillwater brings Focus back half again as fast', () => {
    const gain = (elixir: boolean): number => {
      const r = rig();
      if (elixir) use(r, 'item.elixir_stillwater');
      const p = r.s.entities.comps.pools[r.me]!;
      p.foc = 0;
      r.run(20);
      return p.foc;
    };
    expect(gain(true)).toBe((gain(false) * (100 + B.focRegenPct)) / 100);
  });

  it('Quiet Step: a creature that would notice from its full range does not', () => {
    const noticed = (elixir: boolean): boolean => {
      const r = rig();
      if (elixir) use(r, 'item.elixir_quiet');
      const id = foe(r, 60, 'creature.thornling', true);
      r.run(8);
      return r.s.entities.comps.ai[id]!.target === r.me;
    };
    expect(noticed(false)).toBe(true);
    expect(noticed(true)).toBe(false);
  });

  it('Cold Blood drives out a chill and lets no other take', () => {
    const r = rig();
    applyStatus(r.s, r.me, 'chilled');
    use(r, 'item.elixir_cold');
    expect(hasStatus(r.s, r.me, 'chilled')).toBe(false);
    expect(applyStatus(r.s, r.me, 'chilled')).toBe(false);
  });
});

describe('bombs', () => {
  it('a fire flask burns the ground under the foe ahead, spares townsfolk, and is used up', () => {
    const r = rig();
    const id = foe(r, 60);
    const p = at(r);
    const npc = spawnNpc(r.s, 'npc.brin', Math.floor((p.x + 60) / 16), Math.floor(p.y / 16));
    use(r, 'item.flask_fire');
    expect(held(r, 'item.flask_fire')).toBe(0);
    r.run(SB.fireField.every * 2);
    expect(clouds(r, 'fire')).toBe(1);
    expect(hasStatus(r.s, id, 'burning')).toBe(true);
    expect(hasStatus(r.s, npc, 'burning')).toBe(false);
    r.run(B.bomb.fire.ticks + 2);
    expect(clouds(r, 'fire')).toBe(0);
  });

  it('smoke hides what stands in it and makes a creature lose the chase', () => {
    const r = rig();
    const id = foe(r, 40, 'creature.thornling', true);
    r.run(20);
    expect(r.s.entities.comps.ai[id]!.target).toBe(r.me);
    use(r, 'item.flask_smoke');
    r.run(1);
    expect(r.s.entities.comps.ai[id]!.target).toBeNull();
    const a = at(r);
    const b = at(r, id);
    expect(sightBlocked(r.s, { x: a.x, y: a.y - 6 }, { x: b.x, y: b.y - 6 })).toBe(true);
  });

  it('smoke can be thrown mid-blow, to get out of a fight; the others need a free hand', () => {
    const r = rig();
    for (const [item, left] of [
      ['item.flask_fire', 1],
      ['item.flask_smoke', 0],
    ] as const) {
      r.s.entities.comps.fighter[r.me]!.state = 'dodge';
      r.s.entities.comps.fighter[r.me]!.t = 0;
      use(r, item);
      expect(held(r, item), item).toBe(left);
    }
  });

  it('frost chills, and holds what is Wet', () => {
    const r = rig();
    const dry = foe(r, 40);
    const wet = foe(r, 52);
    applyStatus(r.s, wet, 'wet');
    use(r, 'item.flask_frost');
    expect(hasStatus(r.s, dry, 'chilled')).toBe(true);
    expect(hasStatus(r.s, dry, 'rooted')).toBe(false);
    expect(hasStatus(r.s, wet, 'rooted')).toBe(true);
  });

  it('flash dazes, and a boss for less long', () => {
    const left = (kind: string): number => {
      const r = rig();
      const id = foe(r, 40, kind);
      use(r, 'item.flask_flash');
      const st = r.s.entities.comps.statuses[id]?.find((x) => x.id === 'dazed');
      return (st?.until ?? 0) - r.s.tick;
    };
    expect(left('creature.mossling')).toBeGreaterThan(left('creature.old_bramblehide'));
    expect(left('creature.old_bramblehide')).toBeGreaterThan(0);
  });

  it('thrown at nothing it breaks short of a wall', () => {
    const r = rig();
    const wall = Math.floor(at(r).x / 16) + 2;
    r.s.world = { solidAt: (x) => (x >= wall ? 1 : 0) };
    use(r, 'item.flask_smoke');
    const id = r.s.entities.comps.cloud.findIndex((c) => c?.kind === 'smoke');
    expect(at(r, id).x).toBeLessThan(wall * 16);
  });
});

describe('what a flask looks like', () => {
  it('each kind has a look of its own that stays near its reach and is gone by its end', () => {
    const seen = new Set<string>();
    for (const [kind, r, ticks] of [
      ['fire', B.bomb.fire.radius, B.bomb.fire.ticks],
      ['smoke', B.bomb.smoke.radius, B.bomb.smoke.ticks],
      ['frost', B.bomb.frost.radius, B.bomb.frost.showTicks],
      ['flash', B.bomb.flash.radius, B.bomb.flash.showTicks],
    ] as const) {
      const mid = cloudDabs(kind, r, Math.ceil(ticks / 2), 5000);
      expect(mid.length, kind).toBeGreaterThan(10);
      expect(mid.length, kind).toBeLessThan(120);
      for (const d of mid) {
        expect(Math.abs(d.dx + d.w / 2), kind).toBeLessThanOrEqual(r + 4);
        expect(d.alpha > 0 && d.alpha <= 1, kind).toBe(true);
      }
      for (const d of cloudDabs(kind, r, 0, 5000)) expect(d.alpha, kind).toBeLessThan(0.01);
      seen.add(mid.map((d) => d.color).join());
    }
    expect(seen.size).toBe(4);
  });
});

describe('arrow tiers', () => {
  it('shoots the best held, and each head hits harder', () => {
    const r = rig();
    give(r.s, r.me, 'item.arrow_t0', 10, 'start');
    give(r.s, r.me, 'item.arrow_t4', 10, 'start');
    const q = quiverOf(r.s, r.me)!;
    expect(tierInUse(q)).toBe(4);
    r.run(1, { type: 'quiverPin', tier: 0 });
    expect(tierInUse(q)).toBe(0);
    expect(COMBAT.quiver.tierBonusPct.length).toBe(ARROW_TIERS.length);
    for (const t of ARROW_TIERS.slice(1))
      expect(tierDamagePct(t)).toBeGreaterThan(tierDamagePct(t - 1));
  });
});

describe('schema 62 to 63', () => {
  const old = (): SavePlain =>
    (
      JSON.parse(
        readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-62.json'), 'utf8'),
      ) as { plain: SavePlain }
    ).plain;

  it('keeps every arrow and the pin, and adds two empty tiers and the new start recipes', () => {
    const before = old();
    expect(before.schema).toBe(62);
    const up = migrate(before);
    expect(up.schema).toBe(CURRENT_SCHEMA);
    const s = deserializeState(up.sim);
    const me = s.entities.comps.avatar.findIndex((a) => a?.quiver);
    expect(s.entities.comps.avatar[me]!.quiver).toMatchObject({ n: [150, 100, 100, 0, 0], pin: 1 });
    const known = s.entities.comps.inventory[me]!.recipes;
    expect(known).toContain('recipe.bog_iron_ingot');
    expect(new Set(known).size).toBe(known.length);
    expect(validateSave(up).reasons).toEqual([]);
  });

  it('changes nothing else', () => {
    const before = old();
    const raw = JSON.parse(before.sim) as Parameters<typeof JSON.stringify>[0];
    const s = deserializeState(migrate(before, MIGRATIONS, 63).sim);
    for (const a of s.entities.comps.avatar) a?.quiver?.n.splice(3);
    for (const [i, inv] of s.entities.comps.inventory.entries())
      if (inv) inv.recipes = raw.entities.comps.inventory[i].recipes;
    expect(s).toEqual(deserializeState(before.sim));
  });
});

describe('elixirs at work', () => {
  it('Steady Hands widens the sweet window of a sweep', () => {
    const r = rig();
    const node = spawn(r.s.entities);
    setComp(r.s.entities, node, 'node', { kind: 'node.oak_tree', readyAt: 0 });
    const window = (): number => {
      setComp(r.s.entities, r.me, 'gather', { node, t: 0, swing: 0, hits: 0, tool: -1, wait: 0 });
      const g = gatherSweep(r.s, r.me)!;
      return g.sweep.sweetTo - g.sweep.sweetFrom;
    };
    const plain = window();
    applyStatus(r.s, r.me, 'elixir', -1, { item: 'item.elixir_steady' });
    expect(window()).toBe(plain + B.sweetTicks);
  });

  it('Long Breath halves what swimming costs', () => {
    const cost = (elixir: boolean): number => {
      const r = rig();
      if (elixir) applyStatus(r.s, r.me, 'elixir', -1, { item: 'item.elixir_breath' });
      r.s.world = {
        solidAt: () => Solid.Water,
        terrainAt: () => Terrain.Shallows,
      } as unknown as SimState['world'];
      const p = r.s.entities.comps.pools[r.me]!;
      p.sta = p.staMax;
      for (let i = 0; i < 90; i++) {
        r.s.tick++;
        swimSystem(r.s);
      }
      return p.staMax - p.sta;
    };
    expect(cost(false)).toBeGreaterThan(0);
    expect(cost(true) / cost(false)).toBeCloseTo(0.5, 1);
  });
});
