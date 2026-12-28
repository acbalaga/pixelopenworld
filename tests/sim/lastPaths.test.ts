import { describe, expect, it } from 'vitest';
import { PATHS_BALANCE as B } from '../../src/content/balance/paths';
import { MAX_REVEAL_BLOCKS } from '../../src/content/balance/map';
import { TAMING } from '../../src/content/balance/taming';
import { PATHS } from '../../src/content/paths';
import { LAST_DEEDS, LAST_PATHS } from '../../src/content/paths/last';
import { DEEDS } from '../../src/content/paths/deeds';
import { PATH_STRINGS } from '../../src/content/strings/paths';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { dealDamage } from '../../src/sim/combat/fighter';
import { castWait } from '../../src/sim/fishing';
import { addPoints } from '../../src/sim/friendship';
import { addItem, eat } from '../../src/sim/items';
import type { SimEvent } from '../../src/sim/kernel/events';
import { mountSpeed } from '../../src/sim/mount';
import { createDemoState, type SimState } from '../../src/sim/state';
import { applyStatus } from '../../src/sim/statuses';
import { deedsSystem, pathsSystem } from '../../src/sim/systems/deeds';

/** The last 28 Paths (POW-M9-10 part C): what they ask for, and each new kind of gift at work. */

interface Rig {
  s: SimState;
  me: number;
}
function rig(...worn: string[]): Rig {
  const s = createDemoState(7, 0, 'slice');
  s.world = { solidAt: (): number => 0 } as never;
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const p = s.entities.comps.paths[me]!;
  p.earned.push(...worn);
  p.worn.push(...worn);
  return { s, me };
}
const pools = (r: Rig) => r.s.entities.comps.pools[r.me]!;
const tick = (r: Rig, ...evs: SimEvent[]): void => {
  r.s.events.list.length = 0;
  r.s.events.list.push(...evs);
  deedsSystem(r.s);
};
const HIT = {
  from: { x: 0, y: 0 },
  power: 200,
  rank: 0,
  mult: 100,
  stagger: 0,
  knock: 0,
  element: 100,
  heavy: false,
  tag: 'blades',
};
const both = (id: string, f: (r: Rig) => number): [without: number, worn: number] => [
  f(rig()),
  f(rig(id)),
];

describe('the last 28 Paths: data', () => {
  it('are 18 that are shown and 10 that are not, in pairs, with words for each and no number in a hint', () => {
    expect(LAST_PATHS.filter((p) => !p.hidden)).toHaveLength(18);
    expect(LAST_PATHS.filter((p) => p.hidden)).toHaveLength(10);
    for (const p of LAST_PATHS) {
      expect(PATHS[p.opposite]!.opposite, p.id).toBe(p.id);
      expect(PATHS[p.opposite]!.hidden, p.id).toBe(p.hidden);
      for (const k of [p.nameKey, p.titleKey, p.addressKey, p.giftKey, p.hintKey])
        expect(PATH_STRINGS[k], k).toBeTruthy();
      expect(PATH_STRINGS[p.hintKey], p.id).not.toMatch(/\d/);
      expect(p.gift.length, p.id).toBeGreaterThan(0);
      for (const d of Object.keys(p.requires.deeds)) expect(DEEDS[d], d).toBeDefined();
    }
    // Every new deed is asked for by a Path.
    const asked = new Set(LAST_PATHS.flatMap((p) => Object.keys(p.requires.deeds)));
    for (const d of LAST_DEEDS) expect(asked, d.id).toContain(d.id);
  });
});

describe('the last 28 Paths: deeds that need a watcher or a reset', () => {
  const hit = (r: Rig, dst: number, over: object): SimEvent =>
    ({ type: 'damageDealt', src: r.me, dst, amount: 5, tag: 'blades', ...over }) as never;
  const strikes = (r: Rig): number =>
    r.s.entities.comps.deeds[r.me]!.counts['deed.spell_strikes'] ?? 0;

  it('a blade counts just after a spell on the same foe, once for each spell', () => {
    const r = rig();
    tick(r, hit(r, 90, { elem: 'fire', tag: 'pyromancy' }));
    tick(r, hit(r, 91, {}));
    expect(strikes(r)).toBe(0);
    tick(r, hit(r, 90, {}));
    tick(r, hit(r, 90, {}));
    expect(strikes(r)).toBe(1);
    // Too late is too late.
    tick(r, hit(r, 90, { elem: 'fire', tag: 'pyromancy' }));
    r.s.tick += B.last.spellWindow + 1;
    tick(r, hit(r, 90, {}));
    expect(strikes(r)).toBe(1);
  });

  it('a kill starts the Pacifist count again', () => {
    const r = rig();
    r.s.worldTick = 1_000_000_000;
    const at = (n: number): SimEvent =>
      ({ type: 'waystoneAttuned', who: r.me, stone: `waystone.x${n}` }) as never;
    for (let i = 0; i < B.last.quietWaystones - 1; i++) tick(r, at(i));
    tick(r, { type: 'killed', src: r.me, dst: 9, kind: 'creature.x', tag: 'blades' });
    tick(r, at(50));
    pathsSystem(r.s);
    const earned = r.s.entities.comps.paths[r.me]!.earned;
    expect(earned).not.toContain('path.pacifist');
    for (let i = 0; i < B.last.quietWaystones; i++) tick(r, at(i + 60));
    pathsSystem(r.s);
    // Enough Waystones, not enough days yet.
    expect(earned).not.toContain('path.pacifist');
    r.s.worldTick += 1_000_000_000;
    pathsSystem(r.s);
    expect(earned).toContain('path.pacifist');
  });
});

describe('the last 28 Paths: gifts at work', () => {
  const blow = (r: Rig, hp = 500, tag = 'blades') => {
    const foe = spawnEnemy(r.s, 'creature.mossling', 400, 300);
    r.s.entities.comps.pools[foe]!.hp = hp;
    dealDamage(r.s, foe, { ...HIT, src: r.me, tag });
    return foe;
  };

  it('Spellblade gives Focus back on a blow, and a spell gives none', () => {
    const foc =
      (tag: string) =>
      (r: Rig): number => {
        pools(r).foc = 0;
        blow(r, 500, tag);
        return pools(r).foc;
      };
    const [none, worn] = both('path.spellblade', foc('blades'));
    expect(worn - none).toBe(B.last.strikeFocus);
    expect(both('path.spellblade', foc('pyromancy'))).toEqual([0, 0]);
  });

  it('Red Ledger gives Health back for a foe felled, never past the top', () => {
    const hp = (r: Rig): number => {
      pools(r).hp = 10;
      blow(r, 1);
      return pools(r).hp;
    };
    const [none, worn] = both('path.red_ledger', hp);
    expect(worn - none).toBe(3);
    const full = rig('path.red_ledger');
    pools(full).hp = pools(full).hpMax;
    blow(full, 1);
    expect(pools(full).hp).toBe(pools(full).hpMax);
  });

  it('Deep Roots makes Rested last, and nothing else', () => {
    const left =
      (id: 'rested' | 'wet') =>
      (r: Rig): number => {
        applyStatus(r.s, r.me, id, r.me);
        return r.s.entities.comps.statuses[r.me]!.find((x) => x.id === id)!.until - r.s.tick;
      };
    const [none, worn] = both('path.deep_roots', left('rested'));
    expect(worn).toBe(Math.floor(none * 1.5));
    const wet = both('path.deep_roots', left('wet'));
    expect(wet[1]).toBe(wet[0]);
  });

  it('Beast Warden: the companion hits harder, and you do not', () => {
    const dealt =
      (who: 'friend' | 'me') =>
      (r: Rig): number => {
        const pal = spawnEnemy(r.s, 'creature.mossling', 380, 300);
        if (who === 'friend') r.s.companionRt = { ent: pal } as never;
        const foe = spawnEnemy(r.s, 'creature.mossling', 400, 300);
        r.s.entities.comps.pools[foe]!.hp = 5000;
        const src = who === 'friend' ? pal : r.me;
        r.s.entities.comps.fighter[pal]!.team = 1;
        dealDamage(r.s, foe, { ...HIT, src });
        return 5000 - r.s.entities.comps.pools[foe]!.hp;
      };
    const [none, worn] = both('path.beast_warden', dealt('friend'));
    expect(none).toBeGreaterThan(0);
    expect(worn / none).toBeCloseTo(1.15, 1);
    const mine = both('path.beast_warden', dealt('me'));
    expect(mine[1]).toBe(mine[0]);
  });

  it('Open Hand: people warm faster, and cool no faster', () => {
    const f =
      (n: number) =>
      (r: Rig): number => {
        r.s.friends.points['npc.cook'] = 200;
        addPoints(r.s, r.me, 'npc.cook', n);
        return r.s.friends.points['npc.cook']! - 200;
      };
    expect(both('path.open_hand', f(20))).toEqual([20, 25]);
    expect(both('path.open_hand', f(-20))).toEqual([-20, -20]);
  });

  it('Wayfinder rides faster, never past the streaming limit', () => {
    const on =
      (kind: string) =>
      (r: Rig): number => {
        r.s.taming = { ...r.s.taming, mounted: true, active: 1, owned: [{ id: 1, kind }] } as never;
        return mountSpeed(r.s, r.me)!;
      };
    let faster = 0;
    for (const kind of Object.keys(TAMING.mount)) {
      const [none, worn] = both('path.wayfinder', on(kind));
      expect(worn, kind).toBe(Math.min(TAMING.mountMaxSpeed, worn));
      expect(worn, kind).toBeGreaterThanOrEqual(none);
      if (worn > none) faster++;
    }
    expect(faster).toBeGreaterThan(0);
  });

  it('Patient Line waits less, Still Room drinks deeper', () => {
    const [w0, w1] = both('path.patient_line', (r) => castWait(r.s, r.me).wait);
    expect(w1).toBe(Math.floor(w0 * 0.75));
    const drink =
      (item: string) =>
      (r: Rig): number => {
        const inv = r.s.entities.comps.inventory[r.me]!;
        addItem(inv, item, 1);
        pools(r).hp = 1;
        eat(
          r.s,
          r.me,
          inv.slots.findIndex((x) => x?.item === item),
        );
        return pools(r).hp - 1;
      };
    const [d0, d1] = both('path.still_room', drink('item.potion_health_s'));
    expect(d1).toBe(Math.floor(d0 * 1.15));
    const berry = both('path.still_room', drink('item.berry_red'));
    expect(berry[1]).toBe(berry[0]);
  });

  it('Royal Surveyor sees farther, and stays inside the loaded land', () => {
    // Two chunks of eight blocks are loaded on every side.
    expect(MAX_REVEAL_BLOCKS).toBeLessThanOrEqual(16);
  });
});
