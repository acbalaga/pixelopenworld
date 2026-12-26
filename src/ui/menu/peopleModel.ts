import { findPerson, findFriend, findRequest, shopTable } from '../../content/registry';
import { INDEX_NPCS, INDEX_REGIONS, indexed } from '../../content/regionIndex';
import { SKILLS, TRIALS } from '../../content/skills';
import { HEART_STRINGS as H } from '../../content/strings/hearts';
import { REQUEST_STRINGS as T } from '../../content/strings/requests';
import { fill } from '../../content/strings/skills';
import { TRAINER_STRINGS as L } from '../../content/strings/trainers';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { heartsOf, helpReady } from '../../sim/friendship';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { placeOf } from '../../sim/people';
import type { SimState } from '../../sim/state';
import { currentWeather, dayPhase } from '../../sim/time';
import { soldBy } from '../../sim/recipeShop';
import { taughtBy } from '../../sim/trainers';

/**
 * The people the player has met, for the Chronicle's People page (POW-M8-30, Fred's playtest of
 * 2026-12-24: "add a chronicle list for the NPCs met"). Nothing new is saved for it. A person is met
 * once the player has talked with them (kept since hearts came in, POW-M6-09), given them something,
 * or taken a request or a Trial from them, which covers saves older than that. Points alone do not
 * count: a festival gives those to everyone in its region.
 *
 * Only what the player could know by now is said: no one is listed, counted or hinted at before
 * they are met. Pure.
 */

export interface PersonRow {
  npc: string;
  name: string;
  /** What they do. Empty for someone whose region is not loaded now. */
  role: string;
  hearts: number;
  /** "2 of 5 hearts", with what waits: help ready, a request ready to hand in. */
  state: string;
  /** Something waits with them now. */
  badge: boolean;
}

export interface PeopleGroup {
  region: string;
  label: string;
  rows: PersonRow[];
}

/** Everyone the player has met. */
function met(state: SimState, who: EntityId): ReadonlySet<string> {
  const f = state.friends;
  const out = new Set([
    ...Object.keys(f.talked),
    ...Object.keys(f.gifted),
    ...Object.keys(f.asked),
  ]);
  if (f.partner) out.add(f.partner);
  for (const [id, rec] of Object.entries(getComp(state.entities, who, 'journal')?.requests ?? {})) {
    const giver = (findRequest(id) ?? rec.gen)?.giver;
    if (giver && 'npc' in giver) out.add(giver.npc);
  }
  const sk = getComp(state.entities, who, 'skills');
  for (const t of Object.values(TRIALS))
    if (
      'npc' in t.giver &&
      (sk?.offered.includes(t.id) || sk?.passed.includes(`${t.skill}@${t.threshold}`))
    )
      out.add(t.giver.npc);
  return out;
}

/** Titles of requests from this person: those under way, and whether any is ready to hand in. */
function requestsOf(
  state: SimState,
  who: EntityId,
  npc: string,
): { titles: string[]; ready: boolean } {
  const titles: string[] = [];
  let ready = false;
  for (const [id, rec] of Object.entries(getComp(state.entities, who, 'journal')?.requests ?? {})) {
    const def = findRequest(id) ?? rec.gen;
    if (!def || rec.state === 'done' || !('npc' in def.giver) || def.giver.npc !== npc) continue;
    titles.push(fill(T[def.titleKey] ?? def.titleKey, def.vars ?? {}));
    if (rec.state === 'ready') ready = true;
  }
  return { titles, ready };
}

/** Everyone met, by region in the order of the regions, by name in each. */
export function peopleView(state: SimState, who: EntityId): PeopleGroup[] {
  const known = met(state, who);
  const out: PeopleGroup[] = [];
  for (const r of INDEX_REGIONS) {
    const rows = INDEX_NPCS.filter((n) => n.region === r.id && known.has(n.id))
      .map((n): PersonRow => {
        const hearts = heartsOf(state, n.id);
        const ready = requestsOf(state, who, n.id).ready;
        const help = findPerson(n.id) !== undefined && helpReady(state, n.id);
        const parts = [
          ready ? S.people.ready : '',
          help ? H.helpReady : '',
          fill(H.hearts, { n: hearts }),
        ];
        return {
          npc: n.id,
          name: n.name,
          role: findPerson(n.id)?.role ?? '',
          hearts,
          state: parts.filter(Boolean).join('. '),
          badge: ready || help,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    if (rows.length > 0) out.push({ region: r.id, label: r.name, rows });
  }
  return out;
}

export interface PersonSheet {
  name: string;
  role: string;
  /** Facts, one a line: hearts, where they are now, their shop, what they teach. */
  lines: string[];
  /** What the next heart gives. */
  next: string;
  /** Requests of theirs under way. */
  requests: string[];
}

/** One person met, in full. Null for someone not met. */
export function personSheetView(state: SimState, who: EntityId, npc: string): PersonSheet | null {
  if (!met(state, who).has(npc)) return null;
  const n = indexed('npc', npc);
  if (!n) return null;
  const p = findPerson(npc);
  const hearts = heartsOf(state, npc);
  const lines = [fill(H.hearts, { n: hearts })];
  if (state.friends.partner === npc) lines.push(S.people.partner);
  if (p) {
    const now = indexed('place', placeOf(p, dayPhase(state.worldTick), currentWeather(state)));
    if (now) lines.push(fill(S.people.now, { place: now.name }));
    if (Object.values(shopTable()).some((s) => s.npc === npc)) lines.push(S.people.shop);
    if (helpReady(state, npc)) lines.push(H.helpReady);
  }
  const taught = taughtBy(npc);
  if (taught.length > 0)
    lines.push(
      fill(L.teaches, {
        list: taught
          .map((t) => fill(L.teachesOne, { skill: SKILLS[t.skill]?.name ?? '', n: t.cap }))
          .join(', '),
      }),
    );
  const sold = [...new Set(soldBy(npc).map((r) => r.craft))];
  if (sold.length > 0)
    lines.push(
      fill(L.recipes.sells, {
        list: sold
          .map((c) =>
            fill(L.recipes.sellsOne, {
              craft: S.journal.crafts[c] ?? c,
              n: soldBy(npc).find((r) => r.craft === c)?.tier ?? 1,
            }),
          )
          .join('; '),
      }),
    );
  const nextUp = findFriend(npc)?.unlocks.find((u) => u.at > hearts);
  return {
    name: n.name,
    role: p?.role ?? '',
    lines,
    next: !p
      ? ''
      : nextUp
        ? fill(nextUp.at === 1 ? H.nextOne : H.next, { n: nextUp.at, line: nextUp.line })
        : H.all,
    requests: requestsOf(state, who, npc).titles,
  };
}
