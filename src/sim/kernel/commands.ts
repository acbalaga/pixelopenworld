import { FORM_IDS, type FormId } from '../../content/forms';
import { SCRIPT_CHARS } from '../../content/lore/glyphs';
import { CARAVANS } from '../../content/balance/caravans';
import { CRAFTING } from '../../content/balance/crafting';
import { MAP_BALANCE } from '../../content/balance/map';
import { ARROW_TIERS } from '../../content/items/ammo';
import { ACCESSORY_SLOTS, EQUIP_SLOTS, type AccessorySlot } from '../../content/items/types';
import { isDirection, type Direction } from './fixed';
import { validName } from '../penState';
import { validCompanionName } from '../tamingState';

/** Commands are the only way the outside changes the sim. */
import type { CaravanLoad } from '../automation/caravan';
import type { WorkCommand } from '../automation/commands';
import type { TacticRule } from '../automationState';
import type { HomeAsk, HomeOp } from '../homeHook';
import { AUTOMATION } from '../../content/balance/automation';

export type Command =
  | WorkCommand
  /** A boat (POW-M8-05 part B): build or repair at the dry dock, board, leave, move hold items. */
  | {
      type: 'boat';
      op: 'build' | 'repair' | 'board' | 'leave' | 'put' | 'take';
      tier?: 'skiff' | 'sloop' | 'cutter';
      slot?: number;
    }
  /** A station's pick (POW-M8-07 part D): the cart sets off for the station `to`. */
  | { type: 'rail'; to: string }
  /** Save the Tactics set (POW-M7-05): checked against slots and unlocks, refused whole. */
  | { type: 'tactics'; rules: TacticRule[] }
  /** Patrol (POW-M7-06): start it in the zone the avatar stands in, or stop it. */
  | { type: 'patrol'; on: boolean }
  | {
      type: 'move';
      dir: Direction | null;
      /** Stick held at full extent. Sprint starts after it has been held long enough. */
      full?: boolean;
    }
  /** Classic: one press of the attack button. */
  | { type: 'attack' }
  /** Dodge toward `dir`, or toward the held direction (or facing) when null. */
  | { type: 'dodge'; dir: Direction | null }
  /** Tap in the world at (x, y) px: lock the enemy there, or clear the lock on empty ground. */
  | { type: 'lock'; x: number; y: number }
  /**
   * Technique slot 0 to 3. `press` fires now. `aim` starts holding to aim (aimed techniques) or
   * fires now (others). `release` fires an aimed technique along `aim`.
   */
  | { type: 'technique'; slot: number; phase: 'press' | 'aim' | 'release'; aim: Direction | null }
  | { type: 'scheme'; scheme: 'flow' | 'classic' }
  /** The Gentle cold setting (POW-M9-04): Frostspine's cold fills half as fast. */
  | { type: 'gentleCold'; on: boolean }
  /** Raise or lower the guard. Raising needs a shield in the off hand. */
  | { type: 'guard'; on: boolean }
  /** The context button: work the node in front, or take the second press of a gather. */
  | { type: 'interact' }
  /** Wear the gear in bag slot `slot`. */
  /** `to`: which of the two accessory slots, when the player picked one (POW-M12-20). */
  | { type: 'equip'; slot: number; to?: AccessorySlot }
  /** Take off worn gear. */
  | { type: 'unequip'; slot: string }
  /** Pins the arrow tier the bow shoots, 0 to 2, or -1 for the highest held (POW-M6-32). */
  | { type: 'quiverPin'; tier: number }
  /** Drop all of bag slot `slot` on the ground. */
  | { type: 'drop'; slot: number }
  | { type: 'trash'; slot: number }
  /** Join stacks and lay the Bag out by kind (POW-M8-29). */
  | { type: 'tidyBag' }
  /** Move a whole stack between the bag and the storage chest in front: `in` from bag slot `slot`, `out` from chest slot `slot`. */
  | { type: 'store'; dir: 'in' | 'out'; slot: number }
  /** Eat or use the item in bag slot `slot`. */
  | { type: 'use'; slot: number }
  /** Feed the item in bag slot `slot` to the creature in front (M4-05). */
  | { type: 'feed'; slot: number }
  /**
   * Craft from these ingredient units (1 to 4) at the station in front. A known or unknown
   * recipe of the station's craft starts the manual step. No recipe is a failed craft. `n` makes
   * that many in a row (POW-M9-12).
   */
  | { type: 'craft'; items: string[]; n?: number }
  /** Craft with no manual step. For bots, tests and automation: the grade is 0. */
  | { type: 'cook'; items: string[] }
  /** A tap of the manual step. The sim records the tick itself. */
  | { type: 'craftStep' }
  /** A trace step's pointer, in a 1000 by 1000 space. */
  | { type: 'craftPoint'; x: number; y: number }
  /** A hold step's pointer goes down or up. */
  | { type: 'craftHold'; on: boolean }
  /** Fishing (M6-05): the line is held (reeling up) or let go. */
  | { type: 'reel'; on: boolean }
  /** Furniture (M6-07): place the piece in bag slot `slot`, or move, turn or store piece `i`, in room `room`. */
  | {
      type: 'home';
      op: 'place' | 'move' | 'rotate' | 'store';
      room: string;
      slot?: number;
      i?: number;
      x?: number;
      y?: number;
      rot?: number;
    }
  /** Buy house plot `plot` (1 or 2) in Hearthford (POW-M6-13). */
  | { type: 'buyHouse'; plot: number }
  /** Repair the gear in bag slot `slot` at the anvil in front. */
  | { type: 'repair'; slot: number }
  /** Breaks the gear in a bag slot down at the tinker bench (POW-M9-23). */
  | { type: 'breakDown'; slot: number }
  /**
   * Dialogue with an NPC: enter `node` (choice -1, runs its effects) or pick choice `choice` of it.
   * The sim looks the effects up itself, so only real conversations can change anything.
   */
  | { type: 'talk'; npc: string; node: string; choice: number }
  /** The interface reports that the action a hint asked for happened (the Menu opened). */
  | { type: 'hint'; id: string }
  /** Answer a Traveler with a reply chip or an emote (M5-06). The sim checks the chip is on offer. */
  | { type: 'chip'; slot: number; chip: string }
  /** Read a letter, or claim its attachment, once (M5-12). */
  | { type: 'mail'; op: 'read' | 'claim'; id: number }
  | { type: 'mail'; op: 'clear' }
  /** The party finder and the party frames (M5-07). */
  | { type: 'party'; op: 'post' | 'join' | 'leave' | 'cancel'; activity?: string; slot?: number }
  /** Guilds (M5-08): leave, move a stack in or out of the stash, give to a goal, take its pay, ask a member. */
  | {
      type: 'guild';
      op: 'leave' | 'stash' | 'give' | 'claim';
      dir?: 'in' | 'out';
      slot?: number;
      goal?: number;
    }
  | { type: 'guildAsk'; slot: number }
  /** The market terminal (M5-10): list from a bag slot, take a listing down, change its price, buy. */
  | {
      type: 'market';
      op: 'list' | 'cancel' | 'reprice' | 'buy';
      slot?: number;
      qty?: number;
      price?: number;
      id?: number;
      item?: string;
      seller?: number;
    }
  /** Buy from a quay stall's table at Port Brine (C2e). */
  | { type: 'quay'; stall: number; item: string; qty: number }
  /** Buy orders (C2d): fill a Traveler's, post one, take it down, collect. */
  | {
      type: 'order';
      op: 'fill' | 'post' | 'cancel' | 'collect';
      key?: string;
      id?: number;
      item?: string;
      qty?: number;
      price?: number;
    }
  /** The player's shop (M6-11): license, rent a stall day, stock a bag slot, price, clerk, collect. */
  | {
      type: 'shop';
      op: 'license' | 'rent' | 'stock' | 'unstock' | 'price' | 'clerk' | 'collect';
      venue?: 'stall' | 'counter';
      slot?: number;
      qty?: number;
      price?: number;
      line?: number;
      day?: number;
      stall?: number;
      days?: number;
    }
  /** Friendship (M6-09): give a bag item as a gift, claim a person's help, empty the partner's basket. */
  /** Pays a person for one lesson in a skill they teach (POW-M8-30). */
  | { type: 'lesson'; npc: string; skill: string }
  /** Buys a recipe from the person who sells it (POW-M9-23). */
  | { type: 'buyRecipe'; npc: string; recipe: string }
  | { type: 'heart'; op: 'gift' | 'help' | 'basket'; npc?: string; slot?: number }
  /**
   * The homestead (M6-08): build a structure at a tile, or raise one a tier. A workshop names its
   * station. And planning the land, moving and taking down (POW-M12-35).
   */
  | ({ type: 'homestead' } & HomeAsk)
  /** The fair (M6-10): enter a contest (a Bag slot or a song as it asks) or buy a stall good. */
  | {
      type: 'fair';
      op: 'enter' | 'buy';
      contest?: string;
      slot?: number;
      song?: string;
      good?: string;
    }
  /** Performance (M6-10): begin a song, tap on a beat, or stop playing. */
  | { type: 'perform'; op: 'start' | 'tap' | 'stop'; song?: string; contest?: boolean }
  /** Taming (M6-06): hold out the food in a bag slot, then press as the sweep passes the middle. */
  | { type: 'tame'; op: 'begin' | 'press'; slot?: number }
  /** A companion (M6-06): bring one out or put it away, name it, set its role, mount or dismount. */
  | {
      type: 'companion';
      op: 'out' | 'away' | 'name' | 'role' | 'mount' | 'dismount' | 'second';
      id?: number;
      name?: string;
      role?: 'fight' | 'carry' | 'gather' | 'ride' | 'sniff';
    }
  /** The dish called your own, or the second draught in your potions (POW-M9-10B). '' for none. */
  | { type: 'mastery'; what: 'houseDish' | 'twoInOne'; pick: string }
  /** Writes down what a mark of the old script is taken to be, or rubs it out (POW-M10-03). */
  | { type: 'loreMark'; mark: string; as: string | null }
  /** Takes one of the shapes that are known, or with null is oneself again (POW-M10-09). */
  | { type: 'form'; form: FormId | null }
  /** The Chronicle's tally is whole (POW-M10-10). */
  | { type: 'wholeTally' }
  /** The answer to the one question (POW-M10-08). */
  | { type: 'keeper'; answer: 'keep' | 'rest' }
  /** The player's own groups of old writing (POW-M10-05). */
  | {
      type: 'loreBoard';
      op: 'new' | 'clear' | 'put' | 'take' | 'tag';
      group: number;
      card: string;
      tag: number;
    }
  /** A plot of the reeve's field (M6-02): till, plant from a bag slot, water, fertilize, harvest. */
  | {
      type: 'farm';
      op: 'till' | 'plant' | 'water' | 'fertilize' | 'harvest';
      plot: number;
      slot?: number;
    }
  /** Share a dish from the Bag with a Traveler here (M6-04, the "Share food" chip). */
  | { type: 'shareFood'; slot: number }
  /** A pen at the reeve's field (M6-03): feed, water, clean, collect; pet, brush or name one animal. */
  | {
      type: 'pen';
      op: 'feed' | 'water' | 'clean' | 'collect' | 'pet' | 'brush' | 'name';
      pen: number;
      slot?: number;
      name?: string;
    }
  /** Challenge a Traveler to a duel (M5-12). */
  | { type: 'duel'; slot: number }
  /** Poke a sleeping Traveler awake (M5-31). */
  | { type: 'poke'; slot: number }
  /** The player says hello to a Traveler near them. */
  | { type: 'hail'; slot: number }
  /** A friend action on a Traveler, from the profile card or a request (M5-06). */
  | { type: 'friend'; slot: number; op: 'request' | 'accept' | 'decline' | 'remove' }
  | { type: 'buy'; shop: string; item: string; qty: number }
  /** Sell from bag slot `slot` to the shop in front of you. */
  | { type: 'sell'; shop: string; slot: number; qty: number }
  /** At a bed: sleep, wear or take off a Path, choose the title shown. */
  /** `hours` 0 sleeps until dawn, 1, 4 or 8 for that long (M7-14). No `hours`: the bedroll's night. */
  | { type: 'sleep'; hours?: number }
  | { type: 'wake' }
  | { type: 'wearPath'; path: string; on: boolean }
  | { type: 'showPath'; path: string | null }
  /** Take a request posted on the board in front of the avatar. */
  | { type: 'takeRequest'; board: string; id: string }
  /** Turn in a finished request that a board gave, at that board. */
  | { type: 'turnInRequest'; id: string }
  /** Pin a request to the HUD, or clear the pin. */
  | { type: 'pinRequest'; id: string | null }
  /** Gives up a request that is under way. */
  | { type: 'dropRequest'; id: string }
  /** Swap to the other loadout (the HUD swap button). */
  | { type: 'loadout' }
  /** Put a known technique in slot 1, 2 or 3 (the second to fourth button), or empty it. */
  | { type: 'assign'; slot: number; technique: string | null }
  /** Buy back the stack at `index` of what this shop was sold, at the price it paid. */
  | { type: 'buyback'; shop: string; index: number }
  /** The repair service: mend a carried item (`bag`) or a worn one (`worn`, slot index of the equip slots). */
  | { type: 'mend'; shop: string; from: 'bag' | 'worn'; slot: number }
  /** Leave a note on the map at world tile (x, y) (M4-06). */
  | { type: 'noteAdd'; x: number; y: number; text: string }
  /** Travel to an attuned Waystone of the region by its id (M4-07). */
  /** A Waystone trip; `region` names another region's stone (POW-M8-10 part A). */
  | { type: 'travel'; stone: string; region?: string }
  /** Remove a note by id. */
  | { type: 'noteRemove'; id: number }
  /**
   * One step of a haggle (M3-10). `start` needs `dir`, and `item` for a purchase or `slot` for a
   * sale. For more than one piece it takes `lot` in their place (POW-M8-28): one line per item or slot.
   */
  | {
      type: 'haggle';
      shop: string;
      step: 'start' | 'low' | 'fair' | 'accept' | 'cancel';
      item?: string;
      dir?: 'buy' | 'sell';
      slot?: number;
      lot?: { item?: string; slot?: number; qty: number }[];
    };

/** The most lines one haggle takes. The largest Bag has fewer slots. */
export const HAGGLE_LINES_MAX = 256;

/**
 * A note's text as the sim keeps it: whitespace collapsed, ends trimmed, at most `maxLength`
 * characters, no control characters. Null if nothing is left. The same rule runs in the Menu, so
 * what the player sees is what is saved.
 */
export function cleanNoteText(raw: string): string | null {
  const spaced = Array.from(raw)
    .map((ch) => {
      const c = ch.codePointAt(0) ?? 0;
      return c < 32 || (c >= 127 && c <= 159) || c === 0x2028 || c === 0x2029 ? ' ' : ch;
    })
    .join('');
  const t = spaced.replace(/\s+/g, ' ').trim();
  const cut = Array.from(t).slice(0, MAP_BALANCE.notes.maxLength).join('').trim();
  return cut.length > 0 ? cut : null;
}

/** Result of validating a raw command. */
export type Validated = { ok: true; command: Command } | { ok: false; reason: string };

/** A world coordinate in px: an integer within a generous bound. */
function isCoord(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && Math.abs(n) <= 1_000_000;
}

const isSmall = (n: unknown, least: number): n is number =>
  Number.isInteger(n) && (n as number) >= least && (n as number) < 64;
const isMark = (c: unknown): c is string => typeof c === 'string' && SCRIPT_CHARS.includes(c);

/** What each homestead op must be told. */
const HOME_NEEDS: Readonly<Record<HomeOp, readonly (keyof HomeAsk)[]>> = {
  build: ['kind', 'x', 'y'],
  upgrade: ['id'],
  claim: [],
  giveUp: [],
  move: ['id', 'x', 'y'],
  takeDown: ['id'],
  plan: ['site', 'kind', 'x', 'y'],
  unplan: ['site', 'x', 'y'],
  clearPlan: ['site'],
  layOut: ['site'],
  buildPlan: ['site', 'x', 'y'],
};
/** The longest word, or the highest number, of each. */
const HOME_MOST = { kind: 16, station: 40, site: 32, id: 100_000, x: 2 ** 31, y: 2 ** 31 } as const;

function homesteadAsk(r: Record<string, unknown>): Validated {
  const needs = HOME_NEEDS[r.op as HomeOp];
  if (!needs) return { ok: false, reason: 'bad homestead op' };
  const out: Record<string, unknown> = { type: 'homestead', op: r.op };
  for (const k of [...needs, ...(needs.includes('kind') ? (['station'] as const) : [])]) {
    const v = r[k];
    if (k === 'station' && v === undefined) continue;
    const most = HOME_MOST[k as keyof typeof HOME_MOST];
    const ok =
      k === 'id' || k === 'x' || k === 'y'
        ? Number.isInteger(v) && (v as number) >= 0 && (v as number) <= most
        : typeof v === 'string' && v.length <= most;
    if (!ok) return { ok: false, reason: `bad homestead ${k}` };
    out[k] = v;
  }
  return { ok: true, command: out as unknown as Command };
}

/** Validates untrusted input into a Command. */
export function validateCommand(raw: unknown): Validated {
  if (typeof raw !== 'object' || raw === null) return { ok: false, reason: 'not an object' };
  const r = raw as Record<string, unknown>;
  switch (r.type) {
    case 'move':
      if (r.full !== undefined && typeof r.full !== 'boolean')
        return { ok: false, reason: 'bad full flag' };
      if (r.dir === null) return { ok: true, command: { type: 'move', dir: null } };
      if (isDirection(r.dir))
        return {
          ok: true,
          command:
            r.full === true
              ? { type: 'move', dir: r.dir, full: true }
              : { type: 'move', dir: r.dir },
        };
      return { ok: false, reason: 'bad direction' };
    case 'attack':
      return { ok: true, command: { type: 'attack' } };
    case 'dodge':
      if (r.dir === null || isDirection(r.dir))
        return { ok: true, command: { type: 'dodge', dir: r.dir } };
      return { ok: false, reason: 'bad direction' };
    case 'lock':
      if (isCoord(r.x) && isCoord(r.y))
        return { ok: true, command: { type: 'lock', x: r.x, y: r.y } };
      return { ok: false, reason: 'bad position' };
    case 'technique':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 3)
        return { ok: false, reason: 'bad slot' };
      if (r.phase !== 'press' && r.phase !== 'aim' && r.phase !== 'release')
        return { ok: false, reason: 'bad phase' };
      if (r.aim !== null && !isDirection(r.aim)) return { ok: false, reason: 'bad direction' };
      return {
        ok: true,
        command: { type: 'technique', slot: r.slot as number, phase: r.phase, aim: r.aim },
      };
    case 'scheme':
      if (r.scheme === 'flow' || r.scheme === 'classic')
        return { ok: true, command: { type: 'scheme', scheme: r.scheme } };
      return { ok: false, reason: 'bad scheme' };
    case 'gentleCold':
      if (typeof r.on !== 'boolean') return { ok: false, reason: 'bad setting' };
      return { ok: true, command: { type: 'gentleCold', on: r.on } };
    case 'guard':
      if (typeof r.on !== 'boolean') return { ok: false, reason: 'bad guard' };
      return { ok: true, command: { type: 'guard', on: r.on } };
    case 'interact':
      return { ok: true, command: { type: 'interact' } };
    case 'equip': {
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
        return { ok: false, reason: 'bad slot' };
      const to = ACCESSORY_SLOTS.find((s) => s === r.to);
      if (r.to !== undefined && !to) return { ok: false, reason: 'bad slot' };
      const command: Command = { type: 'equip', slot: r.slot as number, ...(to ? { to } : {}) };
      return { ok: true, command };
    }
    case 'use':
    case 'feed':
    case 'drop':
    case 'trash':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
        return { ok: false, reason: 'bad slot' };
      return { ok: true, command: { type: r.type, slot: r.slot as number } };
    case 'tidyBag':
      return { ok: true, command: { type: 'tidyBag' } };
    case 'store':
      if (r.dir !== 'in' && r.dir !== 'out') return { ok: false, reason: 'bad direction' };
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
        return { ok: false, reason: 'bad slot' };
      return { ok: true, command: { type: 'store', dir: r.dir, slot: r.slot as number } };
    case 'quiverPin':
      if (
        !Number.isInteger(r.tier) ||
        (r.tier as number) < -1 ||
        (r.tier as number) >= ARROW_TIERS.length
      )
        return { ok: false, reason: 'bad tier' };
      return { ok: true, command: { type: 'quiverPin', tier: r.tier as number } };
    case 'unequip':
      if (typeof r.slot !== 'string' || !EQUIP_SLOTS.includes(r.slot as never))
        return { ok: false, reason: 'bad slot' };
      return { ok: true, command: { type: 'unequip', slot: r.slot } };
    case 'craft':
    case 'cook':
      if (
        r.n !== undefined &&
        (!Number.isInteger(r.n) || (r.n as number) < 1 || (r.n as number) > CRAFTING.batch.max)
      )
        return { ok: false, reason: 'bad count' };
      if (
        !Array.isArray(r.items) ||
        r.items.length < 1 ||
        r.items.length > CRAFTING.maxIngredients + 1 ||
        !r.items.every((i) => typeof i === 'string' && /^item\.[a-z0-9_]{1,40}$/.test(i))
      )
        return { ok: false, reason: 'bad ingredients' };
      return {
        ok: true,
        command: {
          type: r.type,
          items: [...(r.items as string[])],
          ...(r.type === 'craft' && r.n !== undefined ? { n: r.n as number } : {}),
        },
      };
    case 'craftStep':
      return { ok: true, command: { type: 'craftStep' } };
    case 'craftPoint':
      if (
        !Number.isFinite(r.x) ||
        !Number.isFinite(r.y) ||
        (r.x as number) < -1000 ||
        (r.x as number) > 2000 ||
        (r.y as number) < -1000 ||
        (r.y as number) > 2000
      )
        return { ok: false, reason: 'bad point' };
      return { ok: true, command: { type: 'craftPoint', x: r.x as number, y: r.y as number } };
    case 'craftHold':
      if (typeof r.on !== 'boolean') return { ok: false, reason: 'bad hold' };
      return { ok: true, command: { type: 'craftHold', on: r.on } };
    case 'home': {
      const ints = (...ks: string[]): boolean =>
        ks.every(
          (k) => r[k] === undefined || (Number.isInteger(r[k]) && Math.abs(r[k] as number) < 1000),
        );
      if (
        !['place', 'move', 'rotate', 'store'].includes(r.op as string) ||
        typeof r.room !== 'string' ||
        !/^interior\.[a-z0-9_]{1,40}$/.test(r.room) ||
        !ints('slot', 'i', 'x', 'y', 'rot')
      )
        return { ok: false, reason: 'bad home command' };
      return {
        ok: true,
        command: {
          type: 'home',
          op: r.op as 'place' | 'move' | 'rotate' | 'store',
          room: r.room,
          ...(r.slot !== undefined ? { slot: r.slot as number } : {}),
          ...(r.i !== undefined ? { i: r.i as number } : {}),
          ...(r.x !== undefined ? { x: r.x as number } : {}),
          ...(r.y !== undefined ? { y: r.y as number } : {}),
          ...(r.rot !== undefined ? { rot: r.rot as number } : {}),
        },
      };
    }
    case 'buyHouse':
      if (r.plot !== 1 && r.plot !== 2 && r.plot !== 3) return { ok: false, reason: 'bad house' };
      return { ok: true, command: { type: 'buyHouse', plot: r.plot } };
    case 'reel':
      if (typeof r.on !== 'boolean') return { ok: false, reason: 'bad reel' };
      return { ok: true, command: { type: 'reel', on: r.on } };
    case 'repair':
    case 'breakDown':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
        return { ok: false, reason: 'bad slot' };
      return { ok: true, command: { type: r.type, slot: r.slot as number } };
    case 'talk': {
      const name = /^[a-z0-9_.]{1,60}$/;
      if (typeof r.npc !== 'string' || !name.test(r.npc) || typeof r.node !== 'string')
        return { ok: false, reason: 'bad dialogue' };
      if (!name.test(r.node)) return { ok: false, reason: 'bad dialogue' };
      if (!Number.isInteger(r.choice) || (r.choice as number) < -1 || (r.choice as number) > 15)
        return { ok: false, reason: 'bad choice' };
      return {
        ok: true,
        command: { type: 'talk', npc: r.npc, node: r.node, choice: r.choice as number },
      };
    }
    case 'chip':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      if (typeof r.chip !== 'string' || !/^[a-z]{1,12}(\.[a-z]{1,12})?$/.test(r.chip))
        return { ok: false, reason: 'bad chip' };
      return { ok: true, command: { type: 'chip', slot: r.slot as number, chip: r.chip } };
    case 'mail':
      if (r.op === 'clear') return { ok: true, command: { type: 'mail', op: 'clear' } };
      if (r.op !== 'read' && r.op !== 'claim') return { ok: false, reason: 'bad mail action' };
      if (!Number.isInteger(r.id) || (r.id as number) < 1 || (r.id as number) > 1_000_000)
        return { ok: false, reason: 'bad letter' };
      return { ok: true, command: { type: 'mail', op: r.op, id: r.id as number } };
    case 'guild': {
      const op = r.op;
      if (op !== 'leave' && op !== 'stash' && op !== 'give' && op !== 'claim')
        return { ok: false, reason: 'bad guild action' };
      if (op === 'leave') return { ok: true, command: { type: 'guild', op } };
      if (op === 'stash') {
        if (r.dir !== 'in' && r.dir !== 'out') return { ok: false, reason: 'bad stash move' };
        if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 63)
          return { ok: false, reason: 'bad slot' };
        return { ok: true, command: { type: 'guild', op, dir: r.dir, slot: r.slot as number } };
      }
      if (!Number.isInteger(r.goal) || (r.goal as number) < 0 || (r.goal as number) > 7)
        return { ok: false, reason: 'bad goal' };
      return { ok: true, command: { type: 'guild', op, goal: r.goal as number } };
    }
    case 'market': {
      const n = (v: unknown, max: number): boolean =>
        Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
      if (r.op === 'list') {
        if (!n(r.slot, 63) || !n(r.qty, 999) || !n(r.price, 1_000_000))
          return { ok: false, reason: 'bad listing' };
        return {
          ok: true,
          command: {
            type: 'market',
            op: 'list',
            slot: r.slot as number,
            qty: r.qty as number,
            price: r.price as number,
          },
        };
      }
      if (r.op === 'cancel') {
        if (!n(r.id, 1_000_000)) return { ok: false, reason: 'bad listing' };
        return { ok: true, command: { type: 'market', op: 'cancel', id: r.id as number } };
      }
      if (r.op === 'reprice') {
        if (!n(r.id, 1_000_000) || !n(r.price, 1_000_000))
          return { ok: false, reason: 'bad listing' };
        return {
          ok: true,
          command: { type: 'market', op: 'reprice', id: r.id as number, price: r.price as number },
        };
      }
      if (r.op === 'buy') {
        if (typeof r.item !== 'string' || !/^item\.[a-z0-9_]{1,40}$/.test(r.item))
          return { ok: false, reason: 'bad item' };
        if (!n(r.seller, 4095) || !n(r.qty, 999)) return { ok: false, reason: 'bad buy' };
        return {
          ok: true,
          command: {
            type: 'market',
            op: 'buy',
            item: r.item,
            seller: r.seller as number,
            qty: r.qty as number,
          },
        };
      }
      return { ok: false, reason: 'bad market action' };
    }
    case 'quay': {
      const ok =
        Number.isInteger(r.stall) &&
        (r.stall as number) >= 0 &&
        (r.stall as number) < 16 &&
        typeof r.item === 'string' &&
        /^item\.[a-z0-9_]{1,40}$/.test(r.item) &&
        Number.isInteger(r.qty) &&
        (r.qty as number) >= 1 &&
        (r.qty as number) <= 99;
      if (!ok) return { ok: false, reason: 'bad quay buy' };
      return {
        ok: true,
        command: {
          type: 'quay',
          stall: r.stall as number,
          item: r.item as string,
          qty: r.qty as number,
        },
      };
    }
    case 'order': {
      const n = (v: unknown, max: number): boolean =>
        Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max;
      const item = typeof r.item === 'string' && /^item\.[a-z0-9_]{1,40}$/.test(r.item);
      if (r.op === 'fill') {
        if (typeof r.key !== 'string' || !/^\d{1,9}\|\d{1,2}$/.test(r.key) || !n(r.qty, 99))
          return { ok: false, reason: 'bad order' };
        return {
          ok: true,
          command: { type: 'order', op: 'fill', key: r.key, qty: r.qty as number },
        };
      }
      if (r.op === 'post') {
        if (!item || !n(r.qty, 99) || !n(r.price, 1_000_000))
          return { ok: false, reason: 'bad order' };
        return {
          ok: true,
          command: {
            type: 'order',
            op: 'post',
            item: r.item as string,
            qty: r.qty as number,
            price: r.price as number,
          },
        };
      }
      if ((r.op === 'cancel' || r.op === 'collect') && n(r.id, 1_000_000))
        return { ok: true, command: { type: 'order', op: r.op, id: r.id as number } };
      return { ok: false, reason: 'bad order' };
    }
    case 'shop': {
      const ops = ['license', 'rent', 'stock', 'unstock', 'price', 'clerk', 'collect'];
      if (typeof r.op !== 'string' || !ops.includes(r.op))
        return { ok: false, reason: 'bad shop action' };
      const out: Record<string, unknown> = { type: 'shop', op: r.op };
      if (r.venue !== undefined) {
        if (r.venue !== 'stall' && r.venue !== 'counter') return { ok: false, reason: 'bad venue' };
        out.venue = r.venue;
      }
      for (const [k, max] of [
        ['slot', 63],
        ['qty', 999],
        ['price', 1_000_000],
        ['line', 31],
        ['day', 1_000_000],
        ['stall', 1],
        ['days', 30],
      ] as const) {
        if (r[k] === undefined) continue;
        if (!Number.isInteger(r[k]) || (r[k] as number) < 0 || (r[k] as number) > max)
          return { ok: false, reason: 'bad shop number' };
        out[k] = r[k];
      }
      return { ok: true, command: out as unknown as Command };
    }
    case 'lesson':
      if (typeof r.npc !== 'string' || !/^npc\.[a-z0-9_]{1,56}$/.test(r.npc))
        return { ok: false, reason: 'bad person' };
      if (typeof r.skill !== 'string' || !/^skill\.[a-z0-9_]{1,54}$/.test(r.skill))
        return { ok: false, reason: 'bad skill' };
      return { ok: true, command: { type: 'lesson', npc: r.npc, skill: r.skill } };
    case 'buyRecipe':
      if (typeof r.npc !== 'string' || !/^npc\.[a-z0-9_]{1,56}$/.test(r.npc))
        return { ok: false, reason: 'bad person' };
      if (typeof r.recipe !== 'string' || !/^recipe\.[a-z0-9_]{1,54}$/.test(r.recipe))
        return { ok: false, reason: 'bad recipe' };
      return { ok: true, command: { type: 'buyRecipe', npc: r.npc, recipe: r.recipe } };
    case 'heart': {
      const ops = ['gift', 'help', 'basket'];
      if (typeof r.op !== 'string' || !ops.includes(r.op))
        return { ok: false, reason: 'bad friend action' };
      const out: Record<string, unknown> = { type: 'heart', op: r.op };
      if (r.npc !== undefined) {
        if (typeof r.npc !== 'string' || !/^[a-z0-9_.]{1,60}$/.test(r.npc))
          return { ok: false, reason: 'bad person' };
        out.npc = r.npc;
      }
      if (r.slot !== undefined) {
        if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 63)
          return { ok: false, reason: 'bad slot' };
        out.slot = r.slot;
      }
      return { ok: true, command: out as unknown as Command };
    }
    case 'homestead':
      return homesteadAsk(r);
    case 'work': {
      const ops = [
        'pay',
        'enlist',
        'golem',
        'upgrade',
        'dismiss',
        'assign',
        'unassign',
        'crate',
        'emptyCrate',
        'payAll',
        'caravan',
      ];
      if (typeof r.op !== 'string' || !ops.includes(r.op))
        return { ok: false, reason: 'bad work op' };
      const out: Record<string, unknown> = { type: 'work', op: r.op };
      for (const k of ['worker', 'companion', 'days', 'routine'] as const) {
        if (r[k] === undefined) continue;
        if (!Number.isInteger(r[k]) || (r[k] as number) < 0 || (r[k] as number) > 1_000_000)
          return { ok: false, reason: 'bad work number' };
        out[k] = r[k];
      }
      for (const k of ['activity', 'place', 'from', 'to'] as const) {
        if (r[k] === undefined) continue;
        if (typeof r[k] !== 'string' || (r[k] as string).length > 48)
          return { ok: false, reason: 'bad work name' };
        out[k] = r[k];
      }
      if (r.dir !== undefined) {
        if (r.dir !== 'in' && r.dir !== 'out') return { ok: false, reason: 'bad work dir' };
        out.dir = r.dir;
      }
      if (r.slot !== undefined) {
        if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
          return { ok: false, reason: 'bad work slot' };
        out.slot = r.slot;
      }
      if (r.load !== undefined) {
        if (!Array.isArray(r.load) || r.load.length > CARAVANS.slots)
          return { ok: false, reason: 'bad work load' };
        const load: CaravanLoad = [];
        for (const l of r.load as Record<string, unknown>[]) {
          const ok =
            l !== null &&
            typeof l === 'object' &&
            typeof l.item === 'string' &&
            l.item.length <= 48 &&
            Number.isInteger(l.qty) &&
            (l.qty as number) >= 0 &&
            (l.qty as number) <= 10_000;
          if (!ok) return { ok: false, reason: 'bad work load' };
          load.push({ item: l.item as string, qty: l.qty as number });
        }
        out.load = load;
      }
      return { ok: true, command: out as unknown as Command };
    }
    case 'tactics': {
      if (!Array.isArray(r.rules) || r.rules.length > AUTOMATION.tactics.maxRules)
        return { ok: false, reason: 'bad tactics rules' };
      const rules: TacticRule[] = [];
      for (const raw of r.rules as unknown[]) {
        if (!raw || typeof raw !== 'object') return { ok: false, reason: 'bad tactics rule' };
        const x = raw as Record<string, unknown>;
        if (
          typeof x.when !== 'string' ||
          x.when.length > 32 ||
          typeof x.act !== 'string' ||
          x.act.length > 32
        )
          return { ok: false, reason: 'bad tactics rule' };
        const rule: TacticRule = { when: x.when, act: x.act };
        for (const k of ['value', 'slot'] as const) {
          if (x[k] === undefined) continue;
          if (!Number.isInteger(x[k]) || (x[k] as number) < 0 || (x[k] as number) > 100)
            return { ok: false, reason: `bad tactics ${k}` };
          rule[k] = x[k] as number;
        }
        rules.push(rule);
      }
      return { ok: true, command: { type: 'tactics', rules } };
    }
    case 'patrol':
      if (typeof r.on !== 'boolean') return { ok: false, reason: 'bad patrol' };
      return { ok: true, command: { type: 'patrol', on: r.on } };
    case 'fair': {
      if (r.op !== 'enter' && r.op !== 'buy') return { ok: false, reason: 'bad fair op' };
      const out: Record<string, unknown> = { type: 'fair', op: r.op };
      for (const k of ['contest', 'song', 'good'] as const) {
        const v = r[k];
        if (v === undefined) continue;
        if (typeof v !== 'string' || v.length > 40) return { ok: false, reason: `bad fair ${k}` };
        out[k] = v;
      }
      if (r.slot !== undefined) {
        if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
          return { ok: false, reason: 'bad fair slot' };
        out.slot = r.slot;
      }
      return { ok: true, command: out as unknown as Command };
    }
    case 'perform': {
      if (r.op !== 'start' && r.op !== 'tap' && r.op !== 'stop')
        return { ok: false, reason: 'bad perform op' };
      const out: Record<string, unknown> = { type: 'perform', op: r.op };
      if (r.song !== undefined) {
        if (typeof r.song !== 'string' || r.song.length > 40)
          return { ok: false, reason: 'bad perform song' };
        out.song = r.song;
      }
      if (r.contest === true) out.contest = true;
      return { ok: true, command: out as unknown as Command };
    }
    case 'tame': {
      if (r.op === 'press') return { ok: true, command: { type: 'tame', op: 'press' } };
      if (
        r.op !== 'begin' ||
        !Number.isInteger(r.slot) ||
        (r.slot as number) < 0 ||
        (r.slot as number) > 255
      )
        return { ok: false, reason: 'bad taming action' };
      return { ok: true, command: { type: 'tame', op: 'begin', slot: r.slot as number } };
    }
    case 'rail':
      if (typeof r.to !== 'string' || !/^[a-z_]{1,32}$/.test(r.to))
        return { ok: false, reason: 'bad station' };
      return { ok: true, command: { type: 'rail', to: r.to } };
    case 'boat': {
      const ops = ['build', 'repair', 'board', 'leave', 'put', 'take'] as const;
      const op = ops.find((o) => o === r.op);
      if (!op) return { ok: false, reason: 'bad boat action' };
      if (op === 'leave') return { ok: true, command: { type: 'boat', op } };
      const tiers = ['skiff', 'sloop', 'cutter'] as const;
      const tier = tiers.find((t) => t === r.tier);
      if (!tier) return { ok: false, reason: 'bad boat' };
      if (op !== 'put' && op !== 'take') return { ok: true, command: { type: 'boat', op, tier } };
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 63)
        return { ok: false, reason: 'bad slot' };
      return { ok: true, command: { type: 'boat', op, tier, slot: r.slot as number } };
    }
    case 'mastery': {
      const what = r.what === 'houseDish' || r.what === 'twoInOne' ? r.what : null;
      if (!what || typeof r.pick !== 'string' || r.pick.length > 48)
        return { ok: false, reason: 'bad pick' };
      return { ok: true, command: { type: 'mastery', what, pick: r.pick } };
    }
    case 'wholeTally':
      return { ok: true, command: { type: 'wholeTally' } };
    case 'form': {
      const form = r.form === null ? null : FORM_IDS.find((f) => f === r.form);
      return form === undefined
        ? { ok: false, reason: 'bad form' }
        : { ok: true, command: { type: 'form', form } };
    }
    case 'loreMark':
      if (!isMark(r.mark) || !(r.as === null || isMark(r.as)))
        return { ok: false, reason: 'bad mark' };
      return { ok: true, command: { type: 'loreMark', mark: r.mark, as: r.as } };
    case 'keeper':
      if (r.answer !== 'keep' && r.answer !== 'rest') return { ok: false, reason: 'bad answer' };
      return { ok: true, command: { type: 'keeper', answer: r.answer } };
    case 'loreBoard': {
      const op = (['new', 'clear', 'put', 'take', 'tag'] as const).find((o) => o === r.op);
      const group = r.group ?? 0;
      const card = r.card ?? '';
      const tag = r.tag ?? -1;
      if (
        !op ||
        !isSmall(group, 0) ||
        !isSmall(tag, -1) ||
        typeof card !== 'string' ||
        card.length > 16
      )
        return { ok: false, reason: 'bad group' };
      return { ok: true, command: { type: 'loreBoard', op, group, card, tag } };
    }
    case 'companion': {
      const ops = ['out', 'away', 'name', 'role', 'mount', 'dismount', 'second'] as const;
      const op = ops.find((o) => o === r.op);
      if (!op) return { ok: false, reason: 'bad companion action' };
      const out: Record<string, unknown> = { type: 'companion', op };
      if (op === 'out' || op === 'name' || op === 'role' || op === 'second') {
        if (!Number.isInteger(r.id) || (r.id as number) < 1 || (r.id as number) > 100000)
          return { ok: false, reason: 'bad companion' };
        out.id = r.id;
      }
      if (op === 'name') {
        if (typeof r.name !== 'string' || !validCompanionName(r.name.trim()))
          return { ok: false, reason: 'bad name' };
        out.name = r.name.trim();
      }
      if (op === 'role') {
        const roles = ['fight', 'carry', 'gather', 'ride', 'sniff'];
        if (typeof r.role !== 'string' || !roles.includes(r.role))
          return { ok: false, reason: 'bad role' };
        out.role = r.role;
      }
      return { ok: true, command: out as unknown as Command };
    }
    case 'farm': {
      const ops = ['till', 'plant', 'water', 'fertilize', 'harvest'] as const;
      const op = ops.find((o) => o === r.op);
      if (!op) return { ok: false, reason: 'bad farm action' };
      if (!Number.isInteger(r.plot) || (r.plot as number) < 0 || (r.plot as number) > 63)
        return { ok: false, reason: 'bad plot' };
      if (op !== 'plant')
        return { ok: true, command: { type: 'farm', op, plot: r.plot as number } };
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 63)
        return { ok: false, reason: 'bad slot' };
      return {
        ok: true,
        command: { type: 'farm', op, plot: r.plot as number, slot: r.slot as number },
      };
    }
    case 'shareFood':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      return { ok: true, command: { type: 'shareFood', slot: r.slot as number } };
    case 'pen': {
      const ops = ['feed', 'water', 'clean', 'collect', 'pet', 'brush', 'name'] as const;
      const op = ops.find((o) => o === r.op);
      if (!op) return { ok: false, reason: 'bad pen action' };
      if (!Number.isInteger(r.pen) || (r.pen as number) < 0 || (r.pen as number) > 15)
        return { ok: false, reason: 'bad pen' };
      const pen = r.pen as number;
      if (op === 'feed' || op === 'water' || op === 'clean' || op === 'collect')
        return { ok: true, command: { type: 'pen', op, pen } };
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 15)
        return { ok: false, reason: 'bad animal' };
      const slot = r.slot as number;
      if (op !== 'name') return { ok: true, command: { type: 'pen', op, pen, slot } };
      if (typeof r.name !== 'string' || !validName(r.name.trim()))
        return { ok: false, reason: 'bad name' };
      return { ok: true, command: { type: 'pen', op, pen, slot, name: r.name.trim() } };
    }
    case 'guildAsk':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      return { ok: true, command: { type: 'guildAsk', slot: r.slot as number } };
    case 'party': {
      if (r.op !== 'post' && r.op !== 'join' && r.op !== 'leave' && r.op !== 'cancel')
        return { ok: false, reason: 'bad party action' };
      if (r.op === 'post') {
        if (typeof r.activity !== 'string' || !/^[a-z]+(\.[a-z0-9_]+){1,3}$/.test(r.activity))
          return { ok: false, reason: 'bad activity' };
        return { ok: true, command: { type: 'party', op: 'post', activity: r.activity } };
      }
      if (r.op === 'join') {
        if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
          return { ok: false, reason: 'bad traveler' };
        return { ok: true, command: { type: 'party', op: 'join', slot: r.slot as number } };
      }
      return { ok: true, command: { type: 'party', op: r.op } };
    }
    case 'duel':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      return { ok: true, command: { type: 'duel', slot: r.slot as number } };
    case 'hail':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      return { ok: true, command: { type: 'hail', slot: r.slot as number } };
    case 'poke':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      return { ok: true, command: { type: 'poke', slot: r.slot as number } };
    case 'friend':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 4095)
        return { ok: false, reason: 'bad traveler' };
      if (r.op !== 'request' && r.op !== 'accept' && r.op !== 'decline' && r.op !== 'remove')
        return { ok: false, reason: 'bad friend action' };
      return { ok: true, command: { type: 'friend', slot: r.slot as number, op: r.op } };
    case 'hint':
      if (typeof r.id !== 'string' || !/^hint\.[a-z_]{1,24}$/.test(r.id))
        return { ok: false, reason: 'bad hint' };
      return { ok: true, command: { type: 'hint', id: r.id } };
    case 'buy':
    case 'sell': {
      if (typeof r.shop !== 'string' || !/^shop\.[a-z0-9_]{1,40}$/.test(r.shop))
        return { ok: false, reason: 'bad shop' };
      if (!Number.isInteger(r.qty) || (r.qty as number) < 1 || (r.qty as number) > 99)
        return { ok: false, reason: 'bad quantity' };
      if (r.type === 'buy') {
        if (typeof r.item !== 'string' || !/^item\.[a-z0-9_]{1,40}$/.test(r.item))
          return { ok: false, reason: 'bad item' };
        return {
          ok: true,
          command: { type: 'buy', shop: r.shop, item: r.item, qty: r.qty as number },
        };
      }
      if (!Number.isInteger(r.slot) || (r.slot as number) < 0 || (r.slot as number) > 255)
        return { ok: false, reason: 'bad slot' };
      return {
        ok: true,
        command: { type: 'sell', shop: r.shop, slot: r.slot as number, qty: r.qty as number },
      };
    }
    case 'loadout':
      return { ok: true, command: { type: 'loadout' } };
    case 'noteAdd': {
      if (!isCoord(r.x) || !isCoord(r.y)) return { ok: false, reason: 'bad position' };
      const text = typeof r.text === 'string' ? cleanNoteText(r.text) : null;
      if (text === null) return { ok: false, reason: 'bad note' };
      return { ok: true, command: { type: 'noteAdd', x: r.x, y: r.y, text } };
    }
    case 'travel':
      if (typeof r.stone !== 'string' || !/^[a-z][a-z0-9_]{0,31}$/.test(r.stone))
        return { ok: false, reason: 'bad stone' };
      if (r.region === undefined) return { ok: true, command: { type: 'travel', stone: r.stone } };
      if (typeof r.region !== 'string' || !/^[a-z][a-z0-9_]{0,31}$/.test(r.region))
        return { ok: false, reason: 'bad region' };
      return { ok: true, command: { type: 'travel', stone: r.stone, region: r.region } };
    case 'noteRemove':
      if (!Number.isInteger(r.id) || (r.id as number) < 1 || (r.id as number) > 1_000_000)
        return { ok: false, reason: 'bad note' };
      return { ok: true, command: { type: 'noteRemove', id: r.id as number } };
    case 'sleep':
      if (r.hours === undefined) return { ok: true, command: { type: 'sleep' } };
      if (r.hours !== 0 && r.hours !== 1 && r.hours !== 4 && r.hours !== 8)
        return { ok: false, reason: 'bad sleep hours' };
      return { ok: true, command: { type: 'sleep', hours: r.hours } };
    case 'wake':
      return { ok: true, command: { type: 'wake' } };
    case 'takeRequest':
      if (typeof r.board !== 'string' || !/^board\.[a-z0-9_]{1,40}$/.test(r.board))
        return { ok: false, reason: 'bad board' };
      if (typeof r.id !== 'string' || !/^[a-z0-9_.]{1,80}$/.test(r.id))
        return { ok: false, reason: 'bad request' };
      return { ok: true, command: { type: 'takeRequest', board: r.board, id: r.id } };
    case 'turnInRequest':
      if (typeof r.id !== 'string' || !/^[a-z0-9_.]{1,80}$/.test(r.id))
        return { ok: false, reason: 'bad request' };
      return { ok: true, command: { type: 'turnInRequest', id: r.id } };
    case 'dropRequest':
      if (typeof r.id !== 'string' || !/^[a-z0-9_.]{1,80}$/.test(r.id))
        return { ok: false, reason: 'bad request' };
      return { ok: true, command: { type: 'dropRequest', id: r.id } };
    case 'pinRequest':
      if (r.id !== null && (typeof r.id !== 'string' || !/^[a-z0-9_.]{1,80}$/.test(r.id)))
        return { ok: false, reason: 'bad request' };
      return { ok: true, command: { type: 'pinRequest', id: r.id as string | null } };
    case 'wearPath':
      if (
        typeof r.path !== 'string' ||
        !/^path\.[a-z_]{1,24}$/.test(r.path) ||
        typeof r.on !== 'boolean'
      )
        return { ok: false, reason: 'bad path' };
      return { ok: true, command: { type: 'wearPath', path: r.path, on: r.on } };
    case 'showPath':
      if (
        r.path !== null &&
        (typeof r.path !== 'string' || !/^(path|skill)\.[a-z_]{1,24}$/.test(r.path))
      )
        return { ok: false, reason: 'bad path' };
      return { ok: true, command: { type: 'showPath', path: r.path as string | null } };
    case 'assign':
      if (!Number.isInteger(r.slot) || (r.slot as number) < 1 || (r.slot as number) > 3)
        return { ok: false, reason: 'bad slot' };
      if (
        r.technique !== null &&
        (typeof r.technique !== 'string' || !/^technique\.[a-z0-9_]{1,40}$/.test(r.technique))
      )
        return { ok: false, reason: 'bad technique' };
      return {
        ok: true,
        command: {
          type: 'assign',
          slot: r.slot as number,
          technique: r.technique as string | null,
        },
      };
    case 'buyback':
    case 'mend':
    case 'haggle': {
      if (typeof r.shop !== 'string' || !/^shop\.[a-z0-9_]{1,40}$/.test(r.shop))
        return { ok: false, reason: 'bad shop' };
      const small = (n: unknown): n is number =>
        Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 255;
      if (r.type === 'buyback') {
        if (!small(r.index)) return { ok: false, reason: 'bad index' };
        return { ok: true, command: { type: 'buyback', shop: r.shop, index: r.index } };
      }
      if (r.type === 'mend') {
        if (r.from !== 'bag' && r.from !== 'worn') return { ok: false, reason: 'bad source' };
        if (!small(r.slot)) return { ok: false, reason: 'bad slot' };
        return { ok: true, command: { type: 'mend', shop: r.shop, from: r.from, slot: r.slot } };
      }
      const steps = ['start', 'low', 'fair', 'accept', 'cancel'];
      if (typeof r.step !== 'string' || !steps.includes(r.step))
        return { ok: false, reason: 'bad step' };
      const cmd: Extract<Command, { type: 'haggle' }> = {
        type: 'haggle',
        shop: r.shop,
        step: r.step as 'start',
      };
      if (r.step === 'start') {
        if (r.dir !== 'buy' && r.dir !== 'sell') return { ok: false, reason: 'bad direction' };
        cmd.dir = r.dir;
        const isItem = (x: unknown): x is string =>
          typeof x === 'string' && /^item\.[a-z0-9_]{1,40}$/.test(x);
        if (r.lot !== undefined) {
          if (!Array.isArray(r.lot) || r.lot.length < 1 || r.lot.length > HAGGLE_LINES_MAX)
            return { ok: false, reason: 'bad lot' };
          cmd.lot = [];
          for (const raw of r.lot as unknown[]) {
            const l = (raw ?? {}) as Record<string, unknown>;
            if (!Number.isInteger(l.qty) || (l.qty as number) < 1 || (l.qty as number) > 999)
              return { ok: false, reason: 'bad lot' };
            const qty = l.qty as number;
            if (r.dir === 'buy' && isItem(l.item)) cmd.lot.push({ item: l.item, qty });
            else if (r.dir === 'sell' && small(l.slot)) cmd.lot.push({ slot: l.slot, qty });
            else return { ok: false, reason: 'bad lot' };
          }
        } else if (r.dir === 'buy') {
          if (!isItem(r.item)) return { ok: false, reason: 'bad item' };
          cmd.item = r.item;
        } else {
          if (!small(r.slot)) return { ok: false, reason: 'bad slot' };
          cmd.slot = r.slot;
        }
      }
      return { ok: true, command: cmd };
    }
    default:
      return { ok: false, reason: 'unknown command type' };
  }
}

/** Handler applied to each validated command. */
export type CommandHandler<S> = (state: S, command: Command) => void;

/**
 * The validated dispatch point. Invalid commands are dropped and counted, never thrown,
 * so a bad input cannot crash a tick. Returns the number rejected.
 */
export function dispatch<S>(state: S, raws: readonly unknown[], handle: CommandHandler<S>): number {
  let rejected = 0;
  for (const raw of raws) {
    const v = validateCommand(raw);
    if (v.ok) handle(state, v.command);
    else rejected++;
  }
  return rejected;
}
