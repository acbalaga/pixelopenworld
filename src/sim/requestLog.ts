import { REQUEST_BALANCE as RB } from '../content/balance/requests';
import { TIME } from '../content/balance/time';
import { findCreature, findNpc, findRequest, threadList } from '../content/registry';
import { RECIPES } from '../content/items/recipes';
import { DUNGEON_NAMES } from '../content/chat/names';
import { INDEX_REGIONS, creatureName, indexed } from '../content/regionIndex';
import { SLED_RUNS } from '../content/world/sledRuns';
import type { RequestDef, RequestObjective } from '../content/requests/types';
import { FIXTURES } from '../content/world/fixtures';
import { SONG_BY_ID } from '../content/festivals/songs';
import { SKILLS, TRIALS, trialCount } from '../content/skills';
import type { TrialObjective } from '../content/skills/types';
import { FESTIVAL_STRINGS } from '../content/strings/festivals';
import { ITEM_STRINGS } from '../content/strings/items';
import { REQUEST_STRINGS as T } from '../content/strings/requests';
import { fill } from '../content/strings/skills';
import { pluralName } from '../content/strings/plural';
import { TECHNIQUE_STRINGS } from '../content/strings/techniques';
import { getComp, type EntityId } from './kernel/entities';
import { boardFull, jobsInHand, missingGiven, servedFirst } from './systems/requests';
import { openSteps, stepDone, stepsLeft } from './systems/requestSteps';
import { carriedFor } from './systems/trials';
import type { Inventory, RequestRecord, SimState } from './state';
import { DAY_TICKS, dayIndex } from './time';

/**
 * What the interface may know about requests (M3-11): words and nothing else. The log, the board
 * and the HUD read this module and never the engine, so no position, no target and no objective
 * arrow can leave the sim (design/02, secrets and discovery). Every value here is a string or a
 * boolean, and `tests/sim/requests.test.ts` checks it. `wantedItems` alone counts, for the shops.
 */

export interface StepView {
  text: string;
  /** `Done`, a count such as `2 of 4`, or empty when it has not begun. */
  status: string;
}

export interface WayView {
  label: string;
  steps: StepView[];
}

export interface RequestView {
  id: string;
  title: string;
  /** The asker's own words. */
  ask: string;
  state: 'active' | 'ready' | 'done';
  pinned: boolean;
  /** Who gave it: the person's name, or the board's. */
  giver: string;
  /** The board that gave it, or empty when a person did. An id, not a place. */
  board: string;
  ways: WayView[];
  reward: string;
  /** For a part of a Thread: its name and which part this is. Empty for any other request. */
  thread: string;
  /**
   * Whether it can be given up: `yes`, `no` when it is ready or finished, or the line that says
   * what has to be back in the bag first.
   */
  drop: string;
  /**
   * Empty, or the line that says another request is served first with the kills, sales, haggles or
   * ground both are after, and that a pin changes it (POW-M9-31).
   */
  after: string;
}

export interface PostedView {
  id: string;
  title: string;
  ask: string;
  ways: WayView[];
  reward: string;
  /** The item it asks for, for its picture, or empty. */
  item: string;
  /** How much of it the bag holds already, in words, or empty. */
  have: string;
  /** The bag holds all of it and this board takes it: it can be taken and handed in at once. */
  ready: boolean;
}

const itemName = (id: string): string => ITEM_STRINGS[`${id}.name`] ?? id;

const landName = (id: string): string => INDEX_REGIONS.find((r) => r.id === id)?.name ?? '';

const boardName = (id: string): string => T[`${id}.name`] ?? (T['request.board.title'] as string);

/** A twist is called what its id is. */
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

const creature = (id: string | undefined, n: number): string => {
  const name = id ? (findCreature(id)?.name ?? creatureName(id) ?? '') : '';
  if (n === 1) return name || (T['request.step.creature'] as string);
  return name ? pluralName(name) : (T['request.step.creatures'] as string);
};

/** What the asker insists on beyond the count: after dark, at dawn, on market day, unhit. */
function conditionsOf(o: RequestObjective): string {
  const out: string[] = [];
  if ('phases' in o && o.phases)
    out.push(T[`request.when.${[...o.phases].sort().join('_')}`] ?? '');
  if (o.kind === 'carry' && o.unseen) out.push(T['request.when.unseen'] as string);
  if (o.kind === 'perform' && o.inOneFight) out.push(T['request.when.oneFight'] as string);
  if (o.kind === 'perform' && o.land)
    out.push(fill(T['request.when.in'] as string, { place: landName(o.land) }));
  if (o.kind === 'perform' && o.onMarketDay) out.push(T['request.when.market'] as string);
  if (o.kind === 'perform' && o.at) {
    const place = indexed('place', o.at)?.name;
    out.push(
      fill(T[place ? 'request.when.at' : 'request.when.in'] as string, {
        place: place ?? DUNGEON_NAMES[o.at] ?? '',
      }),
    );
  }
  if ('weather' in o && o.weather)
    out.push(T[`request.when.weather.${[...o.weather].sort().join('_')}`] ?? '');
  if (o.kind === 'defeat' && o.only)
    out.push(T[`request.when.only.${o.only.weapon ?? o.only.element}`] ?? '');
  if (o.kind === 'duel') {
    const r = o.rule ?? {};
    if (r.only) out.push(T[`request.when.only.${r.only.weapon ?? r.only.element}`] ?? '');
    if (r.noDodge) out.push(T['request.when.noDodge'] as string);
    if (r.noTechnique) out.push(T['request.when.noTechnique'] as string);
    if (r.untouched) out.push(T['request.when.unhit'] as string);
    if (o.at)
      out.push(fill(T['request.when.at'] as string, { place: indexed('place', o.at)?.name ?? '' }));
  }
  const within = o.kind === 'duel' ? o.rule?.withinTicks : o.kind === 'sledRun' && o.withinTicks;
  if (within) out.push(fill(T['request.when.within'] as string, { n: Math.round(within / 30) }));
  if (o.kind === 'defeat' && (o.untouched || o.inARow)) out.push(T['request.when.unhit'] as string);
  return out.filter(Boolean).join('');
}

/** An item as a step asks for it, with the least quality that will do. */
const wanted = (item: string, q: number | undefined): string =>
  q
    ? fill(T['request.step.quality'] as string, {
        what: itemName(item),
        quality: T[`request.quality.${q}`] ?? '',
      })
    : itemName(item);

/** What a place wants of whoever does the thing there, by the flag it sets. */
const needOf = (flag: string): { skill: string; points: number } | undefined =>
  Object.values(FIXTURES).find((f) => f.secret?.flag === flag)?.secret?.need;

/** A step with the rank it takes, so nobody waits at a thing that cannot count yet (POW-M9-30). */
const ranked = (text: string, need: { skill: string; points: number } | undefined): string =>
  need && need.points > 0
    ? fill(T['request.step.needs'] as string, {
        text,
        skill: SKILLS[need.skill]?.name ?? '',
        n: need.points,
      })
    : text;

/** Why the thing done where a request sent them does not count yet. */
export function waitText(e: { why: 'skill' | 'seen'; skill?: string; points?: number }): string {
  return fill(T[`request.wait.${e.why}`] as string, {
    skill: SKILLS[e.skill ?? '']?.name ?? '',
    n: e.points ?? 0,
  });
}

/** One step in plain words. A flag step names no place. */
export function objectiveText(o: RequestObjective): string {
  return `${baseText(o)}${conditionsOf(o)}`;
}

function baseText(o: RequestObjective): string {
  const say = (key: string, vars: Record<string, string | number> = {}): string =>
    fill(T[`request.step.${key}`] as string, vars);
  switch (o.kind) {
    case 'defeat':
    case 'feed': {
      const twist = o.kind === 'defeat' && o.twist ? `${capital(o.twist)} ` : '';
      const what = `${twist}${creature(o.creature, o.count)}`;
      return o.count === 1 ? say(`${o.kind}.one`, { what }) : say(o.kind, { n: o.count, what });
    }
    case 'gather':
      return o.item
        ? say('gather', { n: o.count, what: itemName(o.item) })
        : say(`gather.${o.tag ?? 'foraging'}`, { n: o.count });
    case 'deliver': {
      const what = wanted(o.item, o.minQuality);
      return o.to.startsWith('board.')
        ? say('deliver.board', { n: o.qty, what, board: boardName(o.to) })
        : say('deliver', { n: o.qty, what, who: findNpc(o.to)?.name ?? '' });
    }
    case 'craft':
      return say('craft', { what: wanted(RECIPES[o.recipe]?.result ?? '', o.minQuality) });
    case 'perform': {
      if (o.action === 'song') return say(o.count === 1 ? 'song.any' : 'song.n', { n: o.count });
      const song = o.technique ? SONG_BY_ID[o.technique] : undefined;
      if (song)
        return ranked(say('song', { what: FESTIVAL_STRINGS.songs[song.id]?.name ?? '' }), {
          skill: 'skill.performance',
          points: song.points,
        });
      if (o.action !== 'technique')
        return say(o.count === 1 ? `${o.action}.one` : o.action, { n: o.count });
      const what =
        (o.technique && TECHNIQUE_STRINGS[`${o.technique}.name`]) ||
        (T['request.step.technique'] as string);
      return o.count === 1 ? say('perform', { what }) : say('perform.n', { what, n: o.count });
    }
    case 'explore':
      return o.land
        ? say('explore.land', { n: o.blocks, land: landName(o.land) })
        : say('explore', { n: o.blocks });
    case 'duel':
      return say(o.count === 1 ? 'duel.one' : 'duel', { n: o.count });
    case 'sledRun': {
      const run = SLED_RUNS.find((r) => r.id === o.run)?.name;
      return say(run ? 'sledRun.at' : o.count === 1 ? 'sledRun.one' : 'sledRun', {
        n: o.count,
        run: run ?? '',
      });
    }
    case 'sell':
      return o.land
        ? say('sell.land', { n: o.count, land: landName(o.land) })
        : say('sell', { n: o.count });
    case 'read':
      return say('read', { n: o.count });
    case 'lead':
      return say(o.count === 1 ? 'lead.one' : 'lead', { n: o.count });
    case 'tame':
      return say(o.conditions === 1 ? 'tame.one' : 'tame', { n: o.conditions });
    case 'reach':
      return T[`${o.room}.step`] ?? say('other');
    case 'carry':
      return say('carry', { what: itemName(o.item), place: indexed('place', o.place)?.name ?? '' });
    case 'use':
      return T[`${o.fixture}.step`] ?? say('other');
    case 'talk':
      return say('talk', { who: findNpc(o.npc)?.name ?? '' });
    case 'flag':
      return ranked(T[`${o.flag}.step`] ?? say('other'), needOf(o.flag));
    default:
      return say('other');
  }
}

/** Steps the asker has already put into words better than a template can. */
const OWN_WORDS: ReadonlySet<RequestObjective['kind']> = new Set([
  'reach',
  'carry',
  'explore',
  'tame',
  'lead',
  'read',
  'use',
]);

/** One step of one way. A way that is a single such step is said in its own label. */
function stepText(sol: RequestDef['solutions'][number], i: number, label: string): string {
  const o = sol.steps[i] as RequestObjective;
  return sol.steps.length === 1 && OWN_WORDS.has(o.kind) ? label : objectiveText(o);
}

function rewardText(def: RequestDef): string {
  const parts: string[] = [];
  if (def.reward.coin > 0)
    parts.push(fill(T['request.reward.coin'] as string, { n: def.reward.coin }));
  for (const i of def.reward.items)
    parts.push(i.qty > 1 ? `${itemName(i.item)} x${i.qty}` : itemName(i.item));
  for (const t of def.reward.techniques ?? []) parts.push(TECHNIQUE_STRINGS[`${t}.name`] ?? '');
  if (def.reward.renown > 0)
    parts.push(fill(T['request.reward.renown'] as string, { n: def.reward.renown }));
  return fill(T['request.reward'] as string, { what: parts.join(', ') });
}

/** Steps that fill up one at a time, so the log can say how far along they are. */
const isCounted = (o: RequestObjective): o is TrialObjective =>
  o.kind !== 'talk' && o.kind !== 'flag' && o.kind !== 'deliver' && trialCount(o) > 1;

function waysOf(def: RequestDef, rec: RequestRecord | undefined, inv?: Inventory): WayView[] {
  const text = (k: string): string => fill(T[k] ?? k, def.vars ?? {});
  return def.solutions.map((sol) => ({
    label: text(sol.labelKey),
    steps: sol.steps.map((o, i) => {
      const pr = rec?.prog[sol.id];
      const open = openSteps(sol, pr);
      const done = rec
        ? (pr ? stepDone(sol, pr, i) : false) || (rec.state !== 'active' && rec.solution === sol.id)
        : false;
      let status = '';
      if (done) status = T['request.step.done'] as string;
      else if (rec && pr && i === pr.step && isCounted(o) && pr.p.n > 0)
        status = fill(T['request.step.progress'] as string, {
          n: Math.min(pr.p.n, trialCount(o)),
          max: trialCount(o),
        });
      // A delivery in hand says how much of it the bag holds now (words only).
      else if (
        rec &&
        pr &&
        inv &&
        rec.state === 'active' &&
        open.includes(i) &&
        o.kind === 'deliver'
      )
        status = fill(T['request.step.inBag'] as string, {
          n: Math.min(carriedFor(inv, o), o.qty),
          max: o.qty,
        });
      return { text: stepText(sol, i, text(sol.labelKey)), status };
    }),
  }));
}

/** `The Mill Restored, part 2 of 4`, or empty for a request that is no part of a Thread. */
function threadPart(def: RequestDef): string {
  const th = def.thread ? threadList().find((t) => t.id === def.thread) : undefined;
  const n = th ? th.stages.indexOf(def.id.slice('request.'.length)) + 1 : 0;
  return th && n > 0
    ? fill(T['request.log.thread'] as string, { title: th.title, n, max: th.stages.length })
    : '';
}

function dropView(state: SimState, who: EntityId, id: string, rec: RequestRecord): string {
  if (rec.state !== 'active') return 'no';
  const item = missingGiven(state, who, id);
  return item ? fill(T['request.log.dropNeeds'] as string, { what: itemName(item) }) : 'yes';
}

function afterView(state: SimState, who: EntityId, first: string | undefined): string {
  if (first === undefined) return '';
  const def = findRequest(first) ?? getComp(state.entities, who, 'journal')?.requests[first]?.gen;
  const title = def ? fill(T[def.titleKey] ?? def.titleKey, def.vars ?? {}) : '';
  return fill(T['request.log.after'] as string, { title });
}

/**
 * The notice for a request that is ready, or whose way has moved to its next step: who to tell,
 * or what is next. Null for a request the avatar does not hold.
 */
export function requestNotice(
  state: SimState,
  who: EntityId,
  e: { type: 'requestReady' | 'requestStep'; request: string; solution?: string },
): string | null {
  const rec = getComp(state.entities, who, 'journal')?.requests[e.request];
  const def = findRequest(e.request) ?? rec?.gen;
  if (!rec || !def) return null;
  const title = fill(T[def.titleKey] ?? def.titleKey, def.vars ?? {});
  if (e.type === 'requestReady')
    return 'npc' in def.giver
      ? fill(T['request.notice.ready'] as string, {
          title,
          who: findNpc(def.giver.npc)?.name ?? '',
        })
      : fill(T['request.notice.ready.board'] as string, {
          title,
          board: boardName(def.giver.board),
        });
  const sol = def.solutions.find((s) => s.id === e.solution);
  const o = sol?.steps[rec.prog[sol.id]?.step ?? -1];
  return o ? fill(T['request.notice.step'] as string, { title, next: objectiveText(o) }) : null;
}

/** Every request the avatar has taken: the pinned one first, then ready, active, and finished last. */
export function requestLog(state: SimState, who: EntityId): RequestView[] {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return [];
  const out: RequestView[] = [];
  const turns = servedFirst(state, who);
  for (const [id, rec] of Object.entries(j.requests)) {
    const def = findRequest(id) ?? rec.gen;
    if (!def) continue;
    const vars = def.vars ?? {};
    out.push({
      id,
      title: fill(T[def.titleKey] ?? def.titleKey, vars),
      ask: fill(T[def.askKey] ?? def.askKey, vars),
      state: rec.state,
      pinned: j.pinned === id,
      giver: 'npc' in def.giver ? (findNpc(def.giver.npc)?.name ?? '') : boardName(def.giver.board),
      board: 'board' in def.giver ? def.giver.board : '',
      ways: waysOf(def, rec, getComp(state.entities, who, 'inventory') ?? undefined),
      reward: rewardText(def),
      thread: threadPart(def),
      drop: dropView(state, who, id, rec),
      after: afterView(state, who, turns.get(id)),
    });
  }
  const rank = (r: RequestView): number =>
    r.pinned ? 0 : r.state === 'ready' ? 1 : r.state === 'active' ? 2 : 3;
  return out.sort((a, b) => rank(a) - rank(b));
}

/**
 * Units of each item that a request or a Trial under way still wants handed over or carried, so a
 * shop can warn before one is sold. The log already names every one of them in its steps.
 */
export function wantedItems(state: SimState, who: EntityId): Map<string, number> {
  const out = new Map<string, number>();
  const add = (ways: Map<string, number>): void => {
    for (const [item, n] of ways) out.set(item, (out.get(item) ?? 0) + n);
  };
  for (const [id, rec] of Object.entries(state.entities.comps.journal[who]?.requests ?? {})) {
    const def = rec.state === 'active' ? (findRequest(id) ?? rec.gen) : undefined;
    if (!def) continue;
    // Any one way finishes a request, so the way that asks for most is what is set aside.
    const most = new Map<string, number>();
    for (const sol of def.solutions) {
      const way = new Map<string, number>();
      for (const o of stepsLeft(sol, rec.prog[sol.id])) {
        if (o.kind === 'deliver') way.set(o.item, (way.get(o.item) ?? 0) + o.qty);
        else if (o.kind === 'carry') way.set(o.item, Math.max(way.get(o.item) ?? 0, 1));
      }
      for (const [item, n] of way) most.set(item, Math.max(most.get(item) ?? 0, n));
    }
    add(most);
  }
  for (const id of state.entities.comps.skills[who]?.offered ?? []) {
    const o = TRIALS[id]?.objective;
    if (o?.kind === 'deliver') add(new Map([[o.item, o.qty]]));
  }
  return out;
}

/** The item a board's job asks for, or empty when it asks for none. */
export function jobItem(state: SimState, who: EntityId, id: string): string {
  const def = findRequest(id) ?? getComp(state.entities, who, 'journal')?.requests[id]?.gen;
  const o = def?.solutions[0]?.steps[0];
  return o?.kind === 'deliver' ? o.item : '';
}

/** How many board jobs are in hand of how many can be, and how long until new ones go up. */
export function boardHead(state: SimState, who: EntityId): string {
  const left = (dayIndex(state.worldTick) + 1) * DAY_TICKS - state.worldTick;
  const n = Math.max(1, Math.ceil(left / TIME.ticksPerMinute) - TIME.startMinute);
  return fill(T['request.board.head'] as string, {
    n: jobsInHand(state, who),
    max: RB.maxActive,
    t:
      n === 1
        ? (T['request.board.minute'] as string)
        : fill(T['request.board.minutes'] as string, { n }),
  });
}

/** The jobs posted at a board, as words. Empty when there is no such board. */
export function boardPosted(state: SimState, who: EntityId, boardId: string): PostedView[] {
  const inv = getComp(state.entities, who, 'inventory');
  for (const b of state.entities.comps.board) {
    if (b?.id !== boardId) continue;
    return b.posted.map((def) => {
      const o = def.solutions[0]?.steps[0];
      const wants = o?.kind === 'deliver' ? o : null;
      const held = wants && inv ? carriedFor(inv, wants) : 0;
      return {
        id: def.id,
        title: fill(T[def.titleKey] ?? def.titleKey, def.vars ?? {}),
        ask: fill(T[def.askKey] ?? def.askKey, def.vars ?? {}),
        ways: waysOf(def, undefined),
        reward: rewardText(def),
        item: wants?.item ?? '',
        have:
          wants && held > 0
            ? fill(T['request.step.inBag'] as string, {
                n: Math.min(held, wants.qty),
                max: wants.qty,
              })
            : '',
        ready: wants?.to === boardId && held >= wants.qty,
      };
    });
  }
  return [];
}

/** The line a board shows when the player holds as many jobs as it will give, or empty. */
export function boardFullLine(state: SimState, who: EntityId): string {
  return boardFull(state, who) ? (T['request.board.full'] as string) : '';
}

/** The ids of requests that a board gave and the avatar can hand in now. */
export function boardReady(state: SimState, who: EntityId, boardId: string): string[] {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return [];
  return Object.entries(j.requests)
    .filter(([id, r]) => {
      const def = findRequest(id) ?? r.gen;
      if (!def || !('board' in def.giver) || def.giver.board !== boardId) return false;
      if (r.state === 'ready') return true;
      // A job that is a delivery to this board and the bag can satisfy now.
      const inv = getComp(state.entities, who, 'inventory');
      return (
        r.state === 'active' &&
        inv !== undefined &&
        def.solutions.some((sol) => {
          const o = sol.steps[r.prog[sol.id]?.step ?? -1];
          return o?.kind === 'deliver' && o.to === boardId && carriedFor(inv, o) >= o.qty;
        })
      );
    })
    .map(([id]) => id);
}

/**
 * The line the HUD shows: the asker's own words for the pinned request, or for the first one
 * under way when none is pinned, and its id, for the press that opens it. Null when nothing is
 * under way. Never a place or a direction.
 */
export function pinnedLine(
  state: SimState,
  who: EntityId,
): { id: string; text: string; ready: boolean } | null {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return null;
  const open = Object.entries(j.requests).filter(([, r]) => r.state !== 'done');
  const pick = open.find(([id]) => id === j.pinned) ?? open[0];
  if (!pick) return null;
  const [id, rec] = pick;
  const def = findRequest(id) ?? rec.gen;
  if (!def) return null;
  const vars = def.vars ?? {};
  return { id, text: fill(T[def.askKey] ?? def.askKey, vars), ready: rec.state === 'ready' };
}
