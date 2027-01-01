import { FAIR, PERFORM as P } from '../content/balance/festivals';
import { UNDERCROFT as UC } from '../content/balance/undercroft';
import { INSTRUMENT_ITEMS, SONG_BY_ID, type SongDef } from '../content/festivals';
import { query, getComp, type EntityId } from './kernel/entities';
import type { Command } from './kernel/commands';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { farSim } from './far/hook';
import { applyStatus } from './statuses';
import { isGreatFoe } from './greatFoe';
import { earnCoin } from './ledger';
import { placeMusic } from './festival';
import { pointsOf } from './skills';
import { dayIndex } from './time';
import type { SimState } from './state';
import { findAvatar } from '../shared/summary';

/**
 * Performance in full (POW-M6-10, design/05). An instrument in the off hand, a song, and a
 * rhythm input: the song is a list of beats, the player taps on each, and the share of beats hit
 * inside the window is the score. At half or better the song's effect lands: tips in a town
 * square (bounded per in-game day), Stamina and courage for the party, calm for weak creatures, or
 * a small secret opened where the song says. Pure: the taps arrive as commands with their tick.
 *
 * A performance is session only. One cut short by a hit, or by a save, changes nothing.
 */

/** The beat times of a song, in ticks after it starts: the lead, then each gap. */
export function beatTimes(song: SongDef): number[] {
  const out: number[] = [P.leadTicks];
  for (const g of song.gaps) out.push(out[out.length - 1]! + g * P.beatTicks);
  return out;
}

/**
 * The share of beats hit, 0 to 100. Each beat takes the nearest unused tap within the window;
 * extra taps count for nothing and cost nothing, so the score cannot be gamed by holding back.
 */
export function rhythmScore(times: readonly number[], taps: readonly number[]): number {
  const used = new Set<number>();
  let hits = 0;
  for (const t of times) {
    let best = -1;
    let gap = Infinity;
    taps.forEach((tap, i) => {
      const d = Math.abs(tap - t);
      if (!used.has(i) && d <= P.windowTicks && d < gap) {
        best = i;
        gap = d;
      }
    });
    if (best >= 0) {
      used.add(best);
      hits++;
    }
  }
  return Math.round((hits * 100) / times.length);
}

/** The instrument in the off hand: its kind, or null. */
export function instrumentOf(state: SimState, who: EntityId): SongDef['instrument'] | null {
  const off = getComp(state.entities, who, 'inventory')?.equipment.off?.item;
  if (!off) return null;
  for (const [kind, item] of Object.entries(INSTRUMENT_ITEMS))
    if (item === off) return kind as SongDef['instrument'];
  return null;
}

/** Why a song cannot be started now, or null. */
export function whyNotPlay(state: SimState, who: EntityId, song: SongDef): string | null {
  const f = getComp(state.entities, who, 'fighter');
  if (!f || f.state !== 'idle') return 'busy';
  if (state.stage) return 'busy';
  if (instrumentOf(state, who) !== song.instrument) return 'need';
  if (song.needsFlag && !getComp(state.entities, who, 'journal')?.flags.includes(song.needsFlag))
    return 'need';
  if (pointsOf(state, who, 'skill.performance') < song.points) return 'points';
  if (state.tick < (state.stageNext ?? 0)) return 'busy';
  const pools = getComp(state.entities, who, 'pools');
  if (!pools || pools.foc < P.focusCost) return 'focus';
  return null;
}

/** Starts a song. `contest` is the fair's music stage. */
export function startSong(state: SimState, who: EntityId, id: string, contest = false): void {
  const song = SONG_BY_ID[id];
  const deny = (why: string): void => void emit(state.events, { type: 'songDenied', who, why });
  if (!song) return deny('song');
  const why = whyNotPlay(state, who, song);
  if (why) return deny(why);
  const pools = getComp(state.entities, who, 'pools')!;
  pools.foc -= P.focusCost;
  state.stage = {
    who,
    song: id,
    start: state.tick,
    times: beatTimes(song),
    taps: [],
    contest,
  };
  emit(state.events, { type: 'songStarted', who, song: id });
}

export function performCommand(
  state: SimState,
  who: EntityId,
  c: Extract<Command, { type: 'perform' }>,
): void {
  if (c.op === 'start') return startSong(state, who, c.song ?? '', false);
  const st = state.stage;
  if (!st || st.who !== who) return;
  if (c.op === 'tap') st.taps.push(state.tick - st.start);
  else state.stage = undefined;
}

const px = (state: SimState, id: EntityId): { x: number; y: number } | null => {
  const p = getComp(state.entities, id, 'pos');
  return p ? { x: p.x / SUBPX, y: p.y / SUBPX } : null;
};

/** True if a point (px) is in Hearthford's square. */
export function inSquare(x: number, y: number): boolean {
  const s = FAIR.square;
  const tx = Math.floor(x / 16);
  const ty = Math.floor(y / 16);
  return tx >= s.x && ty >= s.y && tx < s.x + s.w && ty < s.y + s.h;
}

/** Travelers and people within earshot of the player: those who may tip, and gather to listen. */
export function listeners(state: SimState, who: EntityId): number {
  const me = px(state, who);
  if (!me) return 0;
  let n = 0;
  const near = (id: EntityId): boolean => {
    const p = px(state, id);
    return !!p && Math.hypot(p.x - me.x, p.y - me.y) <= P.listenPx;
  };
  for (const id of query(state.entities, 'npc', 'pos')) if (near(id)) n++;
  for (const id of state.crowd?.ents.keys() ?? []) if (near(id)) n++;
  return n;
}

/** Tips a song earns now: bounded by what is left of the day's cap. */
export function tipFor(state: SimState, song: SongDef, pct: number, heard: number): number {
  const day = dayIndex(state.worldTick);
  const pf = state.perform;
  const left = pf.tipsDay === day ? P.tipsPerDayMax - pf.tips : P.tipsPerDayMax;
  const base = P.tipByTier[song.tier - 1] ?? 0;
  return Math.max(
    0,
    Math.min(left, Math.round((base * pct * Math.min(heard, P.listenersMax)) / 100)),
  );
}

function resolve(state: SimState): void {
  const st = state.stage;
  state.stage = undefined;
  if (!st) return;
  const who = st.who;
  const song = SONG_BY_ID[st.song];
  if (!song) return;
  state.stageNext = state.tick + P.cooldown;
  const pct = rhythmScore(st.times, st.taps);
  if (st.contest) placeMusic(state, who, pct, song.tier);
  if (pct < P.passPct) {
    emit(state.events, { type: 'songFailed', who, song: song.id, pct });
    return;
  }
  const pf = state.perform;
  pf.plays[song.id] = (pf.plays[song.id] ?? 0) + 1;
  let tip = 0;
  const at = px(state, who);
  const effect = (e: string): void =>
    void emit(state.events, { type: 'songEffect', who, song: song.id, effect: e });
  if (song.effect === 'tip' && at && inSquare(at.x, at.y)) {
    const heard = listeners(state, who);
    const day = dayIndex(state.worldTick);
    tip = tipFor(state, song, pct, heard);
    if (pf.tipsDay !== day) {
      pf.tipsDay = day;
      pf.tips = 0;
    }
    if (tip > 0) {
      earnCoin(state, who, tip, 'tip');
      pf.tips += tip;
    }
    effect(heard === 0 ? 'nobody' : tip > 0 ? 'tip' : 'full');
  } else if (song.effect === 'party' && at) {
    partySong(state, who, at, song);
    effect('party');
  } else if (song.effect === 'calm' && at) {
    calmNear(state, who, at);
    effect('calm');
  } else if (song.effect === 'sleep' && at) {
    calmNear(state, who, at, UC.tune);
    effect('sleep');
  } else if (song.effect === 'secret' && song.opens && at) {
    const o = song.opens;
    if (Math.hypot(at.x - (o.x * 16 + 8), at.y - (o.y * 16 + 8)) <= o.radius * 16) {
      const flags = getComp(state.entities, who, 'journal')?.flags;
      if (flags && !flags.includes(o.flag)) {
        flags.push(o.flag);
        emit(state.events, { type: 'flagSet', who, flag: o.flag });
        effect('secret');
      }
    }
  }
  emit(state.events, { type: 'songPlayed', who, song: song.id, pct, tip });
  farSim(state)?.heard(state, who);
  // The skill hears it too: Performance practice, and the trials that count songs finished.
  emit(state.events, { type: 'perform', who, technique: song.id });
}

function partySong(
  state: SimState,
  who: EntityId,
  at: { x: number; y: number },
  song: SongDef,
): void {
  const pools = getComp(state.entities, who, 'pools');
  const bonus = P.staminaTenths * song.tier;
  if (pools) pools.sta = Math.min(pools.staMax, pools.sta + bonus);
  applyStatus(state, who, 'courage', who);
  for (const m of state.party?.members ?? []) {
    const id = state.crowd?.entOf[m.slot];
    if (id === undefined || id < 0) continue;
    const p = px(state, id);
    if (!p || Math.hypot(p.x - at.x, p.y - at.y) > P.partyPx) continue;
    applyStatus(state, id, 'courage', who);
    const mp = getComp(state.entities, id, 'pools');
    if (mp) mp.sta = Math.min(mp.staMax, mp.sta + bonus);
  }
}

function calmNear(
  state: SimState,
  who: EntityId,
  at: { x: number; y: number },
  sleep?: { px: number; ticks: number },
): void {
  for (const id of query(state.entities, 'fighter', 'combatant', 'pos')) {
    const f = getComp(state.entities, id, 'fighter');
    const cb = getComp(state.entities, id, 'combatant');
    const p = px(state, id);
    if (
      !f ||
      !cb ||
      !p ||
      f.team === 0 ||
      f.state === 'dead' ||
      (sleep ? isGreatFoe(state, id) : cb.tier > P.calmTier)
    )
      continue;
    if (Math.hypot(p.x - at.x, p.y - at.y) <= (sleep?.px ?? P.calmRadiusPx))
      applyStatus(state, id, 'dazed', who, { ticks: sleep?.ticks ?? P.calmTicks });
  }
}

/** Every tick: a song is cut short by a blow, and ends a moment after its last beat. */
export function performanceSystem(state: SimState): void {
  const st = state.stage;
  if (!st) return;
  const who = findAvatar(state);
  if (who === null || who !== st.who) {
    state.stage = undefined;
    return;
  }
  const f = getComp(state.entities, who, 'fighter');
  if (!f || f.state === 'hurt' || f.state === 'stagger' || f.state === 'dead') {
    state.stage = undefined;
    emit(state.events, { type: 'songFailed', who, song: st.song, pct: 0 });
    return;
  }
  const end = st.start + st.times[st.times.length - 1]! + P.windowTicks + 2;
  if (state.tick >= end) resolve(state);
}
