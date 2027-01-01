import { creatureTable, findPlace, findPlaceSpot, registeredRegions } from '../content/registry';
import { indexedRegion } from '../content/regionIndex';
import { REGION_CROWD } from '../content/balance/travelers';
/**
 * Dev-only slice hooks for the Gate G1 playtest and the scripted e2e run: a control scheme toggle
 * on the HUD and a small read-only view of the run on `window.__pow`. Imported only behind
 * `import.meta.env.DEV`, so none of it reaches the production bundle (tools/check-dev-absent.ts).
 */

import { FRIENDSHIP } from '../content/balance/people';
import { addPoints } from '../sim/friendship';
import { FULL_INN_LAYOUT } from '../content/furniture/pieces';
import './dev.css';
import type { ControlScheme, SettingsStore } from '../platform/settings';
import { CROP_LIST } from '../content/farming/crops';
import { DAY_TICKS, needOf } from '../sim/farming';
import { dayIndex, seasonOf } from '../sim/time';
import { ANIMAL_BY_ID, ANIMAL_NAMES } from '../content/husbandry/animals';
import { spawnCreature } from '../sim/combat/enemy';
import type { Command } from '../sim/kernel/commands';
import { addItem, countItem, equip, give, learnRecipe } from '../sim/items';
import { earnCoin, madeItems } from '../sim/ledger';
import { getComp, query, type EntityId } from '../sim/kernel/entities';
import { addXp, offerTrial, passTrial } from '../sim/skills';
import type { SimState } from '../sim/state';
import type { StatusId } from '../content/combat/statuses';
import { elementHitsWorld } from '../sim/elements';
import { applyStatus } from '../sim/statuses';
import { onlineCount, routeMinutes } from '../sim/travelers/crowd';
import { dayIndexOf, localMinute } from '../sim/travelers/schedule';
import { deliver } from '../sim/mail';
import { friendAskNow } from '../sim/chat/engine';
import { makeFriends, remember } from '../sim/travelers/social';
import { HOMESTEAD, HOUSING } from '../content/balance/housing';
import { FARMING } from '../content/balance/farming';
import { stoneKey } from '../content/world/waystones';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { farSim } from '../sim/far/hook';
import { newFarState } from '../sim/farState';
import { FAR_LAND_IDS } from '../content/world/unwritten/lands';
import { CARAVANS, CARAVAN_TOWNS } from '../content/balance/caravans';
import { shortagesOf } from '../sim/automation/caravan';
import { siteById } from '../sim/sites';
import { build, grantDeed, whyNotBuild } from '../sim/homestead';
import { PLAYER_SHOP as SHOP } from '../content/balance/shop';
import { ceilOf, fairOf, today } from '../sim/shop';
import { HOUSE_1 } from '../content/world/interiors';
import { AUTOMATION } from '../content/balance/automation';
import { PATROL_ZONES } from '../content/automation/patrol';
import { partOf } from '../sim/storage';
import { recOf } from '../sim/automation/rate';
import { advanceRoutine } from '../sim/automation/routine';
import { storeOf } from '../sim/automation/places';
import { enlistCompanion } from '../sim/automation/workers';
import { addRenown } from '../sim/renown';
import { demoteAll, travelerViews } from '../sim/travelers/entities';
import { learnTechnique } from '../sim/combat/techniques';
import { identitiesOf } from '../sim/travelers/generate';
import { travelerListings } from '../sim/party';
import { startBout } from '../sim/pitBouts';
import { addFlag } from '../sim/travelers/pit';
import { PIT } from '../content/balance/travelers';
import { PLACE_LIST, placeIdx } from '../sim/travelers/lists';

/** What the hooks need from the running scene. */
const campFire = (): readonly [number, number] => findPlaceSpot('wayside.river_camp')!.focus!;

export interface SliceHookContext {
  state: SimState;
  who: EntityId;
  settings: SettingsStore;
  /** Queues a command for the next tick, the way the UI does. */
  command: (c: Command) => void;
  /** Posts a World chat line (dev screenshots). */
  say: (
    from: string,
    text: string,
    opts?: { toYou?: boolean; offer?: { id: string; text: string }[] },
  ) => void;
  /** The inputs that last stopped Patrol (POW-M7-06), for a failing test to show. */
  patrolStopBy?: () => string[];
  /** Loads a region's content pack, so a dev spawn can bring in a creature from it (POW-M8-00). */
  loadPack?: (region: string) => Promise<void>;
}

/** The view a test reads. Plain data, no live references. */
export interface PowSnapshot {
  scheme: ControlScheme;
  tick: number;
  requests: Record<string, { state: string; progress: number }>;
  coin: number;
  recipes: string[];
  held: Record<string, number>;
}

/** Test and playtest access. Dev builds only. */
export interface PowDevApi {
  snapshot(): PowSnapshot;
  /** The regions whose content packs are registered, in the order they arrived (POW-M8-00). */
  packs(): readonly string[];
  /** The tile the avatar stands on, or null (POW-M8-00, for the region border spec). */
  tile(): { x: number; y: number } | null;
  /**
   * Dev only (POW-M8-07 part D): the ride under way, with how many of the chunks that a phone's view
   * round the avatar takes in are not loaded.
   */
  rail(): { aboard: boolean; speed: number; missing: number };
  /** Dev only: opens the Pit, sends four duelists and sixteen onlookers there, and starts a bout once two duelists are on screen (M5-30, M6-21). */
  stagePit(): number;
  /**
   * Dev only (M6-02): leases and tills the reeve's field and plants it at mixed stages, one plot
   * ripe, one wet, so a screenshot shows every stage. Gives a hoe, a can and seeds.
   */
  stageField(): void;
  /**
   * Dev only (M6-03): leases both pens and fills them, four hens in one and four sheep in the other,
   * at mixed moods and hearts, troughs full and goods waiting, for a screenshot of a full pen.
   */
  stagePens(): void;
  /** Dev only (M6-32): puts a short bow in hand with a quiver, so the HUD shows the arrow count. */
  stageBow(): void;
  /** Dev only (M6-07): fills the inn room with all twelve pieces, or empties it, for a screenshot. */
  furnishRoom(full: boolean): void;
  /** Owns house 1, furnished, with a friend due to call (POW-M6-13). Returns the friend's handle. */
  stageHouse(): string;
  /** A licensed shop with today's stall booked and a few lines on it, for a screenshot (POW-M6-11). */
  stageShop(): void;
  /** Brin at two hearts, a few friends begun, and a gift in the bag, for a screenshot (POW-M6-09). */
  stageHearts(): void;
  /** Dev only (M6-08): the deed, a purse and materials, then the land built out: `full` fills every cap, else a few of each. Puts the avatar on the land. */
  stageHomestead(full: boolean): void;
  /** Mends the Waystone of the outpost the player stands at, and gives the coin and goods to claim it. */
  stageOutpost(): void;
  /**
   * Somebody who can send a caravan: a hired hand, the trade, a name in every town, goods in the chest, and a
   * storehouse at the outpost the player stands at, if it is theirs.
   */
  stageCaravans(): void;
  /** Dev only (M6-06): owns a ram and a moorhound; brings one out, riding it or not (POW-M6-06). */
  stageCompanion(kind: 'ram' | 'moorhound', ride: boolean): void;
  /**
   * Dev only (POW-M7-20): ready for a first Routine: Renown 20 and coin for a claim, the Hedge Warden
   * settled, Mining 15 with the copper vein proved and its pace measured, and a burrow mole enlisted.
   */
  stageRoutines(): void;
  /**
   * Dev only (POW-M7-06): ready to Patrol the commons: the Hedge Warden settled, ten hand kills of
   * every creature there, an iron sword worn and a two-rule Tactics set.
   */
  stagePatrol(): void;
  /** Dev only (POW-M7-06): the zone Patrol runs in (null when off) and the kills it has made. */
  patrol(): { zone: string | null; kills: number; stop: string | null; by: string[] };
  /**
   * Dev only (POW-M7-15): a pantry and a seed box in the inn room, raw meat and turnip seeds in
   * the bag, and the avatar facing the storage chest in the square. False if no chest is here.
   */
  stageStorage(): boolean;
  /** Dev only (POW-M7-15): what each storage compartment holds, by item. */
  storage(): Record<string, Record<string, number>>;
  /** Dev only (POW-M7-20): stands the avatar on a tile of the current region, for a claim's crate. */
  toTile(tx: number, ty: number): void;
  /** Dev only (POW-M7-20): works every Routine `hours` in-game hours, as if that time had passed playing. */
  workHours(hours: number): void;
  /** Dev only (POW-M7-20): what a claim's crate holds, by item. */
  crate(id: string): Record<string, number>;
  /** Dev only (POW-M7-20): stands the avatar one tile south of a person, facing them. False if not here. */
  standBy(npc: string): boolean;
  /** Dev only (M6-05): the fight on the line right now, or null when nothing is cast. For a bot that plays a catch. */
  fishing(): {
    phase: string;
    m: number;
    v: number;
    band: number;
    fill: number;
    item: string;
  } | null;
  /** Dev only: puts the player in a guild, as if they had joined (M5-08). */
  joinGuild(id: number): void;
  /** The party (M5-07): member handles, and the listings on the finder. */
  party(): { members: string[]; listings: number };
  /** Places a creature one tile from the avatar, in the direction it faces. */
  /** Loads the creature's region pack first when it is not registered yet (POW-M8-00). */
  spawnFoeAhead(creatureId: string): Promise<void>;
  /** Posts a line to the World chat as a named speaker, for screenshots of glyph lines. */
  say(
    from: string,
    text: string,
    opts?: { toYou?: boolean; offer?: { id: string; text: string }[] },
  ): void;
  /** The crowd (M5-04): who is online, who is an entity, and their handles. */
  crowd(): {
    online: number;
    entities: number;
    handles: string[];
    atCamp: number;
    scenes: string[];
    asleep: number;
    /** Handles of the promoted Travelers asleep right now, so a check can wait on one by name. */
    asleepHandles: string[];
  };
  /** Makes the nearest promoted Traveler a friend, with a memory of a fight, for screenshots (M5-06). Returns the handle. */
  befriend(): string | null;
  /** Puts two letters in the mailbox, a note and a gift, from the nearest promoted Traveler, for screenshots (M5-12). */
  deliverLetters(): string | null;
  /**
   * Gives the nearest promoted Traveler a memory of the player and enough regard to ask to be friends,
   * and has them ask: left to the dice, one in three walks off first. Returns the handle (M5-06).
   */
  primeRequest(): string | null;
  /**
   * Sends up to `n` online Travelers, the closest by route first, to spend a social stretch at a
   * place (a camp, the inn, the guard yard). They walk there and the sim takes it from there: the
   * camp, scene planner and dice are untouched. `maxRank` keeps only Travelers whose top skill is
   * under that rank. For e2e specs that need people somewhere, not luck. Returns their handles.
   */
  sendTo(place: string, n: number, maxRank?: number): string[];
  /**
   * Dev only (POW-M8-07): has every online Traveler stand about in a rect of tiles of the current
   * region, so a hub with no places of its own yet can be measured full. It lends the rect to
   * Hearthford's square until the page reloads. Returns how many are online.
   */
  stageCrowdIn(rect: { x: number; y: number; w: number; h: number }): number;
  /** Puts the nearest promoted Traveler to sleep, AFK past the threshold, and makes them a friend so the card is reachable. Returns the handle (M5-31). */
  putToSleep(): string | null;
  /** Sends the nearest promoted Traveler to fight a creature set down beside it. Returns its handle. */
  travelerFight(creatureId: string): string | null;
  /** Puts items in the bag, as if gathered. */
  giveItem(item: string, qty: number, q?: 0 | 1 | 2 | 3, dur?: number): void;
  /** Uses an item from the bag, as its Use button does. For screenshots of elixirs and bombs. */
  useItem(item: string): void;
  /** Pays XP to a skill, as if earned. For screenshots and checks of the Skills tab. */
  giveXp(skill: string, amount: number): void;
  /** Gives an item if the bag lacks it and wears it. For screenshots of weapons and shields. */
  wear(item: string): void;
  /** Makes every gathering node ready or spent, for screenshots. */
  nodes(what: 'ready' | 'spent'): void;
  /** Left or right handed layout, for screenshots of the controls. */
  leftHanded(on: boolean): void;
  /** Offers or passes a Trial, for screenshots and checks of the Trials log. */
  trial(id: string, what: 'offer' | 'pass'): void;
  /** Sets skill points and teaches taught techniques, as if earned. For screenshots of loadouts. */
  rank(skill: string, points: number): void;
  learn(technique: string): void;
  /** Teaches a recipe, as if learned. For checks of the station sheet. */
  learnRecipe(recipe: string): void;
  /** Credits a deed `n` times, as if done. For screenshots of Paths. */
  deed(id: string, n: number): void;
  /** Pays coin into the purse, as a seed (dev only). For screenshots of shops. */
  giveCoin(n: number): void;
  /** Puts statuses on the avatar, as if applied by a spell. For screenshots of the status row. */
  statuses(ids: string[]): void;
  /** An element hits the world at a tile, as a bolt would. For screenshots of the set pieces. */
  element(element: string, tx: number, ty: number): void;
  /** Sets every living creature's Health to a percent of its maximum. For screenshots of boss phases. */
  foeHp(pct: number): void;
}

const TILE = 16;
// Sim facing is N, E, S, W as 0, 2, 4, 6.
const AHEAD: Record<number, [number, number]> = { 0: [0, -1], 2: [1, 0], 4: [0, 1], 6: [-1, 0] };

/** Adds the scheme toggle button and `window.__pow`. */
export function installSliceHooks(ctx: SliceHookContext): void {
  const { state, who, settings, command } = ctx;

  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'pow-dev-scheme';
  const label = (): void => {
    button.textContent = `Scheme: ${settings.get().controlScheme}`;
  };
  label();
  button.addEventListener('click', () => {
    settings.set({ controlScheme: settings.get().controlScheme === 'flow' ? 'classic' : 'flow' });
  });
  settings.subscribe(label);
  document.body.appendChild(button);

  const api: PowDevApi = {
    packs() {
      return [...registeredRegions()];
    },
    tile() {
      const pos = getComp(state.entities, who, 'pos');
      return pos ? { x: Math.floor(pos.x / 256 / TILE), y: Math.floor(pos.y / 256 / TILE) } : null;
    },
    rail() {
      const pos = getComp(state.entities, who, 'pos');
      const missing = new Set<string>();
      const w = state.stream?.source;
      for (const dx of [-12, 0, 12])
        for (const dy of [-21, 0, 21]) {
          const cx = Math.floor(((pos?.x ?? 0) / 256 / TILE + dx) / 32);
          const cy = Math.floor(((pos?.y ?? 0) / 256 / TILE + dy) / 32);
          if (w && !w.chunk(cx, cy)) missing.add(`${cx},${cy}`);
        }
      return {
        aboard: state.rail?.rider === who,
        speed: state.rail?.v ?? 0,
        missing: missing.size,
      };
    },
    snapshot() {
      const inv = getComp(state.entities, who, 'inventory');
      const j = getComp(state.entities, who, 'journal');
      const held: Record<string, number> = {};
      if (inv) for (const s of inv.slots) if (s) held[s.item] = countItem(inv, s.item);
      return {
        scheme: settings.get().controlScheme,
        tick: state.tick,
        requests: { ...(j?.requests ?? {}) },
        coin: getComp(state.entities, who, 'avatar')?.coin ?? 0,
        recipes: [...(inv?.recipes ?? [])],
        held,
      };
    },
    stageHouse() {
      state.home.house = 1;
      state.ledger.coinSpent.house = HOUSING.price;
      for (let k = 0; k < FARMING.garden.perHouse; k++)
        state.farm.plots[FARMING.garden.first + k]!.paidUntil = Number.MAX_SAFE_INTEGER;
      const layout: [string, number, number, number][] = [
        ['four_poster', 0, 0, 0],
        ['bookshelf', 3, 0, 0],
        ['fireplace', 5, -1, 0],
        ['rug_gold', 3, 3, 0],
        ['armchair', 6, 2, 0],
        ['tea_table', 5, 3, 0],
        ['potted_sunwort', 7, 0, 0],
        ['painting', 2, -1, 0],
        ['trophy_stand', 0, 4, 0],
        ['small_tree', 7, 4, 0],
      ];
      state.home.rooms[HOUSE_1.id] = layout.map(([piece, x, y, rot]) => ({
        piece,
        x,
        y,
        rot,
        e: 0,
      }));
      const now = state.clock ? localMinute(state.clock.nowMs, state.clock.tzOffsetMin) : 0;
      makeFriends(state.travelers[0]!, now);
      state.home.nextVisit = state.tick + 1;
      return identitiesOf(state.seed)[0]!.handle;
    },
    stageHearts() {
      const pts: [string, number][] = [
        ['npc.shopkeeper', FRIENDSHIP.heartAt[1]!],
        ['npc.smith', FRIENDSHIP.heartAt[2]!],
        ['npc.cook', FRIENDSHIP.heartAt[0]!],
        ['npc.carpenter', FRIENDSHIP.heartAt[4]!],
      ];
      for (const [npc, n] of pts) addPoints(state, who, npc, n);
      give(state, who, 'item.honey_cake', 2, 'start');
    },
    stageHomestead(full) {
      const j = getComp(state.entities, who, 'journal');
      if (j && !j.flags.includes(HOMESTEAD.bossFlag)) j.flags.push(HOMESTEAD.bossFlag);
      const inv = getComp(state.entities, who, 'inventory');
      if (inv) while (inv.slots.length < 140) inv.slots.push(null);
      earnCoin(state, who, 200_000, 'seed');
      for (const item of [
        'item.oak_plank',
        'item.iron_ingot',
        'item.clay',
        'item.leather',
        'item.quartz',
        'item.rune_dust',
      ])
        give(state, who, item, 200, 'start');
      grantDeed(state, who);
      const S = HOMESTEAD.site;
      const spots: { x: number; y: number }[] = [];
      for (let y = S.y + 2; y < S.y + S.h - 8; y += 7)
        for (let x = S.x + 3; x < S.x + S.w - 8; x += 8) spots.push({ x, y });
      let i = 0;
      // Spots a tree or a rock holds are skipped: the next free one takes the structure.
      const put = (kind: string, station?: string): void => {
        while (i < spots.length) {
          const p = spots[i++]!;
          if (build(state, who, kind, p.x, p.y, station)) return;
        }
      };
      const n = (k: number): number => (full ? k : Math.min(k, 3));
      for (let k = 0; k < n(24); k++) put('plot');
      for (let k = 0; k < n(4); k++) put('pen');
      put('workshop', 'fixture.workbench');
      put('workshop', 'fixture.anvil');
      put('store');
      put('stable');
      build(state, who, 'waystone', 0, 0);
      const pos = getComp(state.entities, who, 'pos');
      if (pos) {
        pos.x = ((S.x + 4) * 16 + 8) * 256;
        pos.y = (S.y + 12) * 16 * 256;
      }
    },
    stageOutpost() {
      const here = farSim(state)?.claims.here(state, who);
      if (here) state.map.waystones.push(stoneKey(UNWRITTEN, here.id));
      const inv = getComp(state.entities, who, 'inventory');
      if (inv) while (inv.slots.length < 60) inv.slots.push(null);
      earnCoin(state, who, 60_000, 'seed');
      for (const k of ['plot', 'store', 'workshop', 'pen'] as const)
        for (const [item, n] of Object.entries(HOMESTEAD.kinds[k].tiers[0]!.items))
          give(state, who, item, n * 4, 'start');
      // The page of the Unwritten at its longest: every land walked, every great foe heard of or settled.
      const day = dayIndex(state.worldTick);
      const far = (state.far ??= newFarState());
      far.furthest = Math.max(far.furthest, 120);
      far.lands = [...FAR_LAND_IDS];
      far.foes = Object.fromEntries(far.lands.map((l, k) => [l, { n: k % 3, day }]));
    },
    stageCaravans() {
      const sk = getComp(state.entities, who, 'skills');
      if (sk) sk.points['skill.bartering'] = CARAVANS.bartering;
      for (const t of CARAVAN_TOWNS) addRenown(state, who, t.region, CARAVANS.renown);
      const hand = state.automation.next++;
      state.automation.workers.push({
        ...{ id: hand, kind: 'hand', name: 'Wren', level: 0 },
        paidDay: dayIndex(state.worldTick) + 6,
      });
      const store = getComp(state.entities, who, 'storage');
      const goods = ['item.iron_ingot', 'item.oak_plank', ...shortagesOf(state, 'whisperwood')];
      goods.forEach((item, k) => {
        madeItems(state, 'start', item, 12);
        if (store) store.slots[k] = { item, qty: 12 };
      });
      const here = farSim(state)?.claims.here(state, who);
      const on = here && siteById(state, here.id);
      for (let y = 0; on && y < on.area.h; y++)
        for (let x = 0; x < on.area.w; x++)
          if (on.built.length === 0) {
            const [tx, ty] = [on.area.x + x, on.area.y + y];
            if (whyNotBuild(state, who, 'store', tx, ty) === null)
              build(state, who, 'store', tx, ty);
          }
    },
    stageCompanion(kind, ride) {
      const tm = state.taming;
      if (!tm.owned.some((c) => c.kind === kind)) {
        tm.owned.push({
          id: tm.next,
          kind,
          name: kind === 'ram' ? 'Bramble' : 'Tarn',
          goodDays: 0,
          role: kind === 'ram' ? 'ride' : 'fight',
          countedDay: -1,
        });
        tm.next += 1;
      }
      tm.active = tm.owned.find((c) => c.kind === kind)!.id;
      tm.mounted = ride;
    },
    stageRoutines() {
      const j = getComp(state.entities, who, 'journal');
      if (j && !j.flags.includes(HOMESTEAD.bossFlag)) j.flags.push(HOMESTEAD.bossFlag);
      addRenown(state, who, 'dawnmeadow', 20);
      earnCoin(state, who, 2000, 'seed');
      const sk = getComp(state.entities, who, 'skills');
      if (sk) sk.points['skill.mining'] = Math.max(sk.points['skill.mining'] ?? 0, 15);
      const key = 'gather:node.copper_vein';
      state.automation.proof[key] = 50;
      recOf(state, key).rate = 72_000;
      const tm = state.taming;
      if (!tm.owned.some((c) => c.kind === 'creature.burrow_mole')) {
        tm.owned.push({
          id: tm.next,
          kind: 'creature.burrow_mole',
          name: 'Moss',
          goodDays: 0,
          role: 'gather',
          countedDay: -1,
        });
        tm.next += 1;
      }
      const mole = tm.owned.find((c) => c.kind === 'creature.burrow_mole')!;
      if (tm.active === mole.id) tm.active = -1;
      enlistCompanion(state, mole.id);
    },
    stagePatrol() {
      const j = getComp(state.entities, who, 'journal');
      if (j && !j.flags.includes(HOMESTEAD.bossFlag)) j.flags.push(HOMESTEAD.bossFlag);
      for (const c of PATROL_ZONES.commons?.all ?? [])
        state.ledger.kills[c] = Math.max(state.ledger.kills[c] ?? 0, 10);
      const inv = getComp(state.entities, who, 'inventory');
      if (inv && inv.equipment.main?.item !== 'item.sword_iron') {
        if (countItem(inv, 'item.sword_iron') === 0) give(state, who, 'item.sword_iron', 1, 'seed');
        const slot = inv.slots.findIndex((x) => x?.item === 'item.sword_iron');
        if (slot >= 0) equip(state, who, slot);
      }
      // Something to eat and the kit's vest worn, so a long wait does not end on low Health.
      if (inv && countItem(inv, 'item.dish_bread') < 5)
        give(state, who, 'item.dish_bread', 5, 'seed');
      const vest = inv ? inv.slots.findIndex((x) => x?.item === 'item.outfit_leather') : -1;
      if (vest >= 0) equip(state, who, vest);
      state.automation.tactics.rules = [
        { when: 'selfHpBelow', value: 40, act: 'eat' },
        { when: 'telegraphNear', act: 'dodgeAway' },
      ];
    },
    patrol() {
      const p = state.automation.patrol;
      const kills = Object.values(p.autoKills).reduce((a, b) => a + b, 0);
      return { zone: p.zone, kills, stop: p.stop, by: ctx.patrolStopBy?.() ?? [] };
    },
    stageStorage() {
      const room = (state.home.rooms['interior.inn_room'] ??= []);
      for (const [piece, x] of [
        ['pantry', 0],
        ['seed_box', 1],
      ] as const)
        if (!room.some((o) => o.piece === piece)) room.push({ piece, x, y: 0, rot: 0, e: 0 });
      give(state, who, 'item.raw_meat', 4, 'seed');
      give(state, who, 'item.seed_turnip', 3, 'seed');
      const chest = query(state.entities, 'fixture').find(
        (id) => getComp(state.entities, id, 'fixture')?.kind === 'fixture.storage',
      );
      const at = chest === undefined ? undefined : getComp(state.entities, chest, 'pos');
      const pos = getComp(state.entities, who, 'pos');
      const av = getComp(state.entities, who, 'avatar');
      if (!at || !pos || !av) return false;
      pos.x = at.x;
      pos.y = at.y + TILE * 256;
      av.facing = 0;
      return true;
    },
    storage() {
      const out: Record<string, Record<string, number>> = {};
      const store = getComp(state.entities, who, 'storage');
      store?.slots.forEach((slot, i) => {
        if (!slot) return;
        const c = (out[partOf(store, i)] ??= {});
        c[slot.item] = (c[slot.item] ?? 0) + slot.qty;
      });
      return out;
    },
    toTile(tx, ty) {
      const pos = getComp(state.entities, who, 'pos');
      if (!pos) return;
      pos.x = (tx * TILE + TILE / 2) * 256;
      pos.y = (ty * TILE + TILE - 2) * 256;
      // Put down as if they had walked there: no door is still shut behind them (POW-M8-32).
      state.doorsteps = undefined;
    },
    workHours(hours) {
      const span = Math.round(hours * AUTOMATION.hourTicks);
      for (const r of [...state.automation.routines])
        advanceRoutine(state, who, r, state.tick - span, state.tick);
    },
    standBy(npc) {
      const e = query(state.entities, 'npc').find(
        (id) => getComp(state.entities, id, 'npc')?.id === npc,
      );
      const at = e === undefined ? undefined : getComp(state.entities, e, 'pos');
      const pos = getComp(state.entities, who, 'pos');
      const av = getComp(state.entities, who, 'avatar');
      if (!at || !pos || !av) return false;
      pos.x = at.x;
      pos.y = at.y + TILE * 256;
      av.facing = 0;
      return true;
    },
    crate(id) {
      const out: Record<string, number> = {};
      const crate = storeOf(state, who, `claim:${id}`);
      for (const slot of crate ?? []) if (slot) out[slot.item] = (out[slot.item] ?? 0) + slot.qty;
      return out;
    },
    stageShop() {
      const sh = state.shop;
      sh.license = true;
      state.ledger.coinSpent.license = SHOP.licenseCost;
      sh.rented = [{ day: today(state), slot: 0 }];
      sh.clerk = today(state) + 2;
      const stock: [string, number][] = [
        ['item.copper_ingot', 6],
        ['item.oak_plank', 12],
        ['item.sunwort', 9],
      ];
      sh.stall = stock.map(([item, qty]) => ({
        item,
        qty,
        price: Math.max(1, Math.min(ceilOf(item), fairOf(state, item))),
        acc: 0,
      }));
      state.ledger.itemsStocked = Object.fromEntries(stock);
    },
    furnishRoom(full) {
      state.home.rooms['interior.inn_room'] = (full ? FULL_INN_LAYOUT : []).map(
        ([piece, x, y, rot]) => ({
          piece,
          x,
          y,
          rot,
          e: 0,
        }),
      );
    },
    fishing() {
      const f = getComp(state.entities, who, 'gather')?.fish;
      return f
        ? { phase: f.phase, m: f.m, v: f.v, band: f.band, fill: f.fill, item: f.item }
        : null;
    },
    giveItem(item, qty, q = 0, dur) {
      const inv = getComp(state.entities, who, 'inventory');
      if (!inv) return;
      addItem(inv, item, qty, q ? { q } : {});
      if (dur !== undefined)
        for (const s of inv.slots) if (s?.item === item && s.q === (q || undefined)) s.dur = dur;
      madeItems(state, 'seed', item, qty);
    },
    useItem(item) {
      const slot =
        getComp(state.entities, who, 'inventory')?.slots.findIndex((s) => s?.item === item) ?? -1;
      if (slot >= 0) command({ type: 'use', slot });
    },
    wear(item) {
      const inv = getComp(state.entities, who, 'inventory');
      if (!inv) return;
      if (!inv.slots.some((s) => s?.item === item)) addItem(inv, item, 1);
      command({ type: 'equip', slot: inv.slots.findIndex((s) => s?.item === item) });
    },
    nodes(what) {
      for (const n of state.entities.comps.node)
        if (n) n.readyAt = what === 'ready' ? 0 : state.worldTick + 1_000_000;
    },
    leftHanded(on) {
      settings.set({ handedness: on ? 'left' : 'right' });
    },
    trial(id, what) {
      if (what === 'offer') offerTrial(state, who, id);
      else {
        offerTrial(state, who, id);
        passTrial(state, who, id);
      }
    },
    rank(skill, points) {
      const s = getComp(state.entities, who, 'skills');
      if (s) s.points[skill] = points;
    },
    learnRecipe(recipe) {
      learnRecipe(state, who, recipe);
    },
    learn(technique) {
      learnTechnique(state, who, technique);
    },
    foeHp(pct) {
      for (const id of query(state.entities, 'fighter', 'pools')) {
        const f = getComp(state.entities, id, 'fighter');
        const p = getComp(state.entities, id, 'pools');
        if (f?.team === 1 && p) p.hp = Math.max(1, Math.round((p.hpMax * pct) / 100));
      }
    },
    deed(id, n) {
      const d = getComp(state.entities, who, 'deeds');
      if (d) d.counts[id] = (d.counts[id] ?? 0) + n;
    },
    giveCoin(n) {
      earnCoin(state, who, n, 'seed');
    },
    statuses(ids) {
      for (const id of ids) applyStatus(state, who, id as StatusId);
    },
    element(element, tx, ty) {
      elementHitsWorld(state, element, { x: tx * TILE + 8, y: ty * TILE + 8 });
    },
    giveXp(skill, amount) {
      addXp(state, who, skill, amount);
    },
    say(from, text, opts) {
      ctx.say(from, text, opts);
    },
    crowd() {
      const c = state.crowd;
      return {
        online: c ? onlineCount(c) : 0,
        entities: c ? c.ents.size : 0,
        handles: c ? travelerViews(state).map((v) => v.handle) : [],
        // Scenes in progress (M5-27): wish, dance, dummy.
        asleep: c ? travelerViews(state).filter((v) => v.asleep).length : 0,
        asleepHandles: c
          ? travelerViews(state)
              .filter((v) => v.asleep)
              .map((v) => v.handle)
          : [],
        scenes: c ? [...c.ents.values()].flatMap((e) => (e.scene ? [e.scene.kind] : [])) : [],
        // Travelers seated or asleep within 3 tiles of the river camp's bedroll (POW-M5-26).
        atCamp: c
          ? travelerViews(state).filter(
              (v) =>
                (v.mode === 'sit' || v.mode === 'afk') &&
                Math.hypot(v.x - (campFire()[0] * 16 + 8), v.y - (campFire()[1] * 16 + 8)) < 48,
            ).length
          : 0,
      };
    },
    deliverLetters() {
      const c = state.crowd;
      const me = getComp(state.entities, who, 'pos');
      const view = c
        ? travelerViews(state).sort(
            (a, b) =>
              Math.hypot(a.x - (me?.x ?? 0) / 256, a.y - (me?.y ?? 0) / 256) -
              Math.hypot(b.x - (me?.x ?? 0) / 256, b.y - (me?.y ?? 0) / 256),
          )[0]
        : undefined;
      if (!c || !view || !state.clock) return null;
      const day = dayIndexOf(localMinute(state.clock.nowMs, state.clock.tzOffsetMin));
      const base = { slot: view.slot, day, subject: 0, item: '', qty: 0, coin: 0 };
      deliver(state, { ...base, tpl: 'letter.news.n01' });
      deliver(state, { ...base, tpl: 'letter.gift.coin.n01', coin: 25 });
      return view.handle;
    },
    sendTo(place, n, maxRank) {
      const c = state.crowd;
      const to = placeIdx(place);
      if (!c || to < 0) return [];
      const ids = identitiesOf(state.seed);
      const top = (slot: number): number => {
        let t = 0;
        for (const [, p] of state.travelers[slot]!.build) t = Math.max(t, p);
        return t;
      };
      const picks = ids
        .filter((t) => c.online[t.slot] === 1)
        .filter((t) => maxRank === undefined || top(t.slot) < maxRank)
        .map((t) => ({ t, eta: routeMinutes(state.travelers[t.slot]!.place, to) }))
        .sort((a, b) => a.eta - b.eta)
        .slice(0, n);
      for (const { t, eta } of picks) {
        const from = state.travelers[t.slot]!.place;
        c.doing[t.slot] = {
          kind: 'social',
          place: to,
          left: 240,
          eta,
          from,
          total: eta,
          skill: -1,
          thing: '',
        };
      }
      return picks.map((p) => p.t.handle);
    },
    stageCrowdIn(rect) {
      const c = state.crowd;
      // The square of the region on screen: a Traveler is only drawn in the region the player is in.
      const square = REGION_CROWD[state.region ?? 'dawnmeadow']?.square ?? 'hearthford.square';
      const spot = findPlace(square)?.spot as
        { rect: typeof rect; slots: (readonly [number, number])[] } | undefined;
      if (!c || !spot) return 0;
      spot.rect = rect;
      spot.slots = [];
      for (let y = rect.y; y < rect.y + rect.h; y += 3)
        for (let x = rect.x; x < rect.x + rect.w; x += 2) spot.slots.push([x, y]);
      demoteAll(state);
      const idx = placeIdx(square);
      for (const t of identitiesOf(state.seed)) {
        if (!c.online[t.slot]) continue;
        c.doing[t.slot] = {
          kind: 'social',
          place: idx,
          left: 1e6,
          eta: 0,
          from: idx,
          total: 0,
          skill: -1,
          thing: '',
        };
        state.travelers[t.slot]!.place = idx;
      }
      return onlineCount(c);
    },
    primeRequest() {
      const c = state.crowd;
      const me = getComp(state.entities, who, 'pos');
      const view = c
        ? travelerViews(state).sort(
            (a, b) =>
              Math.hypot(a.x - (me?.x ?? 0) / 256, a.y - (me?.y ?? 0) / 256) -
              Math.hypot(b.x - (me?.x ?? 0) / 256, b.y - (me?.y ?? 0) / 256),
          )[0]
        : undefined;
      if (!c || !view || !state.clock) return null;
      const life = state.travelers[view.slot]!;
      const now = localMinute(state.clock.nowMs, state.clock.tzOffsetMin);
      remember(
        life,
        'foughtNear',
        Object.keys(creatureTable()).indexOf('creature.mossling'),
        dayIndexOf(now),
        now,
      );
      life.regardPts = 40;
      life.regardTier = 2;
      life.lastSeen = now;
      friendAskNow(state, view.slot);
      return view.handle;
    },
    putToSleep() {
      const c = state.crowd;
      const me = getComp(state.entities, who, 'pos');
      const view = c
        ? travelerViews(state).sort(
            (a, b) =>
              Math.hypot(a.x - (me?.x ?? 0) / 256, a.y - (me?.y ?? 0) / 256) -
              Math.hypot(b.x - (me?.x ?? 0) / 256, b.y - (me?.y ?? 0) / 256),
          )[0]
        : undefined;
      if (!c || !view || !state.clock) return null;
      const ent = c.ents.get(c.entOf[view.slot] ?? -1);
      if (!ent) return null;
      c.doing[view.slot] = {
        kind: 'afk',
        place: state.travelers[view.slot]!.place,
        left: 900,
        eta: 0,
        from: 0,
        total: 0,
        skill: -1,
        thing: '',
      };
      ent.lastDoing = c.doing[view.slot]!;
      ent.still = 9999;
      ent.afkFor = 9999;
      ent.woke = false;
      makeFriends(
        state.travelers[view.slot]!,
        localMinute(state.clock.nowMs, state.clock.tzOffsetMin),
      );
      return view.handle;
    },
    befriend() {
      const c = state.crowd;
      const me = getComp(state.entities, who, 'pos');
      const view = c
        ? travelerViews(state).sort(
            (a, b) =>
              Math.hypot(a.x - (me?.x ?? 0) / 256, a.y - (me?.y ?? 0) / 256) -
              Math.hypot(b.x - (me?.x ?? 0) / 256, b.y - (me?.y ?? 0) / 256),
          )[0]
        : undefined;
      if (!c || !view || !state.clock) return null;
      const life = state.travelers[view.slot]!;
      const now = localMinute(state.clock.nowMs, state.clock.tzOffsetMin);
      remember(
        life,
        'foughtNear',
        Object.keys(creatureTable()).indexOf('creature.mossling'),
        dayIndexOf(now),
        now,
      );
      makeFriends(life, now);
      return view.handle;
    },
    travelerFight(creatureId) {
      const c = state.crowd;
      const me = getComp(state.entities, who, 'pos');
      const view = c
        ? travelerViews(state).sort(
            (a, b) =>
              Math.hypot(a.x - (me?.x ?? 0) / 256, a.y - (me?.y ?? 0) / 256) -
              Math.hypot(b.x - (me?.x ?? 0) / 256, b.y - (me?.y ?? 0) / 256),
          )[0]
        : undefined;
      if (!c || !view) return null;
      const slot = view.slot;
      c.doing[slot] = {
        kind: 'fight',
        place: state.travelers[slot]!.place,
        left: 600,
        eta: 0,
        from: 0,
        total: 0,
        skill: -1,
        thing: creatureId,
      };
      spawnCreature(state, creatureId, Math.round(view.x) + 28, Math.round(view.y));
      return view.handle;
    },
    stageField() {
      const inv = getComp(state.entities, who, 'inventory');
      if (!inv) return;
      for (const item of ['item.hoe', 'item.watering_can', 'item.seed_turnip', 'item.seed_potato'])
        addItem(inv, item, item.startsWith('item.seed') ? 5 : 1);
      const season = seasonOf(state.worldTick);
      const crops = CROP_LIST.filter((c) => c.seasons.includes(season) && !c.shade && c.tier <= 2);
      // Stages 0 to 3, then ripe again, then an empty tilled plot.
      const share = [0, 0.35, 0.7, 1, 1, -1];
      state.farm.plots.forEach((p, i) => {
        const c = crops[i % crops.length];
        p.paidUntil = state.worldTick + 7 * DAY_TICKS;
        p.tilled = true;
        p.emptySince = state.worldTick;
        const k = share[i] ?? -1;
        if (!c || k < 0) return;
        p.crop = c.id;
        p.planted = state.worldTick;
        p.at = state.worldTick;
        p.growth = Math.floor(needOf(c) * k);
        if (i % 2 === 1) {
          p.watered = state.worldTick;
          p.wetFor = DAY_TICKS;
        }
      });
    },
    stageBow() {
      // The first bow brings its 50 plain arrows (noteBow), as it does for a player.
      give(state, who, 'item.bow_short', 1, 'seed');
      const inv = getComp(state.entities, who, 'inventory');
      const slot = inv?.slots.findIndex((x) => x?.item === 'item.bow_short') ?? -1;
      if (slot >= 0) equip(state, who, slot);
      // The bow's own technique fills the first button once it is known.
      learnTechnique(state, who, 'technique.archery_aimed', 'insight');
    },
    stagePens() {
      const kinds = ['animal.hen', 'animal.sheep'];
      state.husbandry.pens.forEach((p, k) => {
        const kind = kinds[k] ?? 'animal.hen';
        p.paidUntil = state.worldTick + 7 * DAY_TICKS;
        p.kind = kind;
        p.day = dayIndex(state.worldTick) - 1;
        p.animals = ANIMAL_NAMES.slice(k * 4, k * 4 + 4).map((name, i) => ({
          kind,
          name,
          mood: [95, 70, 50, 35][i] ?? 50,
          goodDays: [25, 12, 3, 0][i] ?? 0,
          progress: 0,
          fedAt: -1,
          pettedAt: -1,
          brushedAt: -1,
        }));
        p.feed = 28;
        p.water = 28;
        p.ready = [{ item: ANIMAL_BY_ID[kind]?.good ?? 'item.egg', q: 0, n: 3 }];
      });
    },
    stagePit() {
      const c = state.crowd;
      if (!c) return 0;
      addFlag(state, PIT.flags.open);
      const idx = PLACE_LIST.indexOf(PIT.place);
      const ids = identitiesOf(state.seed);
      // Four duelists, then as many onlookers as the ledges hold (not bold, so they only watch).
      const duelists: number[] = [];
      const crowd: number[] = [];
      for (const t of ids) {
        if (!c.online[t.slot]) continue;
        if (duelists.length < 4) duelists.push(t.slot);
        else if (t.temper !== 'bold' && crowd.length < 16) crowd.push(t.slot);
      }
      for (const slot of [...duelists, ...crowd]) {
        c.doing[slot] = {
          kind: 'social',
          place: idx,
          left: 1e6,
          eta: 0,
          from: idx,
          total: 0,
          skill: -1,
          thing: '',
        };
        state.travelers[slot]!.place = idx;
        state.travelers[slot]!.guild = duelists.includes(slot) ? PIT.guilds[0]! : 0;
      }
      const near = [...duelists, ...crowd].filter((slot) => (c.entOf[slot] ?? -1) >= 0);
      const two = duelists.filter((slot) => (c.entOf[slot] ?? -1) >= 0);
      if (two.length >= 2 && !state.pitBouts?.bout) startBout(state, two[0]!, two[1]!);
      return near.length;
    },
    joinGuild(id) {
      state.guild = { id, stashes: state.guild.stashes, week: -1, progress: [], paid: [] };
    },
    party() {
      const ids = identitiesOf(state.seed);
      return {
        members: (state.party?.members ?? []).map((m) => ids[m.slot]?.handle ?? ''),
        listings: travelerListings(state).length,
      };
    },
    async spawnFoeAhead(creatureId) {
      const region = indexedRegion('creature', creatureId);
      if (region && !registeredRegions().includes(region)) await ctx.loadPack?.(region);
      const pos = getComp(state.entities, who, 'pos');
      const facing = getComp(state.entities, who, 'avatar')?.facing ?? 4;
      if (!pos) return;
      const [dx, dy] = AHEAD[facing] ?? [0, 1];
      spawnCreature(
        state,
        creatureId,
        Math.round(pos.x / 256) + dx * TILE,
        Math.round(pos.y / 256) + dy * TILE,
      );
    },
  };
  (window as unknown as { __pow: PowDevApi }).__pow = api;
}
