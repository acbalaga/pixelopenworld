import { describe, expect, it } from 'vitest';
import { SPOKEN as CROWN } from '../../src/content/regions/crown/people/spoken';
import { SPOKEN as DAWNMEADOW } from '../../src/content/regions/dawnmeadow/people/spoken';
import { SPOKEN as FROSTSPINE } from '../../src/content/regions/frostspine/people/spoken';
import { SPOKEN as GLASS } from '../../src/content/regions/glass_desert/people/spoken';
import { SPOKEN as IRONVALE } from '../../src/content/regions/ironvale/people/spoken';
import { SPOKEN as SALTREACH } from '../../src/content/regions/saltreach/people/spoken';
import { SPOKEN as MIRE } from '../../src/content/regions/sunken_mire/people/spoken';
import { SPOKEN as WHISPERWOOD } from '../../src/content/regions/whisperwood/people/spoken';
import { TALK } from '../../src/content/balance/chat';
import { LIFE } from '../../src/content/chat/talks';
import { LIVING } from '../../src/content/chat/templates/living';
import { BY_TRIGGER } from '../../src/content/chat/templates';
import { TRIGGERS } from '../../src/content/chat/types';
import { PATHS } from '../../src/content/paths';
import {
  dialogueTable,
  friendList,
  npcTable,
  requestTable,
  rumorList,
  rumorsOf,
} from '../../src/content/registry';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { REQUEST_STRINGS } from '../../src/content/strings/requests';
import { createAvatar } from '../../src/sim/avatar';
import { chatSystem } from '../../src/sim/chat/engine';
import { localRumor } from '../../src/sim/chat/common';
import { giverMark } from '../../src/sim/giverMarks';
import { jobsDone, startNode } from '../../src/sim/journal';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { addRenown } from '../../src/sim/renown';
import { createDemoState } from '../../src/sim/state';
import { startRequest, turnIn } from '../../src/sim/systems/requests';
import { travelersSystem } from '../../src/sim/travelers/crowd';
import { journal, rig, say, type Rig } from '../support/requestPlay';

/**
 * Lives and words (POW-M12-25): people answer when a job sends the player to hear them, they and the
 * Travelers notice how the player lives with no job in it, and no two people share their words.
 */
const LANDS = {
  dawnmeadow: DAWNMEADOW,
  whisperwood: WHISPERWOOD,
  saltreach: SALTREACH,
  ironvale: IRONVALE,
  sunken_mire: MIRE,
  frostspine: FROSTSPINE,
  glass_desert: GLASS,
  crown: CROWN,
} as const;
const SPOKEN = Object.values(LANDS).flat();
const REQUESTS = Object.values(requestTable());
const text = (key: string): string => DIALOGUE_STRINGS[key] ?? REQUEST_STRINGS[key] ?? '';

/** Takes a job whatever it asks for first. */
function take(r: Rig, id: string): void {
  const d = requestTable()[id]!;
  const needs = d.requires;
  d.requires = [];
  expect(startRequest(r.s, r.me, d), id).toBe(true);
  if (needs) d.requires = needs;
  else delete d.requires;
}

/** Listens to `npc` until they stop, and returns the nodes they said on the way. */
function listen(r: Rig, npc: string): string[] {
  const heard: string[] = [];
  let at = startNode(r.s, r.me, npc);
  while (at?.startsWith('sp_')) {
    heard.push(at);
    const next = dialogueTable()[npc]!.nodes[at]!.next;
    r.tick(say(npc, at, -1));
    at = next === '@start' ? null : (next ?? null);
  }
  return heard;
}

describe('hearing people out', () => {
  it('gives everyone a job sends the player to something of their own to say about it', () => {
    const missing: string[] = [];
    for (const q of REQUESTS) {
      const giver = 'npc' in q.giver ? q.giver.npc : null;
      for (const s of q.solutions)
        for (const step of s.steps)
          if (step.kind === 'talk' && step.npc !== giver)
            if (!SPOKEN.some((l) => l.npc === step.npc && `request.${l.id}` === q.id))
              missing.push(`${q.id} ${step.npc}`);
    }
    expect(missing).toEqual([]);
  });

  it('names only people, jobs and Paths there are, once each, and no flag twice', () => {
    const seen = new Set<string>();
    for (const l of SPOKEN) {
      const key = `${l.npc} ${l.id}`;
      expect(npcTable()[l.npc], key).toBeDefined();
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
      const raw = JSON.stringify(l.if);
      for (const m of raw.matchAll(/"request":"([^"]+)"/g))
        expect(requestTable()[m[1]!], `${key} ${m[1]}`).toBeDefined();
      for (const m of raw.matchAll(/"pathEarned":"([^"]+)"/g))
        expect(PATHS[m[1]!], `${key} ${m[1]}`).toBeDefined();
      for (const line of l.lines) expect(line, key).not.toMatch(/[–—]/);
    }
  });

  it('is said the once, before anything else, and the talk goes on as it always did', () => {
    const r = rig('npc.gunnhild');
    take(r, 'request.contract_hear');
    expect(startNode(r.s, r.me, 'npc.gunnhild')).toBe('sp_contract_hear_0');
    expect(listen(r, 'npc.gunnhild')).toHaveLength(4);
    expect(journal(r).flags).toContain('sp.gunnhild.contract_hear');
    expect(startNode(r.s, r.me, 'npc.gunnhild')).not.toMatch(/^sp_contract_hear/);
  });
});

describe('every job in the first four lands', () => {
  const four = REQUESTS.filter(
    (q) =>
      ['dawnmeadow', 'whisperwood', 'saltreach', 'ironvale'].includes(q.region) &&
      q.kind === 'authored' &&
      'npc' in q.giver,
  );

  it('can be taken, shows its mark when it is done whatever else is waiting to be said, and is paid', () => {
    expect(four.length).toBeGreaterThan(150);
    for (const q of four) {
      const npc = (q.giver as { npc: string }).npc;
      const r = rig(npc);
      addRenown(r.s, r.me, q.region, 20);
      take(r, q.id);
      journal(r).requests[q.id]!.state = 'ready';
      expect(giverMark(r.s, r.me, npc), q.id).toBe('ready');
      const coin = r.s.entities.comps.avatar[r.me]!.coin;
      expect(turnIn(r.s, r.me, q.id), q.id).toBe(true);
      expect(r.s.entities.comps.avatar[r.me]!.coin - coin, q.id).toBe(q.reward.coin);
    }
  });

  it('asks, answers and thanks in words no other job uses', () => {
    const where = new Map<string, string>();
    for (const q of REQUESTS) {
      const slug = q.id.slice('request.'.length);
      for (const part of ['', '_accepted', '_progress', '_report']) {
        const t = text(`dlg.rq.${slug}${part}`);
        if (t.length < 24) continue;
        expect(where.get(t), `${slug}${part}`).toBeUndefined();
        where.set(t, slug);
      }
    }
  });

  it('shares no first word of a title between two Threads', () => {
    const of = new Map<string, string>();
    for (const q of REQUESTS) {
      const t = text(q.titleKey);
      if (!q.thread || !t.includes(': ')) continue;
      const head = t.split(': ')[0]!;
      expect(t.length, t).toBeLessThanOrEqual(24);
      expect(of.get(head) ?? q.thread, t).toBe(q.thread);
      of.set(head, q.thread);
    }
  });
});

describe('what people say', () => {
  it('has no greeting and no quiet moment that two of them share', () => {
    const who = new Map<string, string>();
    const shared: string[] = [];
    const say1 = (line: string, npc: string): void => {
      if (line.length < 24) return;
      const first = line.split(/(?<=[.?!])\s/)[0]!;
      const k = first.length >= 16 ? first : line;
      if ((who.get(k) ?? npc) !== npc) shared.push(`${who.get(k)} ${npc}: ${k}`);
      who.set(k, npc);
    };
    for (const npc of Object.keys(npcTable())) say1(text(`dlg.${npc.slice(4)}.greet`), npc);
    for (const f of friendList())
      for (const e of Object.values(f.events)) for (const l of e) say1(l, f.npc);
    expect(shared).toEqual([]);
  });

  it('notices a life with hardly a job in it', () => {
    const own = SPOKEN.filter((l) => JSON.stringify(l.if).includes('"jobs"'));
    expect(own.length).toBeGreaterThanOrEqual(8);
    const l = own.find((x) => LANDS.dawnmeadow.includes(x))!;
    const r = rig(l.npc);
    // First, to somebody new: nothing here has to be done.
    expect(listen(r, l.npc)).toEqual(['sp_newcomer_0', 'sp_newcomer_1', 'sp_newcomer_2']);
    expect(listen(r, l.npc)).toEqual([]);
    addRenown(r.s, r.me, 'dawnmeadow', 5);
    // Not while one is in hand: nobody is told they take no jobs as they bring one back.
    take(r, 'request.clear_pests');
    expect(listen(r, l.npc)).toEqual([]);
    delete journal(r).requests['request.clear_pests'];
    expect(listen(r, l.npc)).toEqual([`sp_${l.id}_0`]);
  });

  it('counts jobs from people and from a board alike', () => {
    const r = rig('npc.reeve');
    expect(jobsDone(r.s, journal(r))).toBe(0);
    take(r, 'request.contract_hear');
    journal(r).requests['request.contract_hear']!.state = 'done';
    r.s.ledger.requestRewards.n = 4;
    expect(jobsDone(r.s, journal(r))).toBe(5);
  });
});

describe('what Travelers say', () => {
  const T0 = 19_004 * 86_400_000 + 20 * 3_600_000;

  /** Two hours in the square, with this happening to the player every other minute. */
  function seen(make: (me: number, s: ReturnType<typeof createDemoState>) => SimEvent): string[] {
    const s = createDemoState(8, 0, 'slice');
    s.world = { solidAt: (): number => 0 };
    const me = createAvatar(s, px(3000), px(3000), 'Fred');
    s.clock = { nowMs: T0, epochMs: T0 - 5 * 86_400_000, tzOffsetMin: 0 };
    const out: string[] = [];
    for (let m = 0; m < 120; m++) {
      s.tick += 60;
      s.worldTick += 60;
      s.clock = { ...s.clock, nowMs: T0 + m * 60_000 };
      s.events.list.length = 0;
      travelersSystem(s);
      if (m % 2 === 0) s.events.list.push(make(me, s));
      chatSystem(s);
      for (const e of s.events.list)
        if (e.type === 'travelerSpoke' && e.template.startsWith('deed.'))
          out.push(`${e.template}|${e.text}`);
    }
    return out;
  }

  it('has lines for every way of living it names, and says none that nothing can set off', () => {
    for (const t of TRIGGERS.filter((x) => x.startsWith('deed.')))
      expect(BY_TRIGGER.get(t)?.length ?? 0, t).toBeGreaterThanOrEqual(2);
    expect(TRIGGERS).not.toContain('playerDeed');
    expect(new Set(LIVING.map((t) => t.trigger)).size).toBe(9);
  });

  it.each([
    [
      'deed.tamed',
      (who: number): SimEvent => ({ type: 'tamed', who, kind: 'creature.moss_deer', companion: 1 }),
    ],
    ['deed.path', (who: number): SimEvent => ({ type: 'pathEarned', who, path: 'path.duelist' })],
    ['deed.home', (id: number): SimEvent => ({ type: 'houseBought', id, plot: 0 })],
    ['deed.boat', (who: number): SimEvent => ({ type: 'boatBuilt', who, tier: 'skiff' })],
    [
      'deed.song',
      (who: number): SimEvent => ({
        type: 'songPlayed',
        who,
        song: 'song.lullaby',
        pct: 95,
        tip: 0,
      }),
    ],
    ['deed.night', (who: number): SimEvent => ({ type: 'sleptOutdoors', who, wake: null })],
    [
      'deed.catch',
      (id: number): SimEvent => ({
        type: 'fishLanded',
        id,
        item: 'item.fish_river',
        size: 30,
        place: '',
        record: true,
      }),
    ],
    [
      'deed.harvest',
      (who: number): SimEvent => ({ type: 'giantGrew', who, crop: 'crop.pumpkin', square: 0 }),
    ],
  ] as const)('remarks on %s, and never with an empty name', (trigger, make) => {
    const lines = seen((me) => make(me)).filter((l) => l.startsWith(`${trigger}.`));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).not.toMatch(/[{}]|undefined/);
  });

  it('does not remark on another Traveler doing it', () => {
    expect(seen((me) => ({ type: 'boatBuilt', who: me + 9999, tier: 'skiff' }))).toEqual([]);
  });

  it('has a dozen rumors in every land, about one in four wrong, and mostly tells the ones from here', () => {
    for (const land of Object.keys(LANDS)) {
      const list = rumorsOf(land);
      expect(list.length, land).toBeGreaterThanOrEqual(12);
      const wrong = list.filter((r) => !r.true).length / list.length;
      expect(wrong, land).toBeGreaterThan(0.15);
      expect(wrong, land).toBeLessThan(0.35);
      for (const about of ['recipe', 'creature', 'place', 'tip'])
        expect(
          list.some((r) => r.about === about),
          `${land} ${about}`,
        ).toBe(true);
      for (const r of list) expect(r.text, r.id).not.toMatch(/keeper|echo|unwritten|truth|[–—]/i);
    }
    const s = createDemoState(1, 0, 'slice');
    s.region = 'frostspine';
    const pool = rumorList();
    const here = rumorsOf('frostspine');
    const told = Array.from({ length: 1000 }, (_, i) => localRumor(s, pool, i / 1000)!);
    const share = told.filter((r) => here.includes(r)).length / told.length;
    expect(share).toBeGreaterThanOrEqual(TALK.localRumors);
    expect(share).toBeLessThan(0.9);
    expect(localRumor(s, [], 0.5)).toBeUndefined();
  });

  it('answers "What is there to do?" without once naming a thing the player ought to do', () => {
    expect(LIFE.length).toBeGreaterThanOrEqual(12);
    for (const r of LIFE) expect(r.text).not.toMatch(/you (must|should|need to|ought)/i);
  });
});
