import { describe, expect, it } from 'vitest';
import { TALK } from '../../src/content/balance/chat';
import { CHIPS, REPLIES, TOPIC_CHIPS, type Reply } from '../../src/content/chat/social';
import {
  COMPANY,
  DOING,
  GOOD_AT,
  GREETINGS,
  GUILD_TALK,
  HEADING,
  OWN_TALK,
  PASTIME,
  RUMOR_TALK,
  WRAP_UP,
} from '../../src/content/chat/talks';
import { validateShippedChat } from '../../src/content/chat/validate';
import { VOICES } from '../../src/content/chat/voices';
import { rumorList } from '../../src/content/registry';
import { HAND_TUNED } from '../../src/content/travelers/handTuned';
import { ACTIVITIES, ARCHETYPES, TEMPERS } from '../../src/content/travelers/types';
import { findAvatar } from '../../src/shared/summary';
import { createAvatar } from '../../src/sim/avatar';
import { playerFighting, slotsWithin } from '../../src/sim/chat/common';
import { chatSystem, queueChatCommand, socialSystem } from '../../src/sim/chat/engine';
import { offerWith, openOffer, putOffer, OFFER_MIN } from '../../src/sim/chat/social';
import { hailable } from '../../src/sim/chat/talk';
import { applyVoice } from '../../src/sim/chat/voice';
import { validateCommand } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { crowdOf, travelersSystem } from '../../src/sim/travelers/crowd';
import { travelerViews } from '../../src/sim/travelers/entities';
import { identitiesOf } from '../../src/sim/travelers/generate';

/**
 * Talking to a Traveler: the player says hello, asks, and is answered from what is true of that
 * Traveler. It is session state only, it moves no regard, and a tap is never met with silence.
 */
const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
const EVENING = (MON + 2) * 86_400_000 + 20 * 3_600_000;

function world(seed: number): SimState {
  const s = createDemoState(seed, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  createAvatar(s, px(192 * 16 + 8), px(193 * 16 + 8));
  s.worldTick = 9000;
  s.weatherOverride = 'clear';
  s.clock = { nowMs: EVENING, epochMs: EVENING - 5 * 86_400_000, tzOffsetMin: 0 };
  return s;
}

function run(s: SimState, ticks: number): SimEvent[] {
  const seen: SimEvent[] = [];
  const base = s.clock!.nowMs;
  const start = s.tick;
  for (let i = 0; i < ticks; i++) {
    s.tick++;
    s.worldTick++;
    s.clock = { ...s.clock!, nowMs: base + Math.floor(((s.tick - start) * 1000) / 30) };
    s.events.list.length = 0;
    travelersSystem(s);
    chatSystem(s);
    socialSystem(s);
    seen.push(...s.events.list);
  }
  return seen;
}

type Spoke = Extract<SimEvent, { type: 'travelerSpoke' }>;
const answers = (events: SimEvent[], slot: number): Spoke[] =>
  events.filter(
    (e): e is Spoke =>
      e.type === 'travelerSpoke' && e.slot === slot && /^(reply|talk)\./.test(e.template),
  );

/** Up and about, as `hailable` asks it. */
const awake = (s: SimState, slot: number): boolean =>
  travelerViews(s).some((v) => v.slot === slot && v.mode !== 'afk');

/** A world with the player standing beside a Traveler who is free to talk. */
function beside(seed: number): { s: SimState; slot: number } {
  const s = world(seed);
  run(s, 2400);
  // The nearest who is awake: with every region built, Hearthford's square has fewer in it.
  const slot = slotsWithin(s, 420).find(({ slot: x }) => awake(s, x))!.slot;
  const at = s.entities.comps.pos[crowdOf(s).entOf[slot]!]!;
  s.entities.comps.pos[findAvatar(s)!] = { x: at.x + px(20), y: at.y };
  return { s, slot };
}

/** Holds a whole conversation, taking the chip `pick` chooses, and returns its lines. */
function converse(s: SimState, slot: number, pick: (chips: string[]) => string): Spoke[] {
  const lines: Spoke[] = [];
  queueChatCommand(s, { type: 'hail', slot });
  for (let n = 0; n < 20; n++) {
    const got = answers(run(s, 200), slot);
    lines.push(...got);
    const chips = got.filter((l) => l.chips.length > 0).at(-1)?.chips;
    if (!chips) break;
    queueChatCommand(s, { type: 'chip', slot, chip: pick(chips.map((c) => c.id)) });
  }
  return lines;
}

describe('the lines of a talk', () => {
  it('pass the validator with everything else that is said', () => {
    expect(validateShippedChat()).toEqual([]);
  });

  const lists: Record<string, readonly Reply[]> = {
    ...Object.fromEntries(Object.entries(GREETINGS).map(([k, v]) => [`greet.${k}`, v])),
    ...Object.fromEntries(Object.entries(DOING).map(([k, v]) => [`doing.${k}`, v])),
    ...Object.fromEntries(Object.entries(HEADING).map(([k, v]) => [`where.${k}`, v])),
    ...Object.fromEntries(Object.entries(COMPANY).map(([k, v]) => [`ties.${k}`, v])),
    ...Object.fromEntries(Object.entries(RUMOR_TALK).map(([k, v]) => [`rumor.${k}`, v])),
    ...Object.fromEntries(Object.entries(PASTIME).map(([k, v]) => [`self.${k}`, v])),
    goodat: GOOD_AT,
    crew: GUILD_TALK,
    bye: WRAP_UP,
  };

  it('have something every temper can say, in every list', () => {
    for (const [name, list] of Object.entries(lists))
      for (const temper of TEMPERS)
        expect(
          list.some((r) => (!r.temper || r.temper === temper) && !r.archetype),
          `${name} for ${temper}`,
        ).toBe(true);
    for (const a of ACTIVITIES) expect(DOING[a].length, a).toBeGreaterThan(0);
    for (const a of ARCHETYPES) expect(PASTIME[a].length, a).toBeGreaterThanOrEqual(3);
  });

  it('never set the reserved Traveler up with lines of her own, and name only real handles', () => {
    expect(OWN_TALK['mira_']).toBeUndefined();
    for (const h of Object.keys(OWN_TALK))
      expect(
        HAND_TUNED.some((t) => t.handle === h),
        h,
      ).toBe(true);
    expect(Object.keys(OWN_TALK)).toHaveLength(HAND_TUNED.length - 1);
  });

  it('answer with chips that exist when they ask something, and every topic has a plain fallback', () => {
    const all = [
      ...Object.values(lists).flat(),
      ...Object.values(OWN_TALK).flatMap((o) => o.hello ?? []),
    ];
    for (const r of [...all, ...Object.values(REPLIES).flat()])
      for (const id of r.asks ?? []) {
        expect(CHIPS[id]?.kind, `${r.text}: ${id}`).toBe('reply');
        expect(REPLIES[id]?.length, id).toBeGreaterThan(0);
      }
    for (const id of TOPIC_CHIPS) {
      expect(CHIPS[id]?.kind, id).toBe('reply');
      for (const r of REPLIES[id]!) expect(r.text.replace('{player}', ''), id).not.toMatch(/[{}]/);
    }
  });
});

describe('the player says hello', () => {
  it('is a valid command, and a bad one is dropped', () => {
    expect(validateCommand({ type: 'hail', slot: 5 }).ok).toBe(true);
    expect(validateCommand({ type: 'hail', slot: -1 }).ok).toBe(false);
    expect(validateCommand({ type: 'hail', slot: 1.5 }).ok).toBe(false);
  });

  it('is answered within a few seconds, with 2 to 4 things to say and always a way out', () => {
    for (const seed of [3, 5, 7]) {
      const { s, slot } = beside(seed);
      queueChatCommand(s, { type: 'hail', slot });
      const events = run(s, 200);
      const hello = events.find((e) => e.type === 'playerSpoke');
      expect(hello && hello.type === 'playerSpoke' && hello.channel).toBe('local');
      const [first] = answers(events, slot);
      expect(first, `seed ${seed}`).toBeDefined();
      expect(first!.toYou).toBe(true);
      expect(first!.follow).toBe(true);
      expect(first!.chips.length).toBeGreaterThanOrEqual(2);
      expect(first!.chips.length).toBeLessThanOrEqual(4);
      expect(first!.chips.at(-1)!.id).toBe('later');
    }
  });

  it('works only on someone near, online and awake: the player is told otherwise, never ignored', () => {
    const { s, slot } = beside(3);
    const crowd = crowdOf(s);
    const missed = (events: SimEvent[]): string[] =>
      events.flatMap((e) => (e.type === 'chatMissed' ? [e.why] : []));
    expect(hailable(s, Infinity)).toContain(slot);
    // Asleep.
    const ent = crowd.ents.get(crowd.entOf[slot]!)!;
    crowd.doing[slot] = { ...crowd.doing[slot]!, kind: 'afk', eta: 0, left: 900 };
    ent.lastDoing = crowd.doing[slot]!;
    ent.mode = 'afk';
    ent.afkFor = 9999;
    expect(hailable(s, Infinity)).not.toContain(slot);
    queueChatCommand(s, { type: 'hail', slot });
    expect(missed(run(s, 1))).toEqual(['asleep']);
    // Too far.
    s.entities.comps.pos[findAvatar(s)!]!.x += px(TALK.hailPx + 60);
    ent.woke = true;
    queueChatCommand(s, { type: 'hail', slot });
    expect(missed(run(s, 1))).toEqual(['far']);
    // Not online.
    const off = crowd.online.findIndex((o) => o === 0);
    queueChatCommand(s, { type: 'hail', slot: off });
    expect(missed(run(s, 1))).toEqual(['offline']);
  });
});

describe('a conversation', () => {
  it('goes on for the turns their temper has, says nothing twice, and ends with a goodbye', () => {
    for (const seed of [3, 5, 7, 9]) {
      const { s, slot } = beside(seed);
      const t = identitiesOf(seed)[slot]!;
      const lines = converse(s, slot, (c) => c[0]!);
      const answered = lines.filter((l) => l.template.startsWith('reply.'));
      expect(answered.length, t.handle).toBeGreaterThanOrEqual(2);
      expect(answered.length, t.handle).toBeLessThanOrEqual(TALK.turns[t.temper]);
      expect(lines.at(-1)!.template).toBe('talk.bye');
      expect(lines.at(-1)!.chips).toEqual([]);
      const texts = lines.map((l) => l.text.replace(/ (:\w+:|[:;^<x][^ ]*)$/, ''));
      expect(new Set(texts).size, texts.join(' / ')).toBe(texts.length);
      for (const l of lines) {
        expect(l.text).not.toMatch(/[{}–—]/);
        if (l.chips.length > 0) {
          expect(l.chips.length).toBeGreaterThanOrEqual(2);
          expect(l.chips.length).toBeLessThanOrEqual(4);
          expect(new Set(l.chips.map((c) => c.id)).size).toBe(l.chips.length);
        }
      }
    }
  }, 60_000);

  it('can be left at any time: "Catch you later" gets a short goodbye and nothing more', () => {
    const { s, slot } = beside(3);
    const lines = converse(s, slot, () => 'later');
    expect(lines.map((l) => l.template)).toEqual(['talk.hello', 'reply.later']);
    expect(lines.at(-1)!.chips).toEqual([]);
  });

  it('answers from what is true: where they are headed, what they are best at, who they know', () => {
    const { s, slot } = beside(3);
    const crowd = crowdOf(s);
    const ask = (chip: string): Spoke => {
      putOffer(s.chat!, {
        slot,
        category: 'talk',
        chips: [chip, 'later'],
        channel: 'local',
        minute: s.chat!.lastMinute,
      });
      queueChatCommand(s, { type: 'chip', slot, chip });
      return answers(run(s, 200), slot).find((l) => l.template === `reply.${chip}`)!;
    };
    const good = ask('goodat');
    expect(good.slots.skill, good.text).toBeDefined();
    const doing = crowd.doing[slot]!;
    crowd.doing[slot] = { ...doing, kind: 'fight', thing: 'creature.mossling', eta: 0, left: 900 };
    expect(ask('doing').text.toLowerCase()).toContain('mossling');
    s.chat!.talks.delete(slot);
    crowd.doing[slot] = { ...crowd.doing[slot]!, eta: 60, total: 90 };
    expect(ask('where').slots.dest).toBeDefined();
  });

  it('moves no regard and leaves no memory: only what the player does with people counts', () => {
    const { s, slot } = beside(5);
    const life = s.travelers[slot]!;
    const before = { pts: life.regardPts, memory: life.memory.length };
    converse(s, slot, (c) => c[0]!);
    expect(life.regardPts).toBe(before.pts);
    expect(life.memory.length).toBe(before.memory);
  });

  it('tells a rumor once a session and never one that is part of a trail', () => {
    const { s, slot } = beside(3);
    const told: string[] = [];
    for (let n = 0; n < 40; n++) {
      s.chat!.talks.delete(slot);
      putOffer(s.chat!, {
        slot,
        category: 'talk',
        chips: ['rumor', 'later'],
        channel: 'local',
        minute: s.chat!.lastMinute,
      });
      queueChatCommand(s, { type: 'chip', slot, chip: 'rumor' });
      const r = answers(run(s, 70), slot).find((l) => l.template === 'reply.rumor')?.slots.rumor;
      if (r !== undefined) told.push(r);
    }
    expect(told.length).toBeGreaterThan(20);
    expect(new Set(told).size).toBe(told.length);
    const gated = new Set(rumorList().flatMap((r) => (r.gate ? [r.text] : [])));
    expect(gated.size).toBeGreaterThan(0);
    for (const t of told) expect(gated.has(t)).toBe(false);
  }, 60_000);

  it('makes someone who was free to stop and face the player', () => {
    // On seed 3 the nearest Traveler has a seat, and someone seated keeps it.
    const { s, slot } = beside(4);
    const crowd = crowdOf(s);
    crowd.doing[slot] = { ...crowd.doing[slot]!, kind: 'social', eta: 0, left: 900 };
    const ent = crowd.ents.get(crowd.entOf[slot]!)!;
    ent.scene = null;
    ent.mode = 'stand';
    queueChatCommand(s, { type: 'hail', slot });
    run(s, 5);
    // The player stands to their right.
    expect(ent.face).toBe(2);
    const x = travelerViews(s).find((v) => v.slot === slot)!.x;
    run(s, 120);
    expect(travelerViews(s).find((v) => v.slot === slot)!.x).toBe(x);
  });
});

describe('nothing is lost or left hanging', () => {
  it('says so when the Traveler has gone before the player answers', () => {
    const { s, slot } = beside(3);
    queueChatCommand(s, { type: 'hail', slot });
    const chip = answers(run(s, 200), slot)[0]!.chips[0]!.id;
    crowdOf(s).online[slot] = 0;
    queueChatCommand(s, { type: 'chip', slot, chip });
    const events = run(s, 1);
    expect(events.some((e) => e.type === 'chatMissed' && e.why === 'offline')).toBe(true);
    expect(events.some((e) => e.type === 'playerSpoke')).toBe(false);
    expect(offerWith(s.chat!, slot, chip)).toBeUndefined();
  });

  it('keeps an offer through a fight: only quiet minutes run it out, for the sim and the screen alike', () => {
    const { s, slot } = beside(3);
    const offer = (): void =>
      putOffer(s.chat!, {
        slot,
        category: 'greet',
        chips: ['hi', 'how'],
        channel: 'whisper',
        minute: s.chat!.lastMinute,
      });
    offer();
    s.duel = {} as NonNullable<SimState['duel']>;
    expect(playerFighting(s)).toBe(true);
    const chat = s.chat!;
    // The chat step alone: the staged duel has no fighters for the other systems to read.
    const minutes = (n: number): void => {
      for (let i = 0; i < n; i++) {
        crowdOf(s).lastMinute++;
        s.events.list.length = 0;
        chatSystem(s);
      }
    };
    minutes(OFFER_MIN + 10);
    expect(openOffer(s, slot, 'whisper'), 'still open after the fight').toBeDefined();
    delete s.duel;
    chat.offers.clear();
    offer();
    minutes(OFFER_MIN + 10);
    expect(openOffer(s, slot, 'whisper')?.minute ?? -1).not.toBe(
      s.chat!.lastMinute - OFFER_MIN - 10,
    );
  });
});

describe('voices keep the sense of a line', () => {
  const dice = (): number => 0.99;
  it('a question stays a question in every voice', () => {
    for (const v of VOICES)
      expect(applyVoice(v, 'not bad, you?', 'banter', dice).text, v.id).toContain('?');
  });

  it('does not say "there there", starts each sentence with a capital, and spells names right', () => {
    const by = (id: string) => VOICES.find((v) => v.id === id)!;
    expect(applyVoice(by('kind'), 'hello there', 'greet', dice).text).toBe('Hello there.');
    expect(applyVoice(by('formal'), 'busy, but good. i am well', 'banter', dice).text).toBe(
      'Busy, but good. I am well.',
    );
    // A die that always lands on a typo.
    const typo = (): number => 0;
    for (const v of VOICES)
      expect(
        applyVoice(v, 'hi Wrenna', 'greet', typo, ['Wrenna']).text.toLowerCase(),
        v.id,
      ).toContain('wrenna');
  });
});
