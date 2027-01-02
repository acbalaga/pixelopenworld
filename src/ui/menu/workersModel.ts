import { ACTIVITIES, type ActivityDef } from '../../content/automation/activities';
import { AUTOMATION as A, WORKERS as W } from '../../content/balance/automation';
import { NODES } from '../../content/items/recipes';
import { CLAIM_STRINGS } from '../../content/strings/claims';
import { ROUTINES_STRINGS as R } from '../../content/strings/routines';
import { WORKERS_STRINGS as S } from '../../content/strings/workers';
import { SKILLS } from '../../content/skills';
import { CLAIMS, claimKinds, claimRegion, type ClaimDef } from '../../content/world/claims';
import { fill } from '../../shared/text';
import { claimPrice } from '../../sim/automation/claims';
import { canHire } from '../../sim/automation/hands';
import { proofOf } from '../../sim/automation/rate';
import { bossSettled, placesUsed } from '../../sim/automation/routine';
import { workerSlots } from '../../sim/automation/workers';
import { getComp } from '../../sim/kernel/entities';
import { renownIn } from '../../sim/renown';
import { capTicks } from '../../sim/settle';
import { pointsOf } from '../../sim/skills';
import type { SimState } from '../../sim/state';
import { DAY_TICKS } from '../../sim/time';
import type { Goal } from './questMarks';
import {
  activityLabel,
  fixOf,
  hoursText,
  idleCompanions,
  jobLabel,
  listText,
} from './routinesModel';

/**
 * What the Workers page says of the whole business (POW-M12-35): the five things it takes to have someone
 * at work and how far along each is, who can work, how many at once, and every place there is for them with
 * what it gives, what it costs and who sells it. Pure.
 */

export interface GuideStep {
  key: keyof typeof S.steps;
  name: string;
  text: string;
  done: boolean;
}

export interface KindRow {
  key: 'hand' | 'companion' | 'golem';
  name: string;
  does: string;
  get: string;
}

export interface PlaceRow {
  key: string;
  name: string;
  /** What it gives, what it needs, and whose it is, a line each. */
  lines: string[];
  mine: boolean;
  /** Where the map shows it, or null when it is in another region. */
  goal: Goal | null;
}

export interface GuideView {
  steps: GuideStep[];
  /** Everything is done once: the guide folds away. */
  ready: boolean;
  kinds: KindRow[];
  limit: { now: string; lines: { text: string; met: boolean }[]; away: string };
  places: PlaceRow[];
  /** The homestead as a place to work. `open` is whether it has a page yet. */
  home: { text: string; open: boolean };
}

const DAWNMEADOW = W.slots.region;
const MIN_RANK = A.tiers[0]!.from;

/** What a claim is called. */
export const claimLabel = (c: ClaimDef): string => CLAIM_STRINGS[c.name] ?? c.id;

/** Who works at a place, by name. */
function atWork(state: SimState, fits: (place: string) => boolean): string[] {
  const { routines, workers } = state.automation;
  return routines
    .filter((r) => !r.trip && fits(r.place))
    .flatMap((r) => workers.find((w) => w.id === r.worker)?.name ?? []);
}

/** The jobs nearest to being handed over, with how far each has to go. */
function jobs(state: SimState, who: number): { ready: string[]; near: string | null } {
  const ready: string[] = [];
  let near: { text: string; left: number } | null = null;
  for (const def of Object.values(ACTIVITIES)) {
    if (def.place === 'stall') continue;
    const rank = pointsOf(state, who, def.skill);
    const by = Math.min(def.proof.count, proofOf(state, def.key));
    if (rank >= MIN_RANK && by >= def.proof.count) {
      ready.push(jobLabel(def.key));
      continue;
    }
    if (by === 0) continue;
    const left = Math.max(0, 1 - rank / MIN_RANK) + (1 - by / def.proof.count);
    if (!near || left < near.left) near = { left, text: nearText(def, rank, by) };
  }
  return { ready, near: near?.text ?? null };
}

const nearText = (def: ActivityDef, rank: number, by: number): string =>
  fill(R.nearJob, {
    job: jobLabel(def.key),
    skill: SKILLS[def.skill]?.name ?? def.skill,
    have: Math.min(rank, MIN_RANK),
    need: MIN_RANK,
    by,
    count: def.proof.count,
  });

function steps(state: SimState, who: number): GuideStep[] {
  const { workers, routines } = state.automation;
  const people = workers.filter((w) => w.role !== 'clerk');
  const places = [
    ...Object.keys(state.automation.claims).flatMap((id) =>
      CLAIMS[id] ? claimLabel(CLAIMS[id]) : [],
    ),
    ...(['plot', 'pen', 'workshop'] as const)
      .filter((k) => state.homestead.built.some((b) => b.kind === k))
      .map((k) => S.steps.place.built[k]),
  ];
  const known = jobs(state, who);
  const boss = bossSettled(state, who);
  const step = (key: GuideStep['key'], done: boolean, text: string): GuideStep => ({
    ...{ key, done, text, name: S.steps[key].name },
  });
  return [
    step('boss', boss, boss ? S.steps.boss.ok : S.steps.boss.to),
    step(
      'who',
      people.length > 0,
      people.length > 0
        ? fill(S.steps.who.ok, { names: listText(people.map((w) => w.name)) })
        : S.kinds.hand.name +
            ', ' +
            S.kinds.companion.name.toLowerCase() +
            ', ' +
            S.kinds.golem.name.toLowerCase(),
    ),
    step(
      'place',
      places.length > 0,
      places.length > 0 ? fill(S.steps.place.ok, { places: listText(places) }) : S.steps.place.to,
    ),
    step(
      'job',
      known.ready.length > 0,
      known.ready.length > 0
        ? fill(S.steps.job.ok, { jobs: listText(known.ready.slice(0, 3)) })
        : (known.near ?? fill(S.steps.job.to, { rank: MIN_RANK })),
    ),
    step(
      'supply',
      routines.some((r) => r.state === 'running' && r.activity !== 'sell'),
      routines.some((r) => r.state === 'running' && r.activity !== 'sell')
        ? S.steps.supply.ok
        : S.steps.supply.to,
    ),
  ];
}

function kinds(state: SimState, who: number): KindRow[] {
  const idle = idleCompanions(state);
  const tinkering = pointsOf(state, who, 'skill.tinkering');
  const day = hoursText(DAY_TICKS / A.hourTicks);
  const K = S.kinds;
  return [
    {
      key: 'hand',
      name: K.hand.name,
      does: fill(K.hand.does, { wage: W.wage.hand, h: day }),
      get: canHire(state, who)
        ? K.hand.ready
        : fill(K.hand.get, { need: W.hireRenown, have: renownIn(state, who, DAWNMEADOW) }),
    },
    {
      key: 'companion',
      name: K.companion.name,
      does: K.companion.does,
      get:
        idle.length > 0
          ? fill(K.companion.ready, { names: listText(idle.map((c) => c.name)) })
          : K.companion.get,
    },
    {
      key: 'golem',
      name: K.golem.name,
      does: fill(K.golem.does, { h: W.golem.fuelHours }),
      get:
        tinkering >= W.golem.tinkering
          ? K.golem.ready
          : fill(K.golem.get, { need: W.golem.tinkering, have: tinkering }),
    },
  ];
}

function limit(state: SimState, who: number): GuideView['limit'] {
  const store = state.homestead.built.find((b) => b.kind === 'store')?.tier ?? 0;
  const have = renownIn(state, who, DAWNMEADOW);
  const now = capTicks(state) / A.hourTicks;
  const cap = A.offline.capHours;
  const next = cap.findIndex((h) => h > now);
  return {
    now: fill(S.limit, { used: placesUsed(state), total: workerSlots(state, who) }),
    lines: [
      { text: S.limits.base, met: true },
      { text: fill(S.limits.store, { n: W.slots.storeTier }), met: store >= W.slots.storeTier },
      { text: fill(S.limits.renown, { n: W.slots.renown, have }), met: have >= W.slots.renown },
    ],
    away:
      fill(S.away, { h: now }) +
      (next < 0 ? '' : ` ${fill(S.awayMore, { n: next + 1, h: cap[next]! })}`),
  };
}

function claimRow(state: SimState, who: number, c: ClaimDef): PlaceRow {
  const region = claimRegion(c);
  const mine = !!state.automation.claims[c.id];
  const cost = claimPrice(c.id)!;
  const have = renownIn(state, who, region);
  const coin = getComp(state.entities, who, 'avatar')?.coin ?? 0;
  const gives = claimKinds(c).map((k) => activityLabel(`gather:${k}`).toLowerCase());
  const tool = NODES[c.kind]?.tool;
  const seller = S.sellers[c.seller ?? 'npc.reeve'] ?? '';
  const names = atWork(state, (p) => p === `claim:${c.id}`);
  const place = S.regions[region] ?? region;
  const here = (state.region ?? DAWNMEADOW) === region;
  return {
    key: c.id,
    name: claimLabel(c),
    mine,
    lines: [
      fill(S.claim.gives, { what: listText(gives) }) +
        (tool ? ` ${fill(S.claim.tool, { tool })}` : ''),
      mine
        ? fill(S.claim.yours, {
            names:
              names.length > 0 ? fill(S.claim.works, { names: listText(names) }) : S.claim.free,
          })
        : have >= cost.renown && coin >= cost.coin
          ? fill(S.claim.ready, { coin: cost.coin, seller })
          : fill(S.claim.price, {
              coin: cost.coin,
              seller,
              need: cost.renown,
              region: place,
              have,
            }),
      ...(here ? [] : [fill(S.inRegion, { region: place })]),
    ],
    goal: here ? { placeId: `claim.${c.id}`, name: claimLabel(c), x: c.at[0], y: c.at[1] } : null,
  };
}

/** Regions whose claims are listed: Dawnmeadow's always, another's once the player has been there. */
const listed = (state: SimState, c: ClaimDef): boolean =>
  claimRegion(c) === DAWNMEADOW || state.map.fog[claimRegion(c)] !== undefined;

export function guideView(state: SimState, who: number): GuideView {
  const count = (kind: string): number =>
    state.homestead.built.filter((b) => b.kind === kind).length;
  const all = steps(state, who);
  return {
    steps: all,
    ready: all.every((s) => s.done),
    kinds: kinds(state, who),
    limit: limit(state, who),
    places: Object.values(CLAIMS)
      .filter((c) => listed(state, c))
      .map((c) => claimRow(state, who, c))
      .sort((a, b) => Number(b.mine) - Number(a.mine)),
    home: {
      open: state.homestead.deed,
      text: state.homestead.deed
        ? fill(S.home.parts, {
            ...{ plots: count('plot'), pens: count('pen'), stations: count('workshop') },
            n: A.farm.plotsPerWorker,
          })
        : S.home.none,
    },
  };
}

/** What the screen says when somebody stops while the player is about, or null. */
export function stoppedText(state: SimState, worker: number): string | null {
  const w = state.automation.workers.find((x) => x.id === worker);
  const r = state.automation.routines.find((x) => x.worker === worker);
  // Its first sentence: what it takes. Where to do it is on the page.
  const fix = r && fixOf(r)?.replace(/\. .*/, '.');
  return w && fix ? fill(S.stopped, { name: w.name, fix }) : null;
}

export const hiredText = (state: SimState, worker: number): string | null => {
  const w = state.automation.workers.find((x) => x.id === worker);
  return w ? fill(S.hired, { name: w.name }) : null;
};
