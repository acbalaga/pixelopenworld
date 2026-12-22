// The bake's mine check (POW-M8-07 part C): a player is never stranded below.
import type { DungeonDef } from '../../src/content/world/dungeons/types';
import { FIXTURES } from '../../src/content/world/fixtures';
import { validateDungeon } from './validateDungeon';

/** Fixture types with no body, or one that never bars the way on. */
const PASSABLE = new Set(['portal', 'arrival', 'torch', 'plate', 'rest', 'lift']);

/**
 * Everything wrong with a mine, none when it is sound. On top of the dungeon checks: every room
 * has a level, levels run from 1 with none missing, levels join only by ladders and lifts that work
 * both ways, and from every room of a level a ladder or lift up (or the way out, on the top level)
 * can be reached without leaving the level. Inside a room, every way on can be walked to from
 * every other.
 */
export function validateMine(def: DungeonDef): string[] {
  const errors = validateDungeon(def);
  const at = (m: string): string => `${def.id}: ${m}`;
  const level = new Map<string, number>();
  for (const r of def.rooms) {
    if (r.mine === undefined || r.level === undefined) errors.push(at(`room ${r.id} has no level`));
    else level.set(r.id, r.level);
  }
  if (level.size < def.rooms.length) return errors;
  const deepest = Math.max(...level.values());
  for (let l = 1; l <= deepest; l++)
    if (![...level.values()].includes(l)) errors.push(at(`level ${l} has no rooms`));
  if (level.get(def.entrance) !== 1) errors.push(at('the entrance is not on level 1'));

  const up = new Set<string>([def.entrance]);
  for (const e of def.edges) {
    const a = level.get(e.from) as number;
    const b = level.get(e.to) as number;
    const name = `${e.from} to ${e.to}`;
    if (a === b) {
      if (e.via) errors.push(at(`the ${e.via} ${name} stays on one level`));
      continue;
    }
    if (!e.via) errors.push(at(`${name} changes level by neither a ladder nor a lift`));
    else if (e.kind !== 'open' || e.skill)
      errors.push(at(`the ${e.via} ${name} is not open both ways`));
    else up.add(a > b ? e.from : e.to);
  }
  // Rooms that reach a way up by same-level edges anyone can take, in that direction.
  for (let grew = true; grew;) {
    grew = false;
    for (const e of def.edges) {
      if (level.get(e.from) !== level.get(e.to) || e.skill || e.kind === 'locked') continue;
      if (up.has(e.to) && !up.has(e.from)) grew = !!up.add(e.from);
      if (e.kind === 'open' && up.has(e.from) && !up.has(e.to)) grew = !!up.add(e.to);
    }
  }
  for (const r of def.rooms)
    if (!up.has(r.id))
      errors.push(at(`no ladder or lift up from room ${r.id} of level ${r.level}`));

  for (const r of def.rooms) {
    const rows = r.stamp.layers.object ?? [];
    const shut = new Set(
      (r.stamp.objects ?? [])
        .filter((o) => !PASSABLE.has(FIXTURES[o.kind]?.type ?? ''))
        .map((o) => `${o.x},${o.y}`),
    );
    const levers = def.edges.flatMap((e) => [
      ...(e.from === r.id && e.levers ? [e.levers.at] : []),
      ...(e.to === r.id && e.levers ? [e.levers.arrive] : []),
    ]);
    for (const l of levers) shut.add(`${l.x},${l.y}`);
    const ways = def.edges.flatMap((e) => [
      ...(e.from === r.id ? [e.at] : []),
      ...(e.to === r.id ? [e.arrive] : []),
    ]);
    const open = (x: number, y: number): boolean => rows[y]?.[x] === ' ' && !shut.has(`${x},${y}`);
    const first = r.start ?? ways[0];
    if (!first) continue;
    const seen = new Set([`${first.x},${first.y}`]);
    const todo = [first];
    for (let t = todo.pop(); t; t = todo.pop())
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        const n = { x: t.x + dx, y: t.y + dy };
        if (!open(n.x, n.y) || seen.has(`${n.x},${n.y}`)) continue;
        seen.add(`${n.x},${n.y}`);
        todo.push(n);
      }
    for (const w of ways)
      if (!seen.has(`${w.x},${w.y}`))
        errors.push(at(`the way at (${w.x}, ${w.y}) in room ${r.id} is walled off`));
    // A lever or a seam has to be reached to be used.
    for (const key of shut) {
      const [x, y] = key.split(',').map(Number) as [number, number];
      if (
        ![`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`].some((k) =>
          seen.has(k),
        )
      )
        errors.push(at(`the object at (${x}, ${y}) in room ${r.id} cannot be reached`));
    }
  }
  return errors;
}
