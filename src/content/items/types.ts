import type { AccessoryKind } from '../balance/accessories';
import type { Mod } from './affixes';
import type { Craft } from './stations';
import type { Water } from '../fishing/fish';
import type { DayPhase, Season, Weather } from '../balance/time';
import type {
  BottomStyle,
  ClothColor,
  MainHand,
  OffHand,
  TopStyle,
  WorkAnim,
} from '../dolls/parts';

export type ItemCategory =
  'weapon' | 'armor' | 'tool' | 'consumable' | 'material' | 'currency' | 'misc';

/** Common, Fine, Superior, Masterwork. Only items with `quality: true` can carry one. */
export type Quality = 0 | 1 | 2 | 3;

/** The tool kinds gathering and crafting ask for (M3-06, M3-07, M3-14). */
export type ToolKind = 'pick' | 'axe' | 'sickle' | 'rod' | 'hammer' | 'needle' | 'hoe' | 'can';

/** The Bag tab filters. Every item belongs to exactly one. */
export type BagFilter = 'gear' | 'tools' | 'food' | 'materials' | 'other';

/**
 * Where gear is worn. Two slots take accessories (POW-M12-20): every accessory's own slot is the first,
 * and `sim/accessories` says which of the two it goes in. Places are counted in this order, so a new
 * slot goes last.
 */
export const EQUIP_SLOTS = [
  'main',
  'off',
  'head',
  'body',
  'legs',
  'accessory',
  'accessory2',
] as const;
export type EquipSlot = (typeof EQUIP_SLOTS)[number];
/** The two slots an accessory can be worn in. */
export const ACCESSORY_SLOTS = ['accessory', 'accessory2'] as const;
export type AccessorySlot = (typeof ACCESSORY_SLOTS)[number];

/** What worn gear adds to the paper doll. Only the layers the art supports today. */
export interface DollGear {
  top?: TopStyle;
  topColor?: ClothColor;
  bottom?: BottomStyle;
  bottomColor?: ClothColor;
  mainHand?: MainHand;
  offHand?: OffHand;
}

export interface EquipDef {
  slot: EquipSlot;
  /** Added to the wearer's defense. */
  defense?: number;
  /** Main hand only: the weapon family from `content/combat/attacks` and its base power. */
  weapon?: string;
  power?: number;
  /**
   * Weapon speed percent, 100 when absent (POW-M6-31). Scales windup and recover, never the active
   * frames. Clamped to `COMBAT.weaponSpeed`.
   */
  speed?: number;
  /**
   * What the piece does for its wearer besides its numbers (POW-M9-18): caster cloth, charms and
   * the magic weapons. Quality and wear scale it as they scale power and defense.
   */
  mods?: readonly Mod[];
  doll?: DollGear;
  /** An accessory's kind: one of each is worn at most (POW-M12-20). Absent: it is a kind of its own. */
  kind?: AccessoryKind;
}

/** A Fed buff: timed bonus to the pool maxima. One active at a time. Stamina and Focus in tenths. */
export interface FedDef {
  ticks: number;
  hpMax: number;
  staMax: number;
  focMax: number;
}

export interface FoodDef {
  /** Restored when eaten. Health in points, Stamina and Focus in tenths. */
  hp: number;
  sta: number;
  foc: number;
  fed?: FedDef;
  /** Baked: its Fed buff runs beside a meal's, weaker and longer (`COOKING.bake`, POW-M9-23). */
  bake?: true;
  /** Eaten as found, uncooked. Eating it pays Survival XP (eatRaw). */
  raw?: true;
}

/** Arrow tiers, plain to skysteel (POW-M6-32, POW-M9-10). */
export type ArrowTier = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** One item. Text lives in `content/strings/items.ts` under the two keys. */
export interface ItemDef {
  id: string;
  nameKey: string;
  descKey: string;
  /** Sprite id of the icon. */
  icon: string;
  category: ItemCategory;
  /** Most that fit in one bag slot. */
  stack: number;
  tier: number;
  /** Coin value when sold. */
  value: number;
  equip?: EquipDef;
  /** Ammunition (POW-M6-32): never held in the Bag. It goes to the quiver, `per` arrows of `tier`. */
  ammo?: { tier: ArrowTier; per: number };
  food?: FoodDef;
  /** This item can carry a quality. Others never do (`QUALITY_ON_PLAIN`). */
  quality?: true;
  /** Most durability. Gear and tools only. Absent means the item does not wear. */
  durability?: number;
  /** Gear that never wears, so it needs no durability (the ragged clothes, M4-14). */
  noWear?: true;
  /** Affixes it can hold. Enchanting fills them (M3-14). Absent means 0. */
  affixSlots?: 0 | 1 | 2;
  tool?: { kind: ToolKind; tier: number };
  /** A gadget: the Use button does this (M3-14). `lantern` is worn in the off hand instead. */
  gadget?:
    | 'spark'
    | 'flask'
    | 'smoke'
    | 'bell'
    | 'repair'
    | 'snare'
    | 'grit'
    | 'lantern'
    | 'hang'
    | 'bomb'
    /** The hand bell: creatures nearby lose interest for a while. Never used up (POW-M9-03 part B). */
    | 'hush'
    /** Steps up on stilts, or down. Never used up (POW-M9-02). */
    | 'stilts'
    /** Clears bad water nearby for a day (POW-M9-02). */
    | 'cleanse'
    /** Frostspine (POW-M9-04): warms the hands, then heats again; and a sled, on packed snow. */
    | 'warm'
    | 'sled'
    /** A drink from a water skin, which any well fills again (POW-M9-06). */
    | 'skin'
    /** Calls the nearest of the Crown's stones. Never used up (POW-M9-08). */
    | 'caller'
    /** The Long Rope: up a ledge, or a small thing to your feet. Never used up (POW-M9-09). */
    | 'line'
    /** The Listener's Bell: shows everything alive nearby for a moment. Never used up. */
    | 'heed'
    /** Goes on the blade, the arrows or the fists: see `coat` (POW-M12-20). Used up. */
    | 'coat';
  /** A poison for a weapon: how long it lasts, and how hard it bites over the plainest one, percent. */
  coat?: { ticks: number; pct: number };
  /** What a thrown flask does where it lands. Set with `gadget: 'bomb'` (POW-M9-10A). */
  bomb?: 'fire' | 'smoke' | 'frost' | 'flash' | 'sand' | 'glass' | 'storm' | 'quiet';
  /**
   * Drinking it runs these mods for a while as the Elixir status (POW-M9-10A). One elixir at a
   * time; it leaves a Fed meal alone. Set together with `food`, so it is drunk like a potion.
   */
  elixir?: { ticks: number; mods: readonly Mod[] };
  /** Using it (eating or drinking) clears these statuses and may apply one. */
  status?: { clear?: readonly string[]; apply?: { status: string; ticks: number } };
  /** Reading it (the Use button) teaches this recipe, or each of these (a cookbook), and uses it up. */
  teaches?: string | readonly string[];
  /** Reading it (the Use button) teaches this technique, awakens its skill, and uses it up (M4-15). */
  manual?: { technique: string; skill: string };
  /**
   * Using it grows the Bag to this many slots and uses it up. It never shrinks a bigger Bag, and
   * is kept (with a notice) when the Bag is already this big. At most `MAX_BAG_SLOTS` (60).
   */
  bagSlots?: number;
  /** What a failed craft or a burnt meal leaves: worth nothing, no use. It can be thrown away. */
  junk?: true;
  /** It belongs to a place that needs it back: it can't be dropped (a sign of the House of Rules). */
  kept?: true;
  /** A shiny thing: a crow takes it from the ground by a scarecrow (M4-20). */
  shiny?: true;
  /** A dish that can be sold from a market stall (POW-M6-11 reads it). */
  stall?: true;
  /** Which Bag filter lists it. */
  bag: BagFilter;
}

/** The recipes an item teaches when read: none, one (a scroll), or several (a cookbook). */
export function taughtBy(def: { teaches?: string | readonly string[] } | undefined): string[] {
  const t = def?.teaches;
  return t === undefined ? [] : typeof t === 'string' ? [t] : [...t];
}

/**
 * How a recipe comes to be known. `start` is known from the first day and `teach` is a cook's to give.
 * Every recipe is also found by trying it at a station that can make it (POW-M12-15, `sim/tryOut.ts`), and
 * all but those two kinds are sold (`recipeSellers.ts`). A `buy` or `find` one is in a book or scroll too.
 */
export type RecipeLearn = 'start' | 'teach' | 'buy' | 'find' | 'experiment';

/** A recipe: these ingredients, together, at this station, make this. Order never matters. */
export interface RecipeDef {
  id: string;
  craft: Craft;
  tier: number;
  /** The station kind it is made at. */
  station: string;
  ingredients: readonly { item: string; qty: number }[];
  result: string;
  qty: number;
  learn: RecipeLearn;
  /** Enchanting: the affix this recipe puts on a chosen piece. The result is empty. */
  enchant?: string;
}

/** One thing a node can give, and when. A missing condition means always. */
export interface YieldDef {
  item: string;
  weight: number;
  phases?: readonly DayPhase[];
  seasons?: readonly Season[];
  weather?: readonly Weather[];
  /** Fishing: bites only near low or near high tide. */
  tide?: 'low' | 'high';
}

/** The timing of one sweep. A node overrides any part of the default in `balance/items.ts`. */
export interface SweepDef {
  /** Ticks the sweep runs. */
  ticks: number;
  /** The sweet window, first and last tick. */
  sweetFrom: number;
  sweetTo: number;
  baseMin: number;
  baseMax: number;
  /** Extra yield for each sweet hit. */
  sweetBonus: number;
  /** Sweeps to a node: a tree takes three. */
  swings: number;
}

/** What a gathering node gives. Each work picks one yield by weight. */
export interface NodeDef {
  id: string;
  /** Skill XP tag sent with the gathered event, and the skill that rolls quality. */
  tag: string;
  tier: number;
  /** The avatar's work animation while it gathers here. */
  workAnim: WorkAnim;
  /** The tool that helps. Without one the node needs none, unless `needsTool` says it cannot be worked bare-handed. */
  tool?: ToolKind;
  /** The node cannot be worked at all without a tool of `tool` in the bag (a tree wants an axe, ore wants a pick). */
  needsTool?: true;
  yields: readonly YieldDef[];
  /** World ticks until the node can be worked again. */
  respawn: number;
  sweep?: Partial<SweepDef>;
  /** A fishing spot (M6-05): cast, wait for a bite, tap to hook it, then hold to reel. */
  fishing?: true;
  /** The water a fishing spot sits on. It picks the fish table. */
  water?: Water;
  /** Sprite ids for a ready and a spent node. */
  sprite: { ready: string; spent: string };
}
