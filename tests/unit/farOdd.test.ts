import { describe, expect, it } from 'vitest';
import { FAR, FAR_ODD as O } from '../../src/content/balance/unwritten';
import { ABSTRACT_TICKS } from '../../src/content/balance/travelers';
import { ODD } from '../../src/content/lore/oddities';
import { LATE } from '../../src/content/strings/late';
import { TILESET } from '../../src/content/world/tileset';
import { LEAF_LOOK } from '../../src/content/world/unwritten/ids';
import { ODD_PASSERS, ODD_SPOTS } from '../../src/content/world/unwritten/odd';
import { passer } from '../../src/sim/far/odd';
import { farSim } from '../../src/sim/far/hook';
import type { SimState } from '../../src/sim/state';
import { DAY_TICKS } from '../../src/sim/time';
import { TileWorld } from '../../src/sim/world/world';
import { createDemoState } from '../../src/sim/state';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { farChunk } from '../../src/sim/world/far';
import { oddById, oddMark, oddOf, type OddSpot } from '../../src/sim/world/far/odd';
import { outpostIn } from '../../src/sim/world/far/outposts';
import { farDistance } from '../../src/sim/world/far/place';
import { madeIn, siteIn } from '../../src/sim/world/far/places';
import { signOf } from '../../src/ui/menu/farModel';
import { newCrowd } from '../../src/sim/travelers/crowd';
import { T0 } from '../support/saves';
import { FarBot } from '../support/farBot';

const F = FAR.footprint;
/** Every one in 200 by 200 chunks out to the west. */
const spots: OddSpot[] = [];
const B = Math.ceil(200 / O.block);
for (let by = 0; by < B; by++)
  for (let bx = 0; bx < B; bx++) {
    const s = oddOf(-3 - bx, by - 1);
    if (s) spots.push(s);
  }
const inForm = (s: OddSpot, state: SimState): ReturnType<typeof farChunk> => {
  const c = farChunk(s.cx, s.cy);
  farSim(state)!.clears(state, c);
  return c;
};
const fresh = (): SimState => {
  const s = createDemoState(5, 0, 'slice');
  s.region = UNWRITTEN;
  return s;
};
const keeper = (answer: 'keep' | 'rest'): NonNullable<SimState['lore']>['keeper'] => ({
  ...{ answer, day: 0, from: 1 },
});
const withAnswer = (answer: 'keep' | 'rest'): SimState => {
  const s = fresh();
  s.lore = { ...(s.lore ?? { found: {}, told: {} }), keeper: keeper(answer) } as never;
  return s;
};

describe('a few odd spots (POW-M11-05)', () => {
  it('are at most one to a block, far out, and never where something else is', () => {
    expect(spots.length).toBeGreaterThan(B * B * 0.6);
    expect(spots.length).toBeLessThanOrEqual(B * B);
    for (const s of spots) {
      expect(farDistance(s.cx, s.cy)).toBeGreaterThanOrEqual(O.from);
      expect(outpostIn(s.cx, s.cy)).toBeNull();
      expect(madeIn(s.cx, s.cy)).toBeNull();
      expect(siteIn(s.cx, s.cy)).toBeNull();
      expect(oddById(s.id)).toEqual(s);
      expect(s.cx).toBeLessThan(F.x);
    }
    expect(new Set(spots.map((s) => s.kind)).size).toBe(ODD_SPOTS.length);
  });

  it('are made of tiles there are, fit their chunk, and can be walked up to', () => {
    for (const [n, forms] of ODD_SPOTS.entries())
      for (const p of forms) {
        expect(p.rows.length, `${n}`).toBeLessThanOrEqual(28);
        for (const r of p.rows) expect(r.length, `${n}`).toBeLessThanOrEqual(28);
        for (const c of Object.values(p.key))
          for (const t of [c.object, c.detail, c.overhead]) if (t) expect(TILESET, t).toContain(t);
        const used = new Set(p.rows.join('').replace(/[ .@!]/g, ''));
        for (const ch of used) expect(p.key[ch], `${n} ${ch}`).toBeDefined();
        expect(p.rows.join('')).toContain('@');
      }
    for (const [, better] of ODD_SPOTS) expect(better.rows.join('')).toContain('!');
    const grid = new TileWorld();
    for (const s of spots) {
      grid.set(inForm(s, fresh()));
      const at = oddMark(s, 0, '@')!;
      expect(grid.solidAt(at.x, at.y)).toBe(0);
    }
  });

  it('hold nothing to take and nothing that bites', () => {
    for (const s of spots) {
      const c = inForm(s, fresh());
      expect(c.objects.filter((o) => o.kind.startsWith('spawner.'))).toEqual([]);
      const mark = oddMark(s, 0, '@')!;
      for (const o of c.objects)
        expect(Math.hypot(o.x + s.cx * 32 - mark.x, o.y + s.cy * 32 - mark.y)).toBeGreaterThan(1);
    }
  });

  it('change after an answer, but never one that was come to', () => {
    const before = fresh();
    const after = withAnswer('keep');
    const rest = withAnswer('rest');
    let leaves = 0;
    for (const s of spots) {
      const was = inForm(s, before);
      const now = inForm(s, after);
      expect([...now.object], s.id).not.toEqual([...was.object]);
      leaves += now.objects.filter((o) => o.kind.includes('leaf')).length;
      expect(was.objects.some((o) => o.kind.includes('leaf'))).toBe(false);
      expect(inForm(s, rest).objects.some((o) => o.kind.includes('leaf'))).toBe(false);
    }
    expect(leaves).toBeGreaterThan(spots.length / 6);
    expect(leaves).toBeLessThan(spots.length / 1.7);

    const s = spots[0]!;
    const at = oddMark(s, 0, '@')!;
    const bot = new FarBot(at);
    bot.wait(40);
    expect(bot.s.far!.odd).toEqual({ [s.id]: 0 });
    bot.s.lore = after.lore!;
    const then = farChunk(s.cx, s.cy);
    farSim(bot.s)!.clears(bot.s, then);
    expect([...then.object]).toEqual([...inForm(s, before).object]);
  });

  it('say nothing of what they are', () => {
    const said = [
      ...LATE.far!.leaves,
      ...ODD_PASSERS.map((p) => p.line),
      ...ODD_SPOTS.map((_, n) => signOf(`${LEAF_LOOK}${n}`)!.title),
    ];
    expect(LATE.far!.leaves).toHaveLength(ODD_SPOTS.length);
    for (const t of said) {
      expect(t).not.toMatch(/draft|keeper|unfinished|placeholder|test|game|world|author/i);
      expect(t).not.toMatch(/\u2014/);
    }
  });

  it('are seldom stopped at, by one of three, and never by the one on the pier', () => {
    expect(ODD_PASSERS.map((p) => p.slot)).not.toContain(ODD.mira.slot);
    const s = spots[1]!;
    const bot = new FarBot(oddMark(s, 0, '@')!);
    const seen: number[] = [];
    for (let day = 0; day < 300; day++) {
      bot.s.worldTick = day * DAY_TICKS;
      const p = passer(bot.s);
      if (p) seen.push(p.slot);
    }
    expect(seen.length).toBeGreaterThan(15);
    expect(seen.length).toBeLessThan(75);
    expect(new Set(seen).size).toBe(3);
  });

  it('has whoever stops by stand there, say one thing, and be gone the next day', () => {
    const s = spots[1]!;
    const at = oddMark(s, 0, '@')!;
    const bot = new FarBot({ x: at.x, y: at.y + 2 });
    let day = 0;
    for (; day < 300; day++) {
      bot.s.worldTick = day * DAY_TICKS + 1200;
      if (passer(bot.s)) break;
    }
    const who = passer(bot.s)!;
    const said: string[] = [];
    bot.heard = (e) => {
      if (e.type === 'travelerSpoke' && e.slot === who.slot) said.push(e.text);
    };
    // Some hour of the week they are about anyway.
    for (let h = 0; h < 168; h++) {
      bot.s.crowd = newCrowd(bot.s.seed);
      bot.s.clock = { nowMs: T0 + h * 3_600_000, tzOffsetMin: 0 } as never;
      bot.wait(ABSTRACT_TICKS + 2);
      if (bot.s.crowd.online[who.slot]) break;
    }
    bot.wait(ABSTRACT_TICKS * 4);
    const id = bot.s.crowd!.entOf[who.slot]!;
    expect(id).toBeGreaterThanOrEqual(0);
    const p = bot.s.entities.comps.pos[id]!;
    expect(Math.hypot(p.x / 256 - who.x, p.y / 256 - who.y)).toBeLessThan(20);
    expect(said.filter((t) => t === who.line)).toHaveLength(1);
  });
});
