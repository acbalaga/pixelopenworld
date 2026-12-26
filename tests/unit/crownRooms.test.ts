import { describe, expect, it } from 'vitest';
import { SPRITES } from '../../src/content/sprites';
import { EVENING_BUILT, GARRISON_BUILT, KEEP_BUILT } from '../../src/content/world/dungeons/crown';
import { crownFrame, drawCrownBoss } from '../../src/render/crownRooms';
import type { FxPen } from '../../src/render/dungeonFx';
import { PART_TICKS } from '../../src/sim/evening';
import { getComp, query } from '../../src/sim/kernel/entities';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

const one = (b: DungeonBot, kind: string): number => b.fixtures(kind)[0]!;

describe("the Crown's rooms, drawn (POW-M9-08)", () => {
  it('a dial, an order board and the clock show where they stand', () => {
    const b = new DungeonBot(GARRISON_BUILT, { room: 'e1', at: { x: 6, y: 8 } });
    const board = one(b, 'eg_board_first');
    const seen = [crownFrame(b.s, board, 'up')];
    for (let i = 0; i < 2; i++) {
      b.use('eg_board_first');
      seen.push(crownFrame(b.s, board, 'up'));
    }
    expect(seen).toEqual(['up', 'down', 'at_2']);
    const e = new DungeonBot(EVENING_BUILT, { room: 'l1', at: { x: 6, y: 9 } });
    e.s.worldTick = PART_TICKS * 3;
    expect(crownFrame(e.s, one(e, 'le_clock'), 'base')).toBe('part_3');
    // Every one of them is drawn.
    const has = (sprite: string, frame: string): boolean =>
      frame in (SPRITES.find((s) => s.id === sprite)?.frames ?? {});
    for (const n of [0, 1, 2, 3])
      expect(has('prop.le_clock', n === 0 ? 'base' : `part_${n}`)).toBe(true);
    for (const w of ['first', 'second', 'third'])
      for (const f of ['up', 'down', 'at_2', 'theirs'])
        expect(has(`prop.eg_board_${w}`, f), `${w} ${f}`).toBe(true);
  });

  it('light the piece of floor that a boss is mending itself out of, and nothing else', () => {
    const b = new DungeonBot(KEEP_BUILT, { room: 'k6', at: { x: 13, y: 13 } });
    for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
    const id = query(b.s.entities, 'boss')[0]!;
    const lights: number[] = [];
    const pen: FxPen = {
      sprite: () => {},
      rect: () => {},
      light: (_l, x) => {
        lights.push(x);
      },
    };
    drawCrownBoss(pen, b.s, 0);
    expect(lights).toHaveLength(0);
    getComp(b.s.entities, id, 'boss')!.chanUntil = b.s.tick + 100;
    drawCrownBoss(pen, b.s, 0);
    // The stone, the floor by it, and that floor's own winch.
    expect(lights).toHaveLength(3);
  });
});
