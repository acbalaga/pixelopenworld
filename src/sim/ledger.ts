import { getComp, type EntityId } from './kernel/entities';
import type { SimState } from './state';

/** A tally by name. Only ever grows. */
export type Tally = Record<string, number>;

/**
 * Lifetime totals that only grow, updated by the sim as things happen (tech/02). The integrity
 * validator (M2-02) reconciles current state against them: coin held equals earned minus spent.
 * Every system that creates or removes value reports here. A new income source adds its entry in
 * the same ticket that adds the source.
 */
export interface Ledger {
  /** Coin that entered the purse, by source. Echo is coin picked back up. */
  coinEarned: Tally;
  /** Coin that left the purse, by sink. Echo is coin left behind on death. */
  coinSpent: Tally;
  /** XP earned, by skill id. */
  xpEarned: Tally;
  /** Items created from nothing: source, then item id, then quantity. */
  itemsMade: Record<string, Tally>;
  /** Creatures killed, by creature id. */
  kills: Tally;
  /** Successful crafts, by recipe id. */
  crafts: Tally;
  /** Masterwork items made by crafting, by item id (filled by M3-07). */
  masterworks: Tally;
  /** Items crafted by the avatar and so carrying its maker's mark, by item id (M3-07). */
  marked: Tally;
  /** Items sold to shops, by item id (M3-10). Buyback can only return what was sold. */
  itemsSold: Tally;
  /**
   * What standing requests (generated, so not in the content tables) have paid (M3-11): `n` the
   * number finished, `coin`, and each item id by quantity. The validator bounds it by the board.
   */
  requestRewards: Tally;
  /**
   * The starter kit this character began with (M4-14): 1 for every save made before the bare kit,
   * 2 for new characters. The integrity check reads the kit it names.
   */
  startKit: 1 | 2;
  /**
   * The market (M5-10): items put up for sale and bought from Travelers, by item; items sold and
   * the coin they sold for, before the cut. Absent in a save from before the market.
   */
  itemsListed?: Tally;
  itemsBought?: Tally;
  marketSoldQty?: Tally;
  marketSoldValue?: number;
  /** World events fired, by kind (M5-11). Bounds the raid pay. Absent before world events. */
  eventsFired?: Tally;
  /** Harvests taken from plots (M6-02). Bounds the crops made by `harvest`. Absent before farming. */
  harvests?: number;
  /** Goods collected from pens, and pens cleaned (M6-03). Bound the items made by `animal`. */
  animalGoods?: number;
  penCleans?: number;
  /** The player's shop (M6-11): items stocked, by item; items sold and the coin they fetched. */
  itemsStocked?: Tally;
  stallSoldQty?: Tally;
  stallSoldValue?: number;
  /** Fair tokens earned and spent (M6-10). Tokens held are the difference. Absent before the fair. */
  tokensEarned?: number;
  tokensSpent?: number;
  /** Contests won outright (first place) at the fair and the festivals (POW-M8-10 part B). */
  festivalWins?: number;
  /**
   * Buy orders (POW-M8-06 C2d): units the player delivered to Traveler orders, by item, and the
   * held coin of the player's own orders that went to goods. Coin still held is
   * `coinSpent.marketHold - coinEarned.marketRefund - orderSpent`.
   */
  ordersFilledQty?: Tally;
  orderSpent?: number;
  /**
   * Pickpocket (POW-M8-09B): creatures picked, by creature id. Each pick rolls the drop table once,
   * so it bounds the coin and items made by `pickpocket` as kills bound loot.
   */
  picks?: Tally;
  /** Goods caravans sold, by item (POW-M11-09). Bounds the coin they earned. */
  carted?: Tally;
}

/** Sources of coin and items. Named so the validator can refer to them. */
export type CoinSource =
  | 'loot'
  | 'chest'
  /** A chest or a pack of the Unwritten (POW-M11-04). There is no end of them, so they are bounded by time. */
  | 'find'
  | 'request'
  | 'stall'
  | 'sale'
  | 'echo'
  | 'seed'
  | 'mailGift'
  | 'guildRequest'
  | 'marketSale'
  | 'eventReward'
  | 'tip'
  /** A Patrol kill's coin (POW-M7-06). */
  | 'patrol'
  /** One roll of a creature's drop table taken from Hide (POW-M8-09B). */
  | 'pickpocket'
  /** A Traveler's buy order filled by the player, and its premium (C2d). */
  | 'buyOrder'
  | 'buyOrderPremium'
  /** Held coin handed back from a player buy order (C2d). */
  | 'marketRefund'
  /** The Iron Oath's muster share on top of a raid's pay (POW-M8-08 part C1). */
  | 'musterShare'
  /** Ore sold to the Ironvale assay office, paid by grade (POW-M8-08 part C2). */
  | 'assay'
  /** Goods a caravan sold in a town that was short of them (POW-M11-09). */
  | 'caravan'
  /** An animal that went back to who sold it, as its outpost was given up (POW-M11-06B). */
  | 'animal';
export type CoinSink =
  | 'purchase'
  | 'echo'
  | 'repair'
  | 'buyback'
  | 'recipe'
  | 'marketFee'
  | 'marketBuy'
  | 'lease'
  | 'mill'
  | 'travel'
  | 'animal'
  | 'house'
  | 'license'
  | 'rent'
  | 'homestead'
  | 'wage'
  | 'claim'
  /** Coin held by a player buy order until it fills or is cancelled (C2d). */
  | 'marketHold'
  /** A trainer's lesson (POW-M8-30). */
  | 'lesson';
export type ItemSource =
  | 'start'
  | 'loot'
  | 'gather'
  | 'cook'
  | 'craft'
  | 'chest'
  /** A chest or a pack of the Unwritten (POW-M11-04). There is no end of them, so they are bounded by time. */
  | 'find'
  | 'request'
  | 'dialogue'
  | 'shop'
  | 'buyback'
  | 'singular'
  | 'mailGift'
  | 'guildRequest'
  | 'market'
  | 'harvest'
  | 'mill'
  | 'animal'
  | 'pot'
  | 'grant'
  | 'seed'
  | 'fair'
  | 'routine'
  /** A Patrol kill's common drops (POW-M7-06). */
  | 'patrol'
  /** One roll of a creature's drop table taken from Hide (POW-M8-09B). */
  | 'pickpocket'
  /** Old gear broken down at the tinker bench (POW-M9-23). */
  | 'breakdown';

/** An empty ledger. */
export function newLedger(): Ledger {
  return {
    coinEarned: {},
    coinSpent: {},
    xpEarned: {},
    itemsMade: {},
    kills: {},
    picks: {},
    crafts: {},
    masterworks: {},
    marked: {},
    itemsSold: {},
    requestRewards: {},
    startKit: 2,
  };
}

const bump = (t: Tally, key: string, n: number): void => {
  t[key] = (t[key] ?? 0) + n;
};

/** Pays coin into the avatar's purse and records where it came from. */
export function earnCoin(state: SimState, who: EntityId, amount: number, source: CoinSource): void {
  const a = getComp(state.entities, who, 'avatar');
  if (!a || amount <= 0) return;
  a.coin += amount;
  bump(state.ledger.coinEarned, source, amount);
}

/** Takes coin out of the purse and records where it went. The caller has checked the balance. */
export function spendCoin(state: SimState, who: EntityId, amount: number, sink: CoinSink): void {
  const a = getComp(state.entities, who, 'avatar');
  if (!a || amount <= 0) return;
  a.coin -= amount;
  bump(state.ledger.coinSpent, sink, amount);
}

/** Records items that came into being, wherever they ended up (bag or ground). */
export function madeItems(state: SimState, source: ItemSource, item: string, qty: number): void {
  if (qty <= 0) return;
  const by = (state.ledger.itemsMade[source] ??= {});
  bump(by, item, qty);
}

/** Records XP earned in a skill. */
export function earnedXp(state: SimState, skill: string, amount: number): void {
  if (amount > 0) bump(state.ledger.xpEarned, skill, amount);
}

/** Records items sold to a shop. */
export function soldItems(state: SimState, item: string, qty: number): void {
  if (qty > 0) bump(state.ledger.itemsSold, item, qty);
}

/** Records a creature killed. */
export function recordKill(state: SimState, creature: string): void {
  bump(state.ledger.kills, creature, 1);
}

/** Records a successful craft. */
export function recordCraft(state: SimState, recipe: string): void {
  bump(state.ledger.crafts, recipe, 1);
}
