import { findRequest } from '../../content/registry';
import { REQUEST_BALANCE as RB } from '../../content/balance/requests';
import { isPatrolling } from '../patrol/state';
import type { RequestDef, RequestObjective } from '../../content/requests/types';
import type { TrialObjective } from '../../content/skills/types';
import { learnTechnique } from '../combat/techniques';
import { addItem, countItem, give, removeItem } from '../items';
import { holds } from '../journal';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { earnCoin } from '../ledger';
import { addRenown } from '../renown';
import type { Journal, RequestRecord, SimState, TrialProgress } from '../state';
import { dayIndex } from '../time';
import { friendRequest } from '../friendship';
import { groundLeft } from './map';
import { dueFrom, handedSoFar } from './requestGoods';
import {
  advanceTracked,
  carryTracked,
  deliverTracked,
  reachTracked,
  trialTrackers,
  type Tracked,
} from './trials';

/**
 * The requests engine (M3-11). A request has one or more solutions, each a list of steps that run
 * in order, and any one finished solution finishes the request. Steps that are Trial objectives
 * are tracked by the same code as Trials (`advanceTracked`), so a rule is written once.
 *
 * Only manual play advances a request (M3 rule 9). The engine knows where things are, so nothing
 * outside the sim imports it: the log, the board and the HUD read `sim/requestLog.ts`, which
 * returns words and never positions.
 */

/** How close the avatar must be to a board to use it, px. */
const BOARD_PX = 28;

/** A request's definition: an authored one from the tables, or the standing one it carries. */
export function requestDefOf(rec: RequestRecord | undefined, id: string): RequestDef | undefined {
  return findRequest(id) ?? rec?.gen;
}

const isTracked = (o: RequestObjective): o is TrialObjective =>
  o.kind !== 'talk' && o.kind !== 'flag';

/** How much of a count a step stands for in the progress number. */
export function stepWeight(o: RequestObjective): number {
  return o.kind === 'defeat' || o.kind === 'gather' || o.kind === 'perform' ? o.count : 1;
}

/** The progress number of a whole solution. */
export function solutionMax(def: RequestDef, solutionId: string): number {
  const sol = def.solutions.find((s) => s.id === solutionId);
  return sol ? sol.steps.reduce((n, o) => n + stepWeight(o), 0) : 0;
}

function freshProg(def: RequestDef): RequestRecord['prog'] {
  const out: RequestRecord['prog'] = {};
  for (const s of def.solutions) out[s.id] = { step: 0, p: { n: 0, t0: 0 } };
  return out;
}

/** Standing requests in hand. What people ask for in person never counts against the board's cap. */
const standingCount = (j: Journal): number =>
  Object.values(j.requests).filter((r) => r.state !== 'done' && r.gen).length;

/** Whether the board would refuse another job because as many as can be held are under way. */
export function boardFull(state: SimState, who: EntityId): boolean {
  const j = getComp(state.entities, who, 'journal');
  return !!j && standingCount(j) >= RB.maxActive;
}

/**
 * Whether a request could be taken now: not already taken (a finished one that repeats can be
 * taken again once its cooldown has passed), its requirements hold, and, for a standing one,
 * fewer than the most are in hand.
 */
export function canStartRequest(state: SimState, who: EntityId, def: RequestDef): boolean {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return false;
  const cur = j.requests[def.id];
  if (cur) {
    const again =
      cur.state === 'done' &&
      def.repeat !== undefined &&
      cur.doneDay !== undefined &&
      dayIndex(state.worldTick) - cur.doneDay >= def.repeat.cooldownDays;
    if (!again) return false;
  }
  if (!holds(state, who, def.requires)) return false;
  return def.kind !== 'standing' || standingCount(j) < RB.maxActive;
}

/** Takes a request when `canStartRequest` allows. Returns whether it was taken. */
export function startRequest(state: SimState, who: EntityId, def: RequestDef): boolean {
  const j = getComp(state.entities, who, 'journal');
  if (!j || !canStartRequest(state, who, def)) return false;
  j.requests[def.id] = {
    state: 'active',
    solution: null,
    prog: freshProg(def),
    progress: 0,
    ...(def.kind === 'standing' ? { gen: structuredClone(def) } : {}),
  };
  for (const g of def.give ?? []) give(state, who, g.item, g.qty, 'request');
  emit(state.events, { type: 'requestStarted', who, request: def.id });
  settle(state, who);
  return true;
}

/** Moves a request on when one step of one solution is met. */
function completeStep(
  state: SimState,
  who: EntityId,
  rid: string,
  solutionId: string,
  step: number,
): void {
  const j = getComp(state.entities, who, 'journal');
  const rec = j?.requests[rid];
  const def = rec && requestDefOf(rec, rid);
  const pr = rec?.prog[solutionId];
  const sol = def?.solutions.find((s) => s.id === solutionId);
  if (!rec || !def || !pr || !sol || rec.state !== 'active' || pr.step !== step) return;
  const did = sol.steps[step];
  if (did?.kind === 'use' && did.gives) give(state, who, did.gives.item, did.gives.qty, 'request');
  pr.step++;
  pr.p = { n: 0, t0: 0 };
  if (pr.step >= sol.steps.length) {
    rec.state = 'ready';
    rec.solution = solutionId;
    rec.progress = solutionMax(def, solutionId);
    emit(state.events, { type: 'requestProgress', who, request: rid, progress: rec.progress });
    emit(state.events, { type: 'requestReady', who, request: rid });
  } else emit(state.events, { type: 'requestStep', who, request: rid, solution: solutionId });
}

/** The trackers for the step in hand of each solution of one request. */
function trackersOf(state: SimState, who: EntityId, rid: string, rec: RequestRecord): Tracked[] {
  const def = requestDefOf(rec, rid);
  if (!def || rec.state !== 'active') return [];
  const out: Tracked[] = [];
  for (const sol of def.solutions) {
    const pr = rec.prog[sol.id];
    const o = pr && sol.steps[pr.step];
    if (!pr || !o || !isTracked(o)) continue;
    const step = pr.step;
    out.push({
      o,
      p: pr.p,
      done: () => completeStep(state, who, rid, sol.id, step),
      live: () => rec.state === 'active' && rec.prog[sol.id]?.step === step,
    });
  }
  return out;
}

/**
 * Counts what is uncovered already toward a map of one land, once less of it is left to find than
 * the step asks for (POW-M9-25). Whether that is enough.
 */
function drawnAlready(state: SimState, o: RequestObjective, p: TrialProgress): boolean {
  if (o.kind !== 'explore' || o.land === undefined) return false;
  const left = groundLeft(state, o.land);
  if (left === null) return false;
  p.n = Math.max(p.n, o.blocks - left);
  return p.n >= o.blocks;
}

/**
 * Flag steps are met as soon as the flag is set, which can be the moment the step begins. With
 * `look`, so is a step for the map of a land that has been walked already.
 */
function settle(state: SimState, who: EntityId, look = true): void {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return;
  for (const [rid, rec] of Object.entries(j.requests)) {
    const def = requestDefOf(rec, rid);
    if (!def) continue;
    for (const sol of def.solutions) {
      for (;;) {
        const pr = rec.prog[sol.id];
        const o = pr && sol.steps[pr.step];
        if (rec.state !== 'active' || !pr || !o) break;
        const met =
          o.kind === 'flag' ? j.flags.includes(o.flag) : look && drawnAlready(state, o, pr.p);
        if (!met) break;
        completeStep(state, who, rid, sol.id, pr.step);
      }
    }
  }
}

/** Recomputes the count of the leading solution and says so when it grew. */
function progressOf(state: SimState, who: EntityId): void {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return;
  for (const [rid, rec] of Object.entries(j.requests)) {
    if (rec.state !== 'active') continue;
    const def = requestDefOf(rec, rid);
    if (!def) continue;
    let best = 0;
    for (const sol of def.solutions) {
      const pr = rec.prog[sol.id];
      if (!pr) continue;
      let n = 0;
      for (let i = 0; i < pr.step; i++) n += stepWeight(sol.steps[i] as RequestObjective);
      const cur = sol.steps[pr.step];
      if (cur && isTracked(cur)) n += Math.min(pr.p.n, stepWeight(cur));
      best = Math.max(best, n);
    }
    if (best !== rec.progress) {
      rec.progress = best;
      emit(state.events, { type: 'requestProgress', who, request: rid, progress: best });
    }
  }
}

/** The giver of a job makes good what it needs and the player no longer has (`requestGoods`). */
function makeGood(state: SimState, who: EntityId, npc: string): void {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv) return;
  for (const { item, qty, again } of dueFrom(state, who, npc)) {
    if (!again) {
      give(state, who, item, qty, 'request');
      continue;
    }
    const got = qty - addItem(inv, item, qty);
    if (got > 0) emit(state.events, { type: 'itemGained', who, item, qty: got });
  }
}

/**
 * A talk with `npc` has started: what they handed over and was lost they give again, deliveries to
 * them are handed over, and a step that is just to speak with them is met. Called by the talk,
 * before the first line shows.
 */
export function onTalk(state: SimState, who: EntityId, npc: string): void {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return;
  makeGood(state, who, npc);
  // One list, so a piece goes to whoever wants it most, whether a Trial or a job.
  deliverTracked(state, who, npc, [
    ...trialTrackers(state, who),
    ...Object.entries(j.requests).flatMap(([rid, rec]) => trackersOf(state, who, rid, rec)),
  ]);
  for (const [rid, rec] of Object.entries(j.requests)) {
    const def = requestDefOf(rec, rid);
    if (!def) continue;
    for (const sol of def.solutions) {
      const pr = rec.prog[sol.id];
      const o = pr && sol.steps[pr.step];
      if (rec.state === 'active' && pr && o?.kind === 'talk' && o.npc === npc)
        completeStep(state, who, rid, sol.id, pr.step);
    }
  }
  settle(state, who);
  progressOf(state, who);
}

/** Counts what happened this tick toward every request under way. Runs after combat. */
export function requestsSystem(state: SimState): void {
  for (const who of query(state.entities, 'avatar', 'journal')) {
    const j = getComp(state.entities, who, 'journal');
    if (!j) continue;
    const events = [...state.events.list];
    for (const [rid, rec] of Object.entries(j.requests)) {
      if (rec.state !== 'active') continue;
      // Patrol kills make no request progress (POW-M7-06).
      if (!isPatrolling(state, who))
        for (const e of events) advanceTracked(state, who, e, trackersOf(state, who, rid, rec));
      reachTracked(state, who, events, trackersOf(state, who, rid, rec));
      carryTracked(state, who, trackersOf(state, who, rid, rec));
    }
    // The map is read once a second: it is long, and ground newly walked has counted above.
    settle(state, who, state.tick % RB.mapLookTicks === 0);
    progressOf(state, who);
  }
}

/** Drops the oldest finished standing requests past the keep limit. Their rewards are in the ledger. */
function pruneStanding(j: Journal): void {
  const done = Object.entries(j.requests).filter(([, r]) => r.state === 'done' && r.gen);
  for (const [id] of done.slice(0, Math.max(0, done.length - RB.keepDoneStanding)))
    delete j.requests[id];
}

/** Pays a finished request, once. Returns whether it paid. */
export function turnIn(state: SimState, who: EntityId, rid: string): boolean {
  const j = getComp(state.entities, who, 'journal');
  const a = getComp(state.entities, who, 'avatar');
  const rec = j?.requests[rid];
  const def = rec && requestDefOf(rec, rid);
  if (!j || !a || !rec || !def || rec.state !== 'ready') return false;
  rec.state = 'done';
  rec.doneDay = dayIndex(state.worldTick);
  earnCoin(state, who, def.reward.coin, 'request');
  for (const r of def.reward.items) give(state, who, r.item, r.qty, 'request');
  for (const t of def.reward.techniques ?? []) learnTechnique(state, who, t, 'request');
  addRenown(state, who, def.region, def.reward.renown);
  if (def.kind === 'standing') {
    const t = state.ledger.requestRewards;
    t.n = (t.n ?? 0) + 1;
    t.coin = (t.coin ?? 0) + def.reward.coin;
    for (const r of def.reward.items) t[r.item] = (t[r.item] ?? 0) + r.qty;
  }
  if (j.pinned === rid) j.pinned = null;
  pruneStanding(j);
  if ('npc' in def.giver) friendRequest(state, who, def.giver.npc);
  emit(state.events, { type: 'requestCompleted', who, request: rid });
  return true;
}

/** What a request handed over that the bag no longer holds, or null when all of it is there. */
export function missingGiven(state: SimState, who: EntityId, rid: string): string | null {
  const inv = getComp(state.entities, who, 'inventory');
  return (
    handedSoFar(state, who, rid).find((g) => !inv || countItem(inv, g.item) < g.qty)?.item ?? null
  );
}

/**
 * Gives a request up: it leaves the log as if never taken, and can be taken again from whoever
 * asked. Only one still under way: a ready one is owed its reward. What it handed over goes back
 * and comes off the ledger, so taking a job twice never makes anything. Returns whether it went.
 */
export function dropRequest(state: SimState, who: EntityId, rid: string): boolean {
  const j = getComp(state.entities, who, 'journal');
  const inv = getComp(state.entities, who, 'inventory');
  const rec = j?.requests[rid];
  if (!j || !inv || !rec || rec.state !== 'active' || missingGiven(state, who, rid) !== null)
    return false;
  const made = state.ledger.itemsMade.request ?? {};
  for (const g of handedSoFar(state, who, rid)) {
    removeItem(inv, g.item, g.qty);
    const left = (made[g.item] ?? 0) - g.qty;
    if (left > 0) made[g.item] = left;
    else delete made[g.item];
  }
  delete j.requests[rid];
  if (j.pinned === rid) j.pinned = null;
  emit(state.events, { type: 'requestDropped', who, request: rid });
  return true;
}

/** The board entity the avatar stands at, or null. */
function boardAt(state: SimState, who: EntityId, boardId: string): EntityId | null {
  const pos = getComp(state.entities, who, 'pos');
  if (!pos) return null;
  for (const id of query(state.entities, 'board', 'pos')) {
    if (getComp(state.entities, id, 'board')?.id !== boardId) continue;
    const p = getComp(state.entities, id, 'pos');
    if (p && Math.hypot(p.x - pos.x, p.y - pos.y) / SUBPX <= BOARD_PX) return id;
  }
  return null;
}

/** Takes a request posted on the board in front of the avatar. */
export function takeFromBoard(
  state: SimState,
  who: EntityId,
  c: { board: string; id: string },
): boolean {
  const b = boardAt(state, who, c.board);
  const board = b === null ? undefined : getComp(state.entities, b, 'board');
  const def = board?.posted.find((d) => d.id === c.id);
  if (!board || !def || !startRequest(state, who, def)) return false;
  board.posted = board.posted.filter((d) => d.id !== c.id);
  return true;
}

/**
 * Hands in at a board. A standing gather job is a delivery to the board (POW-M4-22A): what the
 * bag holds counts, and it is taken here. A request that is already ready is turned in as before.
 * Returns whether a request was paid.
 */
export function handInAtBoard(state: SimState, who: EntityId, rid: string): boolean {
  const j = getComp(state.entities, who, 'journal');
  const rec = j?.requests[rid];
  const def = rec && requestDefOf(rec, rid);
  if (
    !j ||
    !rec ||
    !def ||
    !('board' in def.giver) ||
    boardAt(state, who, def.giver.board) === null
  )
    return false;
  if (rec.state === 'active') {
    deliverTracked(state, who, def.giver.board, trackersOf(state, who, rid, rec));
    progressOf(state, who);
  }
  return turnIn(state, who, rid);
}

/** Pins a request to the HUD, or clears the pin. Only one that is under way can be pinned. */
export function pinRequest(state: SimState, who: EntityId, rid: string | null): void {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return;
  if (rid === null) j.pinned = null;
  else if (j.requests[rid] && j.requests[rid]?.state !== 'done') j.pinned = rid;
}
