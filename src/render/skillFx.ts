import { ATTACKS, type AttackDef } from '../content/combat/attacks';
import { T75 } from '../content/balance/techniques75';
import {
  EVENT_FX,
  HIT_FX,
  INKS,
  PIECES,
  PINNED,
  SCHOOL_PIECE,
  SKILL_FX,
  STATUS_FX,
  WRAPPED,
  type Ink,
  type Part,
  type Piece,
} from '../content/combat/skillFx';
import type { StatusId } from '../content/combat/statuses';
import { PALETTE } from '../content/sprites/palette';
import { attackTiming } from '../sim/combat/timing';
import type { SimEvent } from '../sim/kernel/events';
import type { SimState } from '../sim/state';
import { Layer, type LayerId, type Renderer } from './renderer';

/**
 * Draws spells and skills as they go off (POW-M9-21): the parts of `content/combat/skillFx.ts`, set
 * out over the real reach of the blow. It reads the sim and its events and changes nothing in it.
 * Every place is worked out from the clock, so nothing is stored for a picture but the cast itself.
 * With reduced motion a drawing stands still at its full size and fades.
 */
export type SkillPen = Pick<Renderer, 'drawSprite' | 'drawRect' | 'drawLight'>;
export interface SkillView {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Shape {
  reach: number;
  /** Half the angle of the blow, radians. */
  half: number;
  /** Half the width of a line, px. */
  side: number;
}
interface Live extends Shape {
  parts: readonly Part[];
  born: number;
  /** Ground under the middle, px. */
  x: number;
  y: number;
  /** Where the caster stood the tick before. */
  ox: number;
  oy: number;
  /** The way it was aimed, radians. */
  aim: number;
  /** Goes with this body while it lives. */
  on: number | null;
  /** Which way a blade sweeps. */
  hand: 1 | -1;
  piece?: Piece | 'wind' | undefined;
}

const TAU = Math.PI * 2;
const rnd = (i: number, k = 0): number => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** The `i`th of `n` points spread evenly over a disc. */
const spread = (i: number, n: number, r: number): [number, number] => {
  const d = Math.sqrt((i + 0.5) / n) * r;
  return [Math.cos(i * 2.39996) * d, Math.sin(i * 2.39996) * d];
};
const ease = (p: number): number => 1 - (1 - p) * (1 - p);
/** Pieces that hang in the air, at the height of a hand. The rest stand on the ground. */
const LIFT = 5;
const ON_GROUND: ReadonlySet<string> = new Set(['flame', 'wave', 'rock', 'dust', 'smoke']);
const out = (p: number): number => (p < 0.7 ? 1 : (1 - p) / 0.3);

/** The hit shape of an attack, as the drawings use it. */
export function shapeOf(def: AttackDef | undefined, r = 16): Shape {
  const s = def?.shape;
  if (s?.kind === 'circle') return { reach: s.radius, half: Math.PI, side: 0 };
  if (s?.kind === 'arc') return { reach: s.reach, half: Math.acos(s.cos256 / 256), side: 0 };
  if (s && s.reach > 0) return { reach: s.reach, half: 0.5, side: s.halfWidth };
  return { reach: r, half: 0.7, side: 5 };
}

/** One run of pixels of a drawn shape: place and width from the middle, and the step of its ink. */
type Run = readonly [number, number, number, number];
const runs = new Map<string, readonly Run[]>();
const STEPS = 6;
/** Palette colors of a Grandmaster's aura, by the family of the skill. */
const AURA: Readonly<Record<string, number>> = {
  arms: 31,
  magic: 27,
  gathering: 11,
  crafting: 23,
  social: 47,
  exploration: 15,
};

/**
 * A blade's sweep or a thrust, `step` of `STEPS` through: the pixels inside the blow's own shape that
 * are lit now, as rows of one color. Kept, since the same few come up again and again.
 */
export function blade(
  kind: 'sweep' | 'thrust',
  s: Shape,
  aim: number,
  step: number,
): readonly Run[] {
  const turn = Math.round((aim / TAU) * 32);
  const key = `${kind},${s.reach},${s.half.toFixed(2)},${s.side},${turn},${step}`;
  const had = runs.get(key);
  if (had) return had;
  if (runs.size > 96) runs.clear();
  const a0 = (turn / 32) * TAU;
  const [cos, sin] = [Math.cos(a0), Math.sin(a0)];
  const R = s.reach;
  const p = (step + 1) / STEPS;
  // The edge runs ahead and its tail follows, so the sweep is seen to pass.
  const lead = Math.min(1, p * 2.1);
  const tail = Math.max(0, (p - 0.35) / 0.65) * 0.96;
  const shade = (x: number, y: number): number => {
    const along = x * cos + y * sin;
    const over = y * cos - x * sin;
    if (kind === 'thrust') {
      if (along < 5 || along > R * lead) return -1;
      const q = along / (R * lead);
      const wide = Math.max(0.6, s.side * 0.55 * Math.sqrt(1 - q) * (1 - tail * 0.8));
      const d = Math.abs(over) / wide;
      return d > 1 ? -1 : d < 0.34 ? 3 : over < 0 ? 2 : 1;
    }
    const d = Math.hypot(x, y);
    if (d > R || d < R * 0.4) return -1;
    const u = (Math.atan2(over, along) + s.half) / (2 * s.half);
    if (u < tail || u > lead) return -1;
    const v = (u - tail) / Math.max(0.05, lead - tail);
    const thick = R * 0.42 * v ** 0.7 * Math.min(1, (1 - v) * 9 + 0.35);
    const q = (R - d) / Math.max(1, thick);
    return q > 1 ? -1 : q < 0.22 ? 3 : q < 0.55 ? 2 : q < 0.84 ? 1 : 0;
  };
  const list: Run[] = [];
  for (let y = -R; y <= R; y++) {
    let from = 0;
    let was = -1;
    for (let x = -R; x <= R + 1; x++) {
      const c = x > R ? -1 : shade(x, y);
      if (c === was) continue;
      if (was >= 0) list.push([from, y, x - from, was]);
      from = x;
      was = c;
    }
  }
  runs.set(key, list);
  return list;
}

export class SkillFx {
  private live: Live[] = [];
  private was = new Map<number, { x: number; y: number }>();
  private struck = new Map<number, number>();
  private pinned = new Set<number>();
  private posed = new Map<number, { pose: string; from: number }>();
  private hand: 1 | -1 = 1;
  private frames: Readonly<Record<string, readonly number[]>>;
  /** An arrow on its way down. */
  private arrow: number;

  constructor(
    private readonly state: SimState,
    frameOf: (sprite: string, frame: string) => number,
    private readonly tallOf: (id: number) => number,
  ) {
    this.arrow = frameOf('proj.archery', 'd2');
    this.frames = Object.fromEntries(
      Object.entries(PIECES).map(([k, n]) => [
        k,
        Array.from({ length: n }, (_, i) => frameOf(`fx.sk_${k}`, `f${i}`)),
      ]),
    );
  }

  private at(id: number): { x: number; y: number } | null {
    const p = this.state.entities.alive[id] ? this.state.entities.comps.pos[id] : null;
    return p ? { x: p.x / 256, y: p.y / 256 } : null;
  }

  private aimOf(id: number): number {
    const f = this.state.entities.comps.fighter[id];
    const face = this.state.entities.comps.avatar[id]?.facing;
    if (f?.state === 'attack' || face === undefined) return f ? Math.atan2(f.aim.y, f.aim.x) : 0;
    return ((face - 2) * Math.PI) / 4;
  }

  private add(
    parts: readonly Part[] | undefined,
    now: number,
    id: number,
    s: Shape,
    more: Partial<Live> = {},
  ): void {
    const p = this.at(id) ?? (more.x === undefined ? null : { x: more.x, y: more.y ?? 0 });
    if (!parts?.length || !p) return;
    // A crowd of drawings helps nobody: the oldest goes first.
    if (this.live.length >= 40) this.live.shift();
    const o = this.was.get(id) ?? p;
    const aim = this.aimOf(id);
    this.live.push({
      parts,
      born: now,
      x: p.x,
      y: p.y,
      ox: o.x,
      oy: o.y,
      aim,
      on: null,
      hand: 1,
      ...s,
      ...more,
    });
  }

  /** Reads one tick: what was cast, what landed, and what came of it. */
  onTick(events: readonly SimEvent[], now: number): void {
    const { fighter, pos } = this.state.entities.comps;
    for (const e of events) {
      if (e.type === 'techniqueUsed') {
        const fx = SKILL_FX[e.technique];
        const def = ATTACKS[e.technique];
        if (!fx) continue;
        const s = shapeOf(def, fx.r);
        if (fx.pose !== 'swing') this.posed.set(e.who, { pose: fx.pose, from: now });
        this.add(fx.cast, now, e.who, s);
        const foe = fx.onFoe ? (fighter[e.who]?.lock ?? null) : null;
        if (!def) this.add(fx.go, now, foe ?? e.who, s, fx.onFoe ? { on: foe } : {});
      } else if (e.type === 'perform') {
        const fx = SKILL_FX[e.technique];
        this.add(fx?.sung, now, e.who, shapeOf(undefined, fx?.r));
      } else if (e.type === 'damageDealt') {
        const piece = SCHOOL_PIECE[e.tag];
        const by = fighter[e.src]?.casting;
        if (e.tag === 'archery' && e.inflict?.some((x) => x.status === 'rooted'))
          this.pinned.add(e.dst);
        if (e.src === e.dst || fighter[e.src]?.team === 1 || !(piece || by)) continue;
        this.add(piece ? HIT_FX.spell : HIT_FX.arms, now, e.dst, shapeOf(undefined, 11), { piece });
      } else if (e.type === 'magicBurst') {
        this.add(EVENT_FX.magicBurst?.parts, now, -1, shapeOf(undefined, e.radius), {
          x: e.x,
          y: e.y + 4,
          piece: SCHOOL_PIECE[e.school] ?? 'spark',
        });
      } else {
        const name = e.type === 'mastery' ? e.what : e.type;
        const fx = EVENT_FX[name];
        if (!fx) continue;
        const s = shapeOf(undefined, fx.r);
        if (e.type === 'mastery') this.add(fx.parts, now, -1, s, { x: e.x, y: e.y + 4 });
        else if (e.type === 'pickpocketed') {
          const from = this.at(e.target);
          if (from) this.add(fx.parts, now, e.who, s, { ox: from.x, oy: from.y, on: e.who });
        } else if ('who' in e) this.add(fx.parts, now, e.who, s);
      }
    }
    // A blow is drawn on the tick it first can land, once for each time it does.
    for (let id = 0; id < fighter.length; id++) {
      const f = fighter[id];
      const fx = f?.state === 'attack' && f.atk ? SKILL_FX[f.atk] : undefined;
      const def = fx && f?.atk ? ATTACKS[f.atk] : undefined;
      const start = def ? attackTiming(this.state, id, def).windup : 0;
      if (!fx || !f || !def || f.t < start || f.t >= start + def.active) {
        this.struck.delete(id);
        continue;
      }
      const hit = Math.floor(((f.t - start) * (def.hits ?? 1)) / def.active);
      if (this.struck.get(id) === hit) continue;
      this.struck.set(id, hit);
      this.hand = this.hand === 1 ? -1 : 1;
      this.add(fx.go, now, id, shapeOf(def, fx.r), { hand: this.hand, on: def.dash ? id : null });
    }
    for (const id of this.was.keys()) if (!pos[id]) this.was.delete(id);
    for (let id = 0; id < fighter.length; id++) {
      const p = fighter[id]?.team === 0 ? this.at(id) : null;
      if (p) this.was.set(id, p);
    }
  }

  /** The body's own part in a cast that no swing shows: the pose, and how far into it, ms. */
  pose(id: number, now: number): { name: string; t: number } | null {
    if (this.state.entities.comps.fighter[id]?.state !== 'idle') return null;
    if (this.state.entities.comps.channel[id]) return { name: 'work_hands', t: now };
    const p = this.posed.get(id);
    if (!p) return null;
    const t = now - p.from;
    if (t < 380)
      return p.pose === 'leap'
        ? { name: 'dodge', t: Math.min(t, 160) }
        : { name: 'work_cast', t: t * 1.3 };
    this.posed.delete(id);
    return null;
  }

  /** How solid a body is drawn: someone hidden is half gone. */
  solid(id: number): number {
    return this.has(id, 'hidden') ? 0.5 : 1;
  }

  private has(id: number, status: StatusId): boolean {
    return this.state.entities.comps.statuses[id]?.some((s) => s.id === status) ?? false;
  }

  /** `lift` puts everything over the dark of an unlit room. */
  draw(pen: SkillPen, view: SkillView, now: number, still: boolean, lift = false): void {
    let n = 0;
    for (const l of this.live) {
      if (l.on !== null) {
        const p = this.at(l.on);
        if (p) [l.x, l.y] = [p.x, p.y];
      }
      let going = false;
      const seen =
        l.x > view.x - l.reach - 16 &&
        l.x < view.x + view.w + l.reach + 16 &&
        l.y > view.y - l.reach - 16 &&
        l.y < view.y + view.h + l.reach + 24;
      for (const part of l.parts) {
        const age = now - l.born - (part.at ?? 0);
        if (age < part.ms + (part.travel ?? 0)) {
          going = true;
          if (seen) this.part(pen, l, part, age, still, lift, false);
        }
      }
      if (going) this.live[n++] = l;
    }
    this.live.length = n;
    this.bodies(pen, view, now, still, lift);
  }

  /** The aura of a Grandmaster who shows that title: a few motes in the color of the skill's family. */
  aura(pen: SkillPen, family: string, x: number, y: number, now: number, still: boolean): void {
    const color = PALETTE[AURA[family] ?? 47] as string;
    pen.drawLight(Layer.Detail, x, y + 2, 14, color, 0.16);
    for (let i = 0; i < 5; i++) {
      const p = still ? 0.2 + i * 0.15 : (now / 2600 + rnd(i)) % 1;
      const px = Math.round(x + Math.cos(i * 2.4 + p * 2) * 9);
      const alpha = Math.min(1, Math.min(p, 1 - p) * 4) * 0.8;
      pen.drawRect(Layer.Objects, px, Math.round(y - p * 24), 1, 1, color, alpha);
    }
  }

  /**
   * Burning ground, a star coming down and a rain of arrows, over the true circle they strike
   * (`render/cloudArt.ts` draws the other clouds). False for a cloud that is not drawn here.
   */
  cloud(
    pen: SkillPen,
    c: { kind: string; radius: number; until: number },
    x: number,
    y: number,
    now: number,
    still: boolean,
  ): boolean {
    const left = c.until - this.state.tick;
    const r = c.radius;
    const fade = Math.max(0, Math.min(1, left / 15));
    const ground = y + 4;
    const put = (piece: string, f: number, px: number, py: number, alpha = 1): void =>
      pen.drawSprite(
        Layer.Objects,
        (this.frames[piece] as readonly number[])[f] as number,
        Math.round(px),
        Math.round(py),
        false,
        alpha,
      );
    const beat = still ? 0 : now;
    if (c.kind === 'fire') {
      for (let dy = -r; dy < r; dy += 4) {
        const w = Math.round(Math.sqrt(r * r - (dy + 2) * (dy + 2)));
        pen.drawRect(Layer.Detail, x - w, ground + dy, w * 2, 4, '#1a1614', 0.3 * fade);
      }
      pen.drawLight(Layer.Detail, x, ground, r * 1.2, PALETTE[21] as string, 0.22 * fade);
      const n = Math.round((r * r) / 42);
      for (let i = 0; i < n; i++) {
        const [px, py] = spread(i, n, r * 0.92);
        const p = (beat / 560 + rnd(i)) % 1;
        put('flame', 1 + Math.floor(p * 4), x + px, ground + py, fade);
      }
      return true;
    }
    if (c.kind === 'star') {
      const p = 1 - Math.min(1, left / T75.star.fallTicks);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU;
        const f = (i + Math.floor(beat / 120)) % 3 === 0 ? 1 : 0;
        put('flame', f, x + Math.cos(a) * r, ground + Math.sin(a) * r);
      }
      const fall = still ? 40 : (1 - p) * 170;
      for (let i = 4; i > 0; i--)
        put('flame', i > 2 ? 4 : 2, x + (i % 2 ? 2 : -2), ground - fall - i * 8, 1 - i * 0.18);
      put('rock', 2, x, ground - fall);
      put('star', 2, x, ground - fall - 6);
      return true;
    }
    if (c.kind !== 'arrowfall') return false;
    for (let i = 0; i < 24; i++) {
      const [px, py] = spread(i, 24, r * 0.95);
      const t = still ? 1 : ((beat / 460 + rnd(i)) % 1) * 1.6;
      if (t < 1)
        pen.drawSprite(
          Layer.Objects,
          this.arrow,
          Math.round(x + px),
          Math.round(ground + py - (1 - t) * 70),
          false,
          fade,
        );
      else put('pin', 0, x + px, ground + py, fade);
    }
    return true;
  }

  /** What bodies wear: a ward, a hex, the notes of a song. */
  private bodies(pen: SkillPen, view: SkillView, now: number, still: boolean, lift: boolean): void {
    const { fighter, statuses, channel, body, avatar } = this.state.entities.comps;
    for (let id = 0; id < fighter.length; id++) {
      const f = fighter[id];
      const on = statuses[id];
      const song = channel[id];
      if (!f || f.state === 'dead' || !(on?.length || song)) continue;
      // In an unlit room, what a creature wears would give away where it stands.
      if (lift && !avatar[id]) continue;
      const p = this.at(id);
      if (!p || p.x < view.x - 24 || p.x > view.x + view.w + 24) continue;
      if (p.y < view.y - 8 || p.y > view.y + view.h + 48) continue;
      const wide = Math.max(9, (body[id]?.w ?? 0) / 512 + 5);
      const l: Live = {
        parts: [],
        born: 0,
        ...p,
        ox: p.x,
        oy: p.y,
        aim: this.aimOf(id),
        on: id,
        hand: 1,
        ...shapeOf(undefined, wide),
      };
      if (song)
        for (const q of SKILL_FX[song.technique]?.song ?? [])
          this.part(pen, l, q, now, still, lift, true);
      let rooted = false;
      for (const s of on ?? []) {
        // A creature that holds itself still (a boss come to rest) has nothing round its feet.
        if (s.id === 'rooted') {
          rooted = true;
          if (s.src === id) continue;
        }
        let parts = STATUS_FX[s.id as StatusId];
        if (s.id === 'rooted' && this.has(id, 'wet')) parts = WRAPPED;
        else if (s.id === 'rooted' && this.pinned.has(id)) parts = PINNED;
        l.reach = s.id === 'planted' ? 24 : wide;
        for (const q of parts ?? [])
          this.part(
            pen,
            l,
            s.id === 'stoneskin' && s.n ? { ...q, n: s.n } : q,
            now,
            still,
            lift,
            true,
          );
      }
      if (!rooted) this.pinned.delete(id);
    }
  }

  private part(
    pen: SkillPen,
    l: Live,
    q: Part,
    age: number,
    still: boolean,
    lift: boolean,
    loop: boolean,
  ): void {
    const ink = q.ink ? INKS[q.ink] : null;
    const over: LayerId = Layer.Overhead;
    const among: LayerId = lift ? over : Layer.Objects;
    const whole = loop ? 0.45 : Math.min(1, Math.max(0, age / q.ms));
    if (ink) return this.shape(pen, l, q, q.ink as Ink, whole, age, still, lift, loop);
    const n = q.n ?? 1;
    const [from, to] = [q.from ?? 0, q.to ?? 1];
    for (let i = 0; i < n; i++) {
      const late = n > 1 && q.travel ? (i / (n - 1)) * q.travel : 0;
      let p = loop ? (age / q.ms + i / n) % 1 : (age - late) / q.ms;
      if (p < 0 || p >= 1) continue;
      const alpha = loop ? (p < 0.15 ? p / 0.15 : out(p)) : out(p);
      const frame = p;
      // Standing still: every picture at the end of its way, and only fading.
      if (still) p = loop ? (i + 0.5) / n : 1;
      const k = from + (to - from) * ease(p);
      let [x, y] = [l.x, l.y];
      let way = l.aim;
      let layer = among;
      let shown = q.frame !== undefined || !loop ? 1 : alpha;
      if (!loop) shown = alpha;
      switch (q.lay) {
        case 'ring': {
          const a = (i / n) * TAU + (q.spin ?? 0) * p * (q.ms / 1000) + (q.at ?? 0);
          x += Math.cos(a) * l.reach * k;
          y += Math.sin(a) * l.reach * k;
          way = q.spin ? a + Math.PI / 2 : to < from ? a + Math.PI : a;
          break;
        }
        case 'cone': {
          const a = l.aim + l.half * 0.92 * (n > 1 ? (2 * i) / (n - 1) - 1 : rnd(l.born) * 2 - 1);
          x += Math.cos(a) * l.reach * k;
          y += Math.sin(a) * l.reach * k;
          way = a;
          break;
        }
        case 'line':
        case 'fly': {
          const d = l.reach * (q.lay === 'line' ? from + ((to - from) * (i + 0.5)) / n : k);
          const w = (rnd(i, 7) * 2 - 1) * l.side * 0.8;
          x += Math.cos(l.aim) * d - Math.sin(l.aim) * w;
          y += Math.sin(l.aim) * d + Math.cos(l.aim) * w;
          if (to < from) way += Math.PI;
          break;
        }
        case 'rise': {
          // Each time round it rises somewhere else, and never two in one place.
          const turn = loop ? Math.floor(age / q.ms + i / n) : l.born;
          x += (((i / n + (still ? 0 : turn) * 0.38 + 0.2) % 1) * 2 - 1) * l.reach * from;
          y -= q.high ?? 6;
          layer = over;
          break;
        }
        case 'orbit': {
          const a = still ? (i / n) * TAU : (age / q.ms + i / n) * TAU;
          x += Math.cos(a) * (l.reach + 3);
          y += Math.sin(a) * 4 - 9;
          shown = 0.95;
          layer = Math.sin(a) > 0 ? over : among;
          break;
        }
        case 'front':
          x += Math.cos(l.aim) * l.reach * (loop ? 1 : k);
          y += Math.sin(l.aim) * l.reach * (loop ? 0.6 : k) - 8;
          if (loop) shown = 0.95;
          layer = Math.sin(l.aim) < -0.5 ? among : over;
          break;
        case 'above': {
          const a = still ? (i / n) * TAU : (age / q.ms + i / n) * TAU;
          if (n > 1) x += Math.cos(a) * 7;
          y -= (l.on === null ? 24 : this.tallOf(l.on)) + 3 - (n > 1 ? Math.sin(a) * 2 : 0);
          shown = 0.95;
          layer = over;
          break;
        }
        case 'feet':
          y += 1;
          if (q.of === 'wind') {
            x -= Math.cos(l.aim) * 10;
            y -= Math.sin(l.aim) * 8 + 4;
          }
          shown = q.of === 'wind' ? 0.7 : 1;
          break;
        case 'body':
          y -= 8;
          shown = loop ? 0.95 : alpha;
          layer = over;
          break;
        case 'trail':
        case 'toss': {
          const u = q.lay === 'toss' ? p : (i + 0.5) / n;
          x = l.ox + (l.x - l.ox) * u;
          y = l.oy + (l.y - l.oy) * u;
          if (q.lay === 'toss') y -= Math.sin(p * Math.PI) * (q.up ?? 0) + 6;
          way = Math.atan2(l.y - l.oy, l.x - l.ox);
          break;
        }
      }
      const of = q.of ?? l.piece ?? 'star';
      if (/^(ring|cone|line|fly|trail)$/.test(q.lay) && !ON_GROUND.has(of)) y -= LIFT;
      if (q.up && q.lay !== 'toss') y -= q.up * (still ? 0.5 : p);
      const [name, flip] = facing(of, way);
      const set = this.frames[name] as readonly number[];
      // A small piece of a set of two (a note, a hand) keeps its own drawing for its whole life.
      const pick =
        q.frame ??
        (loop && set.length < 4 && set.length > 1 && q.lay === 'rise'
          ? i % set.length
          : name === 'note' || name === 'lull' || name === 'rally'
            ? i % set.length
            : still
              ? Math.min(2, set.length - 1)
              : Math.floor(frame * set.length));
      pen.drawSprite(
        layer,
        set[Math.min(set.length - 1, pick)] as number,
        Math.round(x),
        Math.round(y),
        flip,
        shown,
      );
    }
  }

  /** The parts with no picture of their own: a blade's path, light, and a crack in the ground. */
  private shape(
    pen: SkillPen,
    l: Live,
    q: Part,
    ink: Ink,
    p: number,
    age: number,
    still: boolean,
    lift: boolean,
    loop: boolean,
  ): void {
    const tone = (i: number): string => PALETTE[INKS[ink][i] as number] as string;
    const x = Math.round(l.x);
    const y = Math.round(l.y);
    if (q.lay === 'glow') {
      const r = l.reach * (still ? 1 : 0.5 + 0.5 * ease(p)) * 1.15;
      pen.drawLight(lift ? Layer.Overhead : Layer.Detail, x, y, r, tone(1), 0.3 * (1 - p));
      return;
    }
    const among: LayerId = lift ? Layer.Overhead : Layer.Objects;
    if (q.lay === 'crack') {
      const n = Math.floor(l.reach / 3);
      const open = still ? n : Math.min(n, Math.floor((age / (q.travel ?? 1)) * n));
      const life = Math.min(1, age / (q.ms + (q.travel ?? 0)));
      const ground: LayerId = lift ? Layer.Overhead : Layer.Detail;
      let off = 0;
      for (let i = 2; i < open; i++) {
        off = Math.max(-5, Math.min(5, off + Math.round((rnd(i, 2) * 2 - 1) * 2.4)));
        const cx = Math.round(l.x + Math.cos(l.aim) * i * 3 - Math.sin(l.aim) * off);
        const cy = Math.round(l.y + Math.sin(l.aim) * i * 3 + Math.cos(l.aim) * off);
        const w = i > n - 5 ? 2 : 4;
        pen.drawRect(ground, cx - (w >> 1) - 1, cy - 1, w + 2, 4, '#1a1614', out(life));
        pen.drawRect(ground, cx - (w >> 1), cy, w, 2, tone(life < 0.4 ? 2 : 1), out(life));
      }
      return;
    }
    const kind = q.lay === 'thrust' ? 'thrust' : 'sweep';
    const s = kind === 'thrust' && !l.side ? { reach: l.reach, half: 0, side: 6 } : l;
    const step = still || loop ? 2 : Math.min(STEPS - 1, Math.floor(p * STEPS));
    const cy = y - 6;
    const solid = still ? 1 - p : p < 0.6 ? 1 : (1 - p) / 0.4;
    // Swept the other way round: the same picture, mirrored across the line of the aim.
    const back = l.hand === -1 && kind === 'sweep';
    const aim = back ? -l.aim : l.aim;
    for (const [rx, ry, w, c] of blade(kind, s, aim, step))
      pen.drawRect(
        among,
        x + rx,
        back ? cy - ry : cy + ry,
        w,
        1,
        tone(c),
        solid * (c === 0 ? 0.6 : 0.95),
      );
  }
}

/** The drawing of a piece that goes `way`: wind has one for each quarter, and a wave leans ahead. */
function facing(of: Piece | 'wind', way: number): [Piece, boolean] {
  const left = Math.cos(way) < 0;
  if (of !== 'wind') return [of, of === 'wave' && left];
  const up = Math.sin(way);
  return Math.abs(up) > 0.72 ? [up > 0 ? 'windd' : 'windu', left] : ['windr', left];
}
