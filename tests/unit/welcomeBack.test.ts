import { describe, expect, it } from 'vitest';
import { awayText, welcomeLines } from '../../src/ui/dom/welcomeBack';
import { WELCOME_STRINGS } from '../../src/content/strings/welcome';
import { collectAll } from '../../src/sim/settle/collect';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState } from '../../src/sim/state';
import { getComp } from '../../src/sim/kernel/entities';
import type { SettleReport } from '../../src/sim/settle';

const base: SettleReport = {
  awayMs: 125 * 60_000,
  capped: false,
  workers: [],
  ripe: 2,
  penGoods: 3,
  mail: 1,
};

describe('the welcome-back panel', () => {
  it('says the time away, each worker, what stopped it and why', () => {
    expect(awayText(125 * 60_000)).toBe('2 h 5 min');
    expect(awayText(40 * 60_000)).toBe('40 min');
    const lines = welcomeLines({
      ...base,
      capped: true,
      workers: [
        {
          worker: 1,
          name: 'Gwenna',
          activity: 'gather:node.copper_vein',
          units: 12,
          items: {},
          coin: 0,
          xp: 3,
          stop: 'waitingInputs',
          reason: 'item.pick_copper',
        },
      ],
    });
    expect(lines[0]).toContain('2 h 5 min');
    expect(lines.join('\n')).toContain('Gwenna');
    expect(lines.join('\n')).toContain('12 made');
    expect(lines.join('\n')).toContain('Out of Copper Pick.');
    expect(lines.join('\n')).toContain('2 crops are ripe.');
  });

  it('says one of a thing as one, and more as more', () => {
    const words = (n: number): string =>
      welcomeLines({
        ...base,
        ripe: n,
        penGoods: n,
        mail: n,
        patrol: { zone: 'commons', kills: n, items: {}, coin: 0 } as never,
      }).join(' ');
    for (const one of ['1 crop is', '1 item is', '1 letter is', 'the Commons: 1 creature beaten'])
      expect(words(1)).toContain(one);
    for (const many of ['2 crops are', '2 items are', '2 letters are', '2 creatures beaten'])
      expect(words(2)).toContain(many);
  });

  it('says so when no one was working, and uses no em dash', () => {
    expect(welcomeLines(base).join('\n')).toContain(WELCOME_STRINGS.none);
    expect(JSON.stringify(WELCOME_STRINGS)).not.toContain('—');
  });
});

describe('collect all', () => {
  it('moves crate goods into the storehouse and drops nothing', () => {
    const s = createDemoState(3, 0, 'slice');
    const me = createAvatar(s, feetAt(5, 5).x, feetAt(5, 5).y);
    s.automation.claims['quarry'] = {
      id: 'quarry',
      crate: [{ item: 'item.copper_ore', qty: 7 }, null],
    };
    const moved = collectAll(s, me);
    const held = getComp(s.entities, me, 'storage')!.slots.reduce(
      (n, x) => n + (x?.item === 'item.copper_ore' ? x.qty : 0),
      0,
    );
    expect(moved).toBe(7);
    expect(held).toBe(7);
    expect(s.automation.claims['quarry']!.crate.every((x) => x === null)).toBe(true);
  });
});
