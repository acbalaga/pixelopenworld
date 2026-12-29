import { expect } from 'vitest';
import type { AuthoredRequest } from '../../src/content/requests/authored';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { assign, learnTechnique } from '../../src/sim/combat/techniques';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { inFight } from '../../src/sim/fight';
import { countItem, give } from '../../src/sim/items';
import { requestState, startNode } from '../../src/sim/journal';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { Dir, SUBPX, type Direction } from '../../src/sim/kernel/fixed';
import { addRenown, renownIn } from '../../src/sim/renown';
import { awaken } from '../../src/sim/skills';
import type { Cond } from '../../src/content/dialogue/types';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { feedTable, placeTable, requestTable } from '../../src/content/registry';
import { indexedRegion } from '../../src/content/regionIndex';
import { roomsOf } from '../../src/content/world/rooms';
import { TAMEABLES } from '../../src/content/taming';
import { dayPhase } from '../../src/sim/time';
import { destroy } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { requestsSystem } from '../../src/sim/systems/requests';
import { performanceSystem, performCommand } from '../../src/sim/performance';
import { INSTRUMENT_ITEMS, SONG_BY_ID } from '../../src/content/festivals/songs';
import { PERFORM } from '../../src/content/balance/festivals';

const OPEN = {
  solidAt: (tx: number, ty: number): number => (tx < 0 || ty < 0 || tx > 60 || ty > 60 ? 1 : 0),
};

/** A world tick that falls at night, for requests that count only after dark. */
export const NIGHT_TICK = 34 * 1800 + 200;

export interface Rig {
  s: SimState;
  me: number;
  events: SimEvent[];
  tick: (...c: Command[]) => void;
  run: (n: number, ...c: Command[]) => void;
  /** Puts `npc` in front of the avatar, replacing whoever stood there. */
  front: (npc: string) => void;
}

/** The avatar at tile (20, 20) facing east. `giver` stands behind them; whoever is wanted ahead is `front`. */
export function rig(giver: string, night = false): Rig {
  const s = createDemoState(11, 0, 'slice');
  s.world = OPEN;
  if (night) s.tick = NIGHT_TICK;
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const events: SimEvent[] = [];
  const tick = (...cmds: Command[]): void => {
    stepWorld(s, me, { commands: cmds });
    events.push(...s.events.list);
  };
  const run = (n: number, ...cmds: Command[]): void => {
    for (let i = 0; i < n; i++) tick(...(i === 0 ? cmds : []));
  };
  const placed = new Map<string, number>();
  const at = (e: number, tx: number): void => {
    const p = s.entities.comps.pos[e]!;
    p.x = (tx * 16 + 8) * 256;
    p.y = (20 * 16 + 14) * 256;
  };
  const front = (npc: string): void => {
    // Everyone else steps well away, so the context button finds only this one.
    for (const [id, e] of placed) if (id !== npc) at(e, 5);
    const old = placed.get(npc);
    if (old !== undefined) at(old, 21);
    else placed.set(npc, spawnNpc(s, npc, 21, 20));
  };
  front(giver);
  tick({ type: 'scheme', scheme: 'classic' });
  run(2, { type: 'move', dir: Dir.E as Direction });
  run(3, { type: 'move', dir: null });
  events.length = 0;
  return { s, me, events, tick, run, front };
}

export const journal = (r: Rig) => r.s.entities.comps.journal[r.me]!;
export const state = (r: Rig, id: string) => requestState(journal(r), id);
export const say = (npc: string, node: string, choice: number): Command => ({
  type: 'talk',
  npc,
  node,
  choice,
});

/** A creature a hand's width past the avatar, at 1 Health and with no brain, so one hit ends it. */
export function kill(r: Rig, kind: string): void {
  const id = spawnCreature(r.s, kind, 20 * 16 + 8 + 14, 20 * 16 + 14, -1);
  r.s.entities.comps.ai[id] = null;
  r.s.entities.comps.pools[id]!.hp = 1;
  const before = r.events.filter((e) => e.type === 'died').length;
  for (let i = 0; i < 200 && r.events.filter((e) => e.type === 'died').length === before; i++)
    r.tick(i % 12 === 2 ? { type: 'attack' } : { type: 'move', dir: null });
}

/** Stands the avatar at a place, or in a dungeon's first room, in its own region. Returns the way back. */
export function standAt(s: SimState, me: number, at: string): () => void {
  const home = { pos: { ...s.entities.comps.pos[me]! }, region: s.region };
  const rect = placeTable()[at]?.spot?.rect;
  const region = rect ? indexedRegion('place', at)! : 'dawnmeadow';
  const room = roomsOf(region).find((r) => r.id.startsWith(`${at}.`));
  const x = rect ? rect.x : Math.floor((room!.x0 + room!.x1) / 2);
  const y = rect ? rect.y + rect.h : Math.floor((room!.y0 + room!.y1) / 2);
  s.region = region;
  s.entities.comps.pos[me] = { x: (x * 16 + 8) * SUBPX, y: (y * 16 + 14) * SUBPX };
  return () => {
    if (home.region !== undefined) s.region = home.region;
    s.entities.comps.pos[me] = home.pos;
  };
}

/** Does something in another land, and comes back. A step that names no land is done where one is. */
function inLand(s: SimState, land: string | undefined, act: () => void): void {
  const home = s.region;
  if (land !== undefined) s.region = land;
  act();
  if (home === undefined) delete s.region;
  else s.region = home;
}

/** Waits until the clock reads one of these phases, a minute in. */
function waitFor(r: Rig, phases: readonly string[]): void {
  while (!phases.includes(dayPhase(r.s.tick))) r.s.tick += 1800;
  r.s.worldTick = r.s.tick;
}

/** Plays a song off the song list from the first beat to the last, with its instrument in hand. */
export function playSong(r: Rig, id: string): void {
  const song = SONG_BY_ID[id]!;
  const { s, me } = r;
  const sk = s.entities.comps.skills[me]!;
  sk.points['skill.performance'] = Math.max(sk.points['skill.performance'] ?? 0, song.points, 1);
  const inv = s.entities.comps.inventory[me]!;
  inv.equipment.off = { item: INSTRUMENT_ITEMS[song.instrument], qty: 1 };
  const pools = s.entities.comps.pools[me]!;
  pools.foc = pools.focMax;
  s.events.list.length = 0;
  performCommand(s, me, { type: 'perform', op: 'start', song: id });
  const st = s.stage!;
  st.taps.push(...st.times);
  const clock = s.worldTick;
  s.tick = st.start + st.times.at(-1)! + PERFORM.windowTicks + 3;
  performanceSystem(s);
  s.worldTick = clock;
  requestsSystem(s);
}

/** Does the work of one way of a request, as a player would. Leaves it ready to turn in. */
export function playWay(r: Rig, a: AuthoredRequest, wayId: string): void {
  const id = `request.${a.key}`;
  const way = a.ways.find((w) => w.id === wayId)!;
  for (const o of way.steps) {
    if (o.kind === 'deliver') {
      const inv = r.s.entities.comps.inventory[r.me]!;
      // No one talks during a fight: after a defeat step, wait for it to end (POW-M8-08 part C2).
      for (let i = 0; i < 900 && inFight(r.s, r.me); i++) r.tick();
      r.front(o.to);
      // Whatever the starter kit holds of it does not count towards the ask.
      inv.slots.forEach((st, i) => {
        if (st?.item === o.item) inv.slots[i] = null;
      });
      const q = o.minQuality ? { q: o.minQuality } : undefined;
      if (o.qty > 1) {
        // Short by one: nothing is taken and the request is still open.
        give(r.s, r.me, o.item, o.qty - 1, 'start', q);
        r.run(2, { type: 'interact' });
        expect(state(r, id)).toBe('active');
        expect(countItem(inv, o.item)).toBe(o.qty - 1);
        give(r.s, r.me, o.item, 1, 'start', q);
      } else {
        // A Common one does not meet a Fine ask.
        if (o.minQuality) {
          give(r.s, r.me, o.item, 1, 'start');
          r.run(2, { type: 'interact' });
          expect(state(r, id)).toBe('active');
          expect(countItem(inv, o.item)).toBe(1);
          inv.slots.forEach((st, i) => {
            if (st?.item === o.item) inv.slots[i] = null;
          });
        }
        give(r.s, r.me, o.item, 1, 'start', q);
      }
      r.run(2, { type: 'interact' });
    } else if (o.kind === 'talk') {
      r.front(o.npc);
      r.run(2, { type: 'interact' });
    } else if (o.kind === 'defeat') {
      if (o.phases) waitFor(r, o.phases);
      if (o.only) {
        // Dealt with the school asked for: the blow that ends it says so.
        for (let i = 0; i < o.count; i++) {
          const foe = spawnCreature(r.s, o.creature ?? 'creature.mossling', 400, 300, -1);
          r.s.entities.comps.fighter[foe]!.state = 'dead';
          r.s.events.list.length = 0;
          emit(r.s.events, {
            type: 'damageDealt',
            src: r.me,
            dst: foe,
            amount: 3,
            crit: false,
            bonus: false,
            heavy: false,
            tag: (o.only.weapon ?? o.only.element)!,
          });
          requestsSystem(r.s);
          destroy(r.s.entities, foe);
        }
      } else for (let i = 0; i < o.count; i++) kill(r, o.creature ?? 'creature.mossling');
    } else if (o.kind === 'feed') {
      // Something the creature takes from a hand.
      const def = feedTable()[o.creature!];
      const food = def?.items[0] ?? 'item.berry_red';
      if (def?.phases) waitFor(r, def.phases);
      if (def?.skill) r.s.entities.comps.skills[r.me]!.points[def.skill.skill] = def.skill.points;
      for (let i = 0; i < o.count; i++) {
        give(r.s, r.me, food, 1, 'start');
        const c = spawnCreature(r.s, o.creature!, 20 * 16 + 8 + 14, 20 * 16 + 14, -1);
        const slot = r.s.entities.comps.inventory[r.me]!.slots.findIndex((x) => x?.item === food);
        r.tick({ type: 'feed', slot });
        destroy(r.s.entities, c);
      }
    } else if (o.kind === 'tame') {
      // Creatures of as many different taming conditions, each tamed.
      const seen = new Set<string>();
      for (const [kind, t] of Object.entries(TAMEABLES)) {
        if (seen.size >= o.conditions) break;
        if (seen.has(t.cond.kind)) continue;
        seen.add(t.cond.kind);
        r.s.events.list.length = 0;
        emit(r.s.events, { type: 'tamed', who: r.me, kind, companion: 0 });
        requestsSystem(r.s);
      }
    } else if (o.kind === 'perform' && o.action === 'haggle') {
      if (o.onMarketDay) r.s.marketDay = true;
      for (let i = 0; i < o.count; i++) {
        emit(r.s.events, {
          type: 'haggleWon',
          who: r.me,
          shop: 'shop.test',
          item: 'item.salt',
          price: 1,
        });
        inLand(r.s, o.land, () => requestsSystem(r.s));
        r.s.events.list.length = 0;
      }
    } else if (o.kind === 'perform' && o.action === 'fillOrder') {
      // Orders fill on a market day, five of them, one event each.
      r.s.marketDay = true;
      for (let i = 0; i < o.count; i++) {
        emit(r.s.events, {
          type: 'orderFilled',
          who: r.me,
          item: 'item.salt',
          qty: 1,
          coin: 1,
          slot: 0,
        });
        requestsSystem(r.s);
      }
    } else if (o.kind === 'craft') {
      emit(r.s.events, {
        type: 'crafted',
        id: r.me,
        tag: 'x',
        recipe: o.recipe,
        tier: 2,
        item: 'item.x',
        qty: 1,
        quality: o.minQuality,
        source: 'manual',
      });
      requestsSystem(r.s);
    } else if (o.kind === 'gather') {
      // Gathered in the phase the step names, as the Trials code watches for.
      const before = r.s.worldTick;
      for (let t = 0; t < 48 * 1800; t += 1800)
        if (!o.phases || o.phases.includes(dayPhase(t))) {
          r.s.worldTick = t;
          break;
        }
      for (let i = 0; i < o.count; i++) {
        emit(r.s.events, {
          type: 'gathered',
          id: r.me,
          tag: o.tag ?? 'fishing',
          item: o.item ?? 'item.fish_trout',
          tier: 2,
          qty: 1,
        });
        requestsSystem(r.s);
      }
      r.s.worldTick = before;
    } else if (o.kind === 'perform' && (o.action === 'song' || SONG_BY_ID[o.technique ?? ''])) {
      const back = o.at ? standAt(r.s, r.me, o.at) : () => {};
      if (o.phases) waitFor(r, o.phases);
      for (let i = 0; i < o.count; i++) playSong(r, o.technique ?? 'song.road');
      back();
    } else if (o.kind === 'perform') {
      r.s.entities.comps.skills[r.me]!.points['skill.performance'] = 1;
      // A technique of a combat skill (Ironvale's earth wall, POW-M8-08 part C2) needs its rank.
      const tech = TECHNIQUES[o.technique!];
      const sk = r.s.entities.comps.skills[r.me]!;
      if (tech && (sk.points[tech.skill] ?? 0) < 30) {
        sk.points[tech.skill] = 30;
        awaken(r.s, r.me, tech.skill);
      }
      learnTechnique(r.s, r.me, o.technique!);
      assign(r.s, r.me, 1, o.technique!);
      if (tech?.requires?.off === 'instrument')
        r.s.entities.comps.inventory[r.me]!.equipment.off = { item: 'item.flute_reed', qty: 1 };
      const pools = r.s.entities.comps.pools[r.me]!;
      const back = o.at ? standAt(r.s, r.me, o.at) : () => {};
      if (o.weather) r.s.weatherOverride = o.weather[0]!;
      if (o.phases) waitFor(r, o.phases);
      // Each cast once the last has cooled down, on a full pool.
      for (let i = 0; i < (o.count ?? 1); i++) {
        pools.foc = pools.focMax;
        pools.sta = pools.staMax;
        r.run(2, { type: 'technique', slot: 1, phase: 'press', aim: null });
        r.run(Math.max(100, (tech?.cooldown ?? 0) + 10));
      }
      back();
    } else if (o.kind === 'reach') {
      // Touch the door, then come through it into the room, as the Trials code watches for.
      const at = r.s.entities.comps.pos[r.me]!;
      const door = spawnFixture(
        r.s,
        o.from,
        Math.floor(at.x / SUBPX / 16),
        Math.floor((at.y / SUBPX - 1) / 16),
      );
      // The request system alone: a full step would take the portal, which has nowhere to lead here.
      r.s.events.list.length = 0;
      r.s.tick++;
      requestsSystem(r.s);
      emit(r.s.events, { type: 'roomChanged', who: r.me, from: 'room.outside', to: o.room });
      requestsSystem(r.s);
      destroy(r.s.entities, door);
    } else if (o.kind === 'explore') {
      emit(r.s.events, { type: 'revealed', who: r.me, blocks: o.blocks });
      inLand(r.s, o.land, () => requestsSystem(r.s));
    } else if (o.kind === 'flag') {
      journal(r).flags.push(o.flag);
      r.run(2);
    } else if (o.kind === 'sell') {
      emit(r.s.events, {
        type: 'sold',
        who: r.me,
        item: 'item.oak_plank',
        qty: o.count,
        coin: 1,
        haggled: false,
      });
      inLand(r.s, o.land, () => requestsSystem(r.s));
    } else if (o.kind === 'read') {
      for (const kind of o.fixtures.slice(0, o.count)) {
        const id = spawnFixture(r.s, kind, 30, 30);
        r.s.events.list.length = 0;
        emit(r.s.events, { type: 'tabletRead', id, who: r.me });
        requestsSystem(r.s);
      }
    } else if (o.kind === 'carry') {
      const rect = placeTable()[o.place]!.spot!.rect;
      const ticksPerMin = 1800;
      const before = r.s.worldTick;
      const home = { ...r.s.entities.comps.pos[r.me]! };
      for (let t = 0; t < 48 * ticksPerMin; t += ticksPerMin)
        if (!o.phases || o.phases.includes(dayPhase(t))) {
          r.s.worldTick = t;
          break;
        }
      r.s.entities.comps.pos[r.me] = {
        x: (rect.x * 16 + 8) * SUBPX,
        y: (rect.y * 16 + 8) * SUBPX,
      };
      r.s.events.list.length = 0;
      const region = r.s.region;
      r.s.region = indexedRegion('place', o.place)!;
      if (o.unseen) {
        // Someone on the step looking the avatar's way: nothing is left while they look.
        const p = r.s.entities.comps.pos[r.me]!;
        const who = spawnNpc(r.s, 'npc.guard', 0, 0);
        r.s.entities.comps.pos[who] = { x: p.x, y: p.y - 32 * SUBPX };
        const inv = r.s.entities.comps.inventory[r.me]!;
        const had = countItem(inv, o.item);
        requestsSystem(r.s);
        expect(countItem(inv, o.item), 'kept while watched').toBe(had);
        destroy(r.s.entities, who);
      }
      requestsSystem(r.s);
      if (region === undefined) delete r.s.region;
      else r.s.region = region;
      r.s.worldTick = before;
      r.s.entities.comps.pos[r.me] = home;
    } else if (o.kind === 'use') {
      const before = r.s.worldTick;
      const weather = r.s.weatherOverride;
      for (let t = 0; t < 48 * 1800; t += 1800)
        if (!o.phases || o.phases.includes(dayPhase(t))) {
          r.s.worldTick = t;
          break;
        }
      r.s.weatherOverride = o.weather?.[0] ?? 'clear';
      const inv = r.s.entities.comps.inventory[r.me]!;
      if (o.takes && countItem(inv, o.takes) < o.count)
        give(r.s, r.me, o.takes, o.count - countItem(inv, o.takes), 'start');
      const had = o.takes ? countItem(inv, o.takes) : 0;
      for (let i = 0; i < o.count; i++) {
        const id = spawnFixture(r.s, o.fixture, 30 + i * 2, 30);
        // Twice at the same spot counts once, and spends once.
        for (let k = 0; k < 2; k++) {
          r.s.events.list.length = 0;
          emit(r.s.events, { type: 'fixtureUsed', id, who: r.me, kind: o.fixture });
          requestsSystem(r.s);
        }
      }
      if (o.takes) expect(countItem(inv, o.takes)).toBe(had - o.count);
      r.s.worldTick = before;
      if (weather === undefined) delete r.s.weatherOverride;
      else r.s.weatherOverride = weather;
    } else if (o.kind === 'duel') {
      const back = o.at ? standAt(r.s, r.me, o.at) : () => {};
      const before = r.s.worldTick;
      if (o.phases)
        for (let t = 0; t < 48 * 1800; t += 1800)
          if (o.phases.includes(dayPhase(t))) {
            r.s.worldTick = t;
            break;
          }
      const send = (...evs: SimEvent[]): void => {
        for (const e of evs) {
          r.s.events.list.length = 0;
          r.s.tick++;
          emit(r.s.events, e);
          requestsSystem(r.s);
        }
      };
      // One lost, then one drawn: neither counts.
      const active = state(r, id);
      for (const result of ['traveler', 'draw'] as const)
        send({ type: 'duelStarted', slot: 7 }, { type: 'duelEnded', slot: 7, result });
      expect(state(r, id)).toBe(active);
      for (let i = 0; i < o.count; i++)
        send({ type: 'duelStarted', slot: 7 }, { type: 'duelEnded', slot: 7, result: 'player' });
      r.s.worldTick = before;
      back();
    } else if (o.kind === 'sledRun') {
      const run = o.run ?? 'short_drop';
      if (o.withinTicks !== undefined) {
        emit(r.s.events, {
          type: 'sledRun',
          who: r.me,
          run,
          ticks: o.withinTicks + 1,
          best: false,
        });
        requestsSystem(r.s);
        expect(state(r, id), 'too slow').toBe('active');
      }
      for (let i = 0; i < o.count; i++) {
        r.s.events.list.length = 0;
        emit(r.s.events, {
          type: 'sledRun',
          who: r.me,
          run,
          ticks: o.withinTicks ?? 400,
          best: true,
        });
        requestsSystem(r.s);
      }
    } else throw new Error(`unhandled step ${o.kind}`);
  }
}

/** Takes a request through its giver's work menu, plays one way, and turns it in. Checks the payout. */
/** Makes a request's requirements hold (skills awake, Renown earned), for tests that play the job itself. */
export function meet(r: Rig, requires: readonly Cond[] | undefined): void {
  for (const c of requires ?? []) {
    if ('awake' in c) awaken(r.s, r.me, c.awake);
    else if ('renown' in c) addRenown(r.s, r.me, c.renown.region, c.renown.atLeast);
    else if ('request' in c && c.is === 'done')
      journal(r).requests[c.request] ??= {
        state: 'done',
        solution: null,
        prog: {},
        progress: 0,
      };
  }
}

export function playRequest(r: Rig, a: AuthoredRequest, wayId: string): void {
  const id = `request.${a.key}`;
  meet(r, a.requires);
  r.front(a.giver);
  r.tick(say(a.giver, `${a.key}_ask`, 0));
  expect(state(r, id)).toBe('active');
  playWay(r, a, wayId);
  expect(state(r, id), 'ready after the work').toBe('ready');
  expect(journal(r).requests[id]?.solution).toBe(wayId);
  r.front(a.giver);
  const coin0 = r.s.entities.comps.avatar[r.me]!.coin;
  const region = requestTable()[id]!.region;
  const renown0 = renownIn(r.s, r.me, region);
  let node = startNode(r.s, r.me, a.giver);
  // A friendship deed the giver has noticed is told first, once; the report follows on the next talk.
  while (/^deed_/.test(node as string)) {
    r.tick(say(a.giver, node as string, -1));
    node = startNode(r.s, r.me, a.giver);
  }
  expect(node, `${a.giver} takes it in`).toBe(`${a.key}_report`);
  r.tick(say(a.giver, node as string, -1));
  expect(state(r, id)).toBe('done');
  expect(r.s.entities.comps.avatar[r.me]!.coin).toBe(coin0 + a.reward.coin);
  expect(renownIn(r.s, r.me, region)).toBeGreaterThanOrEqual(renown0 + a.reward.renown);
  for (const it of a.reward.items ?? [])
    expect(countItem(r.s.entities.comps.inventory[r.me]!, it.item)).toBeGreaterThanOrEqual(it.qty);
}
