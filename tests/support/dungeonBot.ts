/**
 * A walker that plays a dungeon from its mouth to its way out with the game's own movement,
 * collision and buttons (POW-M8-12). It proves the rooms can be crossed and the puzzles solved with
 * what lies in them. It does not prove a fight: creatures are put down for it, since the fight sim
 * answers for those.
 */
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { markOf } from '../../src/content/world/dungeons/draw';
import { FIXTURES } from '../../src/content/world/fixtures';
import { roomAt } from '../../src/content/world/rooms';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { kill } from '../../src/sim/combat/fighter';
import { getComp, query } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { blocks } from '../../src/sim/systems/collision';
import { footing } from '../../src/sim/floors';
import { otherTile } from '../../src/sim/mirrorRoom';
import { slickAt } from '../../src/sim/slide';
import { CHUNK_TILES, createChunk, tileIndex, type Chunk } from '../../src/sim/world/chunk';
import { populateMap } from '../../src/sim/world/populate';
import { resolveStamp } from '../../src/sim/world/stamp';
import { TileWorld } from '../../src/sim/world/world';
import { collisionOfCell } from '../../tools/bake-assets/world';

type Built = (typeof ALL_BUILT_DUNGEONS)[number];
const TILE = 16;
const DIRS = { n: 0, e: 2, s: 4, w: 6 } as const;
const STEP = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] } as const;
type Way = keyof typeof DIRS;

export const regionOf = (d: Built): string => d.def.region ?? 'dawnmeadow';

/** The dungeon's rooms alone, laid out where the region puts them. */
export function dungeonWorld(d: Built): {
  grid: TileWorld;
  objects: { kind: string; tx: number; ty: number }[];
} {
  const grid = new TileWorld();
  const chunks = new Map<string, Chunk>();
  const objects: { kind: string; tx: number; ty: number }[] = [];
  d.stamps.forEach((stamp, i) => {
    const o = d.roomOrigin(d.def.rooms[i]!.id);
    const r = resolveStamp(stamp);
    r.cells.forEach((cell, k) => {
      if (!cell) return;
      const x = o.x + (k % r.w);
      const y = o.y + Math.floor(k / r.w);
      const cx = Math.floor(x / CHUNK_TILES);
      const cy = Math.floor(y / CHUNK_TILES);
      let c = chunks.get(`${cx},${cy}`);
      if (!c) {
        c = createChunk(cx, cy);
        c.collision.fill(1);
        chunks.set(`${cx},${cy}`, c);
        grid.set(c);
      }
      const at = tileIndex(x - cx * CHUNK_TILES, y - cy * CHUNK_TILES);
      c.ground[at] = cell.ground;
      c.object[at] = cell.object ?? 0;
      c.detail[at] = cell.detail ?? 0;
      c.collision[at] = collisionOfCell(cell);
    });
    for (const q of r.objects) objects.push({ kind: q.kind, tx: o.x + q.x, ty: o.y + q.y });
  });
  return { grid, objects };
}

/** Somebody who walks, pushes and uses things in a world of tiles, by the player's own commands. */
export abstract class Walker {
  /** Ticks played, so a test can see how long the walking takes. */
  ticks = 0;
  readonly log: string[] = [];

  constructor(
    readonly s: SimState,
    protected readonly grid: TileWorld,
    readonly me: number,
  ) {}

  /** The room they stand in, by a name of its own. */
  abstract get room(): string;
  /** Where they are, for whoever reads why a walk failed. */
  protected at(): string {
    return `${this.room} (${this.tile.x}, ${this.tile.y})`;
  }
  get tile(): { x: number; y: number } {
    const p = getComp(this.s.entities, this.me, 'pos')!;
    return { x: Math.floor(p.x / 256 / TILE), y: Math.floor((p.y / 256 - 1) / TILE) };
  }

  /** Whether a creature is left alive, for whoever wants to meet one. */
  spares(id: number): boolean {
    return id < 0;
  }

  tick(cmd?: unknown): void {
    // Nothing kills or tires the walker: this is about the way through, not the fights in it.
    const pools = getComp(this.s.entities, this.me, 'pools');
    if (pools) {
      pools.hp = pools.hpMax;
      pools.sta = pools.staMax;
    }
    for (const id of query(this.s.entities, 'ai', 'fighter'))
      if (
        !this.spares(id) &&
        !getComp(this.s.entities, id, 'boss') &&
        getComp(this.s.entities, id, 'fighter')!.state !== 'dead'
      )
        kill(this.s, id);
    stepWorld(this.s, this.me, {
      commands: cmd ? [cmd] : [],
      worldTick: this.s.worldTick + 1,
    } as never);
    this.ticks++;
  }
  wait(n: number): void {
    for (let i = 0; i < n; i++) this.tick();
  }

  fixtures(kind: string): number[] {
    const k = kind.includes('.') ? kind : `fixture.${kind}`;
    return query(this.s.entities, 'fixture', 'pos').filter(
      (id) => getComp(this.s.entities, id, 'fixture')!.kind === k,
    );
  }
  isOpen(kind: string): boolean {
    return this.fixtures(kind).some((id) => getComp(this.s.entities, id, 'fixture')!.open);
  }
  tileOf(id: number): { x: number; y: number } {
    const p = getComp(this.s.entities, id, 'pos')!;
    return { x: Math.floor(p.x / 256 / TILE), y: Math.floor((p.y / 256 - 1) / TILE) };
  }

  /** Tiles a body or a portal keeps the walker off. */
  protected shut(goal?: string): Set<string> {
    const out = new Set<string>();
    for (const id of query(this.s.entities, 'body', 'pos')) {
      if (id === this.me) continue;
      if (getComp(this.s.entities, id, 'fighter')) continue;
      const b = getComp(this.s.entities, id, 'body')!;
      if (!b.solid) continue;
      const p = getComp(this.s.entities, id, 'pos')!;
      const x0 = Math.floor((p.x - b.w / 2 + 256) / 256 / TILE);
      const x1 = Math.floor((p.x + b.w / 2 - 256) / 256 / TILE);
      const y0 = Math.floor((p.y - b.h + 256) / 256 / TILE);
      const y1 = Math.floor((p.y - 256) / 256 / TILE);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.add(`${x},${y}`);
    }
    for (const id of query(this.s.entities, 'fixture', 'pos')) {
      const def = FIXTURES[getComp(this.s.entities, id, 'fixture')!.kind];
      if (def?.type !== 'portal') continue;
      const t = this.tileOf(id);
      if (`${t.x},${t.y}` !== goal) out.add(`${t.x},${t.y}`);
    }
    return out;
  }

  /** The way to a tile, or null. */
  path(to: { x: number; y: number }): { x: number; y: number }[] | null {
    const goal = `${to.x},${to.y}`;
    const shut = this.shut(goal);
    const from = this.tile;
    const prev = new Map<string, string | null>([[`${from.x},${from.y}`, null]]);
    const queue = [from];
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i]!;
      if (c.x === to.x && c.y === to.y) {
        const out = [];
        for (let k: string | null = goal; k; k = prev.get(k) ?? null) {
          const [x, y] = k.split(',').map(Number) as [number, number];
          out.push({ x, y });
        }
        return out.reverse();
      }
      for (const [dx, dy] of Object.values(STEP)) {
        // A floor that hangs is ground wherever it stops (POW-M9-08).
        const open = (x: number, y: number): boolean =>
          !shut.has(`${x},${y}`) &&
          (!blocks(this.grid.solidAt(x, y)) ||
            footing(this.s, this.grid, (x * TILE + 8) * 256, (y * TILE + 8) * 256));
        // By a glass, the other in it has to have room as well (POW-M9-07).
        const free = (x: number, y: number): boolean => {
          const o = open(x, y) ? otherTile(this.s, x, y) : null;
          return open(x, y) && (!o || open(o.x, o.y));
        };
        let n = { x: c.x + dx, y: c.y + dy };
        if (!free(n.x, n.y)) continue;
        // Out on slick ice there is no stopping short of the next thing that stands (POW-M9-05).
        while (slickAt(this.s, n.x, n.y) && free(n.x + dx, n.y + dy))
          n = { x: n.x + dx, y: n.y + dy };
        const k = `${n.x},${n.y}`;
        if (prev.has(k)) continue;
        prev.set(k, `${c.x},${c.y}`);
        queue.push(n);
      }
    }
    return null;
  }

  /** Walks to a tile of the region. Stops early when a portal takes it. Throws when it cannot. */
  walk(to: { x: number; y: number }): void {
    const start = this.room;
    for (let tries = 0; tries < 40; tries++) {
      const way = this.path(to);
      if (!way) throw new Error(`${this.at()}: no way to ${to.x},${to.y}`);
      if (way.length <= 1) {
        // On ice, a step to the middle would be a slide away from it.
        if (!slickAt(this.s, to.x, to.y)) this.center(to);
        return;
      }
      const next = way[1]!;
      const slick = slickAt(this.s, this.tile.x, this.tile.y);
      if (!slick) this.center(this.tile);
      if (!this.slide(next) && !this.center(next)) continue;
      if (this.room !== start) return;
      tries = 0;
    }
    throw new Error(`${this.at()}: stuck on the way to ${to.x},${to.y}`);
  }

  /** Over slick ice to where it lets go. False when the next step is an ordinary one. */
  protected slide(to: { x: number; y: number }): boolean {
    const from = this.tile;
    const d = { x: Math.sign(to.x - from.x), y: Math.sign(to.y - from.y) };
    if (!slickAt(this.s, from.x + d.x, from.y + d.y)) return false;
    const way: Way = d.x > 0 ? 'e' : d.x < 0 ? 'w' : d.y > 0 ? 's' : 'n';
    for (let i = 0; i < 400; i++) {
      this.tick({ type: 'move', dir: DIRS[way] });
      const at = this.tile;
      if (at.x === to.x && at.y === to.y) break;
    }
    this.tick({ type: 'move', dir: null });
    for (let i = 0; i < 40 && this.s.slide; i++) this.tick();
    return this.tile.x === to.x && this.tile.y === to.y;
  }

  /** Steps until the feet stand in the middle of a tile next door. */
  protected center(t: { x: number; y: number }): boolean {
    const start = this.room;
    // A little above the tile's foot, clear of a doorway in the row below.
    const want = feetAt(t.x, t.y, 8, 11);
    let was = '';
    let turn = false;
    // A door just come through opens again to a stick held against it (POW-M8-32).
    const door = query(this.s.entities, 'fixture').some((id) => {
      const at = this.tileOf(id);
      const type = FIXTURES[getComp(this.s.entities, id, 'fixture')!.kind]?.type;
      return at.x === t.x && at.y === t.y && (type === 'portal' || type === 'lift');
    });
    for (let i = 0; i < 60; i++) {
      const p = getComp(this.s.entities, this.me, 'pos')!;
      const dx = want.x - p.x;
      const dy = want.y - p.y;
      if (Math.abs(dx) <= 2 * 256 && Math.abs(dy) <= 2 * 256) {
        this.tick({ type: 'move', dir: null });
        return true;
      }
      // Caught on a corner: the other way first.
      if (`${p.x},${p.y}` === was && !door) turn = !turn;
      was = `${p.x},${p.y}`;
      const across = Math.abs(dx) > Math.abs(dy) !== turn;
      const way: Way = across ? (dx > 0 ? 'e' : 'w') : dy > 0 ? 's' : 'n';
      this.tick({ type: 'move', dir: DIRS[way] });
      if (this.room !== start) {
        this.tick({ type: 'move', dir: null });
        return true;
      }
    }
    this.tick({ type: 'move', dir: null });
    return false;
  }

  /** Leans into what stands that way, as a thumb held on the stick does, then presses the button. */
  protected press(way: Way): void {
    for (let i = 0; i < 6; i++) this.tick({ type: 'move', dir: DIRS[way] });
    this.tick({ type: 'move', dir: null });
    this.tick({ type: 'interact' });
    this.wait(2);
  }

  /** Walks up to the nearest fixture of a kind that can be reached and uses it. */
  use(kind: string): void {
    const ids = this.fixtures(kind);
    if (ids.length === 0) throw new Error(`${this.at()}: no ${kind}`);
    let best: { way: Way; stand: { x: number; y: number }; n: number } | null = null;
    for (const id of ids) {
      const t = this.tileOf(id);
      for (const way of ['n', 's', 'e', 'w'] as const) {
        const stand = { x: t.x - STEP[way][0], y: t.y - STEP[way][1] };
        const n = this.path(stand)?.length;
        if (n !== undefined && (!best || n < best.n)) best = { way, stand, n };
      }
    }
    if (!best) throw new Error(`${this.at()}: cannot reach ${kind}`);
    this.walk(best.stand);
    this.press(best.way);
    this.back(best.stand);
  }

  /** Off the edge of what was leaned on, so the next way does not start inside it. */
  protected back(stand: { x: number; y: number }): void {
    const at = this.tile;
    if ((at.x !== stand.x || at.y !== stand.y) && this.shut().has(`${at.x},${at.y}`))
      this.center(stand);
  }

  /** Pushes a block `n` tiles. */
  push(kind: string, way: Way, n = 1): void {
    for (let i = 0; i < n; i++) {
      const id = this.fixtures(kind)[0];
      if (id === undefined) throw new Error(`${this.at()}: no ${kind}`);
      const t = this.tileOf(id);
      this.walk({ x: t.x - STEP[way][0], y: t.y - STEP[way][1] });
      this.press(way);
      const u = this.tileOf(id);
      const went = (u.x - t.x) * STEP[way][0] + (u.y - t.y) * STEP[way][1];
      const rolls = FIXTURES[getComp(this.s.entities, id, 'fixture')!.kind]?.rolls;
      if (rolls ? went < 1 : went !== 1)
        throw new Error(`${this.at()}: ${kind} would not go ${way} (push ${i + 1} of ${n})`);
    }
  }
}

export class DungeonBot extends Walker {
  constructor(
    readonly d: Built,
    opts: { room?: string; at?: { x: number; y: number } } = {},
  ) {
    const w = dungeonWorld(d);
    const s = createDemoState(5, 0, 'slice');
    s.region = regionOf(d);
    s.world = w.grid;
    populateMap(s, w.objects, { spawners: true, onlyMissing: false });
    const exit = d.fixtures().find((f) => f.kind === d.spec.mouth.exitKind)!;
    const [ax, ay] = exit.arrive ?? [0, 0];
    const f = opts.at
      ? feetAt(
          ...(Object.values(d.regionTile(opts.room ?? d.def.entrance, opts.at)) as [
            number,
            number,
          ]),
        )
      : { x: (exit.at!.x * TILE + 8 + ax) * 256, y: (exit.at!.y * TILE + 8 + ay) * 256 };
    super(s, w.grid, createAvatar(s, f.x, f.y));
    this.tick();
  }

  override get room(): string {
    const p = getComp(this.s.entities, this.me, 'pos')!;
    const id = roomAt(
      Math.floor(p.x / 256 / TILE),
      Math.floor((p.y / 256 - 1) / TILE),
      regionOf(this.d),
    )?.id;
    return id?.startsWith(`${this.d.def.id}.`) ? id.slice(this.d.def.id.length + 1) : 'outside';
  }
  protected override at(): string {
    const o = this.room === 'outside' ? { x: 0, y: 0 } : this.d.roomOrigin(this.room);
    return `${this.d.def.id}.${this.room} (${this.tile.x - o.x}, ${this.tile.y - o.y})`;
  }

  /** Takes the way from this room to another, or out. */
  go(to: string): void {
    const from = this.room;
    const d = this.d;
    let kind: string | undefined;
    if (to === 'out') kind = d.spec.mouth.exitKind;
    else {
      const ways = d.spec.edges.flatMap((e, i) => {
        const there = e.from === from && e.to === to;
        const back = e.to === from && e.from === to && (e.kind === 'open' || e.kind === 'locked');
        return there || back ? [`fixture.${d.spec.prefix}_e${i}${there ? 'a' : 'b'}`] : [];
      });
      if (!ways.length) throw new Error(`${this.at()}: no way from ${from} to ${to}`);
      // Two rooms can have more than one way between them: the first that can be reached.
      kind = ways.find((w) => this.path(this.tileOf(this.fixtures(w)[0]!))) ?? ways[0];
    }
    const id = kind === undefined ? undefined : this.fixtures(kind)[0];
    if (id === undefined) throw new Error(`${this.at()}: no portal ${kind}`);
    if (to === 'out') {
      // Outside is another map, so reaching the doorway is leaving.
      if (!this.path(this.tileOf(id))) throw new Error(`${this.at()}: cannot reach the way out`);
      this.log.push('out');
      return;
    }
    this.walk(this.tileOf(id));
    for (let i = 0; i < 30 && this.room === from; i++) this.tick();
    if (this.room !== to) throw new Error(`${this.at()}: wanted ${to}`);
    this.log.push(to);
  }

  /** Waits for a moving platform, steps aboard and rides until a tile of the room can be reached. */
  ride(kind: string, to: { x: number; y: number }): void {
    const goal = this.d.regionTile(this.room, to);
    for (let i = 0; i < 1200; i++) {
      if (this.path(goal))
        // What moves may move across the way again before the walker is through.
        try {
          return this.walk(goal);
        } catch {
          this.tick();
          continue;
        }
      const id = this.fixtures(kind)[0];
      if (id === undefined) throw new Error(`${this.at()}: no ${kind}`);
      const m = FIXTURES[getComp(this.s.entities, id, 'fixture')!.kind]!.mover!;
      const t = this.tileOf(id);
      const me = this.tile;
      const on = me.x >= t.x && me.x < t.x + m.w && me.y >= t.y && me.y < t.y + m.h;
      if (!on && this.path(t)) {
        // It may set off while the walker is on the way to it.
        try {
          this.walk(t);
        } catch {
          continue;
        }
      }
      this.tick();
    }
    throw new Error(`${this.at()}: ${kind} never took it to ${to.x},${to.y}`);
  }

  /** Brings down the boss of this room, as if the fight were won. */
  boss(): void {
    for (let i = 0; i < 60; i++) {
      const ids = query(this.s.entities, 'boss').filter(
        (id) => getComp(this.s.entities, id, 'fighter')?.state !== 'dead',
      );
      for (const id of ids) kill(this.s, id);
      this.tick();
      if (ids.length) {
        this.wait(5);
        return;
      }
    }
    throw new Error(`${this.at()}: no boss came`);
  }

  /** Plays a script: `go r2`, `shut B`, `use kind`, `push kind e 2`, `wait 60`, `step 3,4`, `learn athletics 15`, `ride kind 3,4`, `cross 3,4`, `lull kind`, `odd c1 gate`, `wear body item.x`, `at 3,4 n`, `until kind`, `till 3,4`, `boss`. */
  play(script: readonly string[]): this {
    for (const line of script) {
      const [verb, a, b, c] = line.split(' ');
      if (verb === 'go') this.go(a!);
      else if (verb === 'use') this.use(a!);
      else if (verb === 'push') this.push(a!, b as Way, Number(c ?? 1));
      else if (verb === 'wait') this.wait(Number(a));
      else if (verb === 'boss') this.boss();
      else if (verb === 'learn')
        getComp(this.s.entities, this.me, 'skills')!.points[`skill.${a!}`] = Number(b);
      else if (verb === 'shut') {
        // The puzzle is a puzzle: the way (a mark of the room's map, or a tile) is not open yet.
        const spec = this.d.spec.rooms.find((r) => r.id === this.room)!;
        const [x, y] = a!.split(',').map(Number) as [number, number];
        const at = a!.includes(',') ? { x, y } : markOf(spec.map!, a!);
        if (this.path(this.d.regionTile(this.room, at)))
          throw new Error(`${this.at()}: ${a} is open before the puzzle is done`);
      } else if (verb === 'step') {
        const [x, y] = a!.split(',').map(Number) as [number, number];
        this.walk(this.d.regionTile(this.room, { x, y }));
      } else if (verb === 'at') {
        // Stands on a tile and uses what is that way, where a kind has more than one of it.
        const [x, y] = a!.split(',').map(Number) as [number, number];
        this.walk(this.d.regionTile(this.room, { x, y }));
        this.press(b as Way);
        this.back(this.d.regionTile(this.room, { x, y }));
      } else if (verb === 'until') {
        for (let i = 0; i < 2000 && !this.isOpen(a!); i++) this.tick();
        if (!this.isOpen(a!)) throw new Error(`${this.at()}: ${a} never opened`);
      } else if (verb === 'till') {
        // Until somebody has moved out of the way to a tile (the Long Evening).
        const [x, y] = a!.split(',').map(Number) as [number, number];
        const to = this.d.regionTile(this.room, { x, y });
        for (let i = 0; i < 2000; i++) {
          if (this.path(to))
            try {
              this.walk(to);
              break;
            } catch {
              // They came back while the walker was on the way.
            }
          this.tick();
        }
        if (this.tile.x !== to.x || this.tile.y !== to.y)
          throw new Error(`${this.at()}: ${a} never came free`);
      } else if (verb === 'ride') {
        const [x, y] = b!.split(',').map(Number) as [number, number];
        this.ride(a!, { x, y });
      } else if (verb === 'cross') {
        // A breath of wind that carries whoever stands in it (a gust's `crossing`).
        const [x, y] = a!.split(',').map(Number) as [number, number];
        const to = this.d.regionTile(this.room, { x, y });
        let was = this.tile;
        for (let i = 0; ; i++) {
          if (i > 400) throw new Error(`${this.at()}: no wind took it from ${a}`);
          const next = this.path(to)?.[1];
          if (!next || !this.center(next)) this.tick();
          const at = this.tile;
          if (Math.abs(at.x - was.x) + Math.abs(at.y - was.y) > 3) break;
          was = at;
        }
      } else if (verb === 'odd') {
        // The one door of a stretch that is not like the others, as many times as it takes (POW-M9-09).
        for (let i = 0; i < 12 && this.s.deep?.halls[a!]; i++) {
          if (this.isOpen(b!)) break;
          this.use(`${this.d.spec.prefix}_${a}_door_${this.s.deep.halls[a!]!.odd + 1}`);
          this.wait(3);
        }
        if (!this.isOpen(b!)) throw new Error(`${this.at()}: ${b} never opened`);
      } else if (verb === 'wear') {
        // `wear body item.x`: put on, so a room that minds what somebody has on can mind it.
        const eq = getComp(this.s.entities, this.me, 'inventory')!.equipment;
        (eq as Record<string, unknown>)[a!] = b === undefined ? null : { item: b, qty: 1 };
      } else if (verb === 'lull') {
        // Until a gust has just blown itself out.
        for (let i = 0; i < 400 && !this.isOpen(a!); i++) this.tick();
        for (let i = 0; i < 400 && this.isOpen(a!); i++) this.tick();
      } else throw new Error(`unknown step '${line}'`);
    }
    return this;
  }
}
