/**
 * What the Crown's four bosses do besides strike (POW-M9-08, regions/08-the-crown): stop to mend, or to begin
 * the evening again (the Gatekeeper's Stone, the Chamberlain), give your statues orders (the Drillmaster),
 * and let somebody else stand its watch (the Regent). The numbers are in each `BossDef`.
 */
import { MOVEMENT } from '../../content/balance/movement';
import type { BossDef } from '../../content/creatures/bosses/types';
import { FIXTURES } from '../../content/world/fixtures';
import { takenBy } from '../bossDrill';
import { centerPx } from '../combat/center';
import { len } from '../combat/geometry';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX, type Vec } from '../kernel/fixed';
import { pointsOf } from '../skills';
import { dialAt, setDial } from '../slots';
import type { SimState } from '../state';
import { shutTap } from '../taps';
import type { Hands } from './bossDesert';
import { underSim } from '../under/hook';
import { nudge } from './movement';

const TILE = 16;

/** Old Lanternjaw, while its own light is the only one: everybody drifts toward it. */
function drawIn(state: SimState, id: EntityId, r: NonNullable<BossDef['channel']>): void {
  const me = centerPx(state, id);
  if (!r.draws || !me) return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const at = centerPx(state, who);
    if (!at) continue;
    const d = { x: me.x - at.x, y: me.y - at.y };
    const l = len(d);
    if (l < 24 || l > r.draws.px) continue;
    // What draws iron draws cloth no harder than it did, and never so hard that nobody can walk (POW-M9-09).
    const iron = r.draws.iron ? (underSim()?.pull(state, who) ?? 0) : 0;
    const n = (MOVEMENT.walkSpeed * Math.min(75, Math.max(r.draws.pct, iron))) / 100;
    nudge(state, who, Math.round((d.x / l) * n), Math.round((d.y / l) * n));
  }
}

/** Where a boss belongs, px. */
const homeOf = (state: SimState, id: EntityId): Vec | null => {
  const h = getComp(state.entities, id, 'ai')?.home;
  return h ? { x: h.x / SUBPX, y: h.y / SUBPX } : null;
};

/** The lever that stops a channel where the boss stands: any of them, or the one of the nearest spot. */
export function channelSpot(
  state: SimState,
  id: EntityId,
  def: BossDef,
): { lever: string; at: Vec } | null {
  const home = homeOf(state, id);
  const me = centerPx(state, id);
  if (!def.channel?.spots || !home || !me) return null;
  const all = def.channel.spots.map((s) => ({
    lever: s.lever,
    at: { x: home.x + s.at[0] * TILE, y: home.y + s.at[1] * TILE },
  }));
  const far = (p: Vec): number => len({ x: p.x - me.x, y: p.y - me.y });
  return all.sort((a, b) => far(a.at) - far(b.at))[0] ?? null;
}

/** Levers of these kinds thrown this tick. */
const thrown = (state: SimState, kinds: readonly string[]): string[] =>
  state.events.list.flatMap((e) => {
    if (e.type !== 'switchChanged' || !e.on) return [];
    const kind = getComp(state.entities, e.id, 'fixture')?.kind;
    return kind && kinds.includes(kind) ? [kind] : [];
  });

/** Stops, does its slow thing, and is stopped at it. True while it stands. */
function channels(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  const r = def.channel;
  const b = getComp(state.entities, id, 'boss');
  const f = getComp(state.entities, id, 'fighter');
  const pools = getComp(state.entities, id, 'pools');
  if (!r || !b || !f || !pools) return false;
  const say = (step: 'begun' | 'stopped' | 'done' | 'last'): void =>
    emit(state.events, { type: 'channel', id, boss: def.id, step });
  if (b.chanUntil === undefined) {
    if ((r.stops ?? Infinity) <= (b.stopped ?? 0) || (r.most ?? Infinity) <= (b.begun ?? 0))
      return false;
    if (!r.phases.includes(b.phase) || pools.hp * 100 > pools.hpMax * r.belowPct) return false;
    b.chanAt ??= state.tick + Math.floor(r.every / 3);
    if (state.tick < b.chanAt || f.state !== 'idle') return false;
    b.chanUntil = state.tick + r.ticks;
    say('begun');
    if (r.draws) for (const t of r.taps) shutTap(state, t);
  }
  const spot = channelSpot(state, id, def);
  if (thrown(state, spot ? [spot.lever] : r.taps).length > 0) {
    b.chanUntil = undefined;
    b.chanAt = state.tick + r.every;
    b.stopped = (b.stopped ?? 0) + 1;
    hands.hurt(state, id, Math.ceil((pools.hpMax * r.hurtPct) / 100), id);
    hands.layOpen(state, id, r.opens);
    say(b.stopped === r.stops ? 'last' : 'stopped');
    return true;
  }
  // Knocked off its feet by plain force it goes on with it once it is up.
  hands.hold(state, id, 3);
  drawIn(state, id, r);
  if (state.tick < b.chanUntil) return true;
  b.chanUntil = undefined;
  b.chanAt = state.tick + r.every;
  b.begun = (b.begun ?? 0) + 1;
  pools.hp = Math.min(pools.hpMax, pools.hp + Math.ceil((pools.hpMax * r.healPct) / 100));
  say('done');
  const near = r.then ? query(state.entities, 'avatar', 'pos')[0] : undefined;
  const at = near === undefined ? null : centerPx(state, near);
  if (r.then && at) hands.strike(state, id, r.then, at);
  return false;
}

/** The Drillmaster: your statues, one after another, under its orders. */
function drills(state: SimState, id: EntityId, def: BossDef, hands: Hands): void {
  const r = def.drills;
  const b = getComp(state.entities, id, 'boss');
  const pools = getComp(state.entities, id, 'pools');
  if (!r || !b || !pools) return;
  const now = takenBy(state, def);
  if ((b.taken ?? 0) > 0 && now === 0) {
    b.drillAt = state.tick + r.every;
    hands.hurt(state, id, Math.ceil((pools.hpMax * r.hurtPct) / 100), id);
    hands.layOpen(state, id, r.opens);
    emit(state.events, { type: 'drill', id, step: 'back' });
  }
  b.taken = now;
  if (!r.phases.includes(b.phase)) return;
  b.drillAt ??= state.tick + Math.floor(r.every / 2);
  if (state.tick < b.drillAt || getComp(state.entities, id, 'fighter')?.state === 'stagger') return;
  b.drillAt = state.tick + r.every;
  const next = r.boards.find((k) => dialAt(state, k) === 0);
  const his = next ? FIXTURES[next]?.dial?.[1] : undefined;
  if (!next || his === undefined || !setDial(state, next, his)) return;
  b.taken = now + 1;
  emit(state.events, { type: 'drill', id, step: 'taken' });
}

const AROUND = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const;

/** The Regent stands down while somebody has its post. True while they do. */
function relieved(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  const r = def.relieve;
  const b = getComp(state.entities, id, 'boss');
  const home = r ? homeOf(state, id) : null;
  if (!r || !b || !home) return false;
  const able = (who: EntityId): boolean =>
    r.skills.some((k) => pointsOf(state, who, k) >= r.points);
  if (!b.watch) {
    if (thrown(state, [r.lever]).length === 0) return false;
    const who = query(state.entities, 'avatar', 'pos')[0];
    if (who === undefined) return false;
    b.watch = { since: state.tick, who };
    const f = getComp(state.entities, id, 'fighter');
    if (f?.state === 'attack') {
      f.state = 'idle';
      f.atk = null;
      f.dv = { x: 0, y: 0 };
    }
    emit(state.events, { type: 'relieve', who, step: able(who) ? 'begun' : 'skill' });
  }
  const { since, who } = b.watch;
  const me = centerPx(state, who);
  const post = { x: home.x + r.post[0] * TILE, y: home.y + r.post[1] * TILE };
  const t = state.tick - since;
  const struck = state.events.list.some((e) => e.type === 'damageDealt' && e.dst === id);
  const away = !me || len({ x: me.x - post.x, y: me.y - post.y }) > r.px;
  const down = getComp(state.entities, who, 'fighter')?.state === 'dead';
  if (down || struck || (away && t > r.grace)) {
    b.watch = undefined;
    shutTap(state, r.lever);
    emit(state.events, { type: 'relieve', who, step: 'lost' });
    return false;
  }
  hands.hold(state, id, 3);
  if (t >= r.grace + r.ticks) {
    const flags = getComp(state.entities, who, 'journal')?.flags;
    if (flags && !flags.includes(r.flag)) flags.push(r.flag);
    emit(state.events, { type: 'relieve', who, step: 'kept' });
    return true;
  }
  const beat = t - r.grace;
  if (beat >= 0 && beat % r.every < r.pull) {
    if (beat % r.every === 0) emit(state.events, { type: 'relieve', who, step: 'pull' });
    const [dx, dy] = AROUND[Math.floor(beat / r.every) % AROUND.length] as (typeof AROUND)[number];
    const n = Math.round((MOVEMENT.walkSpeed * r.draws[able(who) ? 0 : 1]) / 100);
    nudge(state, who, dx * n, dy * n);
  }
  return true;
}

/** Everything above, once a tick for a boss that is up. True while it leaves its pattern alone. */
export function crownBossTurn(state: SimState, id: EntityId, def: BossDef, hands: Hands): boolean {
  if (relieved(state, id, def, hands)) return true;
  drills(state, id, def, hands);
  return channels(state, id, def, hands);
}

/** When a boss is down, or has gone off duty: its orders stand no longer. */
export function crownBossDone(state: SimState, def: BossDef): void {
  for (const k of def.drills?.boards ?? []) {
    const mine = FIXTURES[k]?.dial?.[0];
    if (mine !== undefined) setDial(state, k, mine);
  }
}
