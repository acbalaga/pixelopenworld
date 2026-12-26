import { registerBootPacks } from './packs';
import {
  bossTable,
  creatureTable,
  dialogueTable,
  npcTable,
  peopleTable,
  placeTable,
  poiTable,
  requestTable,
  shopTable,
  spawnerTable,
} from '../../src/content/registry';
import { dungeonTable } from '../../src/content/world/dungeons';
import type { PoiDef } from '../../src/content/pois';

/**
 * Region content merged over every pack (POW-M8-00), for tests and tools: the tables the content
 * barrels exported before the registry. The game reads the same content through
 * `src/content/registry`. Importing this registers the packs, as the vitest setup does.
 */
registerBootPacks();

export const CREATURES = creatureTable();
export const SPAWNERS = spawnerTable();
export const BOSSES = bossTable();
export const DIALOGUES = dialogueTable();
export const NPCS = npcTable();
export const SHOPS = shopTable();
export const PEOPLE = peopleTable();
export const PLACES = placeTable();
export const POIS = poiTable();
export const REQUESTS = requestTable();

export const poisOf = (region: string): readonly PoiDef[] =>
  Object.values(POIS).filter((p) => p.region === region);

export const DUNGEONS = dungeonTable();
