import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { FAR_STONE } from '../../src/content/balance/unwritten';
import { FIXTURES } from '../../src/content/world/fixtures';
import { FAR_FIXTURE } from '../../src/content/world/unwritten/finds';
import { HANDMADE_PLACES, trailChest } from '../../src/content/world/unwritten/handmade';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { validateSave } from '../../src/save/integrity';
import { newFarState } from '../../src/sim/farState';
import { give } from '../../src/sim/items';
import type { SimState } from '../../src/sim/state';
import { farChunk } from '../../src/sim/world/far';
import { tileCode } from '../../src/sim/world/far/keep';
import { outpostById } from '../../src/sim/world/far/outposts';
import { siteOf } from '../../src/sim/world/far/places';
import { FarBot } from '../support/farBot';
import { plainFor } from '../support/saves';

/** Somebody who has mended a stone, opened a trail's chest, and walked on. */
function played(): SimState {
  const o = outpostById('o.-1,0')!;
  const bot = new FarBot({ x: o.x, y: o.y + 2 });
  for (const i of FAR_STONE.mends) give(bot.s, bot.me, i.item, i.qty, 'gather');
  bot.use(FAR_FIXTURE.stone);
  const end = HANDMADE_PLACES.find((p) => p.trail === 2 && p.stop === 3)!;
  bot.move({ x: end.x, y: end.y + 7 });
  bot.use(trailChest(2));
  bot.move({ x: end.x - 200, y: end.y });
  // It was moved about at a stroke: this is how long the walking would have been.
  bot.s.tick = 5400;
  return bot.s;
}
const reasons = (s: SimState): string[] =>
  validateSave(plainFor(s)).reasons.map((r) => `${r.code} ${r.detail}`);

describe('what a save keeps of the Unwritten (POW-M11-07)', () => {
  it('is clean after an honest walk, and holds nothing of the ground itself', () => {
    const s = played();
    expect(reasons(s)).toEqual([]);
    expect(s.map.fog[UNWRITTEN]).toBeUndefined();
    expect(Object.keys(s.far!.done)).toHaveLength(1);
  });

  it('flags a stone that does not exist, a place that does not, and more than could be found', () => {
    const with_ = (edit: (s: SimState) => void): string => {
      const s = played();
      edit(s);
      return reasons(s).join();
    };
    expect(with_((s) => s.map.waystones.push(`${UNWRITTEN}:o.nowhere`))).toMatch(/MAP_STATE/);
    expect(with_((s) => s.far!.seen.push('m.77'))).toMatch(/FAR_STATE/);
    expect(with_((s) => (s.far!.done['1,1'] = 'zzz'))).toMatch(/FAR_STATE/);
    expect(with_((s) => (s.far!.furthest = 90_000))).toMatch(/FAR_IMPLAUSIBLE/);
    expect(with_((s) => (s.ledger.itemsMade.find!['item.cooks_apron'] = 2))).toMatch(
      /FAR_IMPLAUSIBLE/,
    );
    expect(with_((s) => (s.ledger.coinEarned.find = 90_000))).toMatch(/FAR_IMPLAUSIBLE/);
  });

  it('adds sixty kilobytes at the very most for three hundred hours out there', () => {
    // A place a minute, and every chest and pack in it opened, for fifty hours: six of these are the whole.
    const HOURS = 50;
    const far = newFarState();
    const been = new Set<string>();
    let [bx, by, h, finds] = [-3, 8, 7, 0];
    while (been.size < HOURS * 60) {
      h = (Math.imul(h, 1103515245) + 12345) >>> 0;
      const [dx, dy] = [
        [-1, 0],
        [0, 1],
        [-1, 1],
        [0, -1],
      ][(h >>> 16) % 4] as [number, number];
      bx = bx < -300 ? -3 : bx + dx;
      by += dy;
      const s = been.has(`${bx},${by}`) ? null : siteOf(bx, by);
      if (!s) continue;
      been.add(`${bx},${by}`);
      for (const o of farChunk(s.cx, s.cy).objects) {
        if (!FIXTURES[o.kind]?.find) continue;
        const key = `${s.cx},${s.cy}`;
        far.done[key] = (far.done[key] ?? '') + tileCode(s.cx * 32 + o.x, s.cy * 32 + o.y);
        finds++;
      }
    }
    expect(finds).toBeGreaterThan(1000);
    const gz = gzipSync(JSON.stringify(far)).length * (300 / HOURS);
    expect(gz).toBeLessThan(60 * 1024);
  }, 60_000);
});
