import { FAIR } from '../content/balance/festival';
import { INSTRUMENTS } from '../content/combat/techniques';
import { PLACE_SPOTS } from '../content/people/placeSpots';
import { SONG_BY_ID, type SongDef } from '../content/songs';
import { enterMusic } from './festival';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { SUBPX } from './kernel/fixed';
import { earnCoin } from './ledger';
import { isPartyEnt } from './party';
import { pointsOf } from './skills';
import { applyStatus } from './statuses';
import type { SimState } from './state';
import { dayIndex } from './time';
import { crowdOf } from './travelers/crowd';

/**
 * Performance in full (POW-M6-10, design/05). A song is played on an instrument in the off hand by a
 * short rhythm input: the client counts the notes landed, the sim checks the song, the instrument and
 * the rank, and then does what the song's kind says. Tips are bounded per in-game day.
 * Pure: no clock, no `Math.random`, no DOM.
 */

/** The song the avatar played last, for the secrets that wait on one. Session only. */
export interface Performed {
  song: string;
  tick: number;
  who: EntityId;
}

/** Ticks between two songs, so one cannot be played faster than it is. */
export const SONG_GAP_TICKS = 120;

/** Does the avatar hold an instrument in the off hand? */
export function hasInstrument(state: SimState, who: EntityId): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  return INSTRUMENTS.includes(inv?.equipment.off?.item ?? '');
}

/** The songs the avatar's Performance rank allows. */
export function knownSongs(state: SimState, who: EntityId): SongDef[] {
  const pts = pointsOf(state, who, 'skill.performance');
  return [...SONG_BY_ID_LIST].filter((s) => pts >= s.points);
}
const SONG_BY_ID_LIST = Object.values(SONG_BY_ID);

/** Why a song cannot be played now, or null. */
export function whyNoSong(state: SimState, who: EntityId, id: string): string | null {
  const s = SONG_BY_ID[id];
  if (!s) return 'unknown';
  if (!hasInstrument(state, who)) return 'instrument';
  if (pointsOf(state, who, 'skill.performance') < s.points) return 'rank';
  const last = state.performed;
  if (last && state.tick - last.tick < SONG_GAP_TICKS) return 'tired';
  return null;
}

const centre = (state: SimState, id: EntityId): { x: number; y: number } | null => {
  const p = getComp(state.entities, id, 'pos');
  return p ? { x: p.x / SUBPX, y: p.y / SUBPX } : null;
};

/** Is the avatar standing in the Hearthford square, where a song earns tips. */
export function inSquare(state: SimState, who: EntityId): boolean {
  const p = centre(state, who);
  const r = PLACE_SPOTS['hearthford.square']?.rect;
  if (!p || !r) return false;
  const tx = p.x / 16;
  const ty = p.y / 16;
  return tx >= r.x && ty >= r.y && tx < r.x + r.w && ty < r.y + r.h;
}

/** Travelers within earshot of the avatar: they gather to listen. */
export function listeners(state: SimState, who: EntityId): number {
  const me = centre(state, who);
  if (!me) return 0;
  let n = 0;
  const r = FAIR.perform.listenRadiusPx;
  for (const [id, ent] of crowdOf(state).ents) {
    void ent;
    const p = centre(state, id);
    if (p && Math.hypot(p.x - me.x, p.y - me.y) <= r) n++;
  }
  for (const id of query(state.entities, 'npc', 'pos')) {
    const p = centre(state, id);
    if (p && Math.hypot(p.x - me.x, p.y - me.y) <= r) n++;
  }
  return n;
}

/** Tips a song can earn today: what is left of the day's bound. */
export function tipRoom(state: SimState): number {
  const day = dayIndex(state.worldTick);
  const f = state.fair;
  if (f.tipDay !== day) return FAIR.tipsPerDayMax;
  return Math.max(0, FAIR.tipsPerDayMax - f.tipped);
}

/** Pays the tips for a song: listeners times the tip, scaled by accuracy, bounded by the day. */
export function payTips(state: SimState, who: EntityId, song: SongDef, accuracy: number): number {
  if (!inSquare(state, who)) return 0;
  const want = Math.floor(
    listeners(state, who) * FAIR.perform.tipPerListener * song.tier * Math.max(0, accuracy),
  );
  const paid = Math.min(want, tipRoom(state));
  if (paid <= 0) return 0;
  const day = dayIndex(state.worldTick);
  const f = state.fair;
  if (f.tipDay !== day) {
    f.tipDay = day;
    f.tipped = 0;
  }
  f.tipped += paid;
  earnCoin(state, who, paid, 'tip');
  emit(state.events, { type: 'tipped', coin: paid });
  return paid;
}

/** Courage (stamina regen) for every party member's entity, as the avatar has it. */
export function partyCourage(state: SimState, who: EntityId, ticks?: number): void {
  const crowd = state.crowd;
  if (!crowd) return;
  for (const [id] of crowd.ents)
    if (isPartyEnt(state, id)) applyStatus(state, id, 'courage', who, ticks ? { ticks } : {});
}

/**
 * Plays a song. `hits` of `beats` notes landed. Returns true if it was played (whatever the
 * accuracy). A song at the fair's music stage enters the contest, once.
 */
export function performSong(
  state: SimState,
  who: EntityId,
  id: string,
  hits: number,
  beats: number,
  stage = false,
): boolean {
  const s = SONG_BY_ID[id];
  if (!s || whyNoSong(state, who, id) !== null) return false;
  if (beats !== s.beats || !Number.isInteger(hits) || hits < 0 || hits > beats) return false;
  const accuracy = hits / beats;
  state.performed = { song: id, tick: state.tick, who };
  if (!state.fair.songs.includes(id)) state.fair.songs.push(id);
  emit(state.events, { type: 'songPlayed', song: id, hits, beats });
  if (accuracy >= FAIR.perform.minAccuracy) {
    if (s.kind === 'party') {
      applyStatus(state, who, 'courage', who, { ticks: s.ticks ?? 600 });
      partyCourage(state, who, s.ticks);
    } else if (s.kind === 'calm') calmNear(state, who, s);
    else if (s.kind === 'tips') payTips(state, who, s, accuracy);
  }
  // Every song pays Performance practice once it is played to the end.
  emit(state.events, { type: 'perform', who, technique: id });
  if (stage) enterMusic(state, accuracy, s.tier);
  return true;
}

function calmNear(state: SimState, who: EntityId, s: SongDef): void {
  const me = centre(state, who);
  if (!me) return;
  for (const id of query(state.entities, 'fighter', 'combatant', 'pos')) {
    const f = getComp(state.entities, id, 'fighter');
    const cb = getComp(state.entities, id, 'combatant');
    const c = centre(state, id);
    if (!f || !cb || !c || f.team === 0 || f.state === 'dead' || cb.tier > (s.maxTier ?? 1))
      continue;
    if (Math.hypot(c.x - me.x, c.y - me.y) <= (s.radius ?? 90))
      applyStatus(state, id, 'dazed', who, { ticks: s.ticks ?? 150 });
  }
}

/** Has the avatar just played this song? The vigils that wait on a song ask. */
export function playedRecently(state: SimState, who: EntityId, song: string): boolean {
  const p = state.performed;
  return !!p && p.who === who && p.song === song && state.tick - p.tick < 60;
}
