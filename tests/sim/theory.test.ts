import { describe, expect, it } from 'vitest';
import { FRAGMENTS } from '../../src/content/lore/fragments';
import { SCRIPT_CHARS } from '../../src/content/lore/glyphs';
import { BOARD, doorKind, EVIDENCE, PLACES, SIGHT_OF, SIGHTS } from '../../src/content/lore/theory';
import { groupOpens, loreFor, loreOf } from '../../src/sim/lore';
import type { Command } from '../../src/sim/kernel/commands';
import { deserializeState, serializeState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { rig, type LoreRig } from '../support/lore';

/** The player's own piles and the doors they open (POW-M10-05). */
const of = (n: number): string[] => FRAGMENTS.filter((f) => f.of === n).map((f) => f.id);
/** What a pile for door `n` could hold at the least, sights first where one is asked for. */
const enough = (n: number): string[] => {
  const e = EVIDENCE[n - 1]!;
  const one = e.one ? [e.one[0]!] : [];
  return [...one, ...of(n).filter((id) => !one.includes(id))].slice(0, e.need);
};

function board(): LoreRig & { send: (c: Command) => string[]; pile: (cards: string[]) => void } {
  const r = rig();
  const send = (c: Command): string[] => {
    const seen: string[] = [];
    for (let i = 0; i < 31; i++) {
      stepWorld(r.s, r.me, { commands: i === 0 ? [c] : [] });
      seen.push(...r.s.events.list.map((e) => e.type));
    }
    return seen;
  };
  const all = [...FRAGMENTS.map((f) => f.id), ...Object.values(SIGHTS)];
  loreFor(r.s).found = all.map((id) => ({ id, day: 1 }));
  return {
    ...r,
    send,
    pile: (cards) => {
      loreFor(r.s).board = [];
      send({ type: 'loreBoard', op: 'new' } as Command);
      for (const card of cards) send({ type: 'loreBoard', op: 'put', group: 0, card } as Command);
    },
  };
}

describe('piles and doors (POW-M10-05)', () => {
  it('has enough written about each of the eight, with pieces to spare', () => {
    expect(EVIDENCE).toHaveLength(PLACES);
    for (let n = 1; n <= PLACES; n++) {
      const sights = Object.values(SIGHT_OF).filter((k) => k === n).length;
      expect(of(n).length + sights, `door ${n}`).toBeGreaterThanOrEqual(EVIDENCE[n - 1]!.need + 2);
      expect(EVIDENCE[n - 1]!.need).toBeLessThanOrEqual(BOARD.cards - BOARD.strangers);
    }
  });

  it('opens each door for a pile that holds enough, and no other', () => {
    const r = board();
    r.points(100);
    for (let n = 1; n <= PLACES; n++) {
      r.pile(enough(n));
      expect(loreOf(r.s).opened, `after ${n}`).toEqual(Array.from({ length: n }, (_, i) => i + 1));
    }
    expect(r.s.entities.comps.journal[r.me]!.flags).toContain('lore.door.8');
  });

  it('opens nothing for one too few, or for two that belong elsewhere', () => {
    const r = board();
    r.points(100);
    loreFor(r.s).opened = [1, 2, 3, 4, 5, 6, 7];
    for (let n = 1; n <= PLACES; n++) {
      const cards = enough(n);
      const other = of((n % PLACES) + 1);
      expect(groupOpens(r.s, r.me, cards, n), `door ${n}`).toBe(true);
      expect(groupOpens(r.s, r.me, cards.slice(1), n), `door ${n}, short`).toBe(false);
      expect(groupOpens(r.s, r.me, [...cards, other[0]!], n), `door ${n}, one stray`).toBe(true);
      expect(groupOpens(r.s, r.me, [...cards, ...other.slice(0, 2)], n)).toBe(false);
    }
  });

  it('asks a little more of the first and the last', () => {
    const r = board();
    r.points(14);
    expect(groupOpens(r.s, r.me, enough(1), 1)).toBe(false);
    r.points(15);
    expect(groupOpens(r.s, r.me, enough(1), 1)).toBe(true);
    loreFor(r.s).found.length = 11;
    expect(groupOpens(r.s, r.me, enough(1), 1)).toBe(false);
    loreFor(r.s).opened = [1, 2, 3, 4, 5, 6];
    expect(groupOpens(r.s, r.me, enough(8), 8)).toBe(false);
  });

  it('asks for something seen, where writing is not enough', () => {
    const r = board();
    for (const n of [6, 7]) {
      const written = of(n).filter((id) => !id.startsWith('s_'));
      expect(groupOpens(r.s, r.me, written.slice(0, 7), n), `door ${n}`).toBe(false);
    }
  });

  it('says nothing for a near miss, and for a door says only that it opened', () => {
    const r = board();
    r.points(100);
    const cards = enough(2);
    r.pile(cards.slice(1));
    const put = r.send({ type: 'loreBoard', op: 'put', group: 0, card: of(3)[0]! } as Command);
    expect(put.filter((t) => t.startsWith('lore'))).toEqual([]);
    const last = r.send({ type: 'loreBoard', op: 'put', group: 0, card: cards[0]! } as Command);
    expect(last.filter((t) => t.startsWith('lore'))).toEqual(['loreOpened']);
  });

  it('takes no piece that was not found, no piece twice, and no more than a pile holds', () => {
    const r = board();
    loreFor(r.s).found = of(2).map((id) => ({ id, day: 1 }));
    r.pile([of(3)[0]!, of(2)[0]!, of(2)[0]!, ...of(2)]);
    expect(loreOf(r.s).board[0]!.cards).toHaveLength(Math.min(BOARD.cards, of(2).length));
    expect(new Set(loreOf(r.s).board[0]!.cards).size).toBe(loreOf(r.s).board[0]!.cards.length);
    expect(loreOf(r.s).board[0]!.cards).not.toContain(of(3)[0]);
    for (let i = 0; i < 20; i++) r.send({ type: 'loreBoard', op: 'new' } as Command);
    expect(loreOf(r.s).board).toHaveLength(BOARD.groups);
  });

  it('keeps a door open for good, whatever becomes of the pile', () => {
    const r = board();
    r.points(100);
    r.pile(enough(4));
    r.send({ type: 'loreBoard', op: 'clear', group: 0 } as Command);
    expect(loreOf(r.s).opened).toEqual([4]);
    const back = deserializeState(serializeState(r.s));
    expect(loreOf(back).opened).toEqual([4]);
  });

  it('a shut door can be read, and says nothing when it opens', () => {
    const r = rig();
    const id = spawnFixture(r.s, doorKind(3), 5, 6);
    const step = (commands: Command[] = []): string[] => {
      stepWorld(r.s, r.me, { commands });
      return r.s.events.list.map((e) => (e.type === 'lookedAt' ? e.look : e.type));
    };
    step();
    expect([...step([{ type: 'interact' }]), ...step()]).toContain('door_3');
    expect(r.s.entities.comps.fixture[id]!.open).toBe(false);
    r.s.entities.comps.journal[r.me]!.flags.push('lore.door.3');
    const seen = [...step(), ...step()];
    expect(r.s.entities.comps.fixture[id]!.open).toBe(true);
    expect(seen).not.toContain('gateOpened');
  });

  it('the chart fills in every mark', () => {
    const r = rig();
    loreFor(r.s).key = { e: 'q' };
    r.s.events.list.length = 0;
    spawnFixture(r.s, 'fixture.look_chart', 5, 6);
    stepWorld(r.s, r.me, { commands: [{ type: 'interact' }] });
    stepWorld(r.s, r.me, { commands: [] });
    expect(loreOf(r.s).key).toEqual(Object.fromEntries(SCRIPT_CHARS.map((c) => [c, c])));
  });
});
