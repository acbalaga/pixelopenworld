import { describe, expect, it } from 'vitest';
import { UNDERCROFT as UC } from '../../src/content/balance/undercroft';
import { ITEMS } from '../../src/content/items';
import { LODE_CHAINS } from '../../src/content/world/dungeons/lodestoneHalls';
import { BOTTOM_FLAG, SLEEPER_LAMPS } from '../../src/content/world/dungeons/theBottom';
import { UNDERCROFT_BUILT } from '../../src/content/world/dungeons/undercroft';
import { WEIGHER_CHAINS } from '../../src/content/world/dungeons/weighingRooms';
import { fireTakePct } from '../../src/sim/bossFires';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { weighsPct } from '../../src/sim/under/hook';
import { ironIn, ironOn } from '../../src/sim/under/iron';
import { inPan, weightOf } from '../../src/sim/under/weight';
import { healthAfter } from '../../src/sim/combat/fighter';
import { SONG_BY_ID } from '../../src/content/festivals/songs';
import { northTurns } from '../../src/sim/deepPieces';
import { useGadget } from '../../src/sim/gadgets';
import { hasStatus } from '../../src/sim/mods';
import { startSong, whyNotPlay } from '../../src/sim/performance';
import type { DungeonBot } from '../support/dungeonBot';
import {
  at,
  beast,
  boss,
  comp,
  flags,
  holds,
  learn,
  light,
  local,
  reload,
  run,
  said,
  tough,
  wears,
} from '../support/underBot';
import '../support/content';

/**
 * The Undercroft's last five depths (POW-M9-09 part B): iron and what pulls it, a place with nothing to see by,
 * what somebody weighs, doors that are all the same, and lamps that had better be out. Each boss has its way
 * past that is not a fight. The walk through every depth is in `dungeonWalks`.
 */
const [LODESTONE, LISTENING, WEIGHING, STRAIGHT, BOTTOM] = UNDERCROFT_BUILT.slice(5);
const PLATE = [
  ['body', 'item.cuirass_iron'],
  ['head', 'item.helm_iron'],
  ['legs', 'item.greaves_iron'],
] as const;
const plated = (b: DungeonBot): void => PLATE.forEach(([slot, item]) => wears(b, slot, item));
const steps = (ev: SimEvent[]): string[] =>
  ev.flatMap((e) => (e.type === 'channel' ? [String(e.step)] : []));
const near = (b: DungeonBot, x: number, y: number): void => {
  const t = b.d.regionTile(b.room, { x, y });
  Object.assign(comp(b, b.me, 'pos'), { x: (t.x * 16 + 8) * 256, y: (t.y * 16 + 14) * 256 });
};
/** Runs until a boss stands and draws, or weighs. */
const channels = (b: DungeonBot, id: number): void => {
  comp(b, id, 'pools').hp = Math.floor(comp(b, id, 'pools').hpMax * 0.85);
  for (let i = 0; i < 1500; i++) if (steps(run(b, 1)).includes('begun')) return;
  throw new Error('it never began');
};

describe('the Lodestone Halls', () => {
  it('know iron from what only sounds like it', () => {
    expect(ironIn('item.cuirass_iron')).toBe(2);
    expect(ironIn('item.sword_iron')).toBe(1);
    for (const id of ['item.shield_wood', 'item.maul_oak', 'item.spear_ash'])
      if (ITEMS[id]) expect(ironIn(id), id).toBe(0);
    for (const id of Object.keys(ITEMS))
      if (/robe|tunic|cloak|silk|staff|bow_/.test(id)) expect(ironIn(id), id).toBe(0);
  });

  it('carry plate clean over a drop, and leave cloth where it stands', () => {
    const b = at(LODESTONE, 'm1', 10, 3);
    b.wait(60);
    expect(local(b)).toEqual([10, 3]);
    plated(b);
    expect(ironOn(b.s, b.me)).toBe(4);
    expect(said(run(b, 60))).toContain('flung');
    expect(local(b)[0]).toBeGreaterThan(16);
  });

  it('a sword can be walked against the pull, and plate can not', () => {
    const b = at(LODESTONE, 'm1', 7, 9);
    wears(b, 'main', 'item.sword_iron');
    run(b, 120, () => ({ type: 'move', dir: 2 }));
    expect(local(b)[0]).toBeGreaterThan(11);
    const p = at(LODESTONE, 'm1', 10, 9);
    plated(p);
    run(p, 120, () => ({ type: 'move', dir: 2 }));
    expect(local(p)[0]).toBeLessThan(10);
  });

  it('the block goes to whichever stone is awake, and nowhere with none', () => {
    const b = at(LODESTONE, 'm2', 3, 14);
    const block = b.fixtures('uc6_block')[0]!;
    expect(local(b, block)).toEqual([7, 11]);
    b.wait(60);
    expect(local(b, block)).toEqual([7, 11]);
    b.use('uc6_wake_n');
    b.wait(60);
    expect(local(b, block)[1]).toBeLessThan(11);
    const was = local(b, block);
    b.use('uc6_wake_none');
    b.wait(60);
    expect(local(b, block)).toEqual(was);
  });

  it('it draws iron harder than cloth, till a wall has it instead', () => {
    const b = at(LODESTONE, 'm5', 12, 12);
    tough(b);
    const id = boss(b);
    channels(b, id);
    const drawn = (): number => {
      near(b, 12, 13);
      const y = comp(b, b.me, 'pos').y;
      run(b, 10);
      return y - comp(b, b.me, 'pos').y;
    };
    const cloth = drawn();
    plated(b);
    expect(cloth).toBeGreaterThan(0);
    expect(drawn()).toBeGreaterThan(cloth * 1.5);
    const hp = comp(b, id, 'pools').hp;
    near(b, 6, 6);
    // In plate, a chain can still be reached by leaning on the stick.
    run(b, 8, () => ({ type: 'move', dir: 0, full: true }));
    run(b, 3, (i) => (i === 0 ? { type: 'interact' } : { type: 'move', dir: null }));
    expect(b.isOpen(LODE_CHAINS[0])).toBe(true);
    expect(comp(b, id, 'boss').stopped).toBe(1);
    expect(comp(b, id, 'pools').hp).toBeLessThan(hp);
  });

  it('or its rivets are struck round, the way the needles point, for Tinkering 50', () => {
    const b = at(LODESTONE, 'm5', 12, 12);
    tough(b);
    const id = boss(b);
    b.use('uc6_rivet_1');
    expect(b.isOpen('uc6_rivet_1')).toBe(false);
    learn(b, 'tinkering', 50);
    for (const n of [1, 2, 3, 4]) b.use(`uc6_rivet_${n}`);
    b.wait(10);
    expect(getComp(b.s.entities, id, 'boss')?.resolved ?? 'objective').toBe('objective');
    expect(flags(b)).toContain('cleared:boss.lodestone');
  });
});

describe('the Listening Dark', () => {
  const mine = (b: DungeonBot): number[] =>
    (b.s.deep?.sounds ?? []).flatMap((s) => (s.by === b.me ? [s.r] : []));
  it('shows nothing but what is heard: a step, and less of it for going softly', () => {
    const b = at(LISTENING, 'e1', 6, 4);
    run(b, 40);
    expect(mine(b)).toEqual([]);
    run(b, 20, () => ({ type: 'move', dir: 2, full: true }));
    expect(mine(b)).toContain(UC.sound.walk * 16);
    const soft = at(LISTENING, 'e1', 6, 4);
    run(soft, 20, () => ({ type: 'move', dir: 2 }));
    expect(Math.max(...mine(soft))).toBe(UC.sound.soft * 16);
  });

  it('glass rings underfoot', () => {
    const b = at(LISTENING, 'e4', 10, 7);
    run(b, 14, () => ({ type: 'move', dir: 2, full: true }));
    expect(mine(b)).toContain(UC.sound.glass * 16);
  });

  it('a Listener has nothing against whoever keeps still, and goes to a chime before a step', () => {
    const b = at(LISTENING, 'e5', 13, 13);
    for (const o of query(b.s.entities, 'ai')) comp(b, o, 'fighter').state = 'dead';
    tough(b);
    const id = beast(b, 'creature.listener', 13, 11);
    run(b, 150);
    expect(comp(b, id, 'ai').state).not.toBe('chase');
    expect(comp(b, b.me, 'pools').hp).toBe(100000);
    // Walking up and down in front of it is another matter.
    let after = false;
    run(b, 200, (i) => {
      after ||= comp(b, id, 'ai').target === b.me;
      return { type: 'move', dir: i % 30 < 15 ? 2 : 6, full: true };
    });
    expect(after).toBe(true);
  });

  it('the gate of the choir stands open once the great chime has been rung', () => {
    const b = at(LISTENING, 'e5', 13, 13);
    expect(b.isOpen('uc7_gate_choir')).toBe(false);
    b.use('uc7_chime_great');
    b.wait(35);
    expect(b.isOpen('uc7_gate_choir')).toBe(true);
    expect(b.s.deep!.sounds.some((s) => s.r === 30 * 16)).toBe(true);
  });
});

describe('the Weighing Rooms', () => {
  it('weigh you, your iron and your stones, and the first plate wants nine', () => {
    const b = at(WEIGHING, 'w1', 7, 8);
    expect(weightOf(b.s, b.me)).toBe(4);
    plated(b);
    expect(weightOf(b.s, b.me)).toBe(8);
    b.play(['step 9,6', 'wait 3']);
    expect(b.isOpen('uc8_gate_first')).toBe(false);
    b.play(['use uc8_pile_first', 'step 9,6', 'wait 3']);
    expect(weightOf(b.s, b.me)).toBe(9);
    expect(b.isOpen('uc8_gate_first')).toBe(true);
  });

  it('a pile gives six and takes them all back, and stones stay in their room', () => {
    const b = at(WEIGHING, 'w1', 7, 8);
    for (let i = 0; i < 6; i++) b.use('uc8_pile_first');
    expect(b.s.deep!.stones).toBe(6);
    b.use('uc8_pile_first');
    expect(b.s.deep!.stones).toBe(0);
    b.play(['use uc8_pile_first', ...Array<string>(4).fill('use uc8_pile_first')]);
    b.play(['step 9,6', 'wait 3', 'step 7,4', 'go w2']);
    expect(b.s.deep?.stones ?? 0).toBe(0);
  });

  it('there are always enough stones on the near side for the first beam, however they are left', () => {
    const b = at(WEIGHING, 'w2', 4, 6);
    const total = (): number =>
      inPan(b.s, 'fixture.uc8_pan_1a') + inPan(b.s, 'fixture.uc8_pan_1b') + (b.s.deep?.stones ?? 0);
    for (let i = 0; i < 9; i++) b.use(i % 2 ? 'uc8_pan_1a' : 'uc8_pan_1b');
    expect(total()).toBe(6);
  });

  it('the draft carries off the light, and the thin floor drops the heavy', () => {
    const b = at(WEIGHING, 'w3', 18, 2);
    b.wait(90);
    expect(local(b)[0]).toBeLessThan(10);
    const h = at(WEIGHING, 'w3', 15, 9);
    tough(h);
    plated(h);
    const ev = run(h, 40);
    expect(said(ev)).toContain('through');
    expect(local(h)[0]).toBeLessThan(9);
    expect(comp(h, h.me, 'pools').hp).toBeLessThan(100000);
    // In cloth it bears.
    const c = at(WEIGHING, 'w3', 15, 9);
    expect(said(run(c, 40))).not.toContain('through');
  });

  it('the Weigher hits as hard as you are heavy', () => {
    const b = at(WEIGHING, 'w5', 13, 13);
    const id = boss(b);
    const cloth = weighsPct(b.s, id, b.me);
    expect(cloth).toBe(UC.weigherPct * 4);
    plated(b);
    expect(weighsPct(b.s, id, b.me)).toBe(cloth * 2);
    expect(weighsPct(b.s, b.me, id)).toBe(100);
  });

  it('while it weighs, a chain drops one in the wrong pan. Or it is made a fair offer, for Bartering 60', () => {
    const b = at(WEIGHING, 'w5', 13, 13);
    tough(b);
    const id = boss(b);
    channels(b, id);
    near(b, 22, 7);
    b.use(WEIGHER_CHAINS[1]);
    run(b, 3);
    expect(comp(b, id, 'boss').stopped).toBe(1);
    b.use('uc8_trade');
    b.wait(4);
    expect(comp(b, id, 'boss').resolved).toBeFalsy();
    learn(b, 'bartering', 60);
    b.use('uc8_trade');
    b.wait(10);
    expect(flags(b)).toContain('cleared:boss.weigher');
  });
});

describe('the Long Straight', () => {
  const door = (b: DungeonBot, right: boolean): string => {
    const h = b.s.deep!.halls['c2']!;
    return `uc9_c2_door_${((right ? h.odd : (h.odd + 1) % 5) % 5) + 1}`;
  };
  it('five right in a row, a wrong one is the first again, and it is never the same thing twice', () => {
    const b = at(STRAIGHT, 'c2', 6, 4);
    b.wait(2);
    const seen: number[] = [b.s.deep!.halls['c2']!.what];
    for (let i = 0; i < 3; i++) {
      b.use(door(b, true));
      seen.push(b.s.deep!.halls['c2']!.what);
    }
    expect(b.s.deep!.halls['c2']!.run).toBe(3);
    b.use(door(b, false));
    expect(b.s.deep!.halls['c2']!.run).toBe(0);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1]);
    for (let i = 0; i < 5; i++) {
      expect(b.isOpen('uc9_gate_long')).toBe(false);
      b.use(door(b, true));
    }
    b.wait(3);
    expect(b.isOpen('uc9_gate_long')).toBe(true);
    // For good: a save remembers it.
    const j = getComp(reload(b).entities, b.me, 'journal')!;
    expect(j.flags).toContain('uc.straight.c2');
  });

  it('there is a stair for whoever stands with their back to it, and none for whoever looks', () => {
    const b = at(STRAIGHT, 'c4', 8, 6);
    b.play(['at 8,5 n', 'wait 120']);
    expect(b.isOpen('uc9_stair_shy')).toBe(false);
    b.play(['at 8,5 s', 'wait 60']);
    expect(b.isOpen('uc9_stair_shy')).toBe(true);
  });

  it('one Same Again is no trouble, and two are', () => {
    const b = at(STRAIGHT, 'c3', 5, 6);
    for (const o of query(b.s.entities, 'ai')) comp(b, o, 'fighter').state = 'dead';
    tough(b);
    const one = beast(b, 'creature.same_again', 7, 4);
    run(b, 90);
    expect(comp(b, one, 'ai').target ?? null).toBeNull();
    beast(b, 'creature.same_again', 8, 5);
    let after = false;
    for (let i = 0; i < 90; i++) {
      run(b, 1);
      after ||= comp(b, one, 'ai').target === b.me;
    }
    expect(after).toBe(true);
  });
});

describe('the Bottom', () => {
  const lit = ['go z2', 'use uc10_wick_2', 'go z3', 'use uc10_wick_3', 'go z2', 'go z4'];
  const all = ['use uc10_wick_1', ...lit, 'use uc10_wick_4', 'go z2', 'go z5', 'use uc10_wick_5'];
  const out = [
    ...[
      'go z2',
      'go z1',
      'use uc10_wick_1',
      'go z2',
      'use uc10_wick_2',
      'go z3',
      'use uc10_wick_3',
    ],
    ...['go z2', 'go z4', 'use uc10_wick_4', 'go z2', 'go z5', 'use uc10_wick_5'],
  ];
  it('opens once all five have burned, and can be put out again only in their order', () => {
    const b = at(BOTTOM, 'z1', 6, 4).play(all);
    expect(flags(b)).toContain(BOTTOM_FLAG);
    b.play(['use uc10_wick_5']);
    expect(b.isOpen('uc10_wick_5')).toBe(true);
    b.play(out);
    expect(flags(b).filter((f) => f.startsWith('uc.wick.'))).toEqual([]);
    b.play(['go z2', 'go z6']);
    expect(b.room).toBe('z6');
  });

  it('a lamp not all lit yet stays lit, so nobody has to begin again', () => {
    const b = at(BOTTOM, 'z1', 6, 4).play(['use uc10_wick_1', 'use uc10_wick_1']);
    expect(b.isOpen('uc10_wick_1')).toBe(true);
  });

  it('every lamp wakes another part of it, and in the dark a blow hardly reaches it', () => {
    const b = at(BOTTOM, 'z6', 16, 15);
    tough(b);
    const id = boss(b);
    expect(fireTakePct(b.s, id)).toBe(20);
    const struck = (n: number): Set<string> => {
      const seen = new Set<string>();
      for (let i = 0; i < 900; i++) {
        for (const l of SLEEPER_LAMPS.slice(0, n)) light(b, l);
        for (const e of run(b, 1))
          if (e.type === 'attackStarted' && e.id === id) seen.add(e.attack);
      }
      return seen;
    };
    expect([...struck(0)].every((a) => /hand|turn/.test(a))).toBe(true);
    expect(struck(4).size).toBeGreaterThanOrEqual(4);
  });

  it('its breath puts out the lamp nearest you', () => {
    const b = at(BOTTOM, 'z6', 24, 14);
    tough(b);
    boss(b);
    light(b, SLEEPER_LAMPS[2]);
    light(b, SLEEPER_LAMPS[3]);
    for (let i = 0; i < 1200 && b.isOpen(SLEEPER_LAMPS[3]); i++) run(b, 1);
    expect(b.isOpen(SLEEPER_LAMPS[3])).toBe(false);
  });

  it('or, with every lamp out, it is sung to, for Performance 70 or Taming 70', () => {
    const b = at(BOTTOM, 'z6', 16, 16);
    tough(b);
    boss(b);
    learn(b, 'taming', 70);
    light(b, SLEEPER_LAMPS[0]);
    b.use('uc10_lull');
    expect(b.isOpen('uc10_lull')).toBe(false);
    comp(b, b.fixtures(SLEEPER_LAMPS[0])[0]!, 'fixture').open = false;
    learn(b, 'taming', 0);
    b.use('uc10_lull');
    expect(b.isOpen('uc10_lull')).toBe(false);
    learn(b, 'performance', 70);
    b.use('uc10_lull');
    b.wait(10);
    expect(flags(b)).toContain('cleared:boss.sleeper');
  });

  it('dreams mind nobody while no lamp burns', () => {
    const b = at(BOTTOM, 'z3', 5, 3);
    for (const o of query(b.s.entities, 'ai')) comp(b, o, 'fighter').state = 'dead';
    tough(b);
    const id = beast(b, 'creature.dream', 8, 3);
    run(b, 90);
    expect(comp(b, id, 'ai').target ?? null).toBeNull();
    flags(b).push('uc.wick.1');
    let after = false;
    for (let i = 0; i < 120; i++) {
      run(b, 1);
      after ||= comp(b, id, 'ai').target === b.me;
    }
    expect(after).toBe(true);
  });
});

describe('what the last five depths give', () => {
  it("Yesterday's Coat puts whoever would have fallen back where they stood, once a day", () => {
    const b = at(STRAIGHT, 'c1', 6, 3);
    wears(b, 'body', 'item.yesterdays_coat');
    run(b, 120, (i) => (i < 60 ? { type: 'move', dir: 2 } : { type: 'move', dir: null }));
    const p = comp(b, b.me, 'pos');
    const was = { ...b.s.trail![0]! };
    expect(p.x).toBeGreaterThan(was.x);
    const pools = comp(b, b.me, 'pools');
    expect(healthAfter(b.s, b.me, -40)).toBe(Math.ceil((pools.hpMax * UC.coat.hpPct) / 100));
    expect({ x: p.x, y: p.y }).toEqual(was);
    // Once a day.
    expect(healthAfter(b.s, b.me, -40)).toBeLessThanOrEqual(0);
  });

  it('North turns one arrow, and then has to find itself again', () => {
    const b = at(STRAIGHT, 'c1', 6, 3);
    expect(northTurns(b.s, b.me)).toBe(false);
    wears(b, 'accessory', 'item.north_ring');
    expect(northTurns(b.s, b.me)).toBe(true);
    expect(northTurns(b.s, b.me)).toBe(false);
    run(b, UC.northTicks);
    expect(northTurns(b.s, b.me)).toBe(true);
  });

  it("the Listener's Bell shows what is alive for a moment, and then rests", () => {
    const b = at(STRAIGHT, 'c1', 6, 3);
    const slot = holds(b, 'item.listeners_bell');
    useGadget(b.s, b.me, slot);
    expect(b.s.heed).toBe(b.s.tick + UC.bell.ticks);
    run(b, UC.bell.ticks + 1);
    const was = b.s.heed;
    useGadget(b.s, b.me, slot);
    expect(b.s.heed).toBe(was);
  });

  it("the Sleeper's Tune is not to be had before the last chest, and puts what is near to sleep", () => {
    const b = at(STRAIGHT, 'c1', 6, 3);
    for (const o of query(b.s.entities, 'ai')) comp(b, o, 'fighter').state = 'dead';
    tough(b);
    wears(b, 'off', 'item.flute_reed');
    const song = SONG_BY_ID['song.sleeper']!;
    comp(b, b.me, 'pools').foc = comp(b, b.me, 'pools').focMax;
    expect(whyNotPlay(b.s, b.me, song)).toBe('need');
    flags(b).push('uc.tune');
    expect(whyNotPlay(b.s, b.me, song)).toBeNull();
    startSong(b.s, b.me, 'song.sleeper');
    const times = b.s.stage!.times;
    const began = b.s.tick;
    // It comes in on the last few notes: a blow would cut the song short.
    let id = 0;
    for (let i = 0; i < 900 && b.s.stage; i++) {
      const t = b.s.tick - began;
      if (!id && t > times[times.length - 1]! - 3) id = beast(b, 'creature.pan_wight', 11, 3);
      run(b, 1, () => (times.includes(t) ? { type: 'perform', op: 'tap' } : undefined));
    }
    expect(hasStatus(b.s, id, 'dazed')).toBe(true);
  });
});
