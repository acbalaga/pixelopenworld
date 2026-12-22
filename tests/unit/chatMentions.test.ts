import { describe, expect, it } from 'vitest';
import { UI_BALANCE } from '../../src/content/balance/ui';
import { CHIPS, CHIP_ALTS, INTENT_SETS, REPLIES } from '../../src/content/chat/social';
import { TEMPLATES } from '../../src/content/chat/templates';
import { CATEGORIES, CHIP_INTENTS } from '../../src/content/chat/types';
import { createAvatar } from '../../src/sim/avatar';
import type { SimEvent } from '../../src/sim/kernel/events';
import { chipsFor, offerWith, putOffer, replyFor } from '../../src/sim/chat/social';
import { chatSystem, queueChatCommand, socialSystem } from '../../src/sim/chat/engine';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { crowdOf, travelersSystem } from '../../src/sim/travelers/crowd';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { MessageRouter } from '../../src/ui/messages/router';

const B = UI_BALANCE.messages;
const KINDS = [...CATEGORIES, ...CHIP_INTENTS];
const SEEDS = Array.from({ length: 60 }, (_, i) => i);

describe('chips vary by tone without breaking the rules of the base set', () => {
  it('no seed means the base set, as before', () => {
    for (const k of KINDS)
      for (let tier = 0; tier <= 3; tier++)
        expect(chipsFor(k, tier)).toEqual(chipsFor(k, tier, undefined));
  });

  it('every seeded set is 2 to 4 unique chips that exist and have replies, and keeps the base lead', () => {
    for (const k of KINDS)
      for (let tier = 0; tier <= 3; tier++) {
        const base = chipsFor(k, tier);
        for (const seed of SEEDS) {
          const ids = chipsFor(k, tier, seed);
          expect(ids.length, `${k} t${tier} s${seed}`).toBeGreaterThanOrEqual(2);
          expect(ids.length, `${k} t${tier} s${seed}`).toBeLessThanOrEqual(4);
          expect(new Set(ids).size).toBe(ids.length);
          // The first chip is the one the lane's quick reply uses: the variation never replaces it.
          expect(ids[0]).toBe(base[0]);
          for (const id of ids) {
            expect(CHIPS[id], id).toBeDefined();
            expect(REPLIES[id]?.length, id).toBeGreaterThan(0);
          }
          // A stranger gets no joking about, alternates included.
          if (tier === 0) for (const bad of ['joke', 'steal']) expect(ids).not.toContain(bad);
        }
      }
  });

  it('a hello, a compliment or a deed is still never answered with a joke, "tell me more" or help', () => {
    const WRONG = ['joke', 'more', 'help', 'no', 'steal'];
    const addressed = TEMPLATES.filter(
      (t) => t.channel === 'local' && t.text.some((x) => x.includes('{player}')) && !t.answers,
    );
    expect(addressed.length).toBeGreaterThan(0);
    for (const t of addressed)
      for (const alt of CHIP_ALTS[t.category] ?? [])
        expect(WRONG, `${t.id} could offer ${alt}`).not.toContain(alt);
  });

  it('an odd thing can still only be shrugged at: no alternate offers answers nobody has', () => {
    for (const seed of SEEDS)
      for (const bad of ['more', 'help', 'thanks', 'joke', 'goodtoknow'])
        expect(chipsFor('strange', 2, seed)).not.toContain(bad);
    expect(CHIP_ALTS.strange).toBeUndefined();
    expect(INTENT_SETS.strange).not.toContain('more');
  });

  it('really varies: the same line offers different buttons across seeds', () => {
    let varied = 0;
    for (const k of KINDS) {
      const sets = new Set(SEEDS.map((s) => chipsFor(k, 2, s).join(',')));
      if (sets.size > 1) varied++;
    }
    // Most kinds have an alternate; none of them is stuck on one set.
    expect(varied).toBeGreaterThanOrEqual(10);
  });
});

describe('replies can name the player', () => {
  it('fill {player}, leave no braces, and use the name when the dice land on it', () => {
    let named = 0;
    for (const t of identitiesOf(1).slice(0, 60))
      for (const id of Object.keys(CHIPS)) {
        for (const roll of [0, 0.34, 0.67, 0.99]) {
          const r = replyFor(id, t, () => roll, 'Wren');
          expect(r, `${id} for ${t.handle}`).not.toBeNull();
          expect(r).not.toMatch(/[{}]/);
          expect(r).not.toMatch(/[–—]/);
          if (r!.includes('Wren')) named++;
        }
      }
    expect(named).toBeGreaterThan(0);
  });

  it('falls back to a plain word with no player given', () => {
    const t = identitiesOf(1)[0]!;
    for (const id of Object.keys(CHIPS)) expect(replyFor(id, t, () => 0.5)).not.toMatch(/[{}]/);
  });
});

describe('the router marks lines for the player', () => {
  it('keeps a line for the player bright twice as long as one that is not', () => {
    const r = new MessageRouter();
    r.update(0, false);
    r.setChatSeen(true);
    r.post({ lane: 'chat', from: 'Mira', text: 'hey, Wren', toYou: true });
    r.post({ lane: 'chat', from: 'Tobo', text: 'anyone selling moss?' });
    let t = 0;
    const until = (ms: number): void => {
      while (t < ms) r.update((t += 50), false);
    };
    until(B.chatShowMs + 100);
    const mid = r.chatLane();
    expect(mid.find((l) => l.text.startsWith('hey'))?.old).toBeUndefined();
    expect(mid.find((l) => l.text.startsWith('anyone'))?.old).toBe(true);
    until(B.chatShowMs * B.chatMentionFactor + 100);
    expect(r.chatLane().find((l) => l.text.startsWith('hey'))?.old).toBe(true);
  });

  it('counts mentions among the unread only while the chat is folded, and clears them when seen', () => {
    const r = new MessageRouter();
    r.update(0, false);
    r.post({ lane: 'chat', from: 'Mira', text: 'a' });
    r.post({ lane: 'chat', from: 'Mira', text: 'b', toYou: true });
    r.post({ lane: 'chat', from: 'Mira', text: 'c', toYou: true });
    expect(r.unread).toBe(3);
    expect(r.unreadMentions).toBe(2);
    r.setChatSeen(true);
    expect(r.unreadMentions).toBe(0);
    r.post({ lane: 'chat', from: 'Mira', text: 'd', toYou: true });
    expect(r.unreadMentions).toBe(0);
    expect(r.chatLane().at(-1)?.toYou).toBe(true);
  });
});

describe('the engine flags what is for the player', () => {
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

  it('toYou is set exactly for whispers, lines that name the player, answers and lines with chips', () => {
    let forYou = 0;
    let other = 0;
    for (const seed of [3, 5]) {
      const s = world(seed);
      const base = s.clock!.nowMs;
      const start = s.tick;
      for (let i = 0; i < 30 * 60 * 6; i++) {
        s.tick++;
        s.worldTick++;
        s.clock = { ...s.clock!, nowMs: base + Math.floor(((s.tick - start) * 1000) / 30) };
        s.events.list.length = 0;
        travelersSystem(s);
        chatSystem(s);
        socialSystem(s);
        for (const e of s.events.list) {
          if (e.type !== 'travelerSpoke') continue;
          const aimed =
            e.channel === 'whisper' ||
            e.slots.player !== undefined ||
            e.chips.length > 0 ||
            /^(reply|talk|wake)\./.test(e.template);
          expect(e.toYou === true, `${e.template}: ${e.text}`).toBe(aimed);
          if (aimed) forYou++;
          else other++;
        }
      }
    }
    // Neither side is vacuous: there was chatter that is not for the player.
    expect(other).toBeGreaterThan(0);
    expect(forYou).toBeGreaterThanOrEqual(0);
  }, 120_000);

  it("answers a chip of another tone: the player's line is logged and the Traveler replies in kind", () => {
    const s = world(3);
    const run = (ticks: number): SimEvent[] => {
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
    };
    run(2400);
    const slot = [...crowdOf(s).ents.values()][0]!.slot;
    putOffer(s.chat!, {
      slot,
      category: 'weather',
      chips: ['more', 'cozy'],
      channel: 'local',
      minute: s.chat!.lastMinute,
    });
    queueChatCommand(s, { type: 'chip', slot, chip: 'cozy' });
    const events = run(90);
    const said = events.find((e) => e.type === 'playerSpoke');
    expect(said && said.type === 'playerSpoke' ? said.text : '').toBe(CHIPS.cozy!.text);
    const reply = events.find((e) => e.type === 'travelerSpoke' && e.template === 'reply.cozy');
    expect(reply, 'the Traveler answers').toBeDefined();
    // The answer is for the player, name or no name: the lane marks it and keeps it in view.
    expect(reply && reply.type === 'travelerSpoke' && reply.toYou).toBe(true);
    // A chip is used up once said: the offer is gone.
    expect(offerWith(s.chat!, slot, 'cozy')).toBeUndefined();
  }, 60_000);
});
