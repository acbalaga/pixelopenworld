import { describe, expect, it } from 'vitest';
import { SINGULARS } from '../../src/content/singulars';
import { TIME } from '../../src/content/balance/time';
import { validateSave } from '../../src/save/integrity';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { addItem, countItem } from '../../src/sim/items';
import { clearEvents, emit } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { lowestOfWeek, nextTurns } from '../../src/sim/tide';
import { DAY_TICKS, weekOf } from '../../src/sim/time';
import { plainFor } from '../support/saves';

function game(): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'saltreach';
  s.world = { solidAt: () => 0 };
  const f = feetAt(300, 300);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const stand = (s: SimState, me: number, tx: number, ty: number): void => {
  s.entities.comps.pos[me] = feetAt(tx, ty);
};
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const used = (s: SimState, me: number, id: number, kind: string): void => {
  clearEvents(s.events);
  emit(s.events, { type: 'fixtureUsed', id, who: me, kind });
  singularsSystem(s);
};
const dropped = (s: SimState, me: number, item: string): void => {
  clearEvents(s.events);
  emit(s.events, { type: 'itemDropped', who: me, item, pickup: 9999 } as never);
  singularsSystem(s);
};
const CYCLE = TIME.phases.reduce((n, p) => n + p.minutes, 0) * TIME.ticksPerMinute;
/** A tick a minute into the dawn of `day`. */
const dawnOf = (day: number): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === 'dawn') break;
    m += p.minutes;
  }
  return day * CYCLE + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Saltreach Singulars (POW-M8-06C2b)', () => {
  it('are three, all Saltreach, none has a way to be read before the trigger', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'saltreach');
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.every_tide_table',
      'singular.gull_who_owes_you',
      'singular.message_in_glass',
    ]);
  });

  it('The Message in Glass: a bottle at the lowest tide, six more, then the boat at dawn', () => {
    const { s, me } = game();
    const bottles = [10, 20, 30, 40, 50, 60, 70].map((x) =>
      spawnFixture(s, 'fixture.sr_bottle', x, 10),
    );
    const boat = spawnFixture(s, 'fixture.sr_bottle_boat', 80, 10);
    // At a plain tide the first bottle is only a bottle.
    s.worldTick = lowestOfWeek(weekOf(10 * DAY_TICKS)) + 12 * 60 * 60;
    used(s, me, bottles[0]!, 'fixture.sr_bottle');
    expect(progress(s, me, 'singular.message_in_glass')).toBeUndefined();
    s.worldTick = lowestOfWeek(weekOf(10 * DAY_TICKS));
    used(s, me, bottles[0]!, 'fixture.sr_bottle');
    expect(progress(s, me, 'singular.message_in_glass')?.step).toBe(0);
    // The same bottle twice counts once. Six others finish the step.
    for (const b of [bottles[0]!, ...bottles.slice(1)]) used(s, me, b, 'fixture.sr_bottle');
    expect(progress(s, me, 'singular.message_in_glass')?.step).toBe(1);
    // The boat counts only at dawn.
    s.worldTick = dawnOf(11) + 14 * 60 * TIME.ticksPerMinute;
    used(s, me, boat, 'fixture.sr_bottle_boat');
    expect(progress(s, me, 'singular.message_in_glass')?.done).toBe(false);
    s.worldTick = dawnOf(11);
    used(s, me, boat, 'fixture.sr_bottle_boat');
    expect(progress(s, me, 'singular.message_in_glass')?.done).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.sea_pennant')).toBe(1);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.cave_chart')).toBe(1);
  });

  it('The Gull Who Owes You: bread beside the gull, seven days in a row, then the ledge', () => {
    const { s, me } = game();
    spawnFixture(s, 'fixture.sr_pier_gull', 20, 20);
    const ledge = spawnFixture(s, 'fixture.sr_gull_ledge', 90, 90);
    stand(s, me, 20, 21);
    addItem(s.entities.comps.inventory[me]!, 'item.bread', 20);
    for (const d of [1, 2, 3]) {
      s.worldTick = dawnOf(d);
      dropped(s, me, 'item.bread');
    }
    expect(progress(s, me, 'singular.gull_who_owes_you')?.step).toBe(0);
    // A gap breaks the run.
    for (const d of [4, 5, 6, 7, 8, 9, 11]) {
      s.worldTick = dawnOf(d);
      dropped(s, me, 'item.bread');
    }
    expect(progress(s, me, 'singular.gull_who_owes_you')?.step).toBe(0);
    s.worldTick = dawnOf(10);
    dropped(s, me, 'item.bread');
    expect(progress(s, me, 'singular.gull_who_owes_you')?.step).toBe(1);
    used(s, me, ledge, 'fixture.sr_gull_ledge');
    expect(progress(s, me, 'singular.gull_who_owes_you')?.done).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.gull_feather_charm')).toBe(1);
  });

  it('Every Tide Table: four turns in a row at the board, a night on Lampwick, the stair at the lowest', () => {
    const { s, me } = game();
    const board = spawnFixture(s, 'fixture.tide_board', 5, 5);
    const stair = spawnFixture(s, 'fixture.sr_keeper_stair', 60, 60);
    spawnFixture(s, 'fixture.sr_verse_lampwick', 62, 60);
    const t = nextTurns(40 * DAY_TICKS, 6);
    // Between turns the board is only a board.
    s.worldTick = (t[0]!.tick + t[1]!.tick) / 2;
    used(s, me, board, 'fixture.tide_board');
    expect(progress(s, me, 'singular.every_tide_table')).toBeUndefined();
    s.worldTick = t[0]!.tick;
    used(s, me, board, 'fixture.tide_board');
    expect(progress(s, me, 'singular.every_tide_table')?.step).toBe(0);
    // Skip a turn: it does not count as a run.
    for (const i of [1, 3, 4, 5]) {
      s.worldTick = t[i]!.tick;
      used(s, me, board, 'fixture.tide_board');
    }
    expect(progress(s, me, 'singular.every_tide_table')?.step).toBe(0);
    s.worldTick = t[2]!.tick;
    used(s, me, board, 'fixture.tide_board');
    expect(progress(s, me, 'singular.every_tide_table')?.step).toBe(1);
    // Sleep away from Lampwick, then on it.
    clearEvents(s.events);
    emit(s.events, { type: 'sleptOutdoors', who: me, wake: null });
    singularsSystem(s);
    expect(progress(s, me, 'singular.every_tide_table')?.step).toBe(1);
    stand(s, me, 61, 61);
    clearEvents(s.events);
    emit(s.events, { type: 'sleptOutdoors', who: me, wake: null });
    singularsSystem(s);
    expect(progress(s, me, 'singular.every_tide_table')?.step).toBe(2);
    s.worldTick = lowestOfWeek(weekOf(s.worldTick)) + 6 * 60 * 60 * 6;
    used(s, me, stair, 'fixture.sr_keeper_stair');
    expect(progress(s, me, 'singular.every_tide_table')?.done).toBe(false);
    s.worldTick = lowestOfWeek(weekOf(s.worldTick));
    used(s, me, stair, 'fixture.sr_keeper_stair');
    expect(progress(s, me, 'singular.every_tide_table')?.done).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.keepers_coat')).toBe(1);
    expect(validateSave(plainFor(s)).reasons.map((r) => r.code)).not.toContain('SINGULAR_STATE');
  });
});
