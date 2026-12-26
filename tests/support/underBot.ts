/** What the Undercroft's tests ask of a `DungeonBot` (POW-M9-09). */
import { expect } from 'vitest';
import type { UNDERCROFT_BUILT } from '../../src/content/world/dungeons/undercroft';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { getComp, query } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { deserializeState, serializeState, type Components } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { DungeonBot } from './dungeonBot';

export type Built = (typeof UNDERCROFT_BUILT)[number];
export const at = (d: Built | undefined, room: string, x: number, y: number): DungeonBot =>
  new DungeonBot(d!, { room, at: { x, y } });

export const comp = <K extends keyof Components>(b: DungeonBot, id: number, k: K): Components[K] =>
  getComp(b.s.entities, id, k as never) as unknown as Components[K];
export const flags = (b: DungeonBot): string[] => comp(b, b.me, 'journal').flags;
export const local = (b: DungeonBot, id = b.me): [number, number] => {
  const o = b.d.roomOrigin(b.room);
  const t = b.tileOf(id);
  return [t.x - o.x, t.y - o.y];
};
export const run = (b: DungeonBot, ticks: number, cmd?: (i: number) => unknown): SimEvent[] => {
  const seen: SimEvent[] = [];
  for (let i = 0; i < ticks; i++) {
    const c = cmd?.(i);
    stepWorld(b.s, b.me, { commands: c ? [c] : [], worldTick: b.s.worldTick + 1 } as never);
    seen.push(...b.s.events.list);
  }
  return seen;
};
export const said = (ev: SimEvent[]): string[] =>
  ev.flatMap((e) => (e.type === 'under' ? [e.step] : []));
export const learn = (b: DungeonBot, skill: string, points: number): void => {
  comp(b, b.me, 'skills').points[`skill.${skill}`] = points;
};
export const wears = (b: DungeonBot, slot: string, item: string): void => {
  (comp(b, b.me, 'inventory').equipment as Record<string, unknown>)[slot] = { item, qty: 1 };
};
export const holds = (b: DungeonBot, item: string): number => {
  const inv = comp(b, b.me, 'inventory');
  const i = inv.slots.findIndex((s) => !s);
  inv.slots[i < 0 ? inv.slots.length : i] = { item, qty: 1 };
  return i < 0 ? inv.slots.length - 1 : i;
};
export const tough = (b: DungeonBot): void => {
  const p = comp(b, b.me, 'pools');
  p.hpMax = p.hp = 100000;
};
export const beast = (b: DungeonBot, creature: string, x: number, y: number): number => {
  const t = b.d.regionTile(b.room, { x, y });
  return spawnCreature(b.s, creature, t.x * 16 + 8, t.y * 16 + 14);
};
export const boss = (b: DungeonBot): number => {
  for (let i = 0; i < 60 && !query(b.s.entities, 'boss').length; i++) b.tick();
  return query(b.s.entities, 'boss')[0]!;
};
export const light = (b: DungeonBot, kind: string): void => {
  comp(b, b.fixtures(kind)[0]!, 'fixture').open = true;
};
export const reload = (b: DungeonBot): DungeonBot['s'] => {
  const text = serializeState(b.s);
  const s = deserializeState(text, b.s.world);
  expect(serializeState(s)).toBe(text);
  return s;
};
