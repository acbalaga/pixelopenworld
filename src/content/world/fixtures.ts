/**
 * Fixtures: the doors, plates, blocks, chests, tablets, portals and Waystones that map data places
 * by kind (`fixture.*` objects). Data only. The sim reads these and never hard-codes a puzzle.
 */

import { LORE_FIXTURES } from '../lore/fixtures';
import { SHUT_DOOR_TILES } from './dungeons/cellars';
import { shutRoomFixtures } from './shutRooms';
import { DESERT_FIXTURES, type FixtureWhen } from './desertFixtures';
import { MANUALS } from '../items/manuals';
import { onPackRegistered } from '../registry';
import type { BuiltDungeon } from './dungeons/build';
import type { UnderRule } from './underRules';
import type { WayNeeds } from './crossings';
import { CROWN_FIXTURES } from './crownFixtures';
import { BUILT_DUNGEONS } from './dungeons/dawnmeadow';
import { FARMING } from '../balance/farming';
import { STORE_BODY } from '../balance/housing';
import { CLAIMS, claimCrate, claimOffer } from './claims';
import { WORLD_INTERIORS } from './interiors';
import { MINES, MINE_FIXTURES } from './mines/registry';
import { IRONVALE_RAIL_FIXTURES } from './rails/ironvale';
import type { MineLevel } from './regions/types';
import { FURNITURE_FIXTURES } from '../furniture/fixtures';
import { REQUEST_FIXTURES } from '../pois/requestSites';
import { WW_REQUEST_FIXTURES } from '../pois/whisperwoodRequestSites';
import { SR_REQUEST_FIXTURES } from '../pois/saltreachRequestSites';
import { IV_REQUEST_FIXTURES } from '../pois/ironvaleRequestSites';
import { IV_SINGULAR_FIXTURES } from '../pois/ironvaleSingularSites';
import { WW_SINGULAR_FIXTURES } from '../pois/whisperwoodSingularSites';
import { IV_SECRET_FIXTURES } from '../pois/ironvaleSecrets';
import { GD_REQUEST_FIXTURES } from '../pois/glassDesertRequestSites';
import { GD_SECRET_FIXTURES } from '../pois/glassDesertSecrets';
import { GD_SINGULAR_FIXTURES } from '../pois/glassDesertSingularSites';
import { CR_REQUEST_FIXTURES } from '../pois/crownRequestSites';
import { CR_SECRET_FIXTURES } from '../pois/crownSecrets';
import { CR_SINGULAR_FIXTURES } from '../pois/crownSingularSites';
import { FS_REQUEST_FIXTURES } from '../pois/frostspineRequestSites';
import { FS_SECRET_FIXTURES } from '../pois/frostspineSecrets';
import { FORM_FIXTURES } from '../pois/formSites';
import { FS_SINGULAR_FIXTURES } from '../pois/frostspineSingularSites';
import { FS_TRIAL_FIXTURES } from '../pois/frostspineTrialSites';
import { SM_REQUEST_FIXTURES } from '../pois/sunkenMireRequestSites';
import { SM_SECRET_FIXTURES } from '../pois/sunkenMireSecrets';
import { SM_SINGULAR_FIXTURES } from '../pois/sunkenMireSingularSites';
import { SR_SECRET_FIXTURES } from '../pois/saltreachSecrets';
import { SR_SINGULAR_FIXTURES } from '../pois/saltreachSingularSites';
import { SIGN_FIXTURES } from '../pois/signs';
import { SECRET_FIXTURES } from '../pois/secrets';
import { WW_SECRET_FIXTURES } from '../pois/whisperwoodSecrets';
import { WEST_FIXTURES } from './dungeons/west';
import { CROSSINGS, crossingFixture } from './crossings';
import { DIVE_FIXTURES } from './dives';
import type { ElementId, StatusId } from '../combat/statuses';

/** What an element hit does to a fixture (M3-09). */
export type ElementAction = 'open' | 'close' | 'toggle' | 'reveal' | 'grow' | 'raise';

/** Flags a tile or fixture can carry for element rules. */
export type TileFlag = 'flammable' | 'water' | 'frozen';

export type FixtureType =
  | 'portal'
  | 'arrival'
  | 'door'
  | 'gate'
  | 'plate'
  | 'block'
  | 'chest'
  | 'tablet'
  /** A piece of old writing (POW-M10-02): looking at it shows it, and keeps it. Nothing solid. */
  | 'lore'
  /** Something to look at, whose words are in `strings/looks.ts` (POW-M10-07). It keeps nothing. */
  | 'look'
  | 'waystone'
  | 'storage'
  | 'board'
  | 'station'
  | 'bed'
  | 'mirror'
  | 'element'
  | 'wall'
  | 'snare'
  | 'switch'
  | 'breakable'
  | 'torch'
  | 'arena'
  | 'ledge'
  | 'rest'
  /** A lamp that throws a beam of light, and the lens a beam wakes (POW-M8-12, `systems/beams`). */
  | 'beam'
  | 'lens'
  /** A channel: `flood.w` by `flood.h` tiles that fill and drain with the water (POW-M8-12). */
  | 'flood'
  /** A wind source: pushes what is in its lane on a beat (POW-M8-06 part B2). */
  | 'gust'
  /** A platform that rides a tile path and carries what stands on it (POW-M8-06 part B2). */
  | 'mover'
  /** A tilting deck: it tips toward the heavier side, and loose things slide to the low side (POW-M8-06 part B1). */
  | 'tilt'
  /** The Feeding Pool: takes one of each fish named, then opens (POW-M8-06 part B2). */
  | 'pool'
  /** A stack of something that never runs out: using it tops up what is carried to `supply.upTo` (POW-M8-06 part B1). */
  | 'supply'
  /** A sign: using it shows its text. */
  | 'sign'
  /** A lift cage in a mine: stepping in rides it to its other end (POW-M8-07 part C). `open` is the cage standing here. */
  | 'lift'
  /** A lift's call lever: brings the cage to this end. */
  | 'lever'
  /** Rails (POW-M8-07 part D): a station's board, a waiting cart and a junction's switch lever. */
  | 'railboard'
  | 'railcart'
  | 'raillever'
  /** A place where something is found by being there the right way (a secret): sets a journal flag. */
  | 'vigil'
  /** A heat vent: bursts on a cycle and hurts whoever stands near it (m8). */
  | 'vent'
  /**
   * Firedamp (POW-M8-08 part B1): a pocket of gas that an open flame inside its radius sets off. The
   * blast hurts everything in its radius and clears any breakable rock fall in it; the pocket fills
   * again in time. `open` means burnt out, until `until`.
   */
  | 'firedamp'
  /**
   * A molten flow (POW-M8-08 part B2a): blocks, and burns what stands at its edge. A Tide technique
   * cast near it, or its `molten.valve` switch, crusts it over to walk on for a time. `open` is
   * crusted, until `until`, when it melts again.
   */
  | 'molten'
  /** A reset post: using it sends every unsolved block of its room back to where it started. */
  | 'resetpost'
  /** A thing that records being used and does nothing else (a scarecrow, a mound of earth). */
  | 'site'
  /** Crates that slide aside when used, for good, and then no longer block (POW-M5-29). */
  | 'slide'
  /** A mailbox or post stand: using it opens the letters (POW-M5-12). */
  | 'mailbox'
  /** The party finder: using it opens the listings (POW-M5-07). */
  | 'partyBoard'
  /** The market terminal on Hearthford's market street (POW-M5-10). */
  | 'market'
  /** A day stall on the market street, or the counter in a house (POW-M6-11). */
  | 'stall'
  /** A quay stall at Port Brine: stock by weekday, the fish market at dawn (POW-M8-06 C2e). */
  | 'quay'
  /** The "Next" board at the Pit: who waits for a duel (POW-M5-30). */
  | 'pitBoard'
  /** A guild's hall post: its banner, stash and goal board (POW-M5-08). `hall` says whose. */
  | 'guildHall'
  /** A dark hole in the water: using it dives to its other end (POW-M9-02, `world/dives`). */
  | 'dive'
  /**
   * A patch of slick ice (POW-M9-05, the Blue Stair): `melt.w` by `melt.h` tiles from its own. `open`
   * is melted: meltwater that a slide stops in.
   */
  | 'melt'
  /** A desert well: using it drinks, and fills a water skin (POW-M9-06, `sim/desert`). */
  | 'well'
  /**
   * A place that holds one thing, and gives it back (POW-M9-07, `systems/desertRooms`): a hook for a
   * sign in the House of Rules, a gap for a plank. `open` is holding something; `fed` says what.
   */
  | 'slot'
  /** A plot of the reeve's field (POW-M6-02): 2 x 3 tiles from its top left. `plot` says which. */
  | 'plot'
  /** A pen at the reeve's field (POW-M6-03): 5 x 4 tiles inside its fence, from its top left. `pen` says which. */
  | 'pen'
  /** A placed piece of furniture with no use of its own (POW-M6-07): it blocks, unless its size is 0. */
  | 'decor'
  /** A placed piece with a use of its own (POW-M6-13): a planter, a trophy stand, a fish tank, a bookshelf. */
  | 'piece';

/**
 * What can press a plate (M4-08). The default is a block alone, as in the first cave. A `statue` is a mover
 * that `weighs` (POW-M9-08).
 */
export type PlateHolder = 'avatar' | 'creature' | 'block' | 'wall' | 'statue';

/**
 * Kinds of hit that break a wall: a heavy weapon swing, a Stone hit, an Ember hit, a Tide hit,
 * `shot`: any arrow, bolt or thrown thing that reaches it (a target in the Hollow Oak), and `blast`:
 * firedamp going off (POW-M8-08 part B1), which clears any breakable wall in its radius. `light` is a
 * burning beam resting on it (POW-M9-07).
 */
export type HitKind = 'heavy' | 'stone' | 'ember' | 'tide' | 'shot' | 'blast' | 'light';

/** A side of a door, for a shortcut that opens from one side only. */
export type Side = 'N' | 'E' | 'S' | 'W';

/** One wave of an arena: how many of a creature kind stand against the avatar. */
export interface ArenaWave {
  creature: string;
  count: number;
}

export interface FixtureDef {
  kind: string;
  type: FixtureType;
  /** Lore: the piece it holds, by id. */
  piece?: string;
  /** Look: the words to show, by id. */
  look?: string;
  /** Portal: one of the eight doors that stay shut until the player's own board opens them (POW-M10-05). */
  shutDoor?: number;
  /** Portal: what it looks like once it is open. */
  openSprite?: string;
  /** Keeps the cold off whoever stands within this many tiles (POW-M9-04). */
  warm?: number;
  /** Its warmth comes only while it burns (a hearth, POW-M9-05). */
  warmLit?: true;
  /** Melt: the patch's size, and a switch that thaws it while it is on (a brazier hung over it). */
  melt?: { w: number; h: number; by?: string };
  /** Breakable: a careful hand digs it quietly, with this much of the skill. */
  dig?: { skill: string; points: number };
  /** Breakable: wet hands cut it, with no skill at all (the Salt Maze, POW-M9-07). */
  wetCut?: true;
  /** Well: whoever uses it comes away wet to the elbows. */
  wets?: true;
  /** Slot: the items it takes, one at a time, and what it holds from the start. `bridge` is a gap. */
  slot?: { takes: readonly string[]; starts?: string; bridge?: true };
  /**
   * Switch: turned, it goes round these settings, beginning with the first (POW-M9-08): a winch, an order
   * board. What it stands at is in `fed`, so a gate reads it with `ruled`, and a mover with `follows`.
   */
  dial?: readonly string[];
  /** Switch with a `dial`: a hand on it only ever puts it back to the first setting (the parade ground). */
  callsBack?: true;
  /** Switch: every switch of this group turns when one of them does: two handles on one thing. */
  twin?: string;
  /** It hangs from the mover of this kind and goes with it (the winch on a hanging floor). */
  rides?: string;
  /**
   * Gate: open while the Long Evening is at one of these parts of itself (`sim/evening`), or, with the
   * switch `bell` on, at one of `then` instead.
   */
  evening?: { parts: readonly number[]; bell?: string; then?: readonly number[] };
  /**
   * Gate that shuts by itself: it opens to whoever stands this far from it, in tiles, whatever else it
   * minds. That is the side people leave by, so nobody is shut in behind it (POW-M9-08).
   */
  lets?: readonly [number, number];
  /** Gate: shut to anybody who carries this item, and open to anybody who does not (the Mint). */
  empty?: string;
  /**
   * Breakable: cut, it grows back after `ticks`, less `each` for every other of its kind that stands cut,
   * and never sooner than `least` (the Hedge Maze).
   */
  grows?: { ticks: number; each: number; least: number };
  /**
   * Flood: a step over a drop, there only while somebody is moving. Whoever stands still on it for `ticks`
   * goes through, and comes to at `back`, in tiles from it (the Lost Stair).
   */
  fleeting?: { ticks: number; back: readonly [number, number] };
  /**
   * Gate or flood: open only while the hook of this kind holds this sign, and a switch works only
   * then (the House of Rules, POW-M9-07).
   */
  ruled?: { hook: string; sign: string };
  /** Gate: opens `after` ticks behind its `plate` going on, for `holds` ticks, and shuts (an echo). */
  echo?: { after: number; holds: number };
  /**
   * Plate: one of a tune, stepped on in order (1 up). It stays down when it is next, and any other
   * lets the whole tune up again. Another's step in a mirror counts as one's own.
   */
  tune?: { group: string; order: number };
  /** Switch: using it puts out every switch of this kind (one breath of a furnace). */
  spends?: string;
  /**
   * Breakable: broken by anything but a careful hand or a thaw, the roof comes down: Health in percent
   * and cold, for everyone within `radius` px (Undersnow).
   */
  falls?: { radius: number; pct: number; cold: number };
  /**
   * Switch: the carried flame (POW-M9-05, the Pilgrims' Way). A `shrine` always burns and gives it. A
   * `brazier` is lit by whoever brings it, and lit, gives it on.
   */
  flame?: 'shrine' | 'brazier';
  /** Gate: opens, for good, to someone who comes up carrying the flame, or to one who comes in the dark. */
  flameGate?: 'carried' | 'dark';
  /** Gate: open only in this half of the day. `tideHold` names a switch that holds it open. */
  hours?: 'night' | 'day';
  /** Switch: once on, it goes off again after this many ticks (a brazier's fuel, a race's sand glass). */
  runs?: number;
  /** Switch: works only while the switch of this kind is still on (the finish of a race). */
  race?: string;
  /**
   * Switch: a pouring lever (POW-M9-03 part A, the Still). It stays down only if each tap named
   * stands as it should, open or shut; a wrong pour bursts in a cloud and shuts them all.
   */
  pour?: Readonly<Record<string, boolean>>;
  /**
   * Switch: what a pour goes up in, or, with no `pour`, what using it makes each time (a salt tub).
   * It hurts everything within `radius` px, or only creatures.
   */
  cloud?: { radius: number; pct?: number; harms?: 'creatures' };
  /**
   * Switch: the Bog Court's mark (POW-M9-03 part A). A `brand` sets it on whoever touches it. A
   * `totem` takes it off a carrier and holds it, and gives it back to the next hand, fresh.
   */
  markRole?: 'brand' | 'totem';
  /** Gate: opens, for good, for someone who comes up to it carrying the mark. */
  markGate?: true;
  /** Gate: open only while every switch named is off (the Quiet Rows' lamps). */
  allOff?: readonly string[];
  /** Gate: open while every fire or switch named burns (Undersnow's hearths, POW-M9-05). */
  allOn?: readonly string[];
  /** For a `dive`: the pair of holes it belongs to, and which end it is. */
  dive?: { pair: string; end: 'a' | 'b' };
  /** Guild hall: the guild it belongs to (4, 7), or 0 for the inn's back room, where the rest meet. */
  hall?: number;
  /** Plot: its index in the field (`state.farm.plots`). */
  plot?: number;
  /** Plot: tiles across and down from its top left. The reeve's and Millbrook's are 2 x 3; a kitchen garden's are 1 x 2. */
  plotTiles?: readonly [number, number];
  /** Stall: which of the two market street stalls it is (0 or 1). A counter in a house has none. */
  stall?: number;
  /** Pen: its index in `state.husbandry.pens`. */
  pen?: number;
  /** Atlas sprite id drawn for it, with `closed` and `open` frames where it has two states. */
  sprite?: string;
  /** Body size in px for things that block. Portals and plates have none. */
  size?: number;
  /** A body wider than it is deep, px, in place of `size`: a house the player built (POW-M12-35). */
  box?: readonly [number, number];
  /** Stands on the line between its tile and the one to its left, as a door two tiles wide does. */
  half?: boolean;
  /** Portal: the fixture kind it leads to. The avatar arrives at that fixture plus its `arrive` offset. */
  to?: string;
  /** Portal: a stair between the Unwritten and the rooms under it (POW-M11-04). Where one leads is worked out. */
  far?: 'down' | 'up';
  /**
   * Portal: a crossing into another region (POW-M8-10 part A) instead of a fixture in this one. The
   * avatar arrives on tile `x`, `y` of `region`. It is never shut (POW-M8-36),
   * but for a harder way beside an open one that asks for something (`crossNeeds`).
   */
  cross?: { region: string; x: number; y: number };
  /** Portal or arrival: where the avatar stands on arrival, px from the fixture's feet. */
  arrive?: readonly [number, number];
  /** Door: the item that opens it. The key is used up. */
  key?: string;
  /**
   * Door: opens for an avatar who carries this item, in the bag or in hand, of quality `minQ` or
   * better (1 is Fine), and keeps it: nothing is used up (POW-M8-08 part B2a, the master anvil).
   */
  shown?: { item: string; minQ: number };
  /**
   * Door: opens, with no key, for an avatar who has finished this request or belongs to this guild
   * (POW-M8-03C3, the Wardens' inner hall). It stays open, like a door opened by a key.
   */
  opensFor?: { request?: string; guild?: number };
  /** Chest or switch: does nothing until the avatar holds this journal flag (a boss's `cleared:` flag). */
  needsFlag?: string;
  /** Gate: the plate kind that opens it. A gate stays open once opened. */
  plate?: string;
  /** Block: the gate it is solving for, and the room that resets it. Open gate means solved. */
  gate?: string;
  room?: string;
  /** Portal: hidden behind a solid wall slab (its `sprite`) until a creature of this kind is defeated, then the slab goes and the portal works. */
  unlockedBy?: string;
  /** Element rules: what a hit of each school does to this fixture. */
  onElement?: Partial<Record<ElementId, ElementAction>>;
  /** Element flags. `flammable` pieces burn to ash and, with `regrows`, grow back. */
  flags?: readonly TileFlag[];
  /** An opened piece returns to how it was after `brushRegrowTicks` world ticks. */
  regrows?: boolean;
  /**
   * There only for an avatar whose journal holds `from` and does not yet hold `until` (POW-M9-05
   * part B, a snowman that is somewhere else each morning), or once that avatar's `request` is done
   * (POW-M9-07 part B, a well they dug), or only until it is (`undone`, POW-M9-08). It blocks nothing.
   */
  present?: { from?: string; until?: string } | { request: string } | { undone: string };
  /** Site: takes these things, all at once, and sets the flag (the Cold Forge, POW-M9-08). */
  offering?: { flag: string; items: readonly { item: string; qty: number }[] };
  /** Site: what using it turns (POW-M9-08, `sim/crownWays`). */
  turns?: 'ironDoor';
  /** There only while the Glass Desert says so (POW-M9-06, `desertFixtures`). */
  when?: FixtureWhen;
  /** Portal: a way out of the region that asks for more than walking (POW-M9-06, `sim/desert`). */
  crossNeeds?: WayNeeds;
  /** Portal: leads to the well the caravan city stands at today (POW-M9-06, `camps`). */
  toCamp?: true;
  /** Not drawn and not solid until revealed. */
  hidden?: boolean;
  /** Board: the id of the request board it is (M3-11). */
  board?: string;
  /** Chest: opening it (or, for a `flame` brazier, giving it the flame) sets this journal flag (a request step can ask for it). */
  setsFlag?: string;
  /** Plate: what presses it. Defaults to blocks only. */
  holds?: readonly PlateHolder[];
  /**
   * Switch: the avatar uses it to turn it on or off. `latch` keeps it on once on. A gate or a door
   * names a switch kind in `plate`, exactly as it names a plate kind.
   */
  latch?: boolean;
  /** Gate: after it is triggered it stays open this many ticks, then closes. Without it a gate stays open for good. */
  holdTicks?: number;
  /** Breakable wall: broken by these kinds of hit. */
  breaksBy?: readonly HitKind[];
  /** Torch: lit by an Ember hit, and it lights its room. `litAtStart` places it burning. */
  litAtStart?: boolean;
  /** Door: opens, with no key, only for an avatar standing on this side of it. A shortcut. */
  opensFrom?: Side;
  /** Lift: the cage stands at this end when the world starts. */
  cageAtStart?: true;
  /** Rail fixtures: the network node they serve. */
  rail?: string;
  /** Lever: the lift end it calls the cage to. */
  lift?: string;
  /** Drawn flat on the floor, under whoever stands on it (a ladder's head in a hole). */
  flat?: true;
  /** Portal: arriving costs this percent of maximum Health (never the last point). A drop. */
  fall?: number;
  /**
   * Gate: opens and shuts with the water level (the Undermill). The level is low while the named
   * sluice switch is on, and high otherwise, or while the named basin has been filled by a Tide hit.
   */
  water?: { sluice: string; when: 'low' | 'high'; basin?: string };
  /**
   * Vigil: an avatar within `radius` px sets the journal flag `flag` once the way is right: with
   * `need` points of a skill, inside the `minutes` window of the in-game day, in `weather`. With
   * `phases` it must have stood here in each of them (the flag `<flag>.<phase>` records each).
   */
  secret?: {
    radius: number;
    flag: string;
    need?: { skill: string; points: number };
    minutes?: readonly [number, number];
    weather?: 'clear' | 'rain' | 'storm' | 'blizzard' | 'sandstorm';
    /** Only for someone who has kept still here for this many ticks (POW-M9-05). */
    still?: number;
    /** Only while a fixture of this kind burns. */
    lit?: string;
    /** Only for someone up on stilts (POW-M9-03 part B). */
    stilts?: true;
    /** Wakes only while the week's lowest tide holds (`isLowestTide`). */
    tide?: 'lowest';
    phases?: readonly ('dawn' | 'day' | 'dusk' | 'night')[];
    /** Only while nobody near is looking (POW-M9-30, `sim/watchers`). */
    unseen?: true;
  };
  /** Ledge: climbing it needs this much of the skill and costs this much Stamina, and carries the avatar two tiles on. */
  climb?: {
    skill: string;
    points: number;
    stamina: number;
    /** A climbing mount (a tamed Cliff Goat, `TameableDef.climbs`) takes it for the rider, with no check and no Stamina. */
    mount?: true;
  };
  /**
   * Switch: a bell. Bells of a group must be rung in order, 1 up. A bell rung out of turn silences
   * the whole group, so the order has to be found.
   */
  bell?: { group: string; order: number };
  /** Switch: the avatar must have at least this many points in the skill to throw it. */
  needs?: { skill: string; points: number };
  /**
   * Gate: shut except while the tide is out (`low`, m4), or except while it is in (`high`). No
   * plate needed. The Wending's fog lifts and falls on the same clock.
   */
  tide?: 'low' | 'high';
  /**
   * Gate with a `tide` or `tideGate` rule: this switch, when it is on, holds the gate open whatever the tide does,
   * so nobody has to wait for the clock (POW-M8-12).
   */
  tideHold?: string;
  /**
   * Beam: the way it shines, and the kind that must be on before it does. A beam that `burns` hurts
   * whoever stands in it, is stopped by any creature in its way, and breaks what light breaks.
   */
  beam?: { dir: 0 | 2 | 4 | 6; needs?: string; burns?: true };
  /** Switch: a lamp. While it is on, its dark room is lit. A spark marks it in the dark (POW-M8-12). */
  glows?: true;
  /**
   * Switch: a lamp of the Undercroft (POW-M9-09). Lit, for good, nothing of the dark comes within this
   * many tiles of it, and whoever lit it last wakes there.
   */
  ring?: number;
  /** Waystone: broken until somebody brings these (POW-M11-06). Mended, it is a Waystone as any other is. */
  mends?: readonly { item: string; qty: number }[];
  /**
   * Gate or flood: a root (the Taproots). `light`: it draws back while anything bright is within `px`.
   * `water`: it reaches over to wet hands within `px`, and lets go of whatever is lit.
   */
  root?: { minds: 'light' | 'water'; px: number };
  /**
   * The rope of the Old Diggings (`sim/under/rope`). A `coil` gives the end of one, `len` tiles long. A `ring`
   * takes it, and counts as a switch that is on. A `hook` is over a drop: whoever holds a rope goes
   * `swing` tiles across. A `winch` hauls the block the rope is tied to toward the first corner it is
   * caught on, so what it does is up to the way it was walked.
   */
  rope?: {
    does: 'coil' | 'ring' | 'hook' | 'winch';
    len?: number;
    swing?: readonly [number, number];
  };
  /** What it does in the Undercroft's last five depths (POW-M9-09, `sim/under`). */
  under?: UnderRule;
  /** Gate or flood: open while the fixture of this kind is within `px` of its middle (the shoal's light). */
  near?: { kind: string; px: number };
  /** Switch: using it turns this dial to this setting (a handful of crumbs, off one jetty of many). */
  sets?: { dial: string; to: string };
  /** Breakable: burnt, it sets light to what burns on the four tiles beside it a moment later. */
  fuse?: true;
  /** Switch: a mirror. Using it turns the glass from `/` to `\\` and back. */
  prism?: true;
  /** Block: a cart. Pushed, it rolls on until something stops it. */
  rolls?: true;
  /** Block: a fire basket. It lights torches and burns what is flammable on the four tiles beside it. */
  brazier?: true;
  /** Switch: a bolt thrower. Using it looses a shot toward `dir`, which breaks what a shot breaks. */
  fires?: { dir: 0 | 2 | 4 | 6 };
  /**
   * Flood: the channel's size in tiles from the fixture's own, its top left. With the `water` rule
   * it is passable while the water stands where `when` says: `low` is a channel that drains dry,
   * `high` a raft that floats level with its banks.
   */
  flood?: {
    w: number;
    h: number;
    /**
     * `sand` is a pit it fills or a bank it buries (`bank`); `pit` is a drop to walk over on a rule.
     * `roots` is a drop that roots reach over, `stones` black water with stones that only show lit,
     * and `slabs` a stone beam over a drop.
     */
    pool?:
      'water' | 'fen' | 'brine' | 'mud' | 'honey' | 'sand' | 'pit' | 'roots' | 'stones' | 'slabs';
    bank?: true;
    /** Drained, it leaves bad water standing: it can be waded, and poisons (POW-M9-03 part A). */
    bad?: true;
  };
  /** Vent: every `period` ticks it shows for `telegraph` ticks, then bursts, hurting an avatar within `radius` px. */
  vent?: {
    radius: number;
    telegraph: number;
    active: number;
    period: number;
    damage: number;
    /** It is still while a fixture of this kind is on: a damper, a prop under a beam (POW-M8-12). */
    damper?: string;
    /** It stirs only while a fixture of this kind is on (Hexcap Hollow's lamp, POW-M9-03 part A). */
    only?: string;
    /** Its burst also leaves this on whoever it hurts, for so many ticks. */
    leaves?: { status: StatusId; ticks: number };
    /** It hurts creatures too, not only the avatar (a crossbow trap). */
    all?: true;
    /** It minds only whoever is moving while it is up (the Long Queue, POW-M9-07). */
    moving?: true;
  };
  /** A quench tub: a creature of slag that passes it is wetted (POW-M8-08 part B2a). */
  quench?: true;
  /** Molten: the switch kind that crusts it (a steam valve). Using the valve crusts every flow that names it. */
  molten?: { valve?: string };
  /** Chest: opening it wakes this many of a creature beside it (a guardian of the urn). */
  wakes?: { creature: string; count: number };
  /** Gate: an arena door. It stands open until the arena starts, shuts while it is live, opens when cleared. */
  arenaDoor?: boolean;
  /** Arena trigger: the avatar this close (px) starts it. The doors are the gate kinds named. */
  arena?: { radius: number; doors: readonly string[]; waves: readonly ArenaWave[] };
  /**
   * Tilt: a deck `w` by `h` tiles from the fixture's tile. Weight on its port (west) and starboard
   * (east) halves sets which side is low. `ballast` is weight that hangs on a side while a fixture
   * of that kind is shut (a ballast line not yet cut) or open (a barrel stowed).
   */
  /**
   * A gust (`gust`): the lane is `w` by `h` tiles from the fixture's tile, blowing toward `dir` (0, 2,
   * 4, 6: N, E, S, W). `phase` shifts its beat. `crossing` carries a unit standing in the lane to the
   * tile offset when the gust blows (a gap crossed by riding the wind).
   */
  gust?: {
    dir: 0 | 2 | 4 | 6;
    w: number;
    h: number;
    phase?: number;
    /** It blows only while every shutter named is as it says, open or shut (the Thousand Steps). */
    shutters?: Readonly<Record<string, boolean>>;
    crossing?: { dx: number; dy: number };
  };
  /**
   * A storm gate: open while the weather is a storm and the avatar's `skill` is at `rank` or more
   * (Gale 30 holds the door against the wind, POW-M8-06 part B2).
   */
  stormGate?: { skill: string; rank: number };
  /** Gate: open once the avatar's journal holds this flag, shut before (Old Coil's landing yard). */
  flagGate?: string;
  /** True for a fixture that stops a gust behind it (a wind break). */
  shelter?: true;
  /**
   * A mover (`mover`): a `w` by `h` platform riding `path` (tile offsets from where it starts, run
   * there and back). It halts while a fixture of kind `stopsOn` is open, or while the journal holds
   * `stopFlag`. `wall` makes its body solid, so it blocks as well as carries.
   */
  mover?: {
    w: number;
    h: number;
    path: readonly (readonly [number, number])[];
    ticksPerTile?: number;
    pauseTicks?: number;
    stopsOn?: string;
    stopFlag?: string;
    wall?: true;
    /** It carries nothing and stops for nobody: a shadow going over the ground (POW-M9-07). */
    airy?: true;
    /** It hangs over a drop, and can be walked on: a floor on chains (POW-M9-08). */
    floor?: true;
    /**
     * It goes nowhere of its own accord: it goes to the place on its path that a dial is set to, or as far
     * along as there are switches of these kinds on, or to the part the Long Evening is at (`evening`).
     */
    follows?: string | readonly string[];
    /** It weighs a plate down, as a block does: a statue that does as it's told. */
    weighs?: true;
    /** Two that pass walk by each other, and one waits a tile short of a place that is taken. */
    passes?: true;
  };
  tilt?: {
    w: number;
    h: number;
    /** How much more one side must weigh to tip it. Bigger decks ask for more than the avatar's weight. */
    margin?: number;
    ballast?: readonly {
      kind: string;
      side: 'port' | 'starboard';
      weight: number;
      while: 'shut' | 'open';
    }[];
  };
  /**
   * Switch: the old keeper's sluice. Throwing it holds the water in region tile rows `rows` (from,
   * to not including) at the level it stands at, for a tide turn, once a visit.
   */
  sluice?: { rows: readonly [number, number] };
  /** Switch: shut again when its dungeon is left (the Weir's wheel, so every visit starts with high water). */
  perVisit?: true;
  /** Pool: the fish it wants, one of each, and the skill the offering takes. */
  pool?: { fish: readonly string[]; skill: string; points: number };
  /**
   * Gate: opens and shuts with the water in its own row (not the surface clock, so a held level
   * counts). It stands open while the water is `dry` of the band, or while it is `flooded`, or
   * (`lowest`, no band) only while the lowest tide of the week is on.
   */
  tideGate?: { band?: number; opensWhen: 'dry' | 'flooded' | 'lowest' };
  /** Supply: the avatar carries at most this many of the `loot` item after using it. */
  supply?: { upTo: number };
  /** A fixture that belongs to one dungeon's own rooms. The region supply check leaves it out (M4-21). */
  dungeon?: string;
  /**
   * The region tile the fixture stands on, for fixtures in a fixed place that a portal leads to.
   * It lets a portal find its destination before that chunk has been streamed in (M4-21).
   */
  at?: { x: number; y: number };
  /** Chest: what is inside. `coin` is carried coin. */
  loot?: { items: readonly { item: string; qty: number }[]; coin?: number };
  /** Chest: one of the endless many of the Unwritten (POW-M11-04), which the ledger counts by themselves. */
  find?: true;
}

const LIST: readonly FixtureDef[] = [
  // Port Brine's quay (POW-M8-06 part B1): ballast for the Merrow's flagship. Two at a time, free
  // and worth nothing, so it can never be run out of or sold.
  {
    kind: 'fixture.pb_barrel_stack',
    type: 'supply',
    sprite: 'prop.barrel',
    size: 14,
    supply: { upTo: 2 },
    loot: { items: [{ item: 'item.ballast_barrel', qty: 1 }] },
  },
  { kind: 'fixture.waystone', type: 'waystone', sprite: 'prop.waystone', size: 12 },

  // The reeve's field outside Hearthford's east gate (POW-M6-02): six plots, two across and three
  // down. Each is placed at its top left tile. No body: the plot is walked on and worked from.
  // Millbrook's field (POW-M6-25) adds plots 6 to 11, three across and two down.
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((plot): FixtureDef => ({
    kind: `fixture.field_plot_${plot}`,
    type: 'plot',
    plot,
  })),
  // The kitchen gardens of the two house plots (POW-M6-13): plots 12 to 15, one tile wide and two
  // tall, two to a yard.
  ...[0, 1, 2, 3].map((k): FixtureDef => ({
    kind: `fixture.garden_plot_${k}`,
    type: 'plot',
    plot: FARMING.garden.first + k,
    plotTiles: [FARMING.garden.tilesW, FARMING.garden.tilesH],
  })),
  // The homestead (POW-M6-08): plots 16 to 39 and pens 2 to 5, put where the player builds them. The
  // same fixture types as the reeve's, so the same rules read them. Never placed by the map.
  ...Array.from({ length: FARMING.homestead.plots }, (_, k): FixtureDef => ({
    kind: `fixture.home_plot_${k}`,
    type: 'plot',
    plot: FARMING.homestead.first + k,
  })),
  ...Array.from({ length: 4 }, (_, k): FixtureDef => ({
    kind: `fixture.home_pen_${k}`,
    type: 'pen',
    pen: 2 + k,
  })),
  // The storehouse opens the same chest as the inn's, the stable and the boundary posts are
  // the land's own, and the Waystone is the one stone that is built (`WAYSTONES`, `built`). The two
  // houses are drawn by their tier (`render/homeView`).
  { kind: 'fixture.home_store', type: 'storage', ...STORE_BODY },
  { kind: 'fixture.home_stable', type: 'site', box: [60, 26], half: true },
  { kind: 'fixture.home_post', type: 'site', sprite: 'prop.post_stand', size: 8 },
  { kind: 'fixture.home_waystone', type: 'waystone', sprite: 'prop.waystone', size: 12 },
  // A claim's crate once it is bought, and until then a sign that says it is for sale (POW-M12-35).
  ...Object.values(CLAIMS)
    .filter((c) => !c.region)
    .flatMap((c): FixtureDef[] => [
      { kind: claimCrate(c.id), type: 'site', sprite: 'prop.claim_crate', size: 14 },
      { kind: claimOffer(c.id), type: 'site', sprite: 'prop.sign', size: 10 },
    ]),
  // The reeve's two pens, south of the field (POW-M6-03). Placed at the top left tile inside the
  // fence. No body: animals and the player stand in the pen.
  ...[0, 1].map((pen): FixtureDef => ({ kind: `fixture.pen_${pen}`, type: 'pen', pen })),

  // Millbrook's scarecrow with a crow on it, and a mound of turned earth (M4-20). Both only record
  // being used. What they mean is in `content/singulars`.
  // A stack of quarry crates in a gap in the rock behind the crane. Using it slides them aside, for
  // good, and sets the flag the Travelers' fights read (POW-M5-29).
  {
    kind: 'fixture.pit_crates',
    type: 'slide',
    sprite: 'prop.pit_crates',
    size: 14,
    setsFlag: 'flag.pit_open',
  },
  // The mailbox in the inn yard and the post stand in the square (POW-M5-12).
  { kind: 'fixture.mailbox', type: 'mailbox', sprite: 'prop.mailbox', size: 10 },
  { kind: 'fixture.post_stand', type: 'mailbox', sprite: 'prop.post_stand', size: 12 },
  // The party finder beside the request board in the square (POW-M5-07).
  { kind: 'fixture.party_board', type: 'partyBoard', sprite: 'prop.party_board', size: 14 },
  // The market terminal on the market street (POW-M5-10).
  { kind: 'fixture.market_terminal', type: 'market', sprite: 'prop.market_terminal', size: 14 },
  // The two day stalls on the market street (POW-M6-11).
  {
    kind: 'fixture.market_stall_0',
    type: 'stall',
    stall: 0,
    sprite: 'prop.market_stall',
    size: 14,
  },
  {
    kind: 'fixture.market_stall_1',
    type: 'stall',
    stall: 1,
    sprite: 'prop.market_stall',
    size: 14,
  },
  // The "Next" board at the Pit's north rim (POW-M5-30).
  { kind: 'fixture.pit_board', type: 'pitBoard', sprite: 'prop.pit_board', size: 12 },
  // Guild halls (POW-M5-08): Lantern Players and Hearth and Home in Hearthford, and the inn's back
  // room for every guild whose home region is not baked yet.
  {
    kind: 'fixture.guild_hall_lantern',
    type: 'guildHall',
    sprite: 'prop.guild_lantern',
    size: 12,
    hall: 4,
  },
  {
    kind: 'fixture.guild_hall_hearth',
    type: 'guildHall',
    sprite: 'prop.guild_hearth',
    size: 12,
    hall: 7,
  },
  // The Wardens of the Fog's hall post, in the Lodge's inner hall (POW-M8-03C3), and the oath door
  // that keeps the inner hall until Ysolde's oath is sworn or the player is a Warden.
  {
    kind: 'fixture.guild_hall_wardens',
    type: 'guildHall',
    sprite: 'prop.guild_wardens',
    size: 12,
    hall: 10,
  },
  // The Quiet Hooks' hall post on the long pier, and the Brine Ledger Company's in the Ledger house
  // yard (POW-M8-06 part C1).
  {
    kind: 'fixture.guild_hall_quiet_hooks',
    type: 'guildHall',
    sprite: 'prop.guild_quiet_hooks',
    size: 12,
    hall: 5,
  },
  {
    kind: 'fixture.guild_hall_ledger',
    type: 'guildHall',
    sprite: 'prop.guild_ledger',
    size: 12,
    hall: 6,
  },
  // The Iron Oath's hall post before its hall at Oathhold, and the Brass Union's before its hall on
  // Forge Street (POW-M8-08 part C1).
  {
    kind: 'fixture.guild_hall_iron_oath',
    type: 'guildHall',
    sprite: 'prop.guild_iron_oath',
    size: 12,
    hall: 1,
  },
  {
    kind: 'fixture.guild_hall_brass_union',
    type: 'guildHall',
    sprite: 'prop.guild_brass_union',
    size: 12,
    hall: 2,
  },
  // The Stiltwalkers' hall post on the deck at Halfway House, and the door to the hall's upper floor,
  // shut till the Night Post is walked or the player is one of them (POW-M9-03 part B).
  {
    kind: 'fixture.guild_hall_stiltwalkers',
    type: 'guildHall',
    sprite: 'prop.guild_stiltwalkers',
    size: 12,
    hall: 11,
  },
  {
    kind: 'fixture.sm_hall_loft_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    opensFor: { request: 'request.post_three_doors', guild: 11 },
  },
  {
    kind: 'fixture.sm_loft_chest',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.elixir_quiet', qty: 2 }], coin: 240 },
  },
  // The Summit Club's post at Base Camp and the Ninth Bell's at Bell Court, with the door of its inner
  // court, shut till the nine bells are rung or the player is one of them (POW-M9-05 part B).
  {
    kind: 'fixture.guild_hall_summit',
    type: 'guildHall',
    sprite: 'prop.guild_summit',
    size: 12,
    hall: 12,
  },
  {
    kind: 'fixture.guild_hall_ninth_bell',
    type: 'guildHall',
    sprite: 'prop.guild_ninth_bell',
    size: 12,
    hall: 9,
  },
  // The Society of the Folded Map's post, in its hall (POW-M9-07 part B).
  {
    kind: 'fixture.guild_hall_folded_map',
    type: 'guildHall',
    sprite: 'prop.guild_folded_map',
    size: 12,
    hall: 3,
  },
  {
    kind: 'fixture.fs_inner_court_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    opensFor: { request: 'request.bells_last_three', guild: 9 },
  },
  {
    kind: 'fixture.fs_inner_court_chest',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.elixir_steady', qty: 2 }], coin: 300 },
  },
  {
    kind: 'fixture.ww_oath_door',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    opensFor: { request: 'request.oath_watch', guild: 10 },
  },
  {
    kind: 'fixture.guild_back_room',
    type: 'guildHall',
    sprite: 'prop.guild_board',
    size: 12,
    hall: 0,
  },
  // The fountain in Hearthford's square (POW-M6-10). Wishes are made at its foot.
  { kind: 'fixture.fountain', type: 'site', sprite: 'prop.fountain', size: 14 },
  // Port Brine (POW-M8-04 part B). The tide board reads the tide in part C; the quay stalls are
  // placed and inert until renting and stock arrive with POW-M8-06.
  { kind: 'fixture.tide_board', type: 'site', sprite: 'prop.board', size: 14 },
  { kind: 'fixture.quay_stall', type: 'quay', sprite: 'prop.market_stall', size: 14 },
  // Assay Row's two day stalls (POW-M8-07 part B), placed and inert until POW-M8-08.
  { kind: 'fixture.assay_stall', type: 'site', sprite: 'prop.market_stall', size: 14 },
  { kind: 'fixture.scarecrow', type: 'site', sprite: 'prop.scarecrow', size: 10 },
  { kind: 'fixture.crow_mound', type: 'site', sprite: 'prop.crow_mound', size: 10 },
  // A set of firebricks in a crate: a stand-in for the Rootway R9, the Deeps and the Undermill.
  {
    kind: 'fixture.chest_firebrick',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.firebrick', qty: 1 }] },
  },

  // Cave graph: square - A - B - (C puzzle, D side room, E boss behind a locked door). E has a
  // one way shortcut back to A. Each portal sits in a room's wall; `arrive` is where someone
  // coming through from the other side stands, px from the portal, pointing into its room.
  {
    kind: 'fixture.portal_cave_mouth',
    type: 'portal',
    to: 'fixture.portal_a_entry',
    arrive: [0, 24],
  },
  {
    kind: 'fixture.portal_a_entry',
    type: 'portal',
    to: 'fixture.portal_cave_mouth',
    arrive: [0, -22],
  },
  { kind: 'fixture.portal_a_east', type: 'portal', to: 'fixture.portal_b_west', arrive: [-22, 0] },
  { kind: 'fixture.portal_b_west', type: 'portal', to: 'fixture.portal_a_east', arrive: [22, 0] },
  { kind: 'fixture.portal_b_north', type: 'portal', to: 'fixture.portal_c_south', arrive: [0, 22] },
  {
    kind: 'fixture.portal_c_south',
    type: 'portal',
    to: 'fixture.portal_b_north',
    arrive: [0, -22],
  },
  {
    kind: 'fixture.portal_b_south',
    type: 'portal',
    to: 'fixture.portal_d_north',
    arrive: [0, -22],
  },
  { kind: 'fixture.portal_d_north', type: 'portal', to: 'fixture.portal_b_south', arrive: [0, 22] },
  { kind: 'fixture.portal_b_east', type: 'portal', to: 'fixture.portal_e_west', arrive: [-22, 0] },
  { kind: 'fixture.portal_e_west', type: 'portal', to: 'fixture.portal_b_east', arrive: [22, 0] },
  {
    kind: 'fixture.portal_e_shortcut',
    type: 'portal',
    // A slab of plain wall face stands over the arch, solid, until the boss is down.
    sprite: 'tile.cave_wall_face',
    size: 16,
    unlockedBy: 'creature.old_bramblehide',
    to: 'fixture.arrival_a_shortcut',
    arrive: [0, 22],
  },
  { kind: 'fixture.arrival_a_shortcut', type: 'arrival', arrive: [0, 22] },

  {
    kind: 'fixture.door_boss',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    key: 'item.old_key',
  },
  {
    kind: 'fixture.gate_puzzle',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    plate: 'fixture.plate_puzzle',
  },
  { kind: 'fixture.plate_puzzle', type: 'plate', sprite: 'prop.plate' },
  {
    kind: 'fixture.block_puzzle',
    type: 'block',
    sprite: 'prop.block',
    size: 14,
    gate: 'fixture.gate_puzzle',
    room: 'room.c',
  },
  // Every room with blocks has one, so a wedged block never costs more than a button press.
  { kind: 'fixture.reset_post', type: 'resetpost', sprite: 'prop.dg_reset', size: 12 },
  {
    kind: 'fixture.chest_key',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.old_key', qty: 1 }] },
  },
  // Found cookbooks (POW-M6-04): one at the shepherd hut, one at Reedmouth.
  {
    kind: 'fixture.chest_cookbook_old',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.cookbook_old', qty: 1 }] },
  },
  {
    kind: 'fixture.chest_cookbook_coast',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.cookbook_coast', qty: 1 }] },
  },
  {
    kind: 'fixture.chest_side',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: { items: [{ item: 'item.herbed_skewer', qty: 2 }], coin: 40 },
  },
  { kind: 'fixture.tablet', type: 'tablet', sprite: 'prop.tablet', size: 12 },
  // The storage chest by the square Waystone: 40 slots held on the avatar (M3-05).
  { kind: 'fixture.storage', type: 'storage', sprite: 'prop.chest', size: 12 },
  // The request board in the square (M3-11). Posts a few jobs at each dawn.
  { kind: 'fixture.board', type: 'board', sprite: 'prop.board', size: 14, board: 'board.square' },
  {
    kind: 'fixture.board_mossgate',
    type: 'board',
    sprite: 'prop.board',
    size: 14,
    board: 'board.mossgate',
  },
  {
    kind: 'fixture.board_port_brine',
    type: 'board',
    sprite: 'prop.board',
    size: 14,
    board: 'board.port_brine',
  },
  {
    kind: 'fixture.board_stiltwater',
    type: 'board',
    sprite: 'prop.board',
    size: 14,
    board: 'board.stiltwater',
  },
  {
    kind: 'fixture.board_highhearth',
    type: 'board',
    sprite: 'prop.board',
    size: 14,
    board: 'board.highhearth',
  },
  // Mirage's board stands in its square, and goes with the city (POW-M9-07 part B).
  {
    kind: 'fixture.board_mirage',
    type: 'board',
    sprite: 'prop.board',
    size: 14,
    board: 'board.mirage',
  },
  // A satchel a patrol dropped in the first cave room. Taking it is one way to finish the boar request.
  {
    kind: 'fixture.satchel',
    type: 'chest',
    sprite: 'prop.satchel',
    size: 10,
    loot: { items: [] },
    setsFlag: 'flag.satchel_taken',
  },
  // Whisperwood finds (M3-12): placed by that region's map, not the first one.
  {
    kind: 'fixture.chest_cairn',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: {
      items: [
        { item: 'item.worn_map', qty: 1 },
        { item: 'item.chalk_stub', qty: 1 },
        { item: 'item.crow_feather', qty: 2 },
      ],
    },
  },
  {
    kind: 'fixture.chest_hollow',
    type: 'chest',
    sprite: 'prop.chest',
    size: 12,
    loot: {
      items: [
        { item: 'item.ring_silver', qty: 1 },
        { item: 'item.charm_sun', qty: 1 },
      ],
      coin: 60,
    },
  },
  // Crafting stations in the square (M3-07). The camp pot is a prop with its own kind.
  { kind: 'fixture.anvil', type: 'station', sprite: 'prop.anvil', size: 12 },
  // The inn's oven (POW-M6-04).
  { kind: 'fixture.oven', type: 'station', sprite: 'prop.oven', size: 14 },
  { kind: 'fixture.workbench', type: 'station', sprite: 'prop.workbench', size: 14 },
  // Crafting II stations in the square (M3-14).
  { kind: 'fixture.loom', type: 'station', sprite: 'prop.loom', size: 14 },
  { kind: 'fixture.alchemy_table', type: 'station', sprite: 'prop.alchemy_table', size: 14 },
  { kind: 'fixture.rune_stone', type: 'station', sprite: 'prop.rune_stone', size: 12 },
  { kind: 'fixture.tinker_bench', type: 'station', sprite: 'prop.tinker_bench', size: 14 },
  // A snare set by the Snare gadget: it roots the first creature to step on it, then is gone.
  { kind: 'fixture.snare', type: 'snare', sprite: 'prop.snare', size: 8 },
  // A bedroll by the square Waystone. Sleeping on it applies Rested (M3-09).
  { kind: 'fixture.bed', type: 'bed', sprite: 'prop.bedroll', size: 14 },
  // The inn mirror (M4-19), placed in the square until the inn is built (M4-04). Free.
  { kind: 'fixture.mirror', type: 'mirror', sprite: 'prop.mirror', size: 12 },
  // Raised by the Earth Wall technique (M3-13). It blocks bodies and bolts and does not last.
  { kind: 'fixture.earth_wall', type: 'wall', sprite: 'prop.earth_wall', size: 16 },
  // One of the four Standing Stones (POW-M9-10B): cover that bursts when a blow breaks it.
  { kind: 'fixture.standing_stone', type: 'wall', sprite: 'prop.standing_stone', size: 12 },
  // Dungeon building blocks (M4-08). Generic kinds that every dungeon reuses.
  // A floor switch the avatar turns on and off, and a latching one that stays on.
  { kind: 'fixture.switch', type: 'switch', sprite: 'prop.plate', size: 12 },
  { kind: 'fixture.switch_latch', type: 'switch', sprite: 'prop.plate', size: 12, latch: true },
  // A plate that anything heavy enough presses: the avatar, a creature, a block or a Stone wall.
  {
    kind: 'fixture.plate_any',
    type: 'plate',
    sprite: 'prop.plate',
    holds: ['avatar', 'creature', 'block', 'wall'],
  },
  // A plate only a living thing presses, so it is held by standing on it.
  {
    kind: 'fixture.plate_step',
    type: 'plate',
    sprite: 'prop.plate',
    holds: ['avatar', 'creature'],
  },
  // Gates opened by the switch and plate kinds above. The timed one closes again.
  {
    kind: 'fixture.gate_switch',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    plate: 'fixture.switch',
  },
  {
    kind: 'fixture.gate_timed',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    plate: 'fixture.plate_step',
    holdTicks: 150,
  },
  {
    kind: 'fixture.gate_any',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    plate: 'fixture.plate_any',
  },
  // Walls that break to one kind of hit each.
  {
    kind: 'fixture.wall_heavy',
    type: 'breakable',
    sprite: 'prop.brush_wall',
    size: 16,
    breaksBy: ['heavy'],
  },
  {
    kind: 'fixture.wall_stone',
    type: 'breakable',
    sprite: 'prop.stone_gap',
    size: 16,
    breaksBy: ['stone'],
  },
  {
    kind: 'fixture.wall_ember',
    type: 'breakable',
    sprite: 'prop.brush_wall',
    size: 16,
    breaksBy: ['ember'],
  },
  // Firedamp and the rock falls it clears (POW-M8-08 part B1): a shimmer over the floor while
  // the pocket is full, a scorch while it is burnt out.
  { kind: 'fixture.firedamp', type: 'firedamp', sprite: 'prop.firedamp', size: 16, flat: true },
  // A molten flow and the steam valve that crusts it (POW-M8-08 part B2a, `systems/molten`).
  { kind: 'fixture.molten', type: 'molten', sprite: 'prop.molten', size: 16, flat: true },
  { kind: 'fixture.steam_valve', type: 'switch', sprite: 'prop.steam_valve', size: 12 },
  {
    kind: 'fixture.molten_valved',
    type: 'molten',
    sprite: 'prop.molten',
    size: 16,
    flat: true,
    molten: { valve: 'fixture.steam_valve' },
  },
  {
    kind: 'fixture.rock_fall',
    type: 'breakable',
    sprite: 'prop.stone_gap',
    size: 16,
    breaksBy: ['blast'],
  },
  // A torch. Ember lights it, and a lit one lights a dark room.
  {
    kind: 'fixture.torch',
    type: 'torch',
    sprite: 'prop.torch',
    size: 8,
    onElement: { ember: 'open' },
  },
  // A shortcut back to the entrance: a door that opens, for good, from the far side only.
  {
    kind: 'fixture.door_shortcut',
    type: 'door',
    sprite: 'prop.door_locked',
    size: 16,
    opensFrom: 'S',
  },
  // A hole in the floor. The way down is one way and costs a little Health.
  {
    kind: 'fixture.drop_hole',
    type: 'portal',
    to: 'fixture.arrival_drop',
    arrive: [0, 8],
    fall: 10,
  },
  { kind: 'fixture.arrival_drop', type: 'arrival', arrive: [0, 8] },
  // An arena: the trigger, and the doors that shut while its waves are live.
  {
    kind: 'fixture.arena_door',
    type: 'gate',
    sprite: 'prop.gate',
    size: 16,
    arenaDoor: true,
  },
  {
    kind: 'fixture.arena_trigger',
    type: 'arena',
    arena: {
      radius: 40,
      doors: ['fixture.arena_door'],
      waves: [
        { creature: 'creature.thornling', count: 2 },
        { creature: 'creature.bramble_boar', count: 1 },
      ],
    },
  },
  // The goat path's ledges (regions/03 section 7, POW-M8-09 part C): Athletics 30 on foot, or a
  // tamed Cliff Goat carries the rider up.
  {
    kind: 'fixture.goat_ledge',
    type: 'ledge',
    sprite: 'prop.block',
    size: 12,
    climb: { skill: 'skill.athletics', points: 30, stamina: 30, mount: true },
  },
  { kind: 'fixture.rest_point', type: 'rest', sprite: 'prop.bedroll', size: 12 },
  // What keeps the cold off in Frostspine (POW-M9-04): the fires are tiles, and these stand on them.
  // A brazier on the road, one on a climbing ledge, and the Great Hearth, which warms its whole court.
  { kind: 'fixture.brazier', type: 'decor', size: 0, warm: 5 },
  { kind: 'fixture.ledge_fire', type: 'decor', size: 0, warm: 6 },
  { kind: 'fixture.hearth_fire', type: 'decor', size: 0, warm: 24 },
  // The ice chimney's last rest point: its gear is locked away until the storm hut's key is found
  // (Ironvale's Pass Shelter, `PASS_SHELTER_FLAG`; POW-M8-10).
  {
    kind: 'fixture.ice_rest_locked',
    type: 'rest',
    sprite: 'prop.bedroll',
    size: 12,
    needsFlag: 'ironvale.pass_shelter_key',
  },
  // Element set pieces (M3-09). One for each school, none on a route the slice needs.
  // A wall of dry brush: Ember burns it to ash, and it grows back.
  {
    kind: 'fixture.brush_wall',
    type: 'element',
    sprite: 'prop.brush_wall',
    size: 16,
    onElement: { ember: 'open' },
    flags: ['flammable'],
    regrows: true,
  },
  // A fire that bars the way: Tide douses it.
  {
    kind: 'fixture.fire_barrier',
    type: 'element',
    sprite: 'prop.fire_barrier',
    size: 16,
    onElement: { tide: 'open' },
  },
  // A windmill gate: Gale spins it open.
  {
    kind: 'fixture.windmill_gate',
    type: 'element',
    sprite: 'prop.windmill_gate',
    size: 16,
    onElement: { gale: 'open' },
  },
  // A gap in the path: a Stone hit raises a step across it.
  {
    kind: 'fixture.stone_gap',
    type: 'element',
    sprite: 'prop.stone_gap',
    size: 16,
    onElement: { stone: 'raise' },
  },
  // A withered vine: Mending grows it into a ladder.
  {
    kind: 'fixture.withered_vine',
    type: 'element',
    sprite: 'prop.withered_vine',
    size: 16,
    onElement: { mending: 'grow' },
  },
  // A hidden niche: Hexing reveals it, and what it held.
  {
    kind: 'fixture.hidden_niche',
    type: 'element',
    sprite: 'prop.hidden_niche',
    onElement: { hexing: 'reveal' },
    hidden: true,
    loot: { items: [{ item: 'item.herbed_skewer', qty: 1 }], coin: 25 },
  },
];

/**
 * One chest for each manual (M4-15), named for the manual: `fixture.chest_manual_lunge`. They are
 * stand-ins on the slice map until POW-M4-11 and POW-M4-21 move each to its place in the region.
 */
const MANUAL_CHESTS: readonly FixtureDef[] = MANUALS.filter((m) => !m.via).map((m) => ({
  kind: `fixture.chest_${m.id.replace(/^item\./, '')}`,
  type: 'chest',
  sprite: 'prop.chest',
  size: 12,
  loot: { items: [{ item: m.id, qty: 1 }] },
}));

const ofDungeon = (d: BuiltDungeon): readonly FixtureDef[] => [...d.fixtures(), ...d.parts()];

const table: Record<string, FixtureDef> = Object.fromEntries(
  [
    ...LIST,
    ...MANUAL_CHESTS,
    ...WEST_FIXTURES,
    ...DIVE_FIXTURES,
    ...CROSSINGS.map(crossingFixture),
    ...SECRET_FIXTURES,
    ...WW_SECRET_FIXTURES,
    ...SIGN_FIXTURES,
    ...REQUEST_FIXTURES,
    ...WW_REQUEST_FIXTURES,
    ...SR_REQUEST_FIXTURES,
    ...IV_REQUEST_FIXTURES,
    ...IV_SINGULAR_FIXTURES,
    ...WW_SINGULAR_FIXTURES,
    ...IV_SECRET_FIXTURES,
    ...SM_REQUEST_FIXTURES,
    ...SM_SINGULAR_FIXTURES,
    ...SM_SECRET_FIXTURES,
    ...FS_REQUEST_FIXTURES,
    ...FS_TRIAL_FIXTURES,
    ...FS_SINGULAR_FIXTURES,
    ...FORM_FIXTURES,
    ...FS_SECRET_FIXTURES,
    ...GD_REQUEST_FIXTURES,
    ...GD_SINGULAR_FIXTURES,
    ...GD_SECRET_FIXTURES,
    ...CR_REQUEST_FIXTURES,
    ...CR_SINGULAR_FIXTURES,
    ...CR_SECRET_FIXTURES,
    ...SR_SINGULAR_FIXTURES,
    ...SR_SECRET_FIXTURES,
    ...BUILT_DUNGEONS.flatMap(ofDungeon),
    ...WORLD_INTERIORS.flatMap((i) => i.fixtures()),
    ...MINES.flatMap((m) => [...m.fixtures(), ...m.parts()]),
    ...MINE_FIXTURES,
    ...IRONVALE_RAIL_FIXTURES,
    ...DESERT_FIXTURES,
    ...CROWN_FIXTURES,
    ...FURNITURE_FIXTURES,
    ...LORE_FIXTURES,
    ...shutRoomFixtures(SHUT_DOOR_TILES),
  ].map((f) => [f.kind, f]),
);
// A region's dungeons bring theirs with its pack (POW-M9-08).
onPackRegistered((p) => {
  for (const f of [...(p.dungeons ?? []).flatMap(ofDungeon), ...(p.fixtures ?? [])])
    table[f.kind] = f;
});

/** Every fixture kind that is loaded: all but the dungeons of regions whose pack is not here yet. */
export const FIXTURES: Readonly<Record<string, FixtureDef>> = table;

/** A named rectangle of the world, in tiles (x1 and y1 exclusive). The camera snaps to it. */
export interface RoomDef extends Partial<MineLevel> {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Open sky. Night spent here pays Survival XP. */
  outdoors?: true;
  /** Dark: everything but telegraphs is hidden until a torch is lit here or the avatar carries a lantern (M4-08). */
  dark?: true;
  /** Hot: Stamina drains here, less with heat cloth worn (POW-M8-08 part B2a, `sim/heat.ts`). */
  hot?: true;
  /** Cold: the points a second its air puts on the cold gauge (POW-M9-05, `sim/cold.ts`). */
  chill?: number;
  /** Open to the sun: points a second of heat, but in the shade of something (POW-M9-07). */
  sun?: number;
  /** No light burns here, whoever brings it: what is seen is what is heard (POW-M9-09, `sim/under/sound`). */
  deaf?: true;
  /** What is in here sleeps until somebody runs, rolls or strikes (Jackal Den, POW-M9-07). */
  asleep?: true;
  /** A wall of glass, and another you behind it (POW-M9-07, `sim/mirrorRoom`). */
  mirror?: RoomMirror;
  /** Blocks that belong to an unsolved puzzle here go back to their start when the room is entered. */
  reset?: true;
}

/**
 * The glass in a room: the column or the row of tiles it stands in, from the room's own corner. With
 * `flip` the other goes left as you go right. With `view` it is only to look at, and stops nobody.
 */
export interface RoomMirror {
  col?: number;
  row?: number;
  flip?: true;
  view?: true;
}
