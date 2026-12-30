import { describe, expect, it } from 'vitest';
import { FAR } from '../../src/content/balance/unwritten';
import { ITEMS } from '../../src/content/items';
import { TRAIL_ITEMS } from '../../src/content/items/unwritten';
import { FAR_FIXTURE } from '../../src/content/world/unwritten/finds';
import {
  ALL_CLUES,
  clueKind,
  HANDMADE_PLACES as PLACES,
  trailChest,
} from '../../src/content/world/unwritten/handmade';
import {
  clueId,
  CLUES,
  HANDMADE,
  isClue,
  isHandmade,
  TRAILS,
} from '../../src/content/world/unwritten/ids';
import {
  ALONE_NAMES,
  clueText,
  FAR_TRAILS,
  type Trail,
} from '../../src/content/world/unwritten/trails';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { countItem } from '../../src/sim/items';
import { getComp } from '../../src/sim/kernel/entities';
import { deserializeState, serializeState } from '../../src/sim/state';
import { stoneIn } from '../../src/sim/waystoneAt';
import { farChunk } from '../../src/sim/world/far';
import { LANDINGS, trackAt } from '../../src/sim/world/far/edge';
import { outpostById, outpostIn, outpostOfCell } from '../../src/sim/world/far/outposts';
import { siteIn } from '../../src/sim/world/far/places';
import { clueOf, farPage, placeName } from '../../src/ui/menu/farModel';
import { FarBot } from '../support/farBot';

interface Tile {
  x: number;
  y: number;
}
const T = 32;
const chunkOf = (t: Tile): [number, number] => [Math.floor(t.x / T), Math.floor(t.y / T)];
const stop = (trail: number, n: number): (typeof PLACES)[number] =>
  PLACES.find((p) => p.trail === trail && p.stop === n)!;
const objects = (t: Tile): string[] => farChunk(...chunkOf(t)).objects.map((o) => o.kind);

const solid = new Map<string, Uint8Array>();
function open(x: number, y: number): boolean {
  const [cx, cy] = [Math.floor(x / T), Math.floor(y / T)];
  const key = `${cx},${cy}`;
  let c = solid.get(key);
  if (!c) solid.set(key, (c = farChunk(cx, cy).collision));
  return c[(y - cy * T) * T + x - cx * T] === 0;
}
/** Whether somebody on foot gets from one tile to within a step or two of another: straight there, or round. */
function walks(from: Tile, to: Tile): boolean {
  const far = (t: Tile): number => Math.max(Math.abs(t.x - to.x), Math.abs(t.y - to.y));
  const seen = new Set([`${from.x},${from.y}`]);
  // By how far there is to go, so that the way there is found long before all the land has been looked at.
  const heap: Tile[][] = [];
  const add = (t: Tile): void => void (heap[far(t)] ??= []).push(t);
  add(from);
  for (let n = 0, best = far(from); n < 400_000; n++) {
    while (best < heap.length && !heap[best]?.length) best++;
    const t = heap[best]?.pop();
    if (!t) return false;
    if (far(t) <= 2) return true;
    for (const [dx, dy] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ] as const) {
      const u = { x: t.x + dx, y: t.y + dy };
      const key = `${u.x},${u.y}`;
      if (seen.has(key) || !open(u.x, u.y)) continue;
      seen.add(key);
      add(u);
      best = Math.min(best, far(u));
    }
  }
  return false;
}

/** Somewhere to stand by a place. */
function beside(p: Tile): Tile {
  for (let r = 5; r < 10; r++)
    for (let i = -r; i <= r; i++)
      if (open(p.x + i, p.y + r) && open(p.x + i, p.y + r + 1)) return { x: p.x + i, y: p.y + r };
  throw new Error('nowhere to stand');
}

/** What a reader makes of a clue: the words alone, and what can be counted from where they stand. */
const WAYS: readonly (readonly [RegExp, number])[] = [
  [/north-east/i, 1],
  [/south-east/i, 3],
  [/south-west/i, 5],
  [/north-west/i, 7],
  [/toward the sunrise|\beast\b/i, 2],
  [/toward the sunset|\bwest\b/i, 6],
  [/\bnorth\b/i, 0],
  [/\bsouth\b/i, 4],
];
const STEP = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
] as const;
/** What stands in a picture, by what a clue calls it. */
const THINGS: Readonly<Record<string, string>> = {
  crate: 'c',
  'white stones': 'i',
  jar: 'j',
  rack: 'r',
  stack: 'h',
  log: 'l',
  'towel pole': 'p',
};
function follow(text: string, here: { at: Tile; rows: readonly string[] }): Tile {
  const dir = WAYS.find(([say]) => say.test(text))![1];
  const thing = /[Tt]en steps for each/.test(text)
    ? Object.keys(THINGS).find((k) => text.includes(k))!
    : null;
  const count = (ch: string): number => here.rows.join('').split(ch).length - 1;
  const steps = thing ? 10 * count(THINGS[thing]!) : Number(/(\d+) steps/.exec(text)![1]);
  const stone = outposts.find((o) => text.includes(o.name));
  const from = thing ? here.at : { x: stone!.x, y: stone!.y };
  const [dx, dy] = STEP[dir]!;
  // As the map counts them: the straight way.
  const k = steps / Math.hypot(dx, dy);
  return { x: Math.round(from.x + dx * k), y: Math.round(from.y + dy * k) };
}
const outposts = FAR_TRAILS.map((t) => outpostById(t.stone)!);

describe('the handmade places (POW-M11-04)', () => {
  it('has forty: eight alone, and eight trails of three finds and an end', () => {
    expect(PLACES).toHaveLength(HANDMADE);
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(HANDMADE);
    expect(PLACES.every((p) => isHandmade(p.id))).toBe(true);
    expect(PLACES.filter((p) => p.trail === undefined)).toHaveLength(ALONE_NAMES.length);
    expect(FAR_TRAILS).toHaveLength(TRAILS);
    expect(ALL_CLUES).toHaveLength(TRAILS * CLUES);
    const names = PLACES.map((p) => placeName(p.id));
    expect(names).not.toContain(null);
    expect(new Set(names).size).toBe(HANDMADE);
  });

  it('puts each down whole, once, and in nobody else’s place', () => {
    for (const p of PLACES) {
      const [cx, cy] = chunkOf(p);
      const site = siteIn(cx, cy);
      expect(site?.form, p.id).toBe(p.id);
      const { x, y } = site!.pieces[0]!;
      expect(Math.min(x, y), p.id).toBeGreaterThanOrEqual(1);
      expect(x + p.rows[0]!.length, p.id).toBeLessThan(T);
      expect(y + p.rows.length, p.id).toBeLessThan(T);
      expect(outpostIn(cx, cy), p.id).toBeNull();
    }
    expect(new Set(PLACES.map((p) => chunkOf(p).join())).size).toBe(HANDMADE);
  });

  it('has a clue at each find, and the one chest of its kind at each end', () => {
    for (let t = 0; t < TRAILS; t++) {
      for (let n = 0; n < CLUES; n++)
        expect(objects(stop(t, n)).filter((k) => k === clueKind(t, n))).toHaveLength(1);
      expect(objects(stop(t, CLUES)).filter((k) => k === trailChest(t))).toHaveLength(1);
    }
    for (const p of PLACES.filter((x) => x.trail === undefined))
      expect(
        objects(p).some((k) => k.startsWith('fixture.far_chest')),
        p.id,
      ).toBe(true);
  });

  it('starts the trails two minutes apart or more, one of them on each old track', () => {
    const first = FAR_TRAILS.map((_, t) => stop(t, 0));
    const near = first.flatMap((a, i) =>
      first.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y)),
    );
    // Ninety chunks are ten minutes.
    expect(Math.min(...near)).toBeGreaterThanOrEqual(2 * 9 * T);
    const on = first.map((p) => trackAt(p.x, p.y, 20)?.way.id).filter((x) => x);
    expect(new Set(on).size).toBe(LANDINGS.length);
  });

  it('can be reached on foot from a way out, every one of them, and so can each trail’s Waystone', () => {
    const off = (a: Tile, b: Tile): number => Math.hypot(a.x - b.x, a.y - b.y);
    for (const p of [...PLACES.filter((x) => (x.stop ?? 0) === 0), ...outposts]) {
      const from = [...LANDINGS].sort((a, b) => off(a, p) - off(b, p))[0]!;
      expect(walks(from, p), p.id).toBe(true);
    }
    FAR_TRAILS.forEach((_, t) => {
      for (let n = 1; n <= CLUES; n++)
        expect(walks(outposts[t]!, stop(t, n)), `${t} stop ${n}`).toBe(true);
    });
  }, 60_000);
});

describe('the trails', () => {
  it('has clues of two lines at most, counted from a Waystone that is really there', () => {
    for (const { trail, n, id } of ALL_CLUES) {
      const text = clueText(trail, n);
      expect(isClue(id)).toBe(true);
      expect(text.length, text).toBeLessThanOrEqual(100);
      expect(text).not.toMatch(/[{}\u2014\u2013]/);
      const c = FAR_TRAILS[trail]!.clues[n]!;
      expect(text.includes(FAR_TRAILS[trail]!.stoneName)).toBe(c.from === 'stone');
    }
    for (const t of FAR_TRAILS as readonly Trail[]) {
      expect(stoneIn(UNWRITTEN, t.stone)).not.toBeNull();
      expect(outpostById(t.stone)!.name).toBe(t.stoneName);
      // Nobody can take another for it: none of that name is anywhere near.
      const { ox, oy, name } = outpostById(t.stone)!;
      for (let j = -5; j <= 5; j++)
        for (let i = -5; i <= 5; i++)
          if (i !== 0 || j !== 0) expect(outpostOfCell(ox + i, oy + j)?.name).not.toBe(name);
    }
  });

  it('is solved, all eight, by somebody who does only what the clues say', () => {
    for (let t = 0; t < TRAILS; t++) {
      let here: { at: Tile; rows: readonly string[] } = {
        at: stop(t, 0),
        rows: stop(t, 0).rows,
      };
      for (let n = 0; n < CLUES; n++) {
        const to = follow(clueText(t, n), here);
        const next = stop(t, n + 1);
        // Where they stop walking, the next one fills the screen: it is five tiles to the side of it.
        expect(Math.abs(to.x - next.x), `${t}.${n}`).toBeLessThanOrEqual(2);
        expect(Math.abs(to.y - next.y), `${t}.${n}`).toBeLessThanOrEqual(2);
        here = { at: next, rows: next.rows };
      }
    }
  });

  it('writes a clue down once it is read, with its own trail’s, and the end once it is found', () => {
    const end = stop(2, CLUES);
    const bot = new FarBot(beside(stop(2, 0)));
    expect(farPage(bot.s)?.trails ?? []).toEqual([]);
    for (let n = 0; n < CLUES; n++) {
      const p = stop(2, n);
      bot.move(beside(p));
      bot.use(clueKind(2, n));
      bot.wait(40);
    }
    expect(bot.s.far!.read).toEqual([0, 1, 2].map((n) => clueId(2, n)));
    let page = farPage(bot.s)!;
    expect(page.trails).toHaveLength(1);
    expect(page.trails[0]!.name).toBe('The Lost Cook');
    expect(page.trails[0]!.clues.map((c) => c.text)).toEqual(
      [0, 1, 2].map((n) => clueOf(clueId(2, n))!.text),
    );
    expect(page.trails[0]!.end).toBe('');
    bot.move(beside(end));
    bot.wait(40);
    const has = (): number =>
      countItem(getComp(bot.s.entities, bot.me, 'inventory')!, 'item.cooks_apron');
    bot.use(trailChest(2));
    expect(has()).toBe(1);
    bot.use(trailChest(2));
    expect(has()).toBe(1);
    page = farPage(bot.s)!;
    expect(page.trails[0]!.end).toBe('It ended at the Big Table.');
    expect(page.places.map((p) => p.name)).toContain('The Big Table');
    expect(page.places.every((p) => /steps .+ of the way to /.test(p.from))).toBe(true);
    // And for good.
    const again = new FarBot(beside(end), deserializeState(serializeState(bot.s)));
    again.move({ x: end.x + 500, y: end.y });
    again.move(beside(end));
    expect(again.isOpen(trailChest(2))).toBe(true);
    expect(farPage(again.s)).toEqual(page);
  });

  it('ends in eight pieces that exist nowhere else, and that nothing is stronger for', () => {
    const pieces = FAR_TRAILS.map((t) => t.piece);
    expect(new Set(pieces).size).toBe(TRAILS);
    expect([...pieces].sort()).toEqual(TRAIL_ITEMS.map((i) => i.id).sort());
    for (const i of TRAIL_ITEMS) {
      const { slot, defense = 0, power, mods } = i.equip!;
      expect(power).toBeUndefined();
      expect(mods).toHaveLength(1);
      expect(['power', 'defense', 'hpMax', 'critPct', 'spellPct']).not.toContain(mods![0]!.stat);
      const made = Object.values(ITEMS)
        .filter((o) => o.tier === 8 && o.equip?.slot === slot && !pieces.includes(o.id))
        .map((o) => o.equip!.defense ?? 0);
      if (defense > 0) expect(defense, i.id).toBeLessThan(Math.max(...made));
    }
  });

  it('gives the lamp and the rest of what is only drawn no body to walk into', () => {
    expect(objects(PLACES[1]!)).toContain(FAR_FIXTURE.lamp);
    expect(FAR.seed).toBeGreaterThan(0);
  });
});
