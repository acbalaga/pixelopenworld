import { describe, expect, it } from 'vitest';
import { DAWNMEADOW } from '../../src/content/world/regions/dawnmeadow/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { DAWNMEADOW_WAKE_POINTS as WAKES } from '../../src/content/world/wake';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { destroy, getComp, query } from '../../src/sim/kernel/entities';
import { Dir, SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, deserializeState, serializeState } from '../../src/sim/state';
import type { SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { decodeChunk } from '../../src/sim/world/chunk';
import { newStream } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';

/** What a new character finds at the two starts that had nothing to go by (POW-M12-12). */
const grid = new TileWorld();
for (const [name, v] of bakeRegion(DAWNMEADOW, STAMPS))
  if (/\/chunk-\d+-\d+\.bin$/.test(name)) grid.set(decodeChunk(v as Uint8Array));

type Tile = { x: number; y: number };
const NEW = [
  { kind: 'fixture.sign_shepherd_hut', comp: 'fixture', near: WAKES.w7, within: 3 },
  { kind: 'node.berry_bush', comp: 'node', near: WAKES.w3, within: 5 },
  { kind: 'spawner.za_d_meadow_hare', comp: 'spawner', near: WAKES.w3, within: 15 },
] as const;

const tileOf = (s: SimState, id: number): Tile => {
  const p = getComp(s.entities, id, 'pos')!;
  return {
    x: Math.floor(p.x / SUBPX / 16),
    y: Math.floor((p.y / SUBPX - 1) / 16),
  };
};
/** The entities of a new thing that stand near its wake point. */
const standing = (s: SimState, n: (typeof NEW)[number]): number[] =>
  [...query(s.entities, n.comp, 'pos')].filter((id) => {
    const t = tileOf(s, id);
    const c = getComp(s.entities, id, n.comp) as { kind: string };
    return c.kind === n.kind && Math.hypot(t.x - n.near.x, t.y - n.near.y) <= n.within;
  });
const begin = (at: Tile): { s: SimState; me: number } => {
  const s = createDemoState(5, 0, 'dawnmeadow');
  s.world = grid;
  s.stream = newStream(grid, true);
  const f = feetAt(at.x, at.y);
  const me = createAvatar(s, f.x, f.y);
  stepWorld(s, me, { commands: [] });
  return { s, me };
};

describe('the starts by the shepherd hut and the Lark bridge (POW-M12-12)', () => {
  it.each(NEW)('$kind stands near a new character, once', (n) => {
    expect(standing(begin(n.near).s, n)).toHaveLength(1);
  });

  it.each(NEW)('$kind comes once into a save made before it', (n) => {
    const { s } = begin(n.near);
    for (const id of standing(s, n)) destroy(s.entities, id);
    expect(standing(s, n)).toHaveLength(0);
    const back = deserializeState(serializeState(s));
    back.region = 'dawnmeadow';
    back.world = grid;
    back.stream = newStream(grid, true);
    const me = [...query(back.entities, 'avatar')][0]!;
    for (let i = 0; i < 3; i++) stepWorld(back, me, { commands: [] });
    expect(standing(back, n)).toHaveLength(1);
  });

  it.each(NEW)('someone saved on the tile of $kind can walk off it', (n) => {
    const first = begin(n.near);
    const at = tileOf(first.s, standing(first.s, n)[0]!);
    for (const dir of [Dir.N, Dir.E, Dir.S, Dir.W]) {
      const { s, me } = begin(at);
      const from = { ...getComp(s.entities, me, 'pos')! };
      for (let i = 0; i < 15; i++) stepWorld(s, me, { commands: [{ type: 'move', dir }] });
      const to = getComp(s.entities, me, 'pos')!;
      if (Math.hypot(to.x - from.x, to.y - from.y) > 16 * SUBPX) return;
    }
    throw new Error('stuck');
  });
});
