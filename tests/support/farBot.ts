import { FIXTURES } from '../../src/content/world/fixtures';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { throughStair } from '../../src/sim/world/far/below';
import { farChunk } from '../../src/sim/world/far';
import { newStream } from '../../src/sim/world/stream';
import { farSim } from '../../src/sim/far/hook';
import { TileWorld } from '../../src/sim/world/world';
import { roomAt } from '../../src/content/world/rooms';
import { Walker } from './dungeonBot';

type Way = 'n' | 'e' | 's' | 'w';
const STEP = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] } as const;

/** Somebody out in the Unwritten (POW-M11-04), with the ground made round them as they go. */
export class FarBot extends Walker {
  constructor(at: { x: number; y: number }, from?: SimState) {
    const s = from ?? createDemoState(5, 0, 'slice');
    const grid = new TileWorld();
    s.region = s.place = UNWRITTEN;
    s.world = grid;
    s.stream = newStream(grid, true);
    const f = feetAt(at.x, at.y);
    super(s, grid, from ? query(s.entities, 'avatar')[0]! : createAvatar(s, f.x, f.y));
    this.tick();
  }

  override get room(): string {
    return roomAt(this.tile.x, this.tile.y, UNWRITTEN)?.id ?? 'rock';
  }

  /** Makes the ground round a tile, as the streamer does. */
  private ground(at: { x: number; y: number }, r = 2): void {
    const [cx, cy] = [Math.floor(at.x / 32), Math.floor(at.y / 32)];
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++)
        if (!this.grid.chunk(cx + i, cy + j)) {
          const c = farChunk(cx + i, cy + j);
          farSim(this.s)?.clears(this.s, c);
          this.grid.set(c);
        }
  }

  override tick(cmd?: unknown): void {
    this.ground(this.tile);
    for (const id of query(this.s.entities, 'fixture', 'pos')) {
      const way = FIXTURES[getComp(this.s.entities, id, 'fixture')!.kind]?.far;
      const t = this.tileOf(id);
      const to = way ? throughStair(t.x, t.y, way) : null;
      if (to) this.ground(to, 1);
    }
    super.tick(cmd);
    for (const e of this.s.events.list) this.heard(e);
  }

  /** Called with everything that happens, for whoever wants to know. */
  heard: (e: SimEvent) => void = () => undefined;

  /** Sets them down somewhere else at once. */
  move(to: { x: number; y: number }): void {
    this.ground(to);
    Object.assign(getComp(this.s.entities, this.me, 'pos')!, feetAt(to.x, to.y));
    // The streamer lets go of what is far off a little later.
    this.wait(200);
  }

  /** Takes the nearest stair of this kind. */
  stair(kind: string): void {
    const from = this.room;
    const me = this.tile;
    const off = (t: { x: number; y: number }): number => Math.hypot(t.x - me.x, t.y - me.y);
    const all = this.fixtures(kind).map((id) => this.tileOf(id));
    this.walk(all.sort((a, b) => off(a) - off(b))[0]!);
    for (let i = 0; i < 40 && this.room === from; i++) this.tick();
    if (this.room === from) throw new Error(`${this.at()}: ${kind} leads nowhere`);
    this.wait(20);
  }

  /** Works out how to get one of these blocks onto a plate, and does it. */
  solve(blocks: readonly number[], plate: { x: number; y: number }): void {
    const rolls = FIXTURES[getComp(this.s.entities, blocks[0]!, 'fixture')!.kind]?.rolls === true;
    const key = (b: readonly { x: number; y: number }[]): string =>
      b.map((t) => `${t.x},${t.y}`).join(' ');
    const mine = blocks.map((id) => this.tileOf(id));
    const others = this.shut();
    for (const t of mine) others.delete(`${t.x},${t.y}`);
    interface At {
      b: { x: number; y: number }[];
      me: { x: number; y: number };
      way: [number, Way][];
    }
    const free = (s: At, x: number, y: number): boolean =>
      this.grid.solidAt(x, y) === 0 &&
      !others.has(`${x},${y}`) &&
      !s.b.some((t) => t.x === x && t.y === y);
    const area = (s: At): Set<string> => {
      const seen = new Set([`${s.me.x},${s.me.y}`]);
      const q = [s.me];
      for (const c of q)
        for (const [dx, dy] of Object.values(STEP)) {
          const n = { x: c.x + dx, y: c.y + dy };
          if (seen.has(`${n.x},${n.y}`) || !free(s, n.x, n.y) || seen.size > 4000) continue;
          seen.add(`${n.x},${n.y}`);
          q.push(n);
        }
      return seen;
    };
    const first: At = { b: mine, me: this.tile, way: [] };
    const met = new Set([key(mine)]);
    const queue = [first];
    for (const s of queue) {
      if (s.b.some((t) => t.x === plate.x && t.y === plate.y)) {
        for (const [i, way] of s.way) this.shove(blocks[i]!, way);
        this.wait(5);
        return;
      }
      const near = area(s);
      s.b.forEach((t, i) => {
        for (const way of ['n', 'e', 's', 'w'] as const) {
          const [dx, dy] = STEP[way];
          if (!near.has(`${t.x - dx},${t.y - dy}`) || !free(s, t.x + dx, t.y + dy)) continue;
          let to = { x: t.x + dx, y: t.y + dy };
          while (rolls && free(s, to.x + dx, to.y + dy)) to = { x: to.x + dx, y: to.y + dy };
          const b = s.b.map((o, k) => (k === i ? to : o));
          if (met.has(key(b)) || met.size > 20_000) continue;
          met.add(key(b));
          queue.push({ b, me: t, way: [...s.way, [i, way]] });
        }
      });
    }
    throw new Error(`${this.at()}: no way to weigh down ${plate.x},${plate.y}`);
  }

  /** One push of one block. */
  private shove(id: number, way: Way): void {
    const t = this.tileOf(id);
    this.walk({ x: t.x - STEP[way][0], y: t.y - STEP[way][1] });
    this.press(way);
    const u = this.tileOf(id);
    if (u.x === t.x && u.y === t.y) throw new Error(`${this.at()}: a block would not go ${way}`);
  }
}
