import { describe, expect, it } from 'vitest';
import { PLAYER_SHOP as P } from '../../src/content/balance/shop';
import { DIALOGUES } from '../../src/content/dialogue';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { STALL_STRINGS as S } from '../../src/content/strings/stall';
import { createAvatar } from '../../src/sim/avatar';
import { give } from '../../src/sim/items';
import { shopCommand, whyNotVenue } from '../../src/sim/shop';
import { houseRoom } from '../../src/sim/housing';
import { createDemoState, type SimState } from '../../src/sim/state';
import { lockNote } from '../../src/ui/dom/stallSheet';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

const brin = DIALOGUES['npc.shopkeeper']!;

describe('Brin points to the stall license (POW-M6-36)', () => {
  it('has a license line, said once to a returning player, that passes the validators', () => {
    const line = DIALOGUES['npc.shopkeeper']!.nodes.license!;
    const text = DIALOGUE_STRINGS[line.text]!;
    expect(text).toMatch(/license/i);
    expect(text).toMatch(/market-street stalls/i);
    expect(text).not.toContain('—');
    // A returning player who has not heard it lands on it, then goes on to the usual greeting.
    const start = brin.entries.find((e) => e.node === 'license')!;
    expect(start.if).toEqual([{ flag: 'met_brin' }, { flag: 'told_brin_license', not: true }]);
    expect(line.next).toBe('again');
    expect(line.do).toEqual([{ setFlag: 'told_brin_license' }]);
    expect(validateDialogue()).toEqual([]);
  });
});

describe('the locked counter stays explained (POW-M6-36)', () => {
  const withCounter = (bartering: number): { s: SimState; me: number } => {
    const s = createDemoState(5, 0, 'slice');
    const me = createAvatar(s, 0, 0);
    s.shop.license = true;
    s.home.house = 1;
    s.home.rooms[houseRoom(1)] = [{ piece: 'shop_counter', x: 0, y: 0, rot: 0 }] as never;
    s.entities.comps.skills[me]!.points['skill.bartering'] = bartering;
    return { s, me };
  };

  it('under the Bartering gate: the counter says why, and stocking is refused', () => {
    const { s, me } = withCounter(P.counterBartering - 1);
    expect(whyNotVenue(s, me, 'counter')).toBe('bartering');
    expect(lockNote(s, me, 'counter')).toBe(
      S.needBartering.replace('{n}', String(P.counterBartering)),
    );
    give(s, me, 'item.copper_ore', 3, 'craft');
    const slot = s.entities.comps.inventory[me]!.slots.findIndex(
      (x) => x?.item === 'item.copper_ore',
    );
    shopCommand(s, me, { op: 'stock', venue: 'counter', slot, qty: 1, price: 1 });
    expect(s.shop.counter).toHaveLength(0);
  });

  it('at the gate: no lock text', () => {
    const { s, me } = withCounter(P.counterBartering);
    expect(whyNotVenue(s, me, 'counter')).toBeNull();
    expect(lockNote(s, me, 'counter')).toBeNull();
  });
});
