import type { BossDef } from './creatures/bosses/types';
import type { CreatureDef, FeedDef, RoamerDef, SpawnerDef } from './creatures/types';
import type { Rumor } from './chat/types';
import type { Dialogue, NpcDef, ShopDef } from './dialogue/types';
import type { FriendDef } from './people/friendshipTypes';
import type { PersonDef } from './people/index';
import type { PlaceDef, PlaceSpot } from './people/placeTypes';
import type { PoiDef, SecretDef } from './pois/types';
import type { RequestDef, ThreadDef } from './requests/types';
import type { BuiltDungeon } from './world/dungeons/build';
import type { FixtureDef, RoomDef } from './world/fixtures';
import type { RumorDef } from './world/rumorTypes';
import { indexedRegion, INDEX_CREATURES, type IndexKind } from './regionIndex';

/**
 * The content registry (POW-M8-00). A region's creatures, people, requests, dialogue, places,
 * POIs and rumors come in one typed record, its pack, and every read of region content in the
 * sim, the UI and the renderer goes through the lookups here. A pack is registered once; a lookup
 * of something whose pack is not registered throws with the id and its region. Nothing here ever
 * returns a stand-in.
 *
 * Shared content (items, skills, balance, base chat templates) is not here: it is always loaded.
 * What every region has, whether its pack is loaded or not, is in `./regionIndex`.
 */

type Table<T> = Readonly<Record<string, T>>;

/** One region's content. */
export interface RegionPack {
  region: string;
  creatures: {
    defs: Table<CreatureDef>;
    bosses: Table<BossDef>;
    /** Creatures that walk a daily route, by creature id. */
    roamers: Table<RoamerDef>;
    /** What a creature takes from a hand, by creature id. */
    feeds: Table<FeedDef>;
  };
  spawners: Table<SpawnerDef>;
  /** Reads a spawner kind that is not in the table, for land with too many to list (POW-M11-03). */
  madeSpawner?: (kind: string) => SpawnerDef | undefined;
  requests: Table<RequestDef>;
  threads: readonly ThreadDef[];
  people: {
    defs: Table<PersonDef>;
    /** Friendship content, in its order. */
    friends: readonly FriendDef[];
    /** What a partner leaves in the basket, by NPC id. */
    partnerGifts: Table<{ item: string; qty: number }>;
  };
  places: {
    /** In their saved order: place indices are saved, so a pack only ever appends. */
    defs: Table<PlaceDef>;
    spots: Table<PlaceSpot>;
    /** The ways between the crowd's places (POW-M12-16): the two joined, then the bends, as `x,y`. */
    ways?: readonly string[];
  };
  pois: {
    defs: Table<PoiDef>;
    secrets: readonly SecretDef[];
  };
  dialogue: {
    npcs: Table<NpcDef>;
    shops: Table<ShopDef>;
    dialogues: Table<Dialogue>;
  };
  chat: {
    /** Hints Travelers repeat (design/12 4.6). */
    rumors: readonly Rumor[];
    /** Places told on the map (POW-M4-06), by id. */
    mapRumors: Table<RumorDef>;
  };
  /**
   * Text the pack brings, added to the string tables when it is registered: request lines (also
   * shown in talk) and dialogue lines (friendship). A key a shared table already has keeps its text.
   */
  strings: {
    requests: Table<string>;
    dialogue: Table<string>;
  };
  /** The region's dungeons, with their rooms and fixtures. Absent: none, or (Dawnmeadow) always loaded. */
  dungeons?: readonly BuiltDungeon[];
  /** Fixtures that stand in the open and belong to no dungeon (POW-M11-02). */
  fixtures?: readonly FixtureDef[];
  /** Rooms of a region whose rooms are its own (the slice). Absent: the world's rooms. */
  rooms?: readonly RoomDef[];
}

/** One kind of keyed content, merged over the registered packs. */
class Kind<T> {
  /** Merged, in registration order (creatures: in index order). Mutated in place, never replaced. */
  readonly all: Record<string, T> = {};
  readonly owner = new Map<string, string>();

  constructor(
    readonly label: string,
    /** The index kind that knows which region an id belongs to, if any. */
    readonly indexKind?: IndexKind,
    /** A fixed order to keep the merged table in. */
    readonly order?: readonly string[],
  ) {}

  /** Ids in `t` that another region already registered. */
  clashes(t: Table<T>, region: string, seen: Map<string, string>): string[] {
    const out: string[] = [];
    for (const id of Object.keys(t)) {
      const other = this.owner.get(id) ?? seen.get(id);
      if (other !== undefined && other !== region)
        out.push(`${this.label} "${id}" is in both "${other}" and "${region}"`);
      seen.set(id, region);
    }
    return out;
  }

  add(t: Table<T>, region: string): void {
    for (const [id, v] of Object.entries(t)) {
      this.all[id] = v;
      this.owner.set(id, region);
    }
    if (this.order) {
      const rank = new Map(this.order.map((id, i) => [id, i]));
      const ids = Object.keys(this.all).sort(
        (a, b) => (rank.get(a) ?? Infinity) - (rank.get(b) ?? Infinity),
      );
      const vals = ids.map((id) => this.all[id] as T);
      for (const id of ids) delete this.all[id];
      ids.forEach((id, i) => (this.all[id] = vals[i]!));
    }
  }

  /**
   * The entry; undefined for an id that is not of this kind in any loaded pack (a creature that
   * walks no route has no roamer entry); a throw for an id whose region's pack is not loaded.
   */
  find(id: string): T | undefined {
    const v = this.all[id];
    if (v !== undefined) return v;
    const region = this.indexKind ? indexedRegion(this.indexKind, id) : undefined;
    if (region !== undefined && !packs.has(region)) throw notLoaded(this.label, id, region);
    return undefined;
  }

  get(id: string): T {
    const v = this.find(id);
    if (v === undefined)
      throw new Error(
        `content: ${this.label} "${id}" is in no registered pack (registered: ${registeredRegions().join(', ') || 'none'})`,
      );
    return v;
  }

  clear(): void {
    for (const id of Object.keys(this.all)) delete this.all[id];
    this.owner.clear();
  }
}

const notLoaded = (label: string, id: string, region: string): Error =>
  new Error(`content: ${label} "${id}" is in region "${region}", whose pack is not registered`);

const packs = new Map<string, RegionPack>();
/** Registered packs in registration order, for the list kinds. */
const order: RegionPack[] = [];
/** The list kinds merged over the registered packs, made again at each registration. */
const lists: {
  threads: readonly ThreadDef[];
  friends: readonly FriendDef[];
  secrets: readonly SecretDef[];
  rumors: readonly Rumor[];
} = { threads: [], friends: [], secrets: [], rumors: [] };

function relist(): void {
  lists.threads = order.flatMap((p) => p.threads);
  lists.friends = order.flatMap((p) => p.people.friends);
  lists.secrets = order.flatMap((p) => p.pois.secrets);
  lists.rumors = order.flatMap((p) => p.chat.rumors);
}

const creatures = new Kind<CreatureDef>(
  'creature',
  'creature',
  INDEX_CREATURES.map((c) => c.id),
);
const bosses = new Kind<BossDef>('boss', 'boss');
const roamers = new Kind<RoamerDef>('roamer', 'creature');
const feeds = new Kind<FeedDef>('feed');
const spawners = new Kind<SpawnerDef>('spawner');
const requests = new Kind<RequestDef>('request');
const people = new Kind<PersonDef>('person');
const partnerGifts = new Kind<{ item: string; qty: number }>('partner gift');
const places = new Kind<PlaceDef>('place', 'place');
const placeSpots = new Kind<PlaceSpot>('place spot', 'place');
const pois = new Kind<PoiDef>('poi', 'poi');
const npcs = new Kind<NpcDef>('npc', 'npc');
const shops = new Kind<ShopDef>('shop');
const dialogues = new Kind<Dialogue>('dialogue');
const mapRumors = new Kind<RumorDef>('map rumor');
const friends = new Kind<FriendDef>('friend');
const requestStrings = new Kind<string>('request string');
const dialogueStrings = new Kind<string>('dialogue string');

/** Every keyed kind with the part of a pack it reads. */
const KEYED: readonly [Kind<unknown>, (p: RegionPack) => Table<unknown>][] = [
  [creatures, (p) => p.creatures.defs],
  [bosses, (p) => p.creatures.bosses],
  [roamers, (p) => p.creatures.roamers],
  [feeds, (p) => p.creatures.feeds],
  [spawners, (p) => p.spawners],
  [requests, (p) => p.requests],
  [people, (p) => p.people.defs],
  [partnerGifts, (p) => p.people.partnerGifts],
  [places, (p) => p.places.defs],
  [placeSpots, (p) => p.places.spots],
  [pois, (p) => p.pois.defs],
  [npcs, (p) => p.dialogue.npcs],
  [shops, (p) => p.dialogue.shops],
  [dialogues, (p) => p.dialogue.dialogues],
  [mapRumors, (p) => p.chat.mapRumors],
  [friends, (p) => Object.fromEntries(p.people.friends.map((f) => [f.npc, f]))],
  [requestStrings, (p) => p.strings.requests],
  [dialogueStrings, (p) => p.strings.dialogue],
] as [Kind<unknown>, (p: RegionPack) => Table<unknown>][];

/** The ids of the list kinds, so two packs cannot both define one. */
const LISTED: readonly [string, (p: RegionPack) => readonly { id: string }[]][] = [
  ['thread', (p) => p.threads],
  ['secret', (p) => p.pois.secrets],
  ['rumor', (p) => p.chat.rumors],
];

/**
 * Registers a region's pack. The same region again is a no-op. A pack that defines an id another
 * registered pack already defines (or defines one twice in a list) fails, and registers nothing.
 */
export function registerPack(pack: RegionPack): void {
  if (packs.has(pack.region)) return;
  const problems: string[] = [];
  for (const [kind, part] of KEYED)
    problems.push(...kind.clashes(part(pack), pack.region, new Map()));
  for (const [label, part] of LISTED) {
    const mine = new Set<string>();
    const theirs = new Map<string, string>();
    for (const p of order) for (const x of part(p)) theirs.set(x.id, p.region);
    for (const x of part(pack)) {
      const other = theirs.get(x.id) ?? (mine.has(x.id) ? pack.region : undefined);
      if (other !== undefined)
        problems.push(`${label} "${x.id}" is in both "${other}" and "${pack.region}"`);
      mine.add(x.id);
    }
  }
  if (problems.length > 0)
    throw new Error(`content: pack "${pack.region}" not registered: ${problems.join('; ')}`);
  for (const [kind, part] of KEYED) kind.add(part(pack), pack.region);
  packs.set(pack.region, pack);
  order.push(pack);
  relist();
  generation++;
  for (const l of listeners) l(pack);
}

const listeners: ((pack: RegionPack) => void)[] = [];

/**
 * Calls `listener` with every pack registered so far, then with each one registered later. For
 * tables outside the registry that a pack adds to (the string tables).
 */
export function onPackRegistered(listener: (pack: RegionPack) => void): void {
  listeners.push(listener);
  for (const p of order) listener(p);
}

/** Counts registrations and resets, so a table made from region content knows when to make itself again. */
let generation = 0;

/**
 * A value made from registered content, made on first read and again whenever a pack has been
 * registered since. Region content must never be read while a module is imported: the game
 * imports every module before boot registers the packs.
 */
export function derived<T>(make: () => T): () => T {
  let at = -1;
  let v: T;
  return () => {
    if (at !== generation) {
      v = make();
      at = generation;
    }
    return v;
  };
}

/** The dungeons a region's pack brought. None while the pack is not registered. */
export const packDungeons = (region: string): readonly BuiltDungeon[] =>
  packs.get(region)?.dungeons ?? [];

export function hasPack(region: string): boolean {
  return packs.has(region);
}

/** The regions whose packs are registered, in registration order. */
export function registeredRegions(): readonly string[] {
  return order.map((p) => p.region);
}

/** Forgets every pack. Tests only: the game never unloads content. */
export function resetRegistry(): void {
  for (const [kind] of KEYED) kind.clear();
  made.clear();
  packs.clear();
  order.length = 0;
  relist();
  generation++;
}

/** The merged view of a kind is only meaningful once something is registered. */
function loaded<T>(t: T): T {
  if (order.length === 0) throw new Error('content: read before any region pack was registered');
  return t;
}

// ---- Creatures ----

/** A creature by id. Throws for an id in no registered pack. */
export const creatureDef = (id: string): CreatureDef => creatures.get(id);
/** A creature by id, or undefined for an id no region has. Throws if its pack is not registered. */
export const findCreature = (id: string): CreatureDef | undefined => creatures.find(id);
/** Every registered creature, by id, in index order. */
export const creatureTable = (): Table<CreatureDef> => loaded(creatures.all);

export const findBoss = (id: string): BossDef | undefined => bosses.find(id);
export const bossTable = (): Table<BossDef> => loaded(bosses.all);

export const findRoamer = (creature: string): RoamerDef | undefined => roamers.find(creature);
export const roamerTable = (): Table<RoamerDef> => loaded(roamers.all);

export const findFeed = (creature: string): FeedDef | undefined => feeds.find(creature);
export const feedTable = (): Table<FeedDef> => loaded(feeds.all);

/** Spawner kinds read so far that no table lists. */
const made = new Map<string, SpawnerDef>();
export function findSpawner(kind: string): SpawnerDef | undefined {
  const known = spawners.find(kind) ?? made.get(kind);
  if (known) return known;
  for (const p of order) {
    const def = p.madeSpawner?.(kind);
    if (def) {
      made.set(kind, def);
      return def;
    }
  }
  return undefined;
}
export const spawnerTable = (): Table<SpawnerDef> => loaded(spawners.all);

// ---- Requests and Threads ----

export const findRequest = (id: string): RequestDef | undefined => requests.find(id);
export const requestTable = (): Table<RequestDef> => loaded(requests.all);
export const threadList = (): readonly ThreadDef[] => loaded(lists.threads);

// ---- People and places ----

export const findPerson = (npc: string): PersonDef | undefined => people.find(npc);
export const peopleTable = (): Table<PersonDef> => loaded(people.all);
export const friendList = (): readonly FriendDef[] => loaded(lists.friends);
export const findFriend = (npc: string): FriendDef | undefined => friends.find(npc);
export const findPartnerGift = (npc: string): { item: string; qty: number } | undefined =>
  partnerGifts.find(npc);
export const partnerGiftTable = (): Table<{ item: string; qty: number }> =>
  loaded(partnerGifts.all);

export const findPlace = (id: string): PlaceDef | undefined => places.find(id);
export const placeTable = (): Table<PlaceDef> => loaded(places.all);
/** The ways between a land's places, or none when its pack is not loaded. */
export const waysOf = (region: string): readonly string[] => packs.get(region)?.places.ways ?? [];
export const findPlaceSpot = (id: string): PlaceSpot | undefined => placeSpots.find(id);

// ---- POIs ----

export const poiTable = (): Table<PoiDef> => loaded(pois.all);
/** The secrets of the registered regions, in their order. */
export const secretList = (): readonly SecretDef[] => loaded(lists.secrets);

// ---- Dialogue ----

export const findNpc = (id: string): NpcDef | undefined => npcs.find(id);
export const npcTable = (): Table<NpcDef> => loaded(npcs.all);
export const findShop = (id: string): ShopDef | undefined => shops.find(id);
export const shopTable = (): Table<ShopDef> => loaded(shops.all);
export const findDialogue = (id: string): Dialogue | undefined => dialogues.find(id);
export const dialogueTable = (): Table<Dialogue> => loaded(dialogues.all);

// ---- Chat and the map ----

/** The rumors of the registered regions, in their order. */
export const rumorList = (): readonly Rumor[] => loaded(lists.rumors);
/** The rumors of one land, when its pack is registered (POW-M12-25): people talk about where they are. */
export const rumorsOf = (region: string): readonly Rumor[] =>
  packs.get(region)?.chat.rumors ?? [];
export const findMapRumor = (id: string): RumorDef | undefined => mapRumors.find(id);

// ---- Rooms ----

/** The rooms a region's own pack brings, or undefined when its rooms are the world's. */
export function packRooms(region: string): readonly RoomDef[] | undefined {
  const p = packs.get(region);
  if (p) return p.rooms;
  if (indexedRegion('region', region) !== undefined)
    throw new Error(
      `content: the rooms of region "${region}" are in its pack, which is not registered`,
    );
  return undefined;
}

/** A pack with nothing in it yet, for a region whose content is only partly written. */
export function emptyPack(region: string): RegionPack {
  const none = {} as const;
  return {
    region,
    creatures: { defs: none, bosses: none, roamers: none, feeds: none },
    spawners: none,
    requests: none,
    threads: [],
    people: { defs: none, friends: [], partnerGifts: none },
    places: { defs: none, spots: none },
    pois: { defs: none, secrets: [] },
    dialogue: { npcs: none, shops: none, dialogues: none },
    chat: { rumors: [], mapRumors: none },
    strings: { requests: none, dialogue: none },
  };
}

/** A keyed table of a list, by id. For packs. */
export const byId = <T extends { id: string }>(list: readonly T[]): Readonly<Record<string, T>> =>
  Object.fromEntries(list.map((x) => [x.id, x]));
