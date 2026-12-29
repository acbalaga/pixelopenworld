import { describe, expect, it } from 'vitest';
import { findDialogue, requestTable, shopTable } from '../../src/content/registry';
import { TRIALS, trialCount } from '../../src/content/skills';
import type { TrialObjective } from '../../src/content/skills/types';
import { RECIPES } from '../../src/content/items/recipes';
import type { RequestDef, RequestObjective } from '../../src/content/requests/types';
import { REQUEST_STRINGS as T } from '../../src/content/strings/requests';
import { TAMEABLES } from '../../src/content/taming';
import { validateSave } from '../../src/save/integrity';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { giverMark } from '../../src/sim/giverMarks';
import { countItem, give } from '../../src/sim/items';
import { holds } from '../../src/sim/journal';
import { emit, type SimEvent } from '../../src/sim/kernel/events';
import { destroy } from '../../src/sim/kernel/entities';
import { recordCraft, recordKill } from '../../src/sim/ledger';
import { requestLog, wantedItems } from '../../src/sim/requestLog';
import { offerTrial } from '../../src/sim/skills';
import { canonical, deserializeState, serializeState } from '../../src/sim/state';
import { spawnNpc } from '../../src/sim/systems/npcs';
import {
  dropRequest,
  onTalk,
  pinRequest,
  requestsSystem,
  startRequest,
} from '../../src/sim/systems/requests';
import { trialsSystem } from '../../src/sim/systems/trials';
import { dayPhase } from '../../src/sim/time';
import { journal, rig, say, state, type Rig } from '../support/requestPlay';
import { plainFor } from '../support/saves';

/**
 * The second half of the quest audit of 2026-12-29 (POW-M9-31, owner: "Build it"): one deed counts
 * for one request, each land's counters are its own, and nobody has to do or say a thing twice.
 */
const ALL = Object.values(requestTable());
const def = (key: string): RequestDef => requestTable()[`request.${key}`]!;
const giver = (key: string): string => (def(key).giver as { npc: string }).npc;
function take(r: Rig, key: string): void {
  const d = def(key);
  const needs = d.requires;
  d.requires = [];
  expect(startRequest(r.s, r.me, d), key).toBe(true);
  if (needs) d.requires = needs;
  else delete d.requires;
}
const rec = (r: Rig, key: string) => journal(r).requests[`request.${key}`]!;
/** What the first step has counted, of goods or of ground: the progress number holds one for the whole. */
const counted = (r: Rig, key: string): number => {
  const s = def(key).solutions[0]!;
  const pr = rec(r, key).prog[s.id]!;
  return pr.step > 0 ? trialCount(s.steps[0] as TrialObjective) : pr.p.n;
};
const bag = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
/** The count of the step in hand, or of the whole when it is done. */
const got = (r: Rig, key: string): number => rec(r, key).progress;
const flagged = (r: Rig): string[] =>
  validateSave(plainFor(r.s))
    .reasons.filter((x) => /REQUEST|ITEM_SOURCE|TRIAL|FLAG/.test(x.code))
    .map((x) => `${x.code} ${x.detail ?? ''}`);

function send(r: Rig, e: SimEvent, land?: string): void {
  const home = r.s.region;
  if (land !== undefined) r.s.region = land;
  r.s.events.list.length = 0;
  emit(r.s.events, e);
  requestsSystem(r.s);
  r.s.events.list.length = 0;
  if (home === undefined) delete r.s.region;
  else r.s.region = home;
}
const sale = (r: Rig, qty: number, land: string): void =>
  send(r, { type: 'sold', who: r.me, item: 'item.oak_plank', qty, coin: 1, haggled: false }, land);
const haggle = (r: Rig, land: string): void =>
  send(r, { type: 'haggleWon', who: r.me, shop: 's', item: 'item.salt', price: 1 }, land);
const walk = (r: Rig, blocks: number, land: string): void =>
  send(r, { type: 'revealed', who: r.me, blocks }, land);
function slay(r: Rig, creature: string, tag = 'blades'): void {
  const foe = spawnCreature(r.s, creature, 400, 300, -1);
  r.s.entities.comps.fighter[foe]!.state = 'dead';
  recordKill(r.s, creature);
  send(r, {
    type: 'damageDealt',
    src: r.me,
    dst: foe,
    amount: 3,
    crit: false,
    bonus: false,
    heavy: false,
    tag,
  });
  destroy(r.s.entities, foe);
}
const night = (r: Rig): void => {
  while (dayPhase(r.s.worldTick) !== 'night') r.s.worldTick += 1800;
};

describe('one deed counts for one request', () => {
  it('a kill: both boars, and both Spitbloom jobs, want one each', () => {
    const r = rig('npc.guard');
    for (const k of ['cave_boar', 'boar_fence', 'ember_pods', 'deep_room']) take(r, k);
    slay(r, 'creature.bramble_boar');
    expect([rec(r, 'cave_boar').state, rec(r, 'boar_fence').state].sort()).toEqual([
      'active',
      'ready',
    ]);
    slay(r, 'creature.bramble_boar');
    expect([rec(r, 'cave_boar').state, rec(r, 'boar_fence').state]).toEqual(['ready', 'ready']);
    for (let i = 1; i <= 5; i++) {
      slay(r, 'creature.spitbloom');
      expect(got(r, 'ember_pods') + got(r, 'deep_room')).toBe(i);
    }
    expect([rec(r, 'ember_pods').state, rec(r, 'deep_room').state]).toEqual(['ready', 'ready']);
    expect(flagged(r)).toEqual([]);
  });

  it('whatever is under way: a kill, a haggle, a sale or new ground moves the jobs on by as much as was done', () => {
    // Every authored job at once, as no journal ever is.
    const r = rig('npc.guard');
    for (const d of ALL) take(r, d.id.slice('request.'.length));
    r.s.marketDay = true;
    night(r);
    const total = (): number =>
      Object.values(journal(r).requests).reduce(
        (n, x) =>
          n +
          Object.values(x.prog).reduce((m, p) => m + p.p.n, 0) +
          // One that is done has no step in hand: it held its last count.
          (x.state === 'ready' ? x.progress : 0),
        0,
      );
    const creatures = new Set(
      ALL.flatMap((d) =>
        d.solutions.flatMap((s) =>
          s.steps.flatMap((o) => (o.kind === 'defeat' && o.creature ? [o.creature] : [])),
        ),
      ),
    );
    for (const c of creatures) {
      const was = total();
      slay(r, c);
      expect(total() - was, c).toBeLessThanOrEqual(1);
    }
    for (const land of ['dawnmeadow', 'saltreach', 'ironvale', 'whisperwood']) {
      const was = total();
      haggle(r, land);
      expect(total() - was, land).toBe(land === 'saltreach' || land === 'ironvale' ? 1 : 0);
    }
    for (const land of ['dawnmeadow', 'whisperwood', 'saltreach', 'sunken_mire', 'frostspine']) {
      const was = total();
      sale(r, 3, land);
      expect(total() - was, land).toBe(3);
    }
    for (const land of ['dawnmeadow', 'whisperwood', 'glass_desert']) {
      const was = total();
      walk(r, 7, land);
      expect(total() - was, land).toBe(7);
    }
  });

  it('goes to the pinned one, then the most particular, then the one nearest its end', () => {
    const r = rig('npc.guard');
    night(r);
    for (const k of ['oath_watch', 'ww_pen_wolves']) take(r, k);
    // Any creature will do for the watch, so the wolf goes to whoever asked for wolves.
    slay(r, 'creature.fog_wolf');
    expect([got(r, 'oath_watch'), got(r, 'ww_pen_wolves')]).toEqual([0, 1]);
    pinRequest(r.s, r.me, 'request.oath_watch');
    slay(r, 'creature.fog_wolf');
    expect([got(r, 'oath_watch'), got(r, 'ww_pen_wolves')]).toEqual([1, 1]);
    pinRequest(r.s, r.me, null);
    slay(r, 'creature.fog_wolf');
    slay(r, 'creature.fog_wolf');
    expect(rec(r, 'ww_pen_wolves').state).toBe('ready');
    // With nobody before it, the watch has the rest.
    slay(r, 'creature.fog_wolf');
    expect(got(r, 'oath_watch')).toBe(2);

    const q = rig('npc.ottilie');
    for (const k of ['seat_week', 'sr_salt_price', 'silk_salt']) take(q, k);
    haggle(q, 'saltreach');
    expect([got(q, 'silk_salt'), got(q, 'sr_salt_price'), got(q, 'seat_week')]).toEqual([1, 0, 0]);
    for (let i = 0; i < 5; i++) haggle(q, 'saltreach');
    expect([got(q, 'silk_salt'), got(q, 'sr_salt_price')]).toEqual([1, 2]);
    expect(rec(q, 'seat_week').state).toBe('ready');
  });

  it('comes out the same after a save, which puts the journal in another order', () => {
    const keys = ['boar_fence', 'cave_boar', 'deep_room', 'ember_pods'];
    const end = (order: string[]): string => {
      const r = rig('npc.guard');
      for (const k of order) take(r, k);
      slay(r, 'creature.bramble_boar');
      slay(r, 'creature.spitbloom');
      return canonical(journal(r).requests);
    };
    expect(end([...keys].reverse())).toBe(end(keys));
  });

  it('a big sale fills one job and what is over goes to the next', () => {
    const r = rig('npc.ottilie');
    take(r, 'stock_stalls');
    take(r, 'ww_bough_stock');
    sale(r, 4, 'dawnmeadow');
    expect([counted(r, 'stock_stalls'), counted(r, 'ww_bough_stock')]).toEqual([4, 0]);
    sale(r, 40, 'dawnmeadow');
    expect(rec(r, 'stock_stalls').state).toBe('ready');
    expect(got(r, 'ww_bough_stock')).toBe(0);
    const q = rig('npc.greythorn');
    take(q, 'ww_chart_sinks');
    take(q, 'road_end');
    walk(q, 25, 'whisperwood');
    walk(q, 25, 'whisperwood');
    expect([counted(q, 'ww_chart_sinks'), counted(q, 'road_end')].sort()).toEqual([10, 40]);
    expect(flagged(q)).toEqual([]);
  });

  it('a Trial watches the same deed, and takes nothing from a job', () => {
    const r = rig('npc.ottilie');
    take(r, 'seat_rival');
    const sell = Object.values(TRIALS).find((t) => t.objective.kind === 'sell')!.id;
    offerTrial(r.s, r.me, sell);
    r.s.region = 'saltreach';
    r.s.events.list.length = 0;
    emit(r.s.events, {
      type: 'sold',
      who: r.me,
      item: 'item.oak_plank',
      qty: 3,
      coin: 1,
      haggled: false,
    });
    trialsSystem(r.s);
    requestsSystem(r.s);
    expect(counted(r, 'seat_rival')).toBe(3);
    expect(r.s.entities.comps.skills[r.me]!.trial[sell]!.n).toBe(3);
  });

  it('the log says which comes first, and stops saying it once the other is pinned or done', () => {
    const r = rig('npc.guard');
    take(r, 'ember_pods');
    take(r, 'deep_room');
    const after = (key: string): string =>
      requestLog(r.s, r.me).find((v) => v.id === `request.${key}`)!.after;
    expect(after('ember_pods')).toBe('');
    expect(after('deep_room')).toContain(T['request.ember_pods.title']!);
    pinRequest(r.s, r.me, 'request.deep_room');
    expect(after('deep_room')).toBe('');
    expect(after('ember_pods')).toContain(T['request.deep_room.title']!);
    pinRequest(r.s, r.me, null);
    slay(r, 'creature.spitbloom');
    slay(r, 'creature.spitbloom');
    expect(after('deep_room')).toBe('');
    // Jobs that never meet say nothing of each other.
    take(r, 'boar_fence');
    take(r, 'stock_stalls');
    take(r, 'ww_bough_stock');
    for (const v of requestLog(r.s, r.me)) expect(v.after, v.id).toBe('');
  });
});

describe('each land counts its own', () => {
  const landed = ALL.flatMap((d) =>
    d.solutions.flatMap((s) =>
      s.steps.flatMap((o) =>
        o.kind === 'sell' || o.kind === 'explore' || (o.kind === 'perform' && o.action === 'haggle')
          ? [{ d, o }]
          : [],
      ),
    ),
  );

  it('every sale, haggle and map asked for names its land, and counts nowhere else', () => {
    expect(landed.length).toBe(14);
    for (const { d, o } of landed) {
      expect(o.land, d.id).toBeTruthy();
      const key = d.id.slice('request.'.length);
      const r = rig('npc.guard');
      take(r, key);
      r.s.marketDay = true;
      const other = o.land === 'crown' ? 'dawnmeadow' : 'crown';
      for (const land of [other, o.land!]) {
        if (o.kind === 'sell') sale(r, 1, land);
        else if (o.kind === 'explore') walk(r, 1, land);
        else haggle(r, land);
        expect(got(r, key), `${key} in ${land}`).toBe(land === o.land ? 1 : 0);
      }
    }
  });

  it('there is a shop to sell to, or to haggle at, in each of them', () => {
    for (const { d, o } of landed)
      if (o.kind !== 'explore')
        expect(
          Object.values(shopTable()).filter((s) => s.region === o.land).length,
          d.id,
        ).toBeGreaterThan(1);
  });

  it('what was counted before, anywhere, is kept', () => {
    const r = rig('npc.corvin');
    take(r, 'gd_white_on_map');
    rec(r, 'gd_white_on_map').prog.walk!.p.n = 299;
    r.s = deserializeState(serializeState(r.s));
    walk(r, 5, 'glass_desert');
    expect(rec(r, 'gd_white_on_map').state).toBe('ready');
  });
});

describe('people asked for in any order', () => {
  const orders = (n: number): number[][] =>
    n === 0
      ? [[]]
      : orders(n - 1).flatMap((p) =>
          Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]),
        );
  const loose = ALL.flatMap((d) => d.solutions.filter((s) => s.anyOrder).map((s) => ({ d, s })));
  const who = (o: RequestObjective): string =>
    o.kind === 'talk' ? o.npc : o.kind === 'deliver' ? o.to : '';

  it('are the three the audit named, and only talks and deliveries', () => {
    expect(loose.map((x) => x.d.id).sort()).toEqual([
      'request.cr_fire_table',
      'request.fire_witnesses',
      'request.home_letters',
    ]);
    for (const { d, s } of loose)
      for (const o of s.steps.slice(0, s.anyOrder)) expect(who(o), d.id).not.toBe('');
  });

  it('count whoever comes first, through a save at every step', () => {
    for (const { d, s } of loose)
      for (const order of orders(s.anyOrder!)) {
        const key = d.id.slice('request.'.length);
        const label = `${key} ${order.join('')}`;
        const r = rig(giver(key));
        take(r, key);
        order.forEach((i, k) => {
          const npc = who(s.steps[i]!);
          onTalk(r.s, r.me, npc);
          // Again, and nothing more comes of it.
          onTalk(r.s, r.me, npc);
          expect(got(r, key), label).toBe(k + 1);
          const way = requestLog(r.s, r.me).find((v) => v.id === d.id)!.ways[0]!;
          s.steps.forEach((_, n) =>
            expect(way.steps[n]!.status === 'Done', `${label} step ${n}`).toBe(
              order.slice(0, k + 1).includes(n),
            ),
          );
          const letters = d.give?.[0];
          if (letters) {
            expect(countItem(bag(r), letters.item), label).toBe(letters.qty - k - 1);
            expect(wantedItems(r.s, r.me).get(letters.item) ?? 0, label).toBe(letters.qty - k - 1);
          }
          expect(flagged(r), label).toEqual([]);
          r.s = deserializeState(serializeState(r.s));
        });
        const left = s.steps.length - s.anyOrder!;
        expect(rec(r, key).state, label).toBe(left === 0 ? 'ready' : 'active');
        expect(rec(r, key).prog[s.id]!.step, label).toBe(s.anyOrder);
        expect(rec(r, key).prog[s.id]!.p, label).toEqual({ n: 0, t0: 0 });
      }
  });

  it('a letter lost on the way is made good, and one handed over is not', () => {
    const r = rig('npc.winifred');
    take(r, 'home_letters');
    onTalk(r.s, r.me, 'npc.eirik');
    expect(countItem(bag(r), 'item.late_letter')).toBe(2);
    onTalk(r.s, r.me, 'npc.winifred');
    expect(countItem(bag(r), 'item.late_letter')).toBe(2);
    bag(r).slots.forEach((st, i) => {
      if (st?.item === 'item.late_letter') bag(r).slots[i] = null;
    });
    onTalk(r.s, r.me, 'npc.winifred');
    expect(countItem(bag(r), 'item.late_letter')).toBe(2);
    expect(dropRequest(r.s, r.me, 'request.home_letters')).toBe(false);
  });

  it('each of them has the mark over their head while they are waited for', () => {
    const r = rig('npc.winifred');
    take(r, 'home_letters');
    for (const npc of ['npc.oriel', 'npc.greta', 'npc.eirik']) {
      spawnNpc(r.s, npc, 30, 30);
      expect(giverMark(r.s, r.me, npc), npc).toBe('ready');
      onTalk(r.s, r.me, npc);
      expect(giverMark(r.s, r.me, npc), npc).not.toBe('ready');
    }
  });
});

describe('one talk is enough', () => {
  it('to hand one person everything they asked for, when all of it is in the bag', () => {
    let n = 0;
    for (const d of ALL)
      for (const s of d.solutions) {
        const to = s.steps.map((o) =>
          o.kind === 'deliver' ? o.to : o.kind === 'talk' ? o.npc : '',
        );
        if (to.length < 2 || !to[0] || !to.every((x) => x === to[0])) continue;
        n++;
        const key = d.id.slice('request.'.length);
        const r = rig(giver(key));
        take(r, key);
        for (const o of s.steps)
          if (o.kind === 'deliver')
            give(r.s, r.me, o.item, o.qty, 'start', o.minQuality ? { q: o.minQuality } : undefined);
        onTalk(r.s, r.me, to[0]);
        expect(rec(r, key).state, `${key} ${s.id}`).toBe('ready');
      }
    expect(n).toBeGreaterThanOrEqual(7);
  });

  it('and with only the first of it there, the rest waits', () => {
    const r = rig('npc.brannoc');
    take(r, 'anvil_ore');
    give(r.s, r.me, 'item.iron_ore', 6, 'start');
    give(r.s, r.me, 'item.cobalt_ore', 3, 'start');
    onTalk(r.s, r.me, 'npc.brannoc');
    expect(rec(r, 'anvil_ore').prog.ore!.step).toBe(1);
    expect(countItem(bag(r), 'item.cobalt_ore')).toBe(3);
  });
});

describe('one the player has already', () => {
  const crafts = ALL.flatMap((d) =>
    d.solutions.flatMap((s) => (s.steps[0]?.kind === 'craft' ? [{ d, s, o: s.steps[0] }] : [])),
  );

  it('does for every job that asks them to make one, if they made it and it is good enough', () => {
    expect(crafts.length).toBe(7);
    for (const { d, s, o } of crafts) {
      const key = d.id.slice('request.'.length);
      const item = RECIPES[o.recipe]!.result;
      const step = (r: Rig): number => {
        take(r, key);
        return rec(r, key).prog[s.id]!.step;
      };
      const none = rig(giver(key));
      recordCraft(none.s, o.recipe);
      expect(step(none), `${key}: made one and has none`).toBe(0);
      const bought = rig(giver(key));
      give(bought.s, bought.me, item, 1, 'start', { q: 3 });
      expect(step(bought), `${key}: has one and made none`).toBe(0);
      if (o.minQuality > 0) {
        const plain = rig(giver(key));
        recordCraft(plain.s, o.recipe);
        give(plain.s, plain.me, item, 1, 'start');
        expect(step(plain), `${key}: a plain one`).toBe(0);
      }
      const own = rig(giver(key));
      recordCraft(own.s, o.recipe);
      give(own.s, own.me, item, 1, 'craft', o.minQuality ? { q: o.minQuality } : undefined);
      expect(step(own), `${key}: their own`).toBe(1);
      expect(rec(own, key).state).toBe(s.steps.length === 1 ? 'ready' : 'active');
      expect(flagged(own), key).toEqual([]);
    }
  });

  it('also when it was worn, or has gone into the skiff, or was made while the job waited', () => {
    const worn = rig('npc.ada');
    recordCraft(worn.s, 'recipe.shield_deepiron');
    bag(worn).equipment.off = { item: 'item.shield_deepiron', qty: 1, q: 2 };
    take(worn, 'contract_terms');
    expect(rec(worn, 'contract_terms').solution).toBe('contest');
    const sailed = rig('npc.dunstan');
    journal(sailed).flags.push('boat.built.skiff');
    take(sailed, 'keel_sail');
    expect(rec(sailed, 'keel_sail').state).toBe('ready');
    const later = rig('npc.hettie');
    take(later, 'sm_first_stilts');
    recordCraft(later.s, 'recipe.stilts');
    give(later.s, later.me, 'item.stilts', 1, 'start');
    later.run(61);
    expect(rec(later, 'sm_first_stilts').prog.walk!.step).toBe(1);
  });

  it('a beast that is with them makes a Warden, and one that was let go does not', () => {
    const kind = Object.keys(TAMEABLES)[0]!;
    const r = rig('npc.ysolde');
    take(r, 'oath_tame');
    expect(rec(r, 'oath_tame').state).toBe('active');
    const q = rig('npc.ysolde');
    q.s.taming.owned.push({
      id: 1,
      kind,
      name: 'Bramble',
      goodDays: 0,
      role: TAMEABLES[kind]!.roles[0]!,
      countedDay: -1,
    });
    take(q, 'oath_tame');
    expect(rec(q, 'oath_tame').state).toBe('ready');
  });
});

describe('a thing done before it was asked for', () => {
  const flagOnly = ALL.flatMap((d) =>
    d.solutions
      .filter((s) => s.steps.every((o) => o.kind === 'flag'))
      .map((s) => ({ d, flags: s.steps.flatMap((o) => (o.kind === 'flag' ? [o.flag] : [])) })),
  ).filter(({ d }) => 'npc' in d.giver && findDialogue(d.giver.npc)?.nodes[`${d.id.slice(8)}_ask`]);

  it('is told as done, and paid, in the one talk', () => {
    expect(flagOnly.length).toBeGreaterThan(20);
    for (const { d, flags } of flagOnly) {
      const key = d.id.slice('request.'.length);
      const npc = giver(key);
      const node = findDialogue(npc)!.nodes[`${key}_ask`]!;
      const shown = (r: Rig): string[] =>
        node.choices!.filter((c) => holds(r.s, r.me, c.if)).map((c) => c.text);
      const fresh = rig(npc);
      if (!node.choices!.some((c) => c.text === 'dlg.c_did')) continue;
      expect(shown(fresh), key).toEqual(['dlg.c_accept', 'dlg.c_later']);
      const r = rig(npc);
      journal(r).flags.push(...flags);
      expect(shown(r), key).toEqual(['dlg.c_did', 'dlg.c_later']);
      const needs = d.requires;
      d.requires = [];
      const did = node.choices!.findIndex((c) => c.text === 'dlg.c_did');
      r.tick(say(npc, node.id, did));
      if (needs) d.requires = needs;
      else delete d.requires;
      expect(state(r, d.id), key).toBe('ready');
      r.tick(say(npc, `${key}_report`, -1));
      expect(state(r, d.id), key).toBe('done');
    }
  });
});
