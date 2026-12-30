import { CLUE_LOOK } from '../../src/content/world/unwritten/ids';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bringLateText } from '../../src/content/late';
import { SCRIPT_CHARS } from '../../src/content/lore/glyphs';
import { FIXTURES } from '../../src/content/world/fixtures';
import { PILLAR, SHUT_ROOMS } from '../../src/content/world/shutRooms';
import { LATE } from '../../src/content/strings/late';
import type { Command } from '../../src/sim/kernel/commands';
import { loreFor } from '../../src/sim/lore';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { identitiesOf } from '../../src/sim/travelers/generate';
import { LorePanel } from '../../src/ui/dom/lorePanel';
import { canStartPile, piles, pileView, roomsSeen } from '../../src/ui/menu/boardModel';
import { guestRows, pillarFrame, pillarOf, pillarText } from '../../src/ui/menu/roomsModel';
import { rig, type LoreRig } from '../support/lore';
import { TinyPage, type TinyElement } from '../support/tinyDom';

/** The player's piles, and what there is to read behind the shut doors (POW-M10-05 to 08). */
bringLateText();

let page: TinyPage;
let r: LoreRig;
let sent: Command[];
let open: boolean[];
const panel = (): LorePanel =>
  new LorePanel(page.body as unknown as HTMLElement, {
    read: () => ({ state: r.s, who: r.me, player: 'Emberly' }),
    send: (c) => sent.push(c),
    onOpenChange: (o) => open.push(o),
  });
const has = (k: string): TinyElement | null => page.body.querySelector(`[data-key="${k}"]`);
const tap = (k: string): void => {
  const e = has(k);
  if (!e) throw new Error(`no control ${k}: ${page.body.textContent}`);
  e.click();
};

beforeEach(() => {
  page = new TinyPage();
  for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
  sent = [];
  open = [];
  r = rig();
});
afterEach(() => vi.unstubAllGlobals());

describe('piles (POW-M10-05)', () => {
  it('cannot be started with nothing found, and show what is on them, never how it stands', () => {
    expect(canStartPile(r.s)).toBe(false);
    r.find('dm_f01');
    r.find('dm_f03');
    expect(canStartPile(r.s)).toBe(true);
    loreFor(r.s).board = [{ cards: ['dm_f03'], tag: 2 }];
    expect(piles(r.s)).toEqual([{ index: 0, name: 'Pile 1', tag: 'where', count: '1 piece' }]);
    const v = pileView(r.s, 0)!;
    expect(v.on.map((p) => p.def.id)).toEqual(['dm_f03']);
    expect(v.off.map((p) => p.def.id)).toEqual(['dm_f01']);
    // A pile that opened a door looks like any other.
    const before = JSON.stringify([piles(r.s), v]);
    loreFor(r.s).opened = [2];
    expect(JSON.stringify([piles(r.s), pileView(r.s, 0)])).toBe(before);
  });

  it('name no room, and no total, until one has been stood in', () => {
    r.find('dm_f01');
    loreFor(r.s).opened = [1, 2];
    expect(roomsSeen(r.s)).toEqual({ names: [], found: null });
    loreFor(r.s).been = [2];
    expect(roomsSeen(r.s)).toEqual({ names: ['The Workshop'], found: '1 of 144' });
  });
});

describe('what there is to read in the rooms (POW-M10-07, 08)', () => {
  it('has words for everything that can be looked at, and none that say what a room is', () => {
    const own = ['guestbook', 'pillar', 'keeper'];
    for (const f of Object.values(FIXTURES).filter((x) => x.type === 'look')) {
      expect(f.look, f.kind).toBeTruthy();
      // The clues of the Unwritten's trails have theirs in `farTrails` (POW-M11-04).
      if (f.look!.startsWith(CLUE_LOOK)) continue;
      if (!own.includes(f.look!)) expect(LATE.looks[f.look!], f.look).toBeDefined();
    }
    for (let n = 1; n <= 8; n++) expect(LATE.looks[`door_${n}`]?.script, `door ${n}`).toBe(true);
    const words = JSON.stringify([LATE.looks, LATE.rooms]);
    expect(words).not.toMatch(/[\u2013\u2014]/);
  });

  it('shows a door in marks until they are read, and the chart with every mark', () => {
    const p = panel();
    p.look('door_1', 0);
    expect(page.body.textContent).not.toContain('what');
    p.close();
    loreFor(r.s).key = Object.fromEntries(SCRIPT_CHARS.map((c) => [c, c]));
    p.look('door_1', 0);
    expect(page.body.textContent.replace(/\s+/g, ' ')).toContain('what does this say');
    p.close();
    p.look('chart', 0);
    expect(page.body.querySelectorAll('.pow-markbtn')).toHaveLength(36);
    p.look('nothing_here', 0);
    p.close();
    expect(open).toEqual([true, false, true, false, true, false]);
  });

  it('the guest book has every Traveler in it, each with a day and no year', () => {
    panel().look('guestbook', 0);
    const rows = guestRows(r.s);
    expect(rows.map((x) => x.name)).toEqual(identitiesOf(r.s.seed).map((t) => t.handle));
    for (const x of rows) expect(x.last).not.toMatch(/\d{4}|undefined|\{/);
    expect(page.body.querySelectorAll('.pow-chronicle-line')).toHaveLength(240);
  });

  it('has one pillar for each Traveler, brighter for a friend, with their own small numbers', () => {
    const room = SHUT_ROOMS.find((x) => x.id === 'room.shut_6')!;
    const slots = new Set<number>();
    let one = -1;
    for (let y = room.y0; y < room.y1; y++)
      for (let x = room.x0; x < room.x1; x++) {
        const id = spawnFixture(r.s, PILLAR, x, y);
        const slot = pillarOf(r.s, id);
        if (slot >= 0) {
          expect(slots.has(slot), `slot ${slot}`).toBe(false);
          slots.add(slot);
          if (slot === 12) one = id;
        }
      }
    expect(slots.size).toBe(240);
    expect(pillarFrame(r.s, one)).toBe('base');
    const text = pillarText(r.s, one, 'Emberly')!;
    expect(text.title).toBe(identitiesOf(r.s.seed)[12]!.handle);
    expect(text.lines).toHaveLength(3);
    expect(pillarText(r.s, one, 'Emberly')).toEqual(text);
    r.s.travelers[12]!.regardPts = 100;
    expect(pillarFrame(r.s, one)).toMatch(/^lit_[123]$/);
    const known = pillarText(r.s, one, 'Emberly')!;
    expect(known.lines).toHaveLength(4);
    expect(known.lines.join()).not.toMatch(/[{}]/);
  });
});

describe('the last room (POW-M10-08)', () => {
  /** Taps Go on until there is something to answer, or nothing left. */
  const listen = (): number => {
    let n = 0;
    while (has('keeper-next') && n < 60) {
      expect(has('keeper-leave'), 'a way out at every line').not.toBeNull();
      tap('keeper-next');
      n++;
    }
    return n;
  };

  it('asks one question and keeps a yes', () => {
    const p = panel();
    p.look('keeper', 0);
    expect(listen()).toBeGreaterThan(3);
    expect(has('keeper-leave')).not.toBeNull();
    expect(sent).toEqual([]);
    tap('keeper-yes');
    expect(sent).toEqual([{ type: 'keeper', answer: 'keep' }]);
    listen();
    expect(p.isOpen).toBe(false);
  });

  it('asks once more before a no, and either word can still be given', () => {
    const p = panel();
    p.look('keeper', 0);
    listen();
    tap('keeper-no');
    expect(sent).toEqual([]);
    listen();
    tap('keeper-rest');
    expect(sent).toEqual([{ type: 'keeper', answer: 'rest' }]);
    listen();
    expect(p.isOpen).toBe(false);
  });

  it('can be asked again, and takes it back', () => {
    loreFor(r.s).keeper = { answer: 'rest', day: 0, from: 1 };
    const p = panel();
    p.look('keeper', 0);
    listen();
    tap('keeper-yes');
    expect(sent).toEqual([{ type: 'keeper', answer: 'keep' }]);
    p.close();
    loreFor(r.s).keeper = { answer: 'keep', day: 0, from: 0 };
    p.look('keeper', 0);
    listen();
    expect(has('keeper-no')).not.toBeNull();
  });

  it('can be walked away from at any line, and nothing is answered', () => {
    for (let k = 0; k < 8; k++) {
      const p = panel();
      p.look('keeper', 0);
      for (let i = 0; i < k && has('keeper-next'); i++) tap('keeper-next');
      tap('keeper-leave');
      expect(p.isOpen).toBe(false);
      expect(page.body.textContent).toBe('');
    }
    expect(sent).toEqual([]);
    expect(open.at(-1)).toBe(false);
  });
});
