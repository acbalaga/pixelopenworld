import {
  spotOf,
  TALLY,
  tileOfSpot,
  type LandTally,
  type Tallies,
} from '../content/completion/types';
import { FISH } from '../content/fishing/fish';
import { ITEMS } from '../content/items';
import { PLACES } from '../content/lore/theory';
import { PATHS } from '../content/paths';
import { indexOf } from '../content/regionIndex';
import { SKILLS } from '../content/skills';
import { WAYSTONES } from '../content/world/waystones';
import { formsKnown } from './forms';
import { heartsOf } from './friendship';
import { getComp, query, type EntityId } from './kernel/entities';
import { loreOf } from './lore';
import { currentRegion } from './region';
import type { SimState } from './state';
import { BOSS_CLEARED } from './systems/dungeon';
import { chunkKeyOfTile, tileOf, type Deltas } from './world/deltas';
import { CHUNK_TILES } from './world/chunk';
import { isRevealed } from './world/fog';

/**
 * The Chronicle's tally (POW-M10-10, design/10 "What 100% means"): ten categories, each counted from what
 * the save already holds, so nothing here is kept and nobody loses what they did before there was a
 * tally. What each land has comes from lists that load after the game starts (`content/late/lands.ts`).
 */

export const CATEGORIES = [
  'map',
  'waystones',
  'dungeons',
  'bestiary',
  'skills',
  'crafting',
  'requests',
  'people',
  'paths',
  'lore',
] as const;
export type CategoryId = (typeof CATEGORIES)[number];

export interface Count {
  have: number;
  total: number;
}
export interface Category extends Count {
  id: CategoryId;
  /** By land, where the category has lands. */
  lands: ({ region: string } & Count)[];
}

export const isTallied = (creature: string): boolean => !creature.endsWith('training_dummy');

const count = <T>(list: readonly T[], of: (x: T) => boolean): Count => ({
  have: list.filter(of).length,
  total: list.length,
});

/** Whether the chest on a tile of a land has been opened, from what the save keeps of that land. */
function openedIn(state: SimState, region: string): (spot: number) => boolean {
  const live = new Set<number>();
  const here = region === currentRegion(state);
  if (here)
    for (const id of query(state.entities, 'fixture', 'pos'))
      if (getComp(state.entities, id, 'fixture')?.open) {
        const { tx, ty } = tileOf('fixture', getComp(state.entities, id, 'pos')!);
        live.add(spotOf(tx, ty));
      }
  const deltas: Deltas | undefined = here ? state.deltas : state.elsewhere?.[region];
  return (spot) => {
    if (live.has(spot)) return true;
    const [tx, ty] = tileOfSpot(spot);
    const objects = deltas?.[chunkKeyOfTile(tx, ty)]?.objects;
    if (!objects) return false;
    const end = `@${tx % CHUNK_TILES},${ty % CHUNK_TILES}`;
    return Object.entries(objects).some(
      ([key, d]) => key.endsWith(end) && (d.fixture as { open?: boolean } | null)?.open === true,
    );
  };
}

/** The chunks of a land with ground in them, as keys of its fog. */
const chunksOf = (land: LandTally): string[] =>
  land.chunks.flatMap((row, y) =>
    [...parseInt(row, 16).toString(2)]
      .reverse()
      .flatMap((bit, x) => (bit === '1' ? [`${x},${y}`] : [])),
  );

/** The ten categories, from the save and the lists of what every land has. */
export function tally(state: SimState, who: EntityId, lists: Tallies): Category[] {
  const journal = getComp(state.entities, who, 'journal');
  const flags = new Set(journal?.flags ?? []);
  const points = getComp(state.entities, who, 'skills')?.points ?? {};
  const kills = state.ledger.kills;
  const met = (id: string): boolean =>
    (kills[id] ?? 0) > 0 || journal?.bestiary?.[id]?.befriended === true;
  const beaten = (id: string): boolean => flags.has(`${BOSS_CLEARED}${id}`) || (kills[id] ?? 0) > 0;
  const finished = (id: string): boolean => {
    const r = journal?.requests[`request.${id}`];
    return r?.state === 'done' || r?.doneDay !== undefined;
  };
  const lore = loreOf(state);
  const found = new Set(lore.found.map((f) => f.id));
  const made = new Set(Object.values(state.ledger.itemsMade).flatMap((t) => Object.keys(t)));

  const byLand = (of: (l: LandTally) => Count): Category['lands'] =>
    lists.lands.map((l) => ({ region: l.region, ...of(l) })).filter((l) => l.total > 0);
  const add = (id: CategoryId, lands: Category['lands'], more?: Count): Category => ({
    id,
    lands,
    have: lands.reduce((n, l) => n + l.have, more?.have ?? 0),
    total: lands.reduce((n, l) => n + l.total, more?.total ?? 0),
  });
  const plus = (...cs: Count[]): Count => ({
    have: cs.reduce((n, c) => n + c.have, 0),
    total: cs.reduce((n, c) => n + c.total, 0),
  });

  return [
    add(
      'map',
      byLand((l) => {
        const fog = state.map.fog[l.region] ?? {};
        return count(chunksOf(l), (key) => /[^0]/.test(fog[key] ?? ''));
      }),
    ),
    add(
      'waystones',
      byLand((l) =>
        count(WAYSTONES[l.region] ?? [], (w) =>
          state.map.waystones.includes(`${l.region}:${w.id}`),
        ),
      ),
    ),
    add(
      'dungeons',
      byLand((l) => {
        const opened = openedIn(state, l.region);
        return count(
          l.dungeons,
          (d) => (!d.boss || flags.has(`${BOSS_CLEARED}${d.boss}`)) && d.chests.every(opened),
        );
      }),
    ),
    add(
      'bestiary',
      byLand((l) =>
        plus(
          count(
            indexOf(l.region, 'creature').filter((c) => isTallied(c.id)),
            (c) => met(c.id),
          ),
          count(indexOf(l.region, 'boss'), (b) => beaten(b.id)),
        ),
      ),
    ),
    add(
      'skills',
      [],
      count(Object.keys(SKILLS), (id) => (points[id] ?? 0) >= TALLY.master),
    ),
    add(
      'crafting',
      [],
      count(
        Object.keys(ITEMS).filter((id) => !lists.apart.includes(id.slice('item.'.length))),
        (id) => made.has(id),
      ),
    ),
    add(
      'requests',
      byLand((l) =>
        plus(
          count(l.requests, finished),
          count(l.threads, (stages) => stages.every(finished)),
        ),
      ),
    ),
    add(
      'people',
      byLand((l) =>
        plus(
          count(l.people, (npc) => heartsOf(state, `npc.${npc}`) >= TALLY.hearts),
          count(l.halls, ([bx, by]) => isRevealed(state.map.fog[l.region] ?? {}, bx, by)),
        ),
      ),
    ),
    add(
      'paths',
      [],
      count(
        Object.values(PATHS).filter((p) => !p.hidden),
        (p) => (getComp(state.entities, who, 'paths')?.earned ?? []).includes(p.id),
      ),
    ),
    add(
      'lore',
      byLand((l) => count(l.lore, (id) => found.has(id))),
      { have: lore.been.length, total: PLACES },
    ),
  ];
}

/** Percent of a count: 0 for none, 1 once there is any, 100 only when it is whole. */
export const pctOf = (c: Count): number =>
  c.have === 0 || c.total === 0
    ? 0
    : c.have >= c.total
      ? 100
      : Math.min(99, Math.max(1, Math.floor((c.have * 100) / c.total)));

/** The whole: the ten categories weigh the same. 100 only when every one of them is whole. */
export function wholePct(cs: readonly Category[]): number {
  if (cs.every((c) => c.have >= c.total)) return 100;
  const sum = cs.reduce((n, c) => n + (c.total === 0 ? 0 : (c.have * 100) / c.total), 0);
  return Math.min(99, sum > 0 ? Math.max(1, Math.floor(sum / cs.length)) : 0);
}

export const BEYOND = [
  'grandmaster',
  'hiddenPaths',
  'forms',
  'singulars',
  'legends',
  'first',
] as const;
export type BeyondId = (typeof BEYOND)[number];

/** What a player has that no list asks for. Only what they have: how many there are is not said. */
export function beyond(state: SimState, who: EntityId): Record<BeyondId, number> {
  const journal = getComp(state.entities, who, 'journal');
  const earned = getComp(state.entities, who, 'paths')?.earned ?? [];
  const points = getComp(state.entities, who, 'skills')?.points ?? {};
  return {
    grandmaster: Object.keys(SKILLS).filter((id) => (points[id] ?? 0) >= TALLY.grandmaster).length,
    hiddenPaths: earned.filter((id) => PATHS[id]?.hidden).length,
    forms: formsKnown(state, who).length,
    singulars: Object.values(journal?.singulars ?? {}).filter((s) => s.done).length,
    legends: FISH.filter(
      (f) =>
        f.legend &&
        (state.fishing.records[f.item] !== undefined ||
          (f.item === 'item.old_gnarl' && state.fishing.gnarl)),
    ).length,
    first: [...(state.rankings?.boards.values() ?? [])].filter((b) => b.playerRank === 1).length,
  };
}
