import { describe, expect, it } from 'vitest';
import { FIXTURES, type FixtureDef } from '../../src/content/world/fixtures';
import { TILT } from '../../src/content/balance/dungeons';
import { createAvatar } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp, query } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { Solid, createChunk } from '../../src/sim/world/chunk';
import { TileWorld } from '../../src/sim/world/world';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { deckWeights, sideFor, tiltSystem } from '../../src/sim/systems/tilt';

/** A deck of six by three tiles with a ballast line on each side, and a block, a switch to cut each. */
const TEST: Record<string, FixtureDef> = {
  'fixture.test_deck': {
    kind: 'fixture.test_deck',
    type: 'tilt',
    tilt: {
      w: 6,
      h: 3,
      ballast: [
        { kind: 'fixture.test_line_port', side: 'port', weight: 6, while: 'shut' },
        { kind: 'fixture.test_line_star', side: 'starboard', weight: 6, while: 'shut' },
      ],
    },
  },
  'fixture.test_line_port': {
    kind: 'fixture.test_line_port',
    type: 'switch',
    latch: true,
    size: 8,
  },
  'fixture.test_line_star': {
    kind: 'fixture.test_line_star',
    type: 'switch',
    latch: true,
    size: 8,
  },
  'fixture.test_block': { kind: 'fixture.test_block', type: 'block', size: 14 },
};
Object.assign(FIXTURES, TEST);

const DECK = { tx: 10, ty: 10 };

function game(): { s: SimState; me: number; deck: number } {
  const s = createDemoState(11, 0, 'slice');
  // Open floor from tile 2 to 15 and down to row 16, walled beyond: the deck's east rail is a wall.
  const w = new TileWorld();
  const c = createChunk(0, 0);
  c.collision.fill(Solid.Full);
  for (let y = 1; y <= 16; y++) for (let x = 1; x <= 15; x++) c.collision[y * 32 + x] = Solid.None;
  w.set(c);
  s.world = w;
  const me = createAvatar(s, px(2 * 16 + 8), px(2 * 16 + 16));
  const deck = spawnFixture(s, 'fixture.test_deck', DECK.tx, DECK.ty);
  // The two ballast lines hang off the deck's rail, clear of its tiles.
  spawnFixture(s, 'fixture.test_line_port', DECK.tx, DECK.ty + 4);
  spawnFixture(s, 'fixture.test_line_star', DECK.tx + 5, DECK.ty + 4);
  return { s, me, deck };
}

const side = (s: SimState, deck: number): string =>
  getComp(s.entities, deck, 'fixture')?.tilt ?? 'level';
const put = (s: SimState, id: number, tx: number, ty: number): void => {
  const p = getComp(s.entities, id, 'pos')!;
  p.x = px(tx * 16 + 8);
  p.y = px(ty * 16 + 16 - 1);
};
const lineId = (s: SimState, kind: string): number =>
  query(s.entities, 'fixture').find((id) => getComp(s.entities, id, 'fixture')!.kind === kind)!;
/** Throws a ballast line the way the use button does. */
const cut = (s: SimState, id: number): void => {
  getComp(s.entities, id, 'fixture')!.open = true;
};
const tx = (s: SimState, id: number): number => getComp(s.entities, id, 'pos')!.x / 256 / 16;

describe('tilt: weight sets the state', () => {
  it('reads level, port and starboard from the margin alone', () => {
    expect(sideFor(0, 0)).toBe('level');
    expect(sideFor(TILT.margin - 1, 0)).toBe('level');
    expect(sideFor(TILT.margin, 0)).toBe('port');
    expect(sideFor(0, TILT.margin)).toBe('starboard');
    expect(sideFor(5, 5 + TILT.margin - 1)).toBe('level');
  });

  it('balanced ballast holds a bare deck level, and the avatar tips it to the side they stand on', () => {
    const { s, me, deck } = game();
    tiltSystem(s);
    expect(side(s, deck)).toBe('level');
    // The avatar's weight (2) is under the lines (6 each side): a second block settles it.
    put(s, me, DECK.tx + 1, DECK.ty + 1);
    tiltSystem(s);
    expect(deckWeights(s, deck)[0]).toBe(6 + TILT.weight.avatar);
    expect(side(s, deck)).toBe('port');
    put(s, me, DECK.tx + 5, DECK.ty + 1);
    tiltSystem(s);
    expect(side(s, deck)).toBe('starboard');
    put(s, me, 2, 2);
    tiltSystem(s);
    expect(side(s, deck)).toBe('level');
  });

  it('a pushed block weighs on the side it stands on, and a creature a little', () => {
    const { s, deck } = game();
    const block = spawnFixture(s, 'fixture.test_block', DECK.tx + 4, DECK.ty + 1);
    tiltSystem(s);
    expect(deckWeights(s, deck)).toEqual([6, 6 + TILT.weight.block]);
    expect(side(s, deck)).toBe('starboard');
    const c = spawnCreature(s, 'creature.mossling', (DECK.tx + 1) * 16 + 8, (DECK.ty + 1) * 16 + 8);
    expect(deckWeights(s, deck)[0]).toBe(6 + TILT.weight.creature);
    expect(c).toBeGreaterThan(block);
  });
});

describe('tilt: a tip slides loose things to the low side', () => {
  it('slides a block and a creature, and stops them at the rail and at each other', () => {
    const { s, deck } = game();
    // A heavy block on the starboard side tips the deck that way.
    const heavy = spawnFixture(s, 'fixture.test_block', DECK.tx + 5, DECK.ty + 2);
    spawnFixture(s, 'fixture.test_block', DECK.tx + 5, DECK.ty);
    const loose = spawnFixture(s, 'fixture.test_block', DECK.tx + 1, DECK.ty + 2);
    for (let i = 0; i < 400; i++) tiltSystem(s);
    expect(side(s, deck)).toBe('starboard');
    // The loose block ends on the low (east) side, flush against the heavy one in its row, and the
    // heavy one rests against the deck's right rail (tile x 16).
    expect(tx(s, heavy)).toBeGreaterThan(DECK.tx + 5);
    expect(tx(s, heavy)).toBeLessThanOrEqual(DECK.tx + 6);
    expect(tx(s, loose)).toBeGreaterThan(DECK.tx + 3);
    const gap = tx(s, heavy) - tx(s, loose);
    expect(gap).toBeGreaterThanOrEqual(0.8);
    expect(gap).toBeLessThan(1.2);
  });

  it('a creature slides too, and the tide of weight turns the other way when the lines go', () => {
    const { s, deck } = game();
    const c = spawnCreature(s, 'creature.mossling', (DECK.tx + 3) * 16 + 1, (DECK.ty + 1) * 16 + 8);
    // Cut the port line: only starboard ballast is left, so the deck tips to starboard and the
    // creature on the middle slides east.
    const port = lineId(s, 'fixture.test_line_port');
    const star = lineId(s, 'fixture.test_line_star');
    tiltSystem(s);
    expect(side(s, deck)).toBe('level');
    const before = tx(s, c);
    cut(s, port);
    for (let i = 0; i < 60; i++) tiltSystem(s);
    expect(side(s, deck)).toBe('starboard');
    expect(tx(s, c)).toBeGreaterThan(before);
    expect(getComp(s.entities, star, 'fixture')!.open).toBe(false);
  });
});

describe('tilt: cutting a ballast line tips the deck', () => {
  it('the deck is level until a line is cut, then tips toward the line that holds', () => {
    const { s, me, deck } = game();
    const port = lineId(s, 'fixture.test_line_port');
    put(s, me, 2, 2);
    tiltSystem(s);
    expect(side(s, deck)).toBe('level');
    cut(s, port);
    expect(getComp(s.entities, port, 'fixture')!.open).toBe(true);
    tiltSystem(s);
    expect(side(s, deck)).toBe('starboard');
  });
});
