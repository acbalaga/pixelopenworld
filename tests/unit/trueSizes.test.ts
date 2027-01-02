import { describe, expect, it } from 'vitest';
import { DROP_PX } from '../../src/content/balance/items';
import { FILLED_TILES } from '../../src/content/world/redrawn';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { STAMPS } from '../../src/content/world/stamps';
import { SPRITES } from '../../src/content/sprites';
import { dropPx, shrink, type Pixels } from '../../src/render/dropIcons';
import { createAvatar } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState } from '../../src/sim/state';
import { blocks } from '../../src/sim/systems/collision';
import { decodeChunk } from '../../src/sim/world/chunk';
import { fitLand } from '../../src/sim/world/landRepair';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';
import { ITEMS } from '../../src/content/items';
import { BOSSES, CREATURES } from '../support/content';

/** True sizes (POW-M12-32): what is big in life is drawn big, and what is small is drawn small. */

type Def = (typeof SPRITES)[number];
/** How wide and high the drawing in one frame is, px. */
const drawn = (def: Def, rows: readonly string[]): { w: number; h: number } => {
  const filled = rows.map((r) =>
    [...r].flatMap((c, x) => ((def.key[c] ?? null) !== null ? [x] : [])),
  );
  const ys = filled.flatMap((r, y) => (r.length > 0 ? [y] : []));
  const xs = filled.flat();
  return {
    w: Math.max(...xs) - Math.min(...xs) + 1,
    h: Math.max(...ys) - Math.min(...ys) + 1,
  };
};
/** The same at a sprite's widest and highest frame. */
const extent = (id: string): { w: number; h: number } => {
  const def = SPRITES.find((s) => s.id === id);
  if (!def) throw new Error(`no sprite ${id}`);
  const all = Object.values(def.frames).map((f) => drawn(def, f));
  return { w: Math.max(...all.map((e) => e.w)), h: Math.max(...all.map((e) => e.h)) };
};
const bulk = (id: string): number => {
  const e = extent(id);
  return Math.max(e.w, e.h);
};
/** The player's height. */
const PERSON = 26;

describe('creatures are drawn at their own size', () => {
  it.each([
    ['in the meadow', ['hedge_sparrow', 'grain_rat', 'fox', 'downs_ram']],
    ['in the marsh', ['sinkfly', 'marsh_leech', 'mire_hound', 'fen_ox']],
    ['in the hills', ['tunnel_rat', 'fell_wolf', 'hill_pony', 'crag_bear']],
    ['in the snow', ['ice_moth', 'frost_fox', 'rime_wolf', 'woolback']],
    ['in the desert', ['mirrorfly', 'moon_jackal', 'salt_golem', 'saltback_camel']],
  ])('%s, smallest first', (_, names) => {
    const sizes = names.map((n) => bulk(`creature.${n}`));
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
    expect(new Set(sizes).size).toBe(sizes.length);
  });

  it('draws what stings or nibbles well under half a person, and what carries one as long as one is tall', () => {
    for (const n of ['hedge_sparrow', 'thistle_wasp', 'candlefly', 'mirrorfly', 'grain_rat'])
      expect(extent(`creature.${n}`).h, n).toBeLessThanOrEqual(PERSON / 2);
    for (const n of ['hill_pony', 'fen_ox', 'crag_bear', 'saltback_camel', 'reef_shark'])
      expect(bulk(`creature.${n}`), n).toBeGreaterThanOrEqual(PERSON);
  });

  it('never lets a drawing hang far over the body that stops at a wall', () => {
    // A wing tip may show over a wall's edge (POW-M12-22), a whole wing may not. A boss has its own hall.
    const bosses = new Set(Object.values(BOSSES).map((b) => b.creature));
    const over = Object.values(CREATURES).flatMap((c) => {
      const def = SPRITES.find((s) => s.id === c.sprite);
      const front = Object.entries(def?.frames ?? {}).find(([f]) => f.startsWith('idle_down'))?.[1];
      if (!def || !front || bosses.has(c.id)) return [];
      const { w } = drawn(def, front);
      return (w - c.bodyW) / 2 > 7.5 ? [`${c.id} ${w} on ${c.bodyW}`] : [];
    });
    expect(over).toEqual([]);
  });
});

describe('the things of a town beside a person', () => {
  it('has a fountain wider than three people, and stalls, lamps and signs to fit one', () => {
    expect(extent('prop.fountain').w).toBeGreaterThanOrEqual(48);
    expect(extent('prop.fountain').h).toBeGreaterThan(PERSON * 1.5);
    for (const id of ['prop.market_stall', 'tile.spice_stall', 'prop.lamp_post', 'tile.night_lamp'])
      expect(extent(id).h, id).toBeGreaterThan(PERSON);
    for (const id of ['prop.sign', 'prop.board', 'prop.market_terminal', 'prop.scarecrow'])
      expect(extent(id).h, id).toBeGreaterThan(PERSON * 0.7);
  });

  it('keeps a hen under a pig, a pig under a cow, and boats longer than who sails them', () => {
    const farm = ['rabbit', 'hen', 'pig', 'cow'].map((a) => bulk(`animal.${a}`));
    expect([...farm].sort((a, b) => a - b)).toEqual(farm);
    const fleet = ['skiff', 'sloop', 'cutter'].map((b) => extent(`boat.${b}`).w);
    expect(fleet[0]).toBeGreaterThan(PERSON);
    expect([...fleet].sort((a, b) => a - b)).toEqual(fleet);
  });
});

describe('what lies on the ground', () => {
  it('is small for a coin or a ring, a hand wide for most, and whole for gear', () => {
    expect(dropPx(ITEMS['item.coin']!)).toBe(DROP_PX.tiny);
    const of = (is: (i: (typeof ITEMS)[string]) => boolean): number[] => [
      ...new Set(Object.values(ITEMS).filter(is).map(dropPx)),
    ];
    expect(of((i) => i.equip?.slot === 'accessory')).toEqual([DROP_PX.tiny]);
    expect(of((i) => i.equip?.slot === 'main' || i.equip?.slot === 'body')).toEqual([0]);
    expect(of((i) => i.category === 'material')).toEqual([DROP_PX.hand]);
  });

  /** A picture from rows of letters: `#` outline, `a` and `b` two colors, `.` clear. */
  const COLORS: Record<string, number[]> = {
    '#': [26, 22, 20, 255],
    a: [200, 40, 40, 255],
    b: [240, 220, 90, 255],
    '.': [0, 0, 0, 0],
  };
  const picture = (w: number, h: number, at: (x: number, y: number) => string): Pixels => {
    const px8 = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) px8.set(COLORS[at(x, y)]!, (y * w + x) * 4);
    return { w, h, px: px8 };
  };

  it('keeps an outline all round, and no color the icon did not have', () => {
    const icon = picture(16, 16, (x, y) => {
      if (x < 1 || y < 1 || x > 14 || y > 14) return '.';
      if (x === 1 || y === 1 || x === 14 || y === 14) return '#';
      return x < 8 ? 'a' : 'b';
    });
    const small = shrink(icon, 9)!;
    expect([small.w, small.h]).toEqual([9, 9]);
    const seen = new Set<string>();
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++) {
        const c = [...small.px.slice((y * 9 + x) * 4, (y * 9 + x) * 4 + 4)].join();
        seen.add(c);
        const corner = (x === 0 || x === 8) && (y === 0 || y === 8);
        const edge = x === 0 || y === 0 || x === 8 || y === 8;
        expect(c === COLORS['#']!.join(), `${x},${y}`).toBe(edge && !corner);
      }
    expect(seen).toEqual(new Set(Object.values(COLORS).map((c) => c.join())));
  });

  it('leaves a small picture its size, and has nothing for an empty one', () => {
    const dot = picture(16, 16, (x, y) => (x > 4 && x < 10 && y > 4 && y < 10 ? 'a' : '.'));
    const same = shrink(dot, 11)!;
    expect([same.w, same.h]).toEqual([5, 5]);
    expect(
      shrink(
        picture(16, 16, () => '.'),
        11,
      ),
    ).toBeNull();
  });
});

describe.each(Object.keys(FILLED_TILES))('a save made before the pieces of %s grew', (region) => {
  const grid = new TileWorld();
  for (const [name, v] of bakeRegion(REGION_SPECS[region]!, STAMPS))
    if (/\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));

  it('sets whoever stood under one beside it', () => {
    for (const [x, y] of FILLED_TILES[region]!) {
      expect(blocks(grid.solidAt(x, y)), `${x},${y}`).toBe(true);
      const s = createDemoState(5, 0, region);
      s.region = region;
      s.world = grid;
      s.stream = newStream(grid, false);
      const me = createAvatar(s, px(x * 16 + 8), px(y * 16 + 14));
      expect(fitLand(s, undefined)).toBe(1);
      const p = getComp(s.entities, me, 'pos')!;
      const [tx, ty] = [Math.floor(p.x / 4096), Math.floor((p.y / 256 - 1) / 16)];
      expect(blocks(grid.solidAt(tx, ty))).toBe(false);
      expect(Math.hypot(tx - x, ty - y)).toBeLessThan(4);
      // A second look moves nobody.
      expect(fitLand(s, undefined)).toBe(0);
    }
  });
});
