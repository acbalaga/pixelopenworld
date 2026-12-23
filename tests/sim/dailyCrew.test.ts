import { describe, expect, it } from 'vitest';
import { REQUESTS, SPAWNERS } from '../support/content';
import { MINIS } from '../../src/content/world/dungeons/minis';
import { createAvatar } from '../../src/sim/avatar';
import { getComp, type EntityId } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { createSpawner, spawnerSystem } from '../../src/sim/systems/spawner';
import { dayIndex } from '../../src/sim/time';

/** Daily crews come whole (POW-M8-30, Fred's playtest: "6 rats need to be defeated, only two spawn"). */
const TILE = 16;
const fell = (s: SimState, id: EntityId): void => {
  getComp(s.entities, id, 'fighter')!.state = 'dead';
};
const crew = (s: SimState, sp: EntityId): number[] => getComp(s.entities, sp, 'spawner')!.members;

function cellar(): { s: SimState; packs: EntityId[] } {
  const s = createDemoState(9, 0, 'slice');
  createAvatar(s, 0, 0);
  s.worldTick = 5;
  s.world = { solidAt: () => 0 };
  const m1 = MINIS.find((d) => d.def.id === 'dungeon.m1')!;
  const packs = m1.stamps
    .flatMap((st) => st.objects ?? [])
    .filter((o) => o.kind === 'spawner.dgp_grain_rat')
    .map((o) => createSpawner(s, o.kind, (o.x + 20) * TILE + 8, (o.y + 20) * TILE + 14));
  return { s, packs };
}

describe('daily crews', () => {
  it('the Inn Cellar holds every rat its request asks for, on the first tick', () => {
    const { s, packs } = cellar();
    expect(packs).toHaveLength(2);
    spawnerSystem(s);
    const step = REQUESTS['request.rats_cellar']!.solutions[0]!.steps[0]!;
    const rats = packs.reduce((n, sp) => n + crew(s, sp).length, 0);
    expect(step).toMatchObject({ kind: 'defeat', creature: 'creature.grain_rat', count: rats });
  });

  it('a quick kill does not send the rest of the crew home for the day', () => {
    const { s, packs } = cellar();
    spawnerSystem(s);
    const sp = packs[0]!;
    for (const left of [2, 1, 0]) {
      fell(s, crew(s, sp)[0]!);
      spawnerSystem(s);
      expect(crew(s, sp)).toHaveLength(left);
    }
    expect(getComp(s.entities, sp, 'spawner')!.clearedDay).toBe(dayIndex(5));
  });

  it('nobody joins a crew once it is out, however long the player waits', () => {
    const { s, packs } = cellar();
    spawnerSystem(s);
    const sp = packs[0]!;
    fell(s, crew(s, sp)[0]!);
    for (let i = 0; i < 3 * SPAWNERS['spawner.dgp_grain_rat']!.respawn; i++) spawnerSystem(s);
    expect(crew(s, sp)).toHaveLength(2);
  });

  it('the next day brings the whole crew again', () => {
    const { s, packs } = cellar();
    spawnerSystem(s);
    const sp = packs[0]!;
    for (const m of [...crew(s, sp)]) fell(s, m);
    spawnerSystem(s);
    while (dayIndex(s.worldTick) === dayIndex(5)) s.worldTick += 50;
    for (let i = 0; i < 700; i++) spawnerSystem(s);
    expect(crew(s, sp)).toHaveLength(3);
  });

  it('a crew has its full number even where most of the ground near it is shut', () => {
    const s = createDemoState(9, 0, 'slice');
    s.worldTick = 5;
    // Open on the spawner's own tile only.
    s.world = { solidAt: (x, y) => (x === 20 && y === 20 ? 0 : 1) };
    const sp = createSpawner(s, 'spawner.dgp_grain_rat', 20 * TILE + 8, 20 * TILE + 14);
    spawnerSystem(s);
    expect(crew(s, sp)).toHaveLength(3);
  });
});
