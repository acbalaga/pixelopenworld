import { describe, expect, it } from 'vitest';
import { SONG_BY_ID } from '../../src/content/festivals/songs';
import { ITEMS } from '../../src/content/items';
import { registeredRegions, requestTable } from '../../src/content/registry';
import { REQUEST_STRINGS as T } from '../../src/content/strings/requests';
import type { RequestDef } from '../../src/content/requests/types';
import { FIXTURES } from '../../src/content/world/fixtures';
import { validateSave } from '../../src/save/integrity';
import { countItem, give, removeItem, spawnPickup } from '../../src/sim/items';
import { destroy } from '../../src/sim/kernel/entities';
import { emit } from '../../src/sim/kernel/events';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { objectiveText, requestLog, waitText } from '../../src/sim/requestLog';
import { deserializeState, serializeState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { dungeonSystem } from '../../src/sim/systems/dungeon';
import {
  dropRequest,
  missingGiven,
  onTalk,
  requestsSystem,
  startRequest,
  turnIn,
} from '../../src/sim/systems/requests';
import { offerTrial } from '../../src/sim/skills';
import { dayPhase } from '../../src/sim/time';
import { journal, playSong, rig, standAt, state, type Rig } from '../support/requestPlay';
import { plainFor } from '../support/saves';

/** The faults the quest audit of 2026-12-29 found, each held here (POW-M9-30). */
const def = (key: string): RequestDef => requestTable()[`request.${key}`]!;
/** Takes a request whatever it waits on, as a save far along would hold it. */
function take(r: Rig, key: string): RequestDef {
  const d = def(key);
  const needs = d.requires;
  d.requires = [];
  expect(startRequest(r.s, r.me, d), key).toBe(true);
  if (needs) d.requires = needs;
  else delete d.requires;
  return d;
}
const giver = (key: string): string => (def(key).giver as { npc: string }).npc;
const bag = (r: Rig) => r.s.entities.comps.inventory[r.me]!;
/** What a save says of requests and goods. Nothing here is ever flagged. */
const flagged = (r: Rig): string[] =>
  validateSave(plainFor(r.s))
    .reasons.filter((x) => /REQUEST|ITEM|TRIAL|FLAG/.test(x.code))
    .map((x) => `${x.code} ${x.detail ?? ''}`);
const setPhase = (s: SimState, phase: string): void => {
  while (dayPhase(s.worldTick) !== phase) s.worldTick += 1800;
};

describe('what a job hands over', () => {
  // Worth nothing to anyone else. Silk, lamp oil and an antidote are ordinary goods, to be had anywhere.
  const given = Object.values(requestTable()).filter((d) =>
    d.give?.some((g) => ITEMS[g.item]!.value === 0),
  );

  it('is kept, so it cannot be dropped, in every region', () => {
    expect(registeredRegions().length).toBeGreaterThan(7);
    expect(given.length).toBeGreaterThan(20);
    for (const d of given)
      for (const g of d.give!) expect(ITEMS[g.item]!.kept, `${d.id} ${g.item}`).toBe(true);
    expect(ITEMS['item.wren_page']!.kept).toBe(true);
  });

  it('is given back by whoever gave it when an older save has lost it, once, and nothing is flagged', () => {
    for (const d of given) {
      const key = d.id.slice('request.'.length);
      const r = rig(giver(key));
      take(r, key);
      for (const g of d.give!) {
        const had = countItem(bag(r), g.item);
        expect(had, key).toBe(g.qty);
        removeItem(bag(r), g.item, 1);
        // Before the talk it can be neither finished nor given up.
        expect(missingGiven(r.s, r.me, d.id), key).toBe(g.item);
        const sent = { ...journal(r).requests[d.id]!.prog };
        onTalk(r.s, r.me, giver(key));
        if (journal(r).requests[d.id]!.state === 'active' && sent) {
          expect(countItem(bag(r), g.item), `${key} after the talk`).toBe(had);
          onTalk(r.s, r.me, giver(key));
          expect(countItem(bag(r), g.item), `${key} after another`).toBe(had);
        }
      }
      expect(flagged(r), key).toEqual([]);
      expect(dropRequest(r.s, r.me, d.id), `${key} given up`).toBe(true);
      expect(flagged(r), `${key} given up`).toEqual([]);
    }
  });

  it('does not come back while it lies in the chest or on the ground', () => {
    const d = given.find((x) => x.give![0]!.qty === 1)!;
    const key = d.id.slice('request.'.length);
    const { item } = d.give![0]!;
    const r = rig(giver(key));
    take(r, key);
    removeItem(bag(r), item, 1);
    const chest = r.s.entities.comps.storage[r.me]!;
    chest.slots[0] = { item, qty: 1 };
    onTalk(r.s, r.me, giver(key));
    expect(countItem(bag(r), item)).toBe(0);
    chest.slots[0] = null;
    const lying = spawnPickup(r.s, item, 1, 400, 400);
    onTalk(r.s, r.me, giver(key));
    expect(countItem(bag(r), item)).toBe(0);
    destroy(r.s.entities, lying);
    onTalk(r.s, r.me, giver(key));
    expect(countItem(bag(r), item)).toBe(1);
  });

  it('counts what was used: a half-done one gets back only what it still needs', () => {
    const d = given.find(
      (x) =>
        x.solutions[0]!.steps.length === 1 &&
        x.solutions[0]!.steps[0]!.kind === 'use' &&
        x.give![0]!.qty >= 4,
    )!;
    const key = d.id.slice('request.'.length);
    const r = rig(giver(key));
    take(r, key);
    const g = d.give![0]!;
    const prog = journal(r).requests[d.id]!.prog[d.solutions[0]!.id]!;
    // Two are set and one is lost.
    prog.p = { n: 2, t0: 1, crops: ['1,1', '2,2'] };
    removeItem(bag(r), g.item, 3);
    onTalk(r.s, r.me, giver(key));
    expect(countItem(bag(r), g.item)).toBe(g.qty - 2);
    expect(flagged(r)).toEqual([]);
  });

  it("gives Wren's pages back too, though they were found and not handed over", () => {
    const r = rig('npc.scholar');
    take(r, 'pages_wrecks');
    give(r.s, r.me, 'item.wren_page', 1, 'chest');
    removeItem(bag(r), 'item.wren_page', 1);
    onTalk(r.s, r.me, 'npc.scholar');
    expect(countItem(bag(r), 'item.wren_page')).toBe(1);
    onTalk(r.s, r.me, 'npc.scholar');
    expect(countItem(bag(r), 'item.wren_page')).toBe(1);
  });

  it('includes the silk for the run, also for someone who took the job before it did', () => {
    const r = rig('npc.osric');
    take(r, 'silk_brine');
    expect(countItem(bag(r), 'item.silk_cloth')).toBe(4);
    // As a save from before: the job is under way and nothing was handed over.
    const old = rig('npc.osric');
    take(old, 'silk_brine');
    removeItem(bag(old), 'item.silk_cloth', 4);
    delete old.s.ledger.itemsMade.request!['item.silk_cloth'];
    expect(flagged(old)).toEqual([]);
    onTalk(old.s, old.me, 'npc.osric');
    expect(countItem(bag(old), 'item.silk_cloth')).toBe(4);
    onTalk(old.s, old.me, 'npc.osric');
    expect(countItem(bag(old), 'item.silk_cloth')).toBe(4);
    expect(flagged(old)).toEqual([]);
    old.front('npc.ottilie');
    onTalk(old.s, old.me, 'npc.ottilie');
    expect(state(old, 'request.silk_brine')).toBe('ready');
    turnIn(old.s, old.me, 'request.silk_brine');
    expect(flagged(old)).toEqual([]);
    // Someone who finished it long ago without the four is not flagged either.
    delete old.s.ledger.itemsMade.request!['item.silk_cloth'];
    expect(flagged(old)).toEqual([]);
  });

  it('includes the water that comes up where the well is dug, and only one bowl of it', () => {
    const r = rig('npc.oriel');
    const d = take(r, 'well_dig');
    const way = d.solutions[0]!;
    const o = way.steps[0]!;
    if (o.kind !== 'use') throw new Error('not a dig');
    const hole = spawnFixture(r.s, o.fixture, 21, 20);
    r.s.events.list.length = 0;
    const dig = (): void => {
      r.s.events.list.length = 0;
      emit(r.s.events, { type: 'fixtureUsed', who: r.me, id: hole, kind: o.fixture } as never);
      requestsSystem(r.s);
    };
    dig();
    expect(journal(r).requests[d.id]!.prog[way.id]!.step).toBe(1);
    expect(countItem(bag(r), 'item.water_bowl')).toBe(1);
    dig();
    expect(countItem(bag(r), 'item.water_bowl')).toBe(1);
    expect(flagged(r)).toEqual([]);
    expect(dropRequest(r.s, r.me, d.id)).toBe(true);
    expect(countItem(bag(r), 'item.water_bowl')).toBe(0);
    // Dug before the bowl was handed over: Oriel's own cup does it.
    const old = rig('npc.oriel');
    take(old, 'well_dig');
    journal(old).requests[d.id]!.prog[way.id]!.step = 1;
    onTalk(old.s, old.me, 'npc.oriel');
    expect(state(old, d.id)).toBe('ready');
    expect(flagged(old)).toEqual([]);
  });

  it('survives a save and a load half way', () => {
    const r = rig('npc.osric');
    take(r, 'silk_brine');
    const again = deserializeState(serializeState(r.s));
    onTalk(again, r.me, 'npc.osric');
    expect(countItem(again.entities.comps.inventory[r.me]!, 'item.silk_cloth')).toBe(4);
  });
});

describe('what a person takes', () => {
  it('is a piece of the quality they asked for, never the plain one beside it', () => {
    const r = rig('npc.hob');
    take(r, 'ww_range_bow');
    give(r.s, r.me, 'item.bow_long', 1, 'craft');
    give(r.s, r.me, 'item.bow_long', 1, 'craft', { q: 1 });
    onTalk(r.s, r.me, 'npc.hob');
    expect(state(r, 'request.ww_range_bow')).toBe('ready');
    expect(
      bag(r)
        .slots.filter((x) => x?.item === 'item.bow_long')
        .map((x) => x!.q ?? 0),
    ).toEqual([0]);
  });

  it('goes first to whoever wants the better one', () => {
    const r = rig('npc.hob');
    take(r, 'ww_range_bow');
    take(r, 'yew_bow');
    give(r.s, r.me, 'item.bow_long', 1, 'craft', { q: 2 });
    onTalk(r.s, r.me, 'npc.hob');
    expect(state(r, 'request.yew_bow')).toBe('ready');
    expect(state(r, 'request.ww_range_bow')).toBe('active');
  });

  it('leaves a whole order whole: three stews feed the watch, a fourth is the test', () => {
    const stews = (n: number): Rig => {
      const r = rig('npc.cook');
      take(r, 'watch_supper');
      offerTrial(r.s, r.me, 'trial.cooking.15');
      give(r.s, r.me, 'item.hearty_stew', n, 'cook', { q: 1 });
      onTalk(r.s, r.me, 'npc.cook');
      return r;
    };
    const three = stews(3);
    expect(state(three, 'request.watch_supper')).toBe('ready');
    expect(countItem(bag(three), 'item.hearty_stew')).toBe(0);
    const four = stews(4);
    expect(state(four, 'request.watch_supper')).toBe('ready');
    expect(countItem(bag(four), 'item.hearty_stew')).toBe(0);
    const two = stews(2);
    expect(state(two, 'request.watch_supper')).toBe('active');
    expect(countItem(bag(two), 'item.hearty_stew')).toBe(1);
  });
});

describe('songs asked for', () => {
  it('are played, at the place and the hour, and standing there is not enough', () => {
    for (const [key, place, song] of [
      ['sr_pier_song', 'piers.long_pier', 'song.keepers_shanty'],
      ['iv_shift_song', 'anvilrest.inn', 'song.hearth'],
    ] as const) {
      const id = `request.${key}`;
      const fresh = (): Rig => {
        const r = rig(giver(key));
        take(r, key);
        r.s.entities.comps.skills[r.me]!.points['skill.performance'] = 30;
        standAt(r.s, r.me, place);
        return r;
      };
      const idle = fresh();
      setPhase(idle.s, 'dusk');
      for (let i = 0; i < 60; i++) {
        idle.s.worldTick++;
        dungeonSystem(idle.s);
        requestsSystem(idle.s);
      }
      expect(state(idle, id), `${key} standing`).toBe('active');
      const day = fresh();
      setPhase(day.s, 'day');
      playSong(day, song);
      expect(state(day, id), `${key} by day`).toBe('active');
      const dusk = fresh();
      setPhase(dusk.s, 'dusk');
      playSong(dusk, song);
      expect(state(dusk, id), `${key} at dusk`).toBe('ready');
      turnIn(dusk.s, dusk.me, id);
      expect(
        flagged(dusk).filter((x) => x.startsWith('REQUEST')),
        key,
      ).toEqual([]);
    }
    const wrong = rig(giver('sr_pier_song'));
    take(wrong, 'sr_pier_song');
    standAt(wrong.s, wrong.me, 'piers.long_pier');
    setPhase(wrong.s, 'dusk');
    playSong(wrong, 'song.road');
    expect(state(wrong, 'request.sr_pier_song')).toBe('active');
  });

  it('leave a save that finished one by standing there as it was', () => {
    for (const key of ['sr_pier_song', 'iv_shift_song']) {
      const id = `request.${key}`;
      const r = rig(giver(key));
      const d = take(r, key);
      const flag = Object.values(FIXTURES).find((f) =>
        f.kind.endsWith(key === 'sr_pier_song' ? 'req_pier_song' : 'req_inn_song'),
      )!.secret!.flag;
      journal(r).flags.push(flag, `${flag}.dusk`);
      const way = d.solutions[0]!.id;
      Object.assign(journal(r).requests[id]!, {
        state: 'ready',
        solution: way,
        progress: 1,
        prog: { [way]: { step: 1, p: { n: 0, t0: 0 } } },
      });
      expect(flagged(r), key).toEqual([]);
      turnIn(r.s, r.me, id);
      expect(flagged(r), key).toEqual([]);
    }
  });

  it('name the song and what it takes', () => {
    const text = objectiveText(def('sr_pier_song').solutions[0]!.steps[0]!);
    expect(text).toContain("Keepers' Shanty");
    expect(text).toContain(`Performance ${SONG_BY_ID['song.keepers_shanty']!.points}`);
    expect(objectiveText(def('iv_shift_song').solutions[0]!.steps[0]!)).toMatch(
      /^Play a song, at dusk/,
    );
  });
});

describe('a room to reach', () => {
  const visits = Object.values(requestTable()).flatMap((d) =>
    d.solutions.flatMap((s) =>
      s.steps.flatMap((o, i) => (o.kind === 'reach' ? [{ d, s, o, i }] : [])),
    ),
  );

  it('counts whichever door it is entered by, and at any pace', () => {
    expect(visits.length).toBeGreaterThan(8);
    for (const { d, s, o, i } of visits) {
      expect(o.anyDoor, d.id).toBe(true);
      const r = rig('npc.reeve');
      take(r, d.id.slice('request.'.length));
      const pr = journal(r).requests[d.id]!.prog[s.id]!;
      pr.step = i;
      r.s.events.list.length = 0;
      emit(r.s.events, {
        type: 'roomChanged',
        who: r.me,
        from: 'room.elsewhere',
        to: 'room.other',
      });
      requestsSystem(r.s);
      expect(pr.step, d.id).toBe(i);
      emit(r.s.events, { type: 'roomChanged', who: r.me, from: 'room.elsewhere', to: o.room });
      requestsSystem(r.s);
      expect(pr.step, d.id).toBe(i + 1);
    }
  });
});

describe('a rank a place wants', () => {
  /** Stands at a thing a request sent them to, and runs the dungeon rules for a while. */
  function at(key: string, kind: string, points: Record<string, number>, watcher = false): Rig {
    const r = rig(giver(key));
    r.front('npc.brin');
    take(r, key);
    const d = def(key);
    const flag = FIXTURES[kind]!.secret!.flag;
    for (const s of d.solutions)
      journal(r).requests[d.id]!.prog[s.id]!.step = s.steps.findIndex(
        (o) => o.kind === 'flag' && o.flag === flag,
      );
    Object.assign(r.s.entities.comps.skills[r.me]!.points, points);
    spawnFixture(r.s, kind, 40, 40);
    r.s.entities.comps.pos[r.me] = { x: (40 * 16 + 8) * SUBPX, y: (40 * 16 + 14) * SUBPX };
    if (watcher) spawnNpc(r.s, 'npc.brin', 40, 38);
    setPhase(r.s, 'night');
    return r;
  }
  const heard = (r: Rig, ticks: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < ticks; i++) {
      r.s.events.list.length = 0;
      r.s.worldTick++;
      dungeonSystem(r.s);
      requestsSystem(r.s);
      for (const e of r.s.events.list) if (e.type === 'vigilWait') out.push(waitText(e));
    }
    return out;
  };

  it.each([
    ['yew_stave', 'fixture.ww_req_stave', 'skill.logging', 'Logging', 20],
    ['road_end', 'fixture.ww_req_road_end', 'skill.cartography', 'Cartography', 20],
    ['ww_crown_wager', 'fixture.ww_req_crown', 'skill.stealth', 'Stealth', 15],
  ])('%s says it in the log and once where it is wanted', (key, kind, skill, name, n) => {
    const step = def(key)
      .solutions[0]!.steps.map(objectiveText)
      .find((x) => x.includes(`(${name} ${n})`));
    expect(step).toBeDefined();
    const low = at(key, kind, { [skill]: n - 1 });
    expect(heard(low, 90)).toEqual([`This wants ${name} ${n}. Come back when you have it.`]);
    expect(journal(low).flags).not.toContain(FIXTURES[kind]!.secret!.flag);
    const able = at(key, kind, { [skill]: n });
    expect(heard(able, 90)).toEqual([]);
    expect(journal(able).flags).toContain(FIXTURES[kind]!.secret!.flag);
  });

  it('a wager to go unseen is not won in front of someone', () => {
    const r = at('ww_crown_wager', 'fixture.ww_req_crown', { 'skill.stealth': 15 }, true);
    expect(heard(r, 90)).toEqual(['Someone is looking your way. Wait until nobody is.']);
    expect(state(r, 'request.ww_crown_wager')).toBe('active');
    expect(serializeState(r.s)).not.toContain(':told');
  });

  it('a hidden place nobody was sent to says nothing', () => {
    const kind = Object.values(FIXTURES).find(
      (f) => f.secret?.need && !f.secret.still && !f.kind.includes('req'),
    )!.kind;
    const r = rig('npc.reeve');
    spawnFixture(r.s, kind, 20, 20);
    expect(heard(r, 90)).toEqual([]);
  });
});

describe('the words of a job', () => {
  it("the asker's own words are not taken by the name of a way", () => {
    for (const d of Object.values(requestTable())) {
      const ask = T[d.askKey];
      expect(ask, d.id).toBeTruthy();
      for (const s of d.solutions) {
        expect(T[s.labelKey], `${d.id} ${s.id}`).toBeTruthy();
        expect(s.labelKey, d.id).not.toBe(d.askKey);
      }
      if (d.solutions.length === 1) expect(ask, d.id).not.toBe(T[d.solutions[0]!.labelKey]);
    }
  });

  it('say an hour once, count one thing as one, and name the weapon that counts', () => {
    for (const d of Object.values(requestTable()))
      for (const s of d.solutions)
        for (const o of s.steps) {
          const text = objectiveText(o);
          expect(text, d.id).not.toMatch(/(at dusk|at night|at dawn|by day|after dark).*\1/);
          expect(text, d.id).not.toMatch(/\b1 times\b/);
          expect(text, d.id).not.toMatch(/Footmans|Peatmans|Oxes|Grouses/);
          if (o.kind === 'defeat' && o.only) expect(text, d.id).toMatch(/, with /);
        }
  });

  it('read well in the log of someone half way', () => {
    const r = rig(giver('sr_pier_song'));
    take(r, 'sr_pier_song');
    expect(JSON.stringify(requestLog(r.s, r.me))).toContain('Play Keepers');
  });
});
