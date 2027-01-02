import { ACTIVITIES } from '../content/automation/activities';
import { HOMESTEAD as HS, type HomeKind } from '../content/balance/housing';
import { BEHAVIOR } from '../content/balance/travelers';
import type { DollSpec } from '../content/dolls/parts';
import { RECIPES } from '../content/items/recipes';
import { STATIONS } from '../content/items/stations';
import { findCreature } from '../content/registry';
import { CLAIMS, claimRegion } from '../content/world/claims';
import type { Worker } from '../sim/automationState';
import { footprint } from '../sim/homestead';
import type { Built } from '../sim/homesteadState';
import { siteIsHere, siteOfPlace, sitesOf, type Rect, type Site } from '../sim/sites';
import type { SimState } from '../sim/state';
import { identitiesOf } from '../sim/travelers/generate';
import type { FxPen } from './dungeonFx';
import { Layer } from './renderer';

/**
 * What stands on the player's own land, and who works there (POW-M12-35): a picture to each structure's
 * tier, chalk where the plan says something will stand, and every worker at the post it was given.
 * Drawing only: a worker is a line in the sim's books and holds no place in the world.
 */
const TILE = 16;
const CHALK = '#f1ebdf';

type Face = 0 | 2 | 4 | 6;

/** The pen of the dungeon drawings, and the people and creatures a worker is drawn as. */
export interface HomePen extends FxPen {
  doll(slot: number, look: DollSpec, anim: string, face: Face, x: number, y: number): void;
  creature(id: string, anim: string, face: Face, x: number, y: number): void;
}

interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

const seen = (r: Rect, v: View): boolean =>
  (r.x + r.w + 2) * TILE > v.x &&
  (r.x - 2) * TILE < v.x + v.w &&
  (r.y + r.h + 3) * TILE > v.y &&
  (r.y - 2) * TILE < v.y + v.h;

export function drawHome(pen: HomePen, state: SimState, v: View, now: number): void {
  for (const on of sitesOf(state)) {
    if (!siteIsHere(state, on) || !seen(on.area, v)) continue;
    for (const b of on.built) if (seen(footprint(b), v)) DRAW[b.kind](pen, b);
    for (const p of state.homestead.plan ?? [])
      if (p.site === on.id && seen(footprint(p), v)) chalk(pen, footprint(p));
  }
  for (const w of workerPosts(state, now))
    if (seen({ x: w.x / TILE, y: w.y / TILE, w: 1, h: 1 }, v)) drawWorker(pen, state, w);
}

// ---- Structures ----

const tierOf = (b: Built): string => `tier_${b.tier}`;

const DRAW: Readonly<Record<HomeKind, (pen: HomePen, b: Built) => void>> = {
  plot: (pen, b) => pen.sprite(Layer.Detail, 'prop.home_bed', tierOf(b), b.x * TILE, b.y * TILE),
  workshop: (pen, b) =>
    pen.sprite(Layer.Detail, 'prop.home_floor', tierOf(b), b.x * TILE, b.y * TILE),
  waystone: (pen, b) =>
    pen.sprite(Layer.Detail, 'prop.home_plinth', tierOf(b), b.x * TILE + 8, b.y * TILE + 12),
  store: (pen, b) => house(pen, 'prop.home_store', b),
  stable: (pen, b) => house(pen, 'prop.home_stable', b),
  pen: fence,
};

/** A house stands on the bottom edge of its ground, its middle over the middle. */
function house(pen: HomePen, sprite: string, b: Built): void {
  const { w, h } = HS.kinds[b.kind];
  pen.sprite(Layer.Objects, sprite, tierOf(b), (b.x + w / 2) * TILE, (b.y + h) * TILE);
}

/** The rail round a pen, on the tiles at its edge, open in the middle of the near side. */
function fence(pen: HomePen, b: Built): void {
  const { w, h } = HS.kinds.pen;
  const t = tierOf(b);
  const [x0, y0] = [b.x * TILE + 8, b.y * TILE + 14];
  const [x1, y1] = [x0 + (w - 1) * TILE, y0 + (h - 1) * TILE];
  const gate = x0 + ((w - 1) / 2) * TILE;
  for (let x = x0; x < x1; x += TILE) {
    pen.sprite(Layer.Objects, 'prop.home_rail', t, x + 8, y0 - 1);
    if (x + 8 < gate - TILE || x + 8 > gate + TILE)
      pen.sprite(Layer.Objects, 'prop.home_rail', t, x + 8, y1 - 1);
  }
  for (let y = y0 + TILE; y <= y1; y += TILE)
    for (const x of [x0, x1]) pen.sprite(Layer.Objects, 'prop.home_side', t, x, y - 2);
  for (const y of [y0, y1])
    for (const x of [x0, gate - TILE, gate + TILE, x1])
      if (y === y1 || x === x0 || x === x1) pen.sprite(Layer.Objects, 'prop.home_post', t, x, y);
}

/** Chalk dashes round the ground of something planned. */
function chalk(pen: HomePen, r: Rect): void {
  const [x0, y0] = [r.x * TILE, r.y * TILE];
  const [x1, y1] = [x0 + r.w * TILE - 1, y0 + r.h * TILE - 1];
  for (let x = x0; x < x1; x += 6)
    for (const y of [y0, y1]) pen.rect(Layer.Detail, x, y, Math.min(4, x1 - x), 1, CHALK, 0.75);
  for (let y = y0; y < y1; y += 6)
    for (const x of [x0, x1]) pen.rect(Layer.Detail, x, y, 1, Math.min(4, y1 - y), CHALK, 0.75);
}

// ---- Workers ----

/** Where a worker stands, px, and what it is seen doing. */
export interface WorkerPost {
  worker: Worker;
  x: number;
  y: number;
  face: Face;
  anim: string;
  /** Standing still for want of something. */
  stuck: boolean;
}

/** What a hand is seen doing at each kind of node. */
const GATHERS: Readonly<Record<string, string>> = {
  'skill.mining': 'work_swing',
  'skill.logging': 'work_swing',
  'skill.foraging': 'work_reach',
  'skill.fishing': 'work_cast',
};

/** How long a hand keeps at one plot or one corner of a pen before it goes on to the next, ms. */
const STAY_MS = 9000;
const WALK_PX_S = 34;

/** Every worker with a post in the region that is loaded, in the order they were taken on. */
export function workerPosts(state: SimState, now: number): WorkerPost[] {
  const { workers, routines } = state.automation;
  const out: WorkerPost[] = [];
  const at = new Map<string, number>();
  let idle = 0;
  for (const worker of workers) {
    if (worker.role === 'clerk') continue;
    const r = routines.find((x) => x.worker === worker.id);
    if (!r || r.trip) {
      const spot = (!r || r.trip?.leg === 'home') && waiting(state, idle++);
      if (spot) out.push({ worker, ...spot, face: 4, anim: 'idle', stuck: false });
      continue;
    }
    // Two at one place do not stand in one spot.
    const n = at.get(r.place) ?? 0;
    at.set(r.place, n + 1);
    const spot = postAt(state, r.activity, r.place, n, now);
    if (!spot) continue;
    const works = r.state === 'running';
    out.push({ worker, ...spot, anim: works ? spot.anim : 'idle', stuck: !works });
  }
  return out;
}

type Spot = Pick<WorkerPost, 'x' | 'y' | 'face' | 'anim'>;

/** With nothing to do they wait by the storehouse, or at the corner of the land until there is one. */
function waiting(state: SimState, n: number): { x: number; y: number } | null {
  const on = sitesOf(state).find((s) => !s.claim);
  if (!on || !siteIsHere(state, on)) return null;
  const store = on.built.find((b) => b.kind === 'store');
  const [x, y] = store
    ? [store.x + 3 + n, store.y + 2]
    : [on.area.x + on.area.w / 2 + n * 2, on.area.y + on.area.h / 2];
  return { x: x * TILE, y: y * TILE + 4 };
}

function postAt(
  state: SimState,
  activity: string,
  place: string,
  n: number,
  now: number,
): Spot | null {
  if (place.startsWith('claim:')) return besideNode(state, activity, place.slice(6), n);
  const at = siteOfPlace(state, place);
  if (!at || !siteIsHere(state, at.site)) return null;
  const built = at.site.built.filter((b) => b.kind === at.kind);
  if (at.kind === 'plot') {
    const mine = built.filter((_, i) => Math.floor(i / 2) === n);
    const beds = mine.length > 0 ? mine : built.slice(0, 2);
    return rounds(
      beds.flatMap((b) => [
        { x: b.x * TILE + 16, y: b.y * TILE + 20 },
        { x: b.x * TILE + 16, y: b.y * TILE + 44 },
      ]),
      'work_reach',
      now + n * 4000,
    );
  }
  if (at.kind === 'pen') {
    const b = built[n % Math.max(1, built.length)];
    if (!b) return null;
    const { w, h } = HS.kinds.pen;
    return rounds(
      [
        { x: (b.x + 2) * TILE, y: (b.y + 2) * TILE + 12 },
        { x: (b.x + w - 2) * TILE, y: (b.y + 2) * TILE + 12 },
        { x: (b.x + w / 2) * TILE, y: (b.y + h - 1) * TILE - 6 },
      ],
      'work_reach',
      now + n * 4000,
    );
  }
  return atBench(at.site, activity, n);
}

/** At the front of the station the craft is done at. */
function atBench(on: Site, activity: string, n: number): Spot | null {
  const craft = RECIPES[activity.slice('craft:'.length)]?.craft;
  const b = on.built.find((x) => x.station && STATIONS[x.station]?.craft === craft);
  if (!b) return null;
  const anim = BEHAVIOR.stationAnim[b.station ?? ''] ?? 'work_hands';
  return { x: b.x * TILE + 8 + n * 14, y: (b.y + 1) * TILE + 10, face: 0, anim };
}

/** Beside a node of the kind they gather, the `n`th nearest the crate, on ground that can be stood on. */
function besideNode(state: SimState, activity: string, id: string, n: number): Spot | null {
  const c = CLAIMS[id];
  const def = ACTIVITIES[activity];
  const here = state.region === 'slice' || !state.region ? 'dawnmeadow' : state.region;
  if (!c || !def || claimRegion(c) !== here) return null;
  const nodes: { tx: number; ty: number }[] = [];
  for (const e of state.entities.comps.node.keys()) {
    const node = state.entities.comps.node[e];
    const p = state.entities.comps.pos[e];
    if (!node || !p || node.kind !== def.subject) continue;
    const tx = Math.floor(p.x / 256 / TILE);
    const ty = Math.floor((p.y / 256 - 1) / TILE);
    if (tx >= c.x0 && tx <= c.x1 && ty >= c.y0 && ty <= c.y1) nodes.push({ tx, ty });
  }
  const far = (t: { tx: number; ty: number }): number =>
    Math.abs(t.tx - c.at[0]) + Math.abs(t.ty - c.at[1]);
  const node = nodes.sort((a, b) => far(a) - far(b))[n % Math.max(1, nodes.length)];
  if (!node) return null;
  const anim = GATHERS[def.skill] ?? 'work_reach';
  for (let off = 1; off <= 4; off++)
    for (const [dx, dy, face] of [
      [-1, 0, 2],
      [1, 0, 6],
      [0, 1, 0],
      [0, -1, 4],
    ] as const) {
      const [x, y] = [node.tx + dx * off, node.ty + dy * off];
      if (state.world?.solidAt(x, y)) continue;
      return { x: x * TILE + 8 - dx * 2, y: y * TILE + 14, face, anim };
    }
  return null;
}

/** Going from spot to spot, staying a while at each: the same on every frame for the same moment. */
function rounds(
  spots: readonly { x: number; y: number }[],
  anim: string,
  now: number,
): Spot | null {
  const legs = spots.map((a, i) => {
    const b = spots[(i + 1) % spots.length]!;
    return { a, b, walk: (Math.hypot(b.x - a.x, b.y - a.y) / WALK_PX_S) * 1000 };
  });
  const loop = legs.reduce((ms, l) => ms + STAY_MS + l.walk, 0);
  let t = now % Math.max(1, loop);
  for (const { a, b, walk } of legs) {
    if (t < STAY_MS) return { ...a, face: 4, anim };
    t -= STAY_MS;
    if (t < walk) {
      const k = t / walk;
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 6) : dy > 0 ? 4 : 0;
      return { x: a.x + dx * k, y: a.y + dy * k, face, anim: 'walk' };
    }
    t -= walk;
  }
  return null;
}

/** Dolls of the hands take numbers past the last Traveler's. */
const HAND_DOLLS = 10_000;

function drawWorker(pen: HomePen, state: SimState, p: WorkerPost): void {
  const { worker } = p;
  const [x, y] = [Math.round(p.x), Math.round(p.y)];
  if (worker.kind === 'hand') {
    const people = identitiesOf(state.seed);
    const { look } = people[(worker.id * 37) % people.length]!;
    const plain: DollSpec = { ...look, mainHand: 'none', offHand: 'none' };
    pen.doll(HAND_DOLLS + worker.id, plain, p.anim, p.face, x, y);
  } else {
    const sprite =
      worker.kind === 'golem' ? 'char.golem' : findCreature(worker.species ?? '')?.sprite;
    if (sprite) pen.creature(sprite, p.anim === 'walk' ? 'walk' : 'idle', p.face, x, y);
  }
  // Whoever stands still for want of something has the mark of a person with a word to say.
  if (p.stuck) pen.sprite(Layer.Overhead, 'ui.mark_offer', 'base', x, y - 32);
}
