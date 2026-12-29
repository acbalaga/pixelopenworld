import { findRequest } from '../../content/registry';
import { ITEMS } from '../../content/items';
import { RECIPES } from '../../content/items/recipes';
import type { RequestDef, RequestObjective } from '../../content/requests/types';
import { getComp, query, type EntityId } from '../kernel/entities';
import type { RequestRecord, SimState } from '../state';
import { stepDone } from './requestSteps';

/**
 * What requests hand over, and what became of it (POW-M9-30). A thing handed over for a job is
 * `kept`, so it can no longer be dropped. One that was lost before that is given back by the
 * person who gave the job, and what a job has begun to hand over since it was taken is made up.
 * Nothing here is saved: it is worked out from the journal, the ledger and what is held.
 */

/** Everything a request hands over: when it is taken, and as steps are done. */
export function handsOver(def: RequestDef): { item: string; qty: number }[] {
  return [
    ...(def.give ?? []),
    ...def.solutions.flatMap((s) => s.steps.flatMap((o) => (o.kind === 'use' && o.gives) || [])),
  ];
}

const sumOf = (list: readonly { item: string; qty: number }[], item: string): number =>
  list.reduce((n, g) => n + (g.item === item ? g.qty : 0), 0);

/** How many of an item a step takes from the bag. */
function takes(o: RequestObjective, item: string): number {
  if (o.kind === 'deliver') return o.item === item ? o.qty : 0;
  if (o.kind === 'carry') return o.item === item ? 1 : 0;
  return o.kind === 'use' && o.takes === item ? o.count : 0;
}

/** How many of an item a request has taken so far, and how many it still wants. */
function takenAndWanted(def: RequestDef, rec: RequestRecord, item: string): [number, number] {
  let taken = 0;
  let wanted = 0;
  for (const s of def.solutions) {
    const all = s.steps.reduce((n, o) => n + takes(o, item), 0);
    if (rec.state !== 'active') {
      if (s.id === rec.solution) taken += all;
      continue;
    }
    const pr = rec.prog[s.id];
    if (!pr) continue;
    let gone = s.steps.reduce((n, o, i) => n + (stepDone(s, pr, i) ? takes(o, item) : 0), 0);
    const cur = s.steps[pr.step];
    if (cur?.kind === 'use' && cur.takes === item) gone += pr.p.n;
    taken += gone;
    wanted = Math.max(wanted, all - gone);
  }
  return [taken, wanted];
}

/** How many of an item the player has: in the bag, in the storage chest and lying where it fell. */
function hasOf(state: SimState, who: EntityId, item: string): number {
  let n = 0;
  for (const c of ['inventory', 'storage'] as const)
    for (const s of getComp(state.entities, who, c)?.slots ?? []) if (s?.item === item) n += s.qty;
  for (const id of query(state.entities, 'pickup')) {
    const p = getComp(state.entities, id, 'pickup');
    if (p?.item === item) n += p.qty;
  }
  return n;
}

/** Whether the player has what a recipe makes, of at least a quality, and has made it themselves. */
export function ownMake(state: SimState, who: EntityId, recipe: string, q: number): boolean {
  const item = RECIPES[recipe]?.result;
  if (!item || (state.ledger.crafts[recipe] ?? 0) < 1) return false;
  const inv = getComp(state.entities, who, 'inventory');
  return [
    ...(inv?.slots ?? []),
    ...Object.values(inv?.equipment ?? {}),
    ...(getComp(state.entities, who, 'storage')?.slots ?? []),
  ].some((s) => s?.item === item && (s.q ?? 0) >= q);
}

/**
 * How many of an item the ledger shows this request handed over. What finished jobs paid and the
 * other jobs handed over is set against it first, so dropping one never leaves more on the books
 * than the jobs still there account for.
 */
export function handedBy(state: SimState, who: EntityId, rid: string, item: string): number {
  const reqs = getComp(state.entities, who, 'journal')?.requests ?? {};
  const def = findRequest(rid);
  if (!def || !reqs[rid]) return 0;
  let others = 0;
  for (const [id, r] of Object.entries(reqs)) {
    const d = r.gen ? undefined : findRequest(id);
    if (!d) continue;
    if (id !== rid) others += sumOf(handsOver(d), item);
    if (r.state === 'done') others += sumOf(d.reward.items, item);
  }
  const made = state.ledger.itemsMade.request?.[item] ?? 0;
  return Math.max(0, Math.min(sumOf(handsOver(def), item), made - others));
}

/** What a request has handed over so far, one line an item. */
export function handedSoFar(
  state: SimState,
  who: EntityId,
  rid: string,
): { item: string; qty: number }[] {
  const def = findRequest(rid);
  if (!def) return [];
  return [...new Set(handsOver(def).map((g) => g.item))]
    .map((item) => ({ item, qty: handedBy(state, who, rid, item) }))
    .filter((g) => g.qty > 0);
}

/** What the request should have handed over by now. */
function dueBy(def: RequestDef, rec: RequestRecord, item: string): number {
  let n = sumOf(def.give ?? [], item);
  for (const s of def.solutions) {
    const pr = rec.prog[s.id];
    s.steps.forEach((o, i) => {
      if (pr && stepDone(s, pr, i) && o.kind === 'use' && o.gives?.item === item) n += o.gives.qty;
    });
  }
  return n;
}

/** One thing to put in the bag. `again`: it was made once already, so the ledger is not told. */
export interface Due {
  item: string;
  qty: number;
  again: boolean;
}

/**
 * What the giver of a job makes good as a talk starts: what the job should have handed over and did
 * not, and what it handed over that the player no longer has. One at a time: each is worked out once
 * the one before is in the bag.
 */
export function* dueFrom(state: SimState, who: EntityId, npc: string): Generator<Due> {
  const reqs = getComp(state.entities, who, 'journal')?.requests;
  for (const [rid, rec] of Object.entries(reqs ?? {})) {
    const def = rec.state === 'active' ? findRequest(rid) : undefined;
    if (!def || !('npc' in def.giver) || def.giver.npc !== npc) continue;
    const items = new Set(def.solutions.flatMap((s) => s.steps.flatMap(itemOf)));
    for (const item of items) {
      const wanted = takenAndWanted(def, rec, item)[1];
      if (wanted === 0) continue;
      // Handed over since the job was taken: a job that gave nothing then.
      const owed = Math.min(wanted, dueBy(def, rec, item) - handedBy(state, who, rid, item));
      if (owed > 0) yield { item, qty: owed, again: false };
      const lost = ITEMS[item]?.kept ? Math.min(wanted, lostOf(state, who, item)) : 0;
      if (lost > 0) yield { item, qty: lost, again: true };
    }
  }
}

/** What a step takes from the bag, if anything. */
function itemOf(o: RequestObjective): string[] {
  if (o.kind === 'deliver' || o.kind === 'carry') return [o.item];
  return o.kind === 'use' && o.takes ? [o.takes] : [];
}

/** How many of a job's thing were lost and are still wanted: made, not used, and nowhere to be found. */
function lostOf(state: SimState, who: EntityId, item: string): number {
  let made = 0;
  for (const by of Object.values(state.ledger.itemsMade)) made += by[item] ?? 0;
  const has = hasOf(state, who, item);
  let taken = 0;
  let wanted = 0;
  const reqs = getComp(state.entities, who, 'journal')?.requests ?? {};
  for (const [id, r] of Object.entries(reqs)) {
    const d = findRequest(id) ?? r.gen;
    if (!d) continue;
    const [t, w] = takenAndWanted(d, r, item);
    taken += t;
    wanted += w;
  }
  return Math.max(0, Math.min(made - has - taken, wanted - has));
}
