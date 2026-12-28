import { tileOfSpot } from '../../src/content/completion/types';
import { CRAFTING } from '../../src/content/balance/crafting';
import { FISH } from '../../src/content/fishing/fish';
import { ITEMS } from '../../src/content/items';
import { NODES, RECIPES } from '../../src/content/items/recipes';
import { fragmentFixture } from '../../src/content/lore/fragments';
import { bossTable, creatureTable, requestTable, spawnerTable } from '../../src/content/registry';
import { indexOf } from '../../src/content/regionIndex';
import { FIXTURES } from '../../src/content/world/fixtures';
import { WAYSTONES } from '../../src/content/world/waystones';
import { whereFrom } from '../../src/save/integrity/sources';
import { isTallied, type CategoryId } from '../../src/sim/completion';
import { BOSS_CLEARED } from '../../src/sim/systems/dungeon';
import { NPCS } from '../../tests/support/content';
import { walk, type Tile } from '../../tests/support/onFoot';
import { buildTallies, placedIn, type Placed } from './lands';

/**
 * Whether everything the tally counts can be had (POW-M10-10). Static: it follows the content from the
 * maps out. What stands on a map is placed; what a placed thing makes, drops or holds can be had; what a
 * recipe makes can be had once all of its ingredients can. Doors, keys and puzzles inside a dungeon are
 * the bake's own check (`tools/bake-world/validateDungeon`), and each Trial and Path has tests that play it.
 */
export interface AuditRow {
  id: CategoryId;
  total: number;
  unreachable: string[];
}

/** Ways an item can come that say nothing of whether there is ever a first one. */
const SECOND_HAND = new Set(['market', 'buyback', 'routine', 'seed', 'patrol', 'pickpocket']);

const idsIn = (x: unknown, prefix: string): string[] =>
  JSON.stringify(x)?.match(new RegExp(`${prefix}\\.[a-z0-9_]+`, 'g')) ?? [];

export function audit(): AuditRow[] {
  const lists = buildTallies();
  const maps = new Map<string, Placed[]>(lists.lands.map((l) => [l.region, placedIn(l.region)]));
  const kinds = new Set([...maps.values()].flatMap((l) => l.map((o) => o.kind)));

  // Creatures: a placed spawner or arena makes them, and so does a boss or creature that is there.
  const spawners = spawnerTable();
  const there = new Set<string>();
  const bosses = new Set<string>();
  const queue: unknown[] = [];
  for (const k of kinds) queue.push(spawners[k], FIXTURES[k]);
  while (queue.length > 0) {
    const def = queue.pop();
    if (!def) continue;
    for (const id of idsIn(def, 'creature'))
      if (!there.has(id)) queue.push(creatureTable()[id], void there.add(id));
    for (const id of idsIn(def, 'boss'))
      if (!bosses.has(id)) queue.push(bossTable()[id], void bosses.add(id));
  }

  // Items: from the maps, then whatever can be made of those, until nothing more can.
  const have = new Set<string>();
  const fromMaps = new Set<string>();
  for (const k of kinds) {
    for (const y of NODES[k]?.yields ?? []) fromMaps.add(y.item);
    for (const id of idsIn(FIXTURES[k], 'item')) fromMaps.add(id);
  }
  for (const id of there) for (const d of creatureTable()[id]?.drops ?? []) fromMaps.add(d.item);
  for (const f of FISH) fromMaps.add(f.item);
  // What a craft that fails leaves in the pan.
  for (const id of Object.values(CRAFTING.failItem)) fromMaps.add(id);
  for (const id of Object.keys(ITEMS)) {
    const how = whereFrom(id).filter((s) => !SECOND_HAND.has(s));
    if (
      fromMaps.has(id) ||
      how.some((s) => !['loot', 'gather', 'chest', 'craft', 'cook'].includes(s))
    )
      have.add(id);
  }
  for (let grew = true; grew;) {
    grew = false;
    for (const r of Object.values(RECIPES))
      if (r.result && !have.has(r.result) && r.ingredients.every((i) => have.has(i.item))) {
        have.add(r.result);
        grew = true;
      }
  }

  const rows: AuditRow[] = [];
  const row = (id: CategoryId, all: readonly string[], ok: (x: string) => boolean): void => {
    rows.push({ id, total: all.length, unreachable: all.filter((x) => !ok(x)) });
  };
  const near = new Map(lists.lands.map((l) => [l.region, walk(l.region, true)]));
  const at = (region: string, t: Tile): boolean => near.get(region)!(t);
  const split = (x: string): [string, string] => x.split(' ') as [string, string];

  row(
    'waystones',
    lists.lands.flatMap((l) => (WAYSTONES[l.region] ?? []).map((w) => `${l.region} ${w.id}`)),
    (x) => {
      const [region, id] = split(x);
      const w = WAYSTONES[region]!.find((s) => s.id === id)!;
      return at(region, [w.x, w.y]);
    },
  );
  const flagged = (region: string, spot: number): string | undefined => {
    const [tx, ty] = tileOfSpot(spot);
    const o = maps
      .get(region)!
      .find((p) => p.tx === tx && p.ty === ty && FIXTURES[p.kind]?.type === 'chest');
    return o && FIXTURES[o.kind]?.needsFlag;
  };
  const setters = JSON.stringify([
    Object.values(FIXTURES).map((f) => ({ ...f, needsFlag: undefined })),
    Object.values(requestTable()),
  ]);
  row(
    'dungeons',
    lists.lands.flatMap((l) =>
      l.dungeons.flatMap((d) => [
        ...(d.boss ? [`${l.region} ${d.boss}`] : []),
        ...d.chests.map((c) => `${l.region} ${c}`),
      ]),
    ),
    (x) => {
      const [region, what] = split(x);
      if (what.startsWith('boss.')) return bosses.has(what);
      const flag = flagged(region, Number(what));
      return (
        flag === undefined ||
        (flag.startsWith(BOSS_CLEARED)
          ? bosses.has(flag.slice(BOSS_CLEARED.length))
          : setters.includes(`"${flag}"`))
      );
    },
  );
  row(
    'bestiary',
    lists.lands.flatMap((l) => [
      ...indexOf(l.region, 'creature')
        .map((c) => c.id)
        .filter(isTallied),
      ...indexOf(l.region, 'boss').map((b) => b.id),
    ]),
    (id) => there.has(id) || bosses.has(id),
  );
  row(
    'crafting',
    Object.keys(ITEMS).filter((id) => !lists.apart.includes(id.slice('item.'.length))),
    (id) => have.has(id),
  );
  const requests = requestTable();
  row(
    'requests',
    lists.lands.flatMap((l) => [...l.requests, ...l.threads.flat()]).map((id) => `request.${id}`),
    (id) => {
      const r = requests[id]!;
      const giver = 'npc' in r.giver ? NPCS[r.giver.npc] !== undefined : true;
      // Any one of its ways is enough: its creatures are there, and its goods can be had.
      return (
        giver &&
        r.solutions.some((s) =>
          s.steps.every(
            (o) =>
              idsIn(o, 'creature').every((c) => there.has(c)) &&
              idsIn(o, 'boss').every((b) => bosses.has(b)) &&
              idsIn(o, 'item').every((i) => have.has(i) || r.give?.some((g) => g.item === i)),
          ),
        )
      );
    },
  );
  row(
    'people',
    lists.lands.flatMap((l) => [
      ...l.people.map((p) => `npc.${p}`),
      ...l.halls.map(([bx, by]) => `${l.region} ${bx},${by}`),
    ]),
    (x) => {
      if (x.startsWith('npc.')) return NPCS[x] !== undefined;
      const [region, b] = split(x);
      const [bx, by] = b.split(',').map(Number) as [number, number];
      return [0, 1, 2, 3].some((i) =>
        [0, 1, 2, 3].some((j) => at(region, [bx * 4 + i, by * 4 + j])),
      );
    },
  );
  row(
    'lore',
    lists.lands.flatMap((l) => l.lore),
    (id) => kinds.has(fragmentFixture(id)),
  );
  return rows;
}
