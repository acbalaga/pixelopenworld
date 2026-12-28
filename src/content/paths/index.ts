import { PATHS_BALANCE as B } from '../balance/paths';
import { LAST_PATHS } from './last';
import type { Mod } from '../items/affixes';

/**
 * Paths (M3-08): an identity the world recognizes. Earned, never chosen. `requires` holds skill
 * points, deed counts and days since a deed was last reset; every entry must hold. The gift is
 * a list of mods that apply only while the Path is worn.
 */
export interface PathDef {
  id: string;
  /** String keys in `content/strings/paths.ts`: the title shown over the avatar, how NPCs address you, the gift line and the hint. */
  nameKey: string;
  titleKey: string;
  addressKey: string;
  giftKey: string;
  hintKey: string;
  /** Never shown, and never hinted at, until earned. */
  hidden: boolean;
  requires: {
    skills?: Readonly<Record<string, number>>;
    deeds?: Readonly<Record<string, number>>;
    daysSinceReset?: Readonly<Record<string, number>>;
  };
  gift: readonly Mod[];
  /** The Path that plays opposite. It points back. */
  opposite: string;
}

const key = (id: string) => ({
  nameKey: `${id}.name`,
  titleKey: `${id}.title`,
  addressKey: `${id}.address`,
  giftKey: `${id}.gift`,
  hintKey: `${id}.hint`,
});

const LIST: readonly PathDef[] = [
  {
    id: 'path.duelist',
    ...key('path.duelist'),
    hidden: false,
    requires: {
      skills: { 'skill.blades': B.duelist.skill },
      deeds: {
        'deed.kills_onehand': B.duelist.kills,
        'deed.untouched_fights': B.duelist.untouched,
      },
    },
    gift: [{ stat: 'critPct', add: B.duelist.critPct }],
    opposite: 'path.bulwark',
  },
  {
    id: 'path.bulwark',
    ...key('path.bulwark'),
    hidden: false,
    requires: {
      skills: { 'skill.shieldcraft': B.bulwark.skill },
      deeds: { 'deed.parries': B.bulwark.parries },
    },
    gift: [{ stat: 'blockStaPct', pct: B.bulwark.blockStaPct }],
    opposite: 'path.duelist',
  },
  {
    id: 'path.emberhand',
    ...key('path.emberhand'),
    hidden: false,
    requires: {
      skills: { 'skill.ember': B.emberhand.skill },
      deeds: { 'deed.ember_damage': B.emberhand.damage },
    },
    gift: [{ stat: 'emberFocPct', pct: B.emberhand.emberFocPct }],
    opposite: 'path.tidecaller',
  },
  {
    id: 'path.tidecaller',
    ...key('path.tidecaller'),
    hidden: false,
    requires: {
      skills: { 'skill.tide': B.tidecaller.skill },
      deeds: { 'deed.wet_applied': B.tidecaller.wet },
    },
    gift: [{ stat: 'wetTicksPct', pct: B.tidecaller.wetTicksPct }],
    opposite: 'path.emberhand',
  },
  {
    id: 'path.forager',
    ...key('path.forager'),
    hidden: false,
    requires: {
      skills: { 'skill.foraging': B.forager.skill },
      deeds: { 'deed.forage': B.forager.gathered },
    },
    gift: [{ stat: 'gatherYield', add: B.forager.yield, arg: 'foraging' }],
    opposite: 'path.prospector',
  },
  {
    id: 'path.prospector',
    ...key('path.prospector'),
    hidden: false,
    requires: {
      skills: { 'skill.mining': B.prospector.skill },
      deeds: { 'deed.ore': B.prospector.gathered },
    },
    gift: [{ stat: 'durabilityLossPct', pct: B.prospector.durabilityLossPct, arg: 'mining' }],
    opposite: 'path.forager',
  },
  {
    id: 'path.anvil_hand',
    ...key('path.anvil_hand'),
    hidden: false,
    requires: {
      skills: { 'skill.smithing': B.anvilHand.skill },
      deeds: { 'deed.metal_crafted': B.anvilHand.crafted, 'deed.repairs': B.anvilHand.repairs },
    },
    gift: [{ stat: 'repairMaterialFree', add: 1 }],
    opposite: 'path.quick_needle',
  },
  {
    id: 'path.quick_needle',
    ...key('path.quick_needle'),
    hidden: false,
    requires: {
      skills: { 'skill.tailoring': B.quickNeedle.skill },
      deeds: { 'deed.cloth_crafted': B.quickNeedle.crafted },
    },
    gift: [{ stat: 'dodgeRecoverTicks', add: B.quickNeedle.dodgeRecoverTicks }],
    opposite: 'path.anvil_hand',
  },
  {
    id: 'path.hearth_cook',
    ...key('path.hearth_cook'),
    hidden: false,
    requires: {
      skills: { 'skill.cooking': B.hearthCook.skill },
      deeds: { 'deed.dishes': B.hearthCook.dishes, 'deed.dish_recipes': B.hearthCook.recipes },
    },
    gift: [{ stat: 'fedTicksPct', pct: B.hearthCook.fedTicksPct }],
    opposite: 'path.wild_eater',
  },
  {
    id: 'path.wild_eater',
    ...key('path.wild_eater'),
    hidden: false,
    requires: {
      skills: { 'skill.survival': B.wildEater.skill },
      deeds: { 'deed.raw_eaten': B.wildEater.raw },
    },
    gift: [{ stat: 'rawFoodPct', pct: B.wildEater.rawFoodPct }],
    opposite: 'path.hearth_cook',
  },
  {
    id: 'path.haggler',
    ...key('path.haggler'),
    hidden: false,
    requires: {
      skills: { 'skill.bartering': B.haggler.skill },
      deeds: { 'deed.haggles_won': B.haggler.won },
    },
    gift: [{ stat: 'buyPct', pct: B.haggler.buyPct }],
    opposite: 'path.fair_dealer',
  },
  {
    id: 'path.fair_dealer',
    ...key('path.fair_dealer'),
    hidden: false,
    requires: { deeds: { 'deed.plain_sales': B.fairDealer.sales } },
    gift: [{ stat: 'purseRegenPct', pct: B.fairDealer.purseRegenPct }],
    opposite: 'path.haggler',
  },
  {
    id: 'path.busker',
    ...key('path.busker'),
    hidden: false,
    requires: {
      skills: { 'skill.performance': B.busker.skill },
      deeds: { 'deed.songs': B.busker.songs },
    },
    gift: [{ stat: 'songTicksPct', pct: B.busker.songTicksPct }],
    opposite: 'path.shadow',
  },
  {
    id: 'path.shadow',
    ...key('path.shadow'),
    hidden: false,
    requires: {
      skills: { 'skill.stealth': B.shadow.skill },
      deeds: { 'deed.sneaks': B.shadow.sneaks },
    },
    gift: [{ stat: 'hideSpeedPct', add: B.shadow.hideSpeedPct }],
    opposite: 'path.busker',
  },
  {
    id: 'path.mossfriend',
    ...key('path.mossfriend'),
    hidden: true,
    requires: {
      deeds: { 'deed.mossling_meets': B.mossfriend.meets },
      daysSinceReset: { 'deed.mossling_meets': B.mossfriend.days },
    },
    gift: [{ stat: 'noAggroCreature', add: 1, arg: 'creature.mossling' }],
    opposite: 'path.pestward',
  },
  {
    id: 'path.pestward',
    ...key('path.pestward'),
    hidden: true,
    requires: { deeds: { 'deed.mossling_kills': B.pestward.kills } },
    gift: [{ stat: 'tierDamagePct', pct: B.pestward.tierDamagePct, arg: '1' }],
    opposite: 'path.mossfriend',
  }, // The M8 Paths (POW-M8-09 part D, design/14 section 6): eight opposite pairs, none hidden.
  {
    id: 'path.sea_legs',
    ...key('path.sea_legs'),
    hidden: false,
    requires: {
      deeds: { 'deed.sail_ticks': B.seaLegs.sailTicks, 'deed.cutters': B.seaLegs.cutters },
    },
    gift: [{ stat: 'boatSpeedPct', pct: B.seaLegs.boatSpeedPct }],
    opposite: 'path.deep_delver',
  },
  {
    id: 'path.deep_delver',
    ...key('path.deep_delver'),
    hidden: false,
    requires: { deeds: { 'deed.mine_bottoms': B.deepDelver.mines } },
    gift: [{ stat: 'darkRoomExits', add: 1 }],
    opposite: 'path.sea_legs',
  },
  {
    id: 'path.tidewatcher',
    ...key('path.tidewatcher'),
    hidden: false,
    requires: { deeds: { 'deed.lowest_tides': B.tidewatcher.weeks } },
    gift: [{ stat: 'tideForecast', add: B.tidewatcher.forecast }],
    opposite: 'path.stormchaser',
  },
  {
    id: 'path.stormchaser',
    ...key('path.stormchaser'),
    hidden: false,
    requires: {
      deeds: {
        'deed.storm_ticks': B.stormchaser.stormTicks,
        'deed.storm_sea_ticks': B.stormchaser.seaTicks,
      },
    },
    gift: [{ stat: 'stormProof', add: 1 }],
    opposite: 'path.tidewatcher',
  },
  {
    id: 'path.shaftmaster',
    ...key('path.shaftmaster'),
    hidden: false,
    requires: {
      deeds: { 'deed.shafts': B.shaftmaster.shafts, 'deed.routine_ore': B.shaftmaster.ore },
    },
    gift: [{ stat: 'claimCrateSlots', add: B.shaftmaster.crateSlots }],
    opposite: 'path.hand_miner',
  },
  {
    id: 'path.hand_miner',
    ...key('path.hand_miner'),
    hidden: false,
    requires: { deeds: { 'deed.hand_ore': B.handMiner.ore } },
    gift: [{ stat: 'sweetWindowTicks', add: B.handMiner.sweetTicks, arg: 'mining' }],
    opposite: 'path.shaftmaster',
  },
  {
    id: 'path.oathsworn',
    ...key('path.oathsworn'),
    hidden: false,
    requires: { deeds: { 'deed.musters': B.oathsworn.musters } },
    gift: [{ stat: 'raidPayPct', pct: B.oathsworn.raidPayPct }],
    opposite: 'path.union_hand',
  },
  {
    id: 'path.union_hand',
    ...key('path.union_hand'),
    hidden: false,
    requires: { deeds: { 'deed.commissions': B.unionHand.commissions } },
    gift: [{ stat: 'fineScore', add: B.unionHand.fineScore }],
    opposite: 'path.oathsworn',
  },
  {
    id: 'path.market_maker',
    ...key('path.market_maker'),
    hidden: false,
    requires: { deeds: { 'deed.orders_filled': B.marketMaker.orders } },
    gift: [{ stat: 'orderPremiumPct', pct: B.marketMaker.premiumPct }],
    opposite: 'path.hard_bargainer',
  },
  {
    id: 'path.hard_bargainer',
    ...key('path.hard_bargainer'),
    hidden: false,
    requires: { deeds: { 'deed.orders_under': B.hardBargainer.orders } },
    gift: [{ stat: 'orderWideListings', add: 1 }],
    opposite: 'path.market_maker',
  },
  {
    id: 'path.fogwalker',
    ...key('path.fogwalker'),
    hidden: false,
    requires: { deeds: { 'deed.fog_crossings': B.fogwalker.crossings } },
    gift: [{ stat: 'canopyReveal', add: 1 }],
    opposite: 'path.lamplighter',
  },
  {
    id: 'path.lamplighter',
    ...key('path.lamplighter'),
    hidden: false,
    requires: { deeds: { 'deed.lanterns_hung': B.lamplighter.hung } },
    gift: [{ stat: 'lanternRadiusPct', pct: B.lamplighter.radiusPct }],
    opposite: 'path.fogwalker',
  },
  {
    id: 'path.bossbreaker',
    ...key('path.bossbreaker'),
    hidden: false,
    requires: { deeds: { 'deed.bosses_fought': B.bossbreaker.bosses } },
    gift: [{ stat: 'telegraphLeadTicks', add: B.bossbreaker.telegraphTicks }],
    opposite: 'path.peacemaker',
  },
  {
    id: 'path.peacemaker',
    ...key('path.peacemaker'),
    hidden: false,
    requires: { deeds: { 'deed.bosses_spared': B.peacemaker.bosses } },
    gift: [{ stat: 'keeperFriendPct', pct: B.peacemaker.keeperFriendPct }],
    opposite: 'path.bossbreaker',
  },
  {
    id: 'path.strong_stroke',
    ...key('path.strong_stroke'),
    hidden: false,
    requires: { deeds: { 'deed.tiles_swum': B.strongStroke.tiles } },
    gift: [{ stat: 'swimDrainPct', pct: B.strongStroke.swimDrainPct }],
    opposite: 'path.cragfoot',
  },
  {
    id: 'path.cragfoot',
    ...key('path.cragfoot'),
    hidden: false,
    requires: { deeds: { 'deed.ledges': B.cragfoot.ledges } },
    gift: [{ stat: 'climbStaPct', pct: B.cragfoot.climbStaPct }],
    opposite: 'path.strong_stroke',
  },
  ...LAST_PATHS,
];

export const PATHS: Readonly<Record<string, PathDef>> = Object.fromEntries(
  LIST.map((p) => [p.id, p]),
);
export const PATH_LIST: readonly PathDef[] = LIST;
