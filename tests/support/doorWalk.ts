import { doorFlag, PLACES } from '../../src/content/lore/theory';
import { HOUSES, MIRAGE_WAGON } from '../../src/content/world/interiors';
import { WORLD_TUNABLES as W } from '../../src/content/balance/world';
import { CROWN, IRON_DOOR_FLAG } from '../../src/content/balance/crown';
import { DESERT } from '../../src/content/balance/desert';
import { campGateKind, campOn } from '../../src/content/world/camps';
import { CROSSINGS } from '../../src/content/world/crossings';
import { FIXTURES } from '../../src/content/world/fixtures';
import { REGION_SPECS } from '../../src/content/world/regions/index';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar } from '../../src/sim/avatar';
import { arriveAt } from '../../src/sim/doorstep';
import { campNow } from '../../src/sim/desert';
import { isPresent } from '../../src/sim/fixturePresent';
import { getComp, query } from '../../src/sim/kernel/entities';
import { createEventQueue } from '../../src/sim/kernel/events';
import { dirStep, type Direction } from '../../src/sim/kernel/fixed';
import { crossRegion } from '../../src/sim/regionCross';
import { createDemoState, type SimState } from '../../src/sim/state';
import { fixturesSystem } from '../../src/sim/systems/fixtures';
import { give } from '../../src/sim/items';
import { liftSystem } from '../../src/sim/systems/lift';
import { fixtureOfKind, setCage } from '../../src/sim/systems/liftCage';
import { movementSystem } from '../../src/sim/systems/movement';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import { farChunk } from '../../src/sim/world/far';
import { Solid, decodeChunk, type Chunk } from '../../src/sim/world/chunk';
import { newStream, streamSystem } from '../../src/sim/world/stream';
import { TileWorld } from '../../src/sim/world/world';
import { bakeRegion } from '../../tools/bake-world/bake';

/**
 * Walks an avatar through the world's doors with the stick (POW-M8-32): the ground, the doors, the
 * lifts and nothing else, so every way in the world can be tried from every side in seconds.
 */

export interface Way {
  kind: string;
  region: string;
  x: number;
  y: number;
  type: 'portal' | 'cross' | 'lift';
}

interface Ground {
  grid: TileWorld;
  ways: Way[];
}
const grounds = new Map<string, Ground>();

/** The regions a player can be in: the ones a crossing leads out of. */
export const DOOR_REGIONS = [...new Set([...CROSSINGS.map((c) => c.region), 'undercroft'])];

/** Those with a map of their own. The Unwritten is made as it is walked: `farTrails` and `farStone` walk it. */
export const MAPPED_REGIONS = DOOR_REGIONS.filter((r) => r !== UNWRITTEN);

/** A region's chunks: those of its map, or the ground round the four landings of the Unwritten. */
export function* chunksOf(region: string): Generator<Chunk> {
  if (region === UNWRITTEN) {
    for (const l of FAR_WAYS.map(farLanding))
      for (let j = -3; j <= 3; j++)
        for (let i = -3; i <= 3; i++)
          yield farChunk(Math.floor(l.x / 32) + i, Math.floor(l.y / 32) + j);
    return;
  }
  for (const [name, v] of bakeRegion(REGION_SPECS[region]!, STAMPS))
    if (/\/chunk-\d+-\d+\.bin$/.test(name)) yield decodeChunk(v as Uint8Array);
}

/** A region's ground, and every way on that stands on it, read from the baked map. */
export function ground(region: string): Ground {
  const had = grounds.get(region);
  if (had) return had;
  const grid = new TileWorld();
  const ways: Way[] = [];
  for (const c of chunksOf(region)) {
    grid.set(c);
    for (const o of c.objects) {
      const def = FIXTURES[o.kind];
      const type =
        def?.type === 'lift'
          ? 'lift'
          : def?.type !== 'portal'
            ? null
            : def.cross
              ? 'cross'
              : 'portal';
      if (type === null || (type === 'portal' && !def?.to && !def?.toCamp)) continue;
      ways.push({
        kind: o.kind,
        region,
        x: c.cx * 32 + o.x,
        y: c.cy * 32 + o.y,
        type,
      });
    }
  }
  const out = { grid, ways };
  grounds.set(region, out);
  return out;
}

const SUB = 256;
/** The middle of a tile, where a door listens, in sub-pixel units. */
export const middle = (t: { x: number; y: number }): { x: number; y: number } => ({
  x: (t.x * 16 + 8) * SUB,
  y: (t.y * 16 + 8) * SUB,
});

export class DoorWalker {
  s: SimState;
  me: number;
  /** The door of each passage made, in order. */
  passed: string[] = [];

  constructor(region: string, at: { x: number; y: number }) {
    this.s = createDemoState(5, 0, region);
    this.me = createAvatar(this.s, at.x, at.y);
    const a = getComp(this.s.entities, this.me, 'avatar')!;
    a.coin = 100_000;
    // For a way that stands over an ice wall.
    give(this.s, this.me, 'item.ice_spikes', 1, 'start');
    this.enter(region);
  }

  private enter(region: string): void {
    this.s.region = region;
    this.s.world = ground(region).grid;
    this.s.stream = newStream(ground(region).grid, false);
    this.s.tick++;
    streamSystem(this.s);
  }

  get pos(): { x: number; y: number } {
    return getComp(this.s.entities, this.me, 'pos')!;
  }

  /** Every lock on `w` undone, as for a player who has earned the way. */
  open(w: Way): void {
    const id = fixtureOfKind(this.s, w.kind);
    if (id === null) throw new Error(`${w.kind} is not standing`);
    // The eight shut doors ask the journal, whichever side they are come to from (POW-M10-05).
    const flags = getComp(this.s.entities, this.me, 'journal')!.flags;
    for (let n = 1; n <= PLACES; n++) if (!flags.includes(doorFlag(n))) flags.push(doorFlag(n));
    if (w.type === 'lift') setCage(this.s, w.kind, true);
    // A slab a boss guards, and any gate or climb that stands before a way.
    for (const f of query(this.s.entities, 'fixture')) {
      const c = getComp(this.s.entities, f, 'fixture')!;
      const def = FIXTURES[c.kind];
      if (f !== id && def?.type !== 'gate' && !def?.climb) continue;
      if (f === id && !FIXTURES[w.kind]!.unlockedBy && !FIXTURES[w.kind]!.shutDoor) continue;
      c.open = true;
      const b = getComp(this.s.entities, f, 'body');
      if (b) b.solid = false;
    }
    // The caravan city's gate is only there on its days, and two ways ask for a mount or a wind.
    const { when, crossNeeds, present } = FIXTURES[w.kind]!;
    // A stair boarded over until a lift is mended below (POW-M9-09).
    if (present && 'from' in present && present.from)
      getComp(this.s.entities, this.me, 'journal')!.flags.push(present.from);
    if (when && 'camp' in when)
      while (campNow(this.s).id !== when.camp) this.s.worldTick += 24 * 3600;
    // The storms leave one hatch of three bare at a time (POW-M9-06).
    for (const def of [FIXTURES[w.kind], FIXTURES[FIXTURES[w.kind]?.to ?? '']])
      if (def?.when && 'sand' in def.when) {
        this.s.region = 'glass_desert';
        while (!isPresent(this.s, id, def)) this.s.worldTick += 24 * 3600;
      }
    if (crossNeeds) {
      const need = DESERT.ways;
      const { points } = getComp(this.s.entities, this.me, 'skills')!;
      this.s.weatherOverride = crossNeeds === 'glide' ? 'snow' : 'clear';
      points['skill.gale'] = need.glide.gale;
      points['skill.taming'] = need.ford.taming;
      if (crossNeeds === 'ford') {
        this.s.taming.owned = [{ id: 1, kind: need.ford.mount } as never];
        this.s.taming.active = 1;
        this.s.taming.mounted = true;
      }
      // The Crown's harder ways ask for a skill each, and the iron door for its handle turned.
      if (crossNeeds === 'iron')
        getComp(this.s.entities, this.me, 'journal')!.flags.push(IRON_DOOR_FLAG);
      else if (crossNeeds !== 'glide' && crossNeeds !== 'ford') {
        const n = CROWN.ways[crossNeeds];
        points[n.skill] = n.points;
      }
    }
    const house = HOUSES.findIndex((h) => h.kinds.out === w.kind);
    if (house >= 0) this.s.home.house = house + 1;
    if (w.kind === MIRAGE_WAGON.kinds.out) this.s.home.rooms[MIRAGE_WAGON.id] = [];
  }

  /** One tick with the stick held in `dir`, or let go. */
  tick(dir: Direction | null): void {
    const s = this.s;
    s.tick++;
    s.worldTick++;
    s.events = createEventQueue();
    const a = getComp(s.entities, this.me, 'avatar')!;
    a.intent = dir;
    a.full = false;
    const riding = s.lift?.ride?.from;
    streamSystem(s);
    movementSystem(s);
    const before = { ...this.pos };
    const near = ground(s.region!).ways.filter((w) => {
      const c = middle(w);
      return Math.max(Math.abs(c.x - before.x), Math.abs(c.y - before.y)) <= 10 * SUB;
    });
    fixturesSystem(s);
    if (s.crossing) {
      const to = s.crossing;
      this.passed.push(near.find((w) => w.type === 'cross')!.kind);
      crossRegion(s, to.region, to);
      // The game saves and starts again on the far side, which is a load.
      arriveAt(s, this.me, true);
      this.enter(to.region);
      return;
    }
    // A shut door may set the avatar back a step. A passage is a jump.
    if (Math.hypot(this.pos.x - before.x, this.pos.y - before.y) > 12 * SUB)
      this.passed.push(near.find((w) => w.type === 'portal')!.kind);
    liftSystem(s);
    if (riding && !s.lift?.ride) this.passed.push(riding);
  }

  hold(dir: Direction | null, ticks: number): void {
    for (let i = 0; i < ticks; i++) this.tick(dir);
  }

  /** Holds the stick until the next passage. False if none came in time. */
  through(dir: Direction, ticks = 60): boolean {
    const n = this.passed.length;
    // A lift takes a ride's length more.
    for (let i = 0; i < ticks || (this.s.lift?.ride && i < 1000); i++) {
      this.tick(dir);
      if (this.passed.length > n) return true;
    }
    return false;
  }

  /** The arrival, to come back to: the position and what the doors remember. */
  mark(): () => void {
    const at = { ...this.pos };
    const steps = structuredClone(this.s.doorsteps);
    const n = this.passed.length;
    return () => {
      Object.assign(this.pos, at);
      Object.assign(getComp(this.s.entities, this.me, 'vel')!, { x: 0, y: 0 });
      this.s.doorsteps = structuredClone(steps);
      this.passed.length = n;
    };
  }
}

/** The compass directions a way can be walked into from: a tile and a half of open ground before it. */
export function sides(w: Way): Direction[] {
  const { grid } = ground(w.region);
  return ([0, 2, 4, 6] as Direction[]).filter((d) => {
    const v = dirStep(d);
    return grid.solidAt(w.x - v.x, w.y - v.y) === Solid.None;
  });
}

/** Walks into `w` heading `d` from a tile away. The walker, just arrived on the far side, or null. */
export function walkInto(w: Way, d: Direction): DoorWalker | null {
  const v = dirStep(d);
  const m = middle(w);
  const g = new DoorWalker(w.region, { x: m.x - v.x * 20 * SUB, y: m.y - v.y * 20 * SUB });
  g.open(w);
  return g.through(d) && g.passed[0] === w.kind ? g : null;
}

/** Steers for the middle of `w` until it takes the walker. False if it has not in time. */
export function walkBack(g: DoorWalker, w: Way, ticks = 90): boolean {
  g.open(w);
  const n = g.passed.length;
  const m = middle(w);
  let was = '';
  let still = 0;
  let detour = 0;
  for (let i = 0; i < ticks || (g.s.lift?.ride && i < 1000); i++) {
    const dx = m.x - g.pos.x;
    const dy = m.y - g.pos.y;
    // Held up by a wall for longer than a door takes: the other way for a while.
    still = was === `${g.pos.x},${g.pos.y}` ? still + 1 : 0;
    was = `${g.pos.x},${g.pos.y}`;
    if (still > W.doorPushTicks + 2) detour = 10;
    // Square up to it first, then straight in.
    const along = Math.abs(dx) > Math.abs(dy);
    const square = Math.abs(along ? dy : dx) > 4 * SUB;
    const sideways = (along !== square) !== detour-- > 0;
    g.tick(sideways ? (dx > 0 ? 2 : 6) : dy > 0 ? 4 : 0);
    if (g.passed.length > n) return true;
  }
  return false;
}

/** The way that leads back from where `w` leads: the partner door, or null after a drop. */
export function wayBack(w: Way): string | null {
  const def = FIXTURES[w.kind]!;
  // Out of the caravan city, to the well it is at on the first day.
  if (def.toCamp) return campGateKind(campOn(0).id);
  if (w.type !== 'cross')
    return FIXTURES[def.to!]?.type === 'portal' || w.type === 'lift' ? def.to! : null;
  const to = def.cross!;
  const near = ground(to.region)
    .ways.filter((o) => o.type === 'cross')
    .map((o) => ({ o, d: Math.hypot(o.x - to.x, o.y - to.y) }))
    .sort((a, b) => a.d - b.d)[0];
  // A landing with no way out by it is a drop, as the long glide off the summit is.
  return near && near.d <= 12 ? near.o.kind : null;
}
