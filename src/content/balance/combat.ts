/**
 * Combat tunables. Times are sim ticks (30 per second). Distances are px. Percentages are whole
 * numbers (100 is 1.0). Stamina and Focus are stored in tenths of a point, so 1000 is a full bar
 * of 100. Health is stored in whole points.
 */
export const COMBAT = {
  pools: {
    hpMax: 100,
    staMax: 1000,
    focMax: 1000,
    /** Ticks without dealing or taking damage before Health regenerates (design/04: out of combat only). */
    hpRegenDelay: 150,
    /** Health regained every this many ticks once out of combat. Slow. */
    hpRegenEvery: 15,
    /** Ticks after spending Stamina before it regenerates. */
    staRegenDelay: 20,
    /** Stamina regained per tick. Fast. */
    staRegen: 20,
    /**
     * Focus regained every this many ticks, and every this many while standing still, in tenths
     * of a point each time. G6a playtest: at 1 tenth every 6 ticks a 30 point bolt took a minute
     * to earn back and magic was dry. Now a bolt is about ten seconds of walking, five of rest.
     */
    focRegenEvery: 2,
    focRegenStillEvery: 1,
    focRegenAmount: 2,
  },
  /** Damage model coefficients (design/04). */
  damage: {
    /** skillFactor in permille: 1000 at rank 0 to 2000 at rank 100. */
    skillFactorBase: 1000,
    skillFactorPerRank: 10,
    /** Crit multiplier in percent. */
    critMult: 150,
    /** Damage taken by a staggered target, percent. */
    staggerBonus: 150,
    /**
     * Defense curve: damage taken is multiplied by base / (base + defense). Was 100 (G4 playtest:
     * a full tier 2 set cut only 18% and gear did not read). At 50, tier 1 gear cuts about 14%
     * and a full tier 2 set about 36%. Creature defense uses the same curve.
     */
    defenseBase: 50,
  },
  stagger: {
    /** Ticks an enemy stays helpless once its bar fills. */
    ticks: 45,
    /** Bar drains 1 point every this many ticks, after `decayDelay` ticks without a hit. */
    decayEvery: 3,
    decayDelay: 45,
  },
  /** Hit pause: ticks both sides freeze when a hit lands. */
  hitstop: { attacker: 2, target: 3, heavyBonus: 1 },
  /** Ticks the target is stunned by a hit that is not a stagger break. */
  hurtTicks: { player: 8, enemy: 0 },
  /**
   * After a stun ends, blows still hurt but cannot stun the player again for this many ticks, so a
   * pack can wear them down but never hold them helpless (POW-M8-22).
   */
  stunGuard: 30,
  /** Knockback is spread over this many ticks. */
  knockTicks: 4,
  /** Percent of each attack's `knock` distance that is applied (G6a playtest: strikes shoved too far). */
  knockPct: 45,
  dodge: {
    cost: 250,
    ticks: 8,
    /** Ticks from the start of the dodge in which the avatar cannot be hurt. */
    iframes: 6,
    distance: 48,
    /**
     * A dodge that started this many ticks or fewer before an impact is a perfect dodge, and gives
     * back the Stamina it cost (owner, 2026-12-23). `iframes` covers a blow 0 to 4 ticks after the
     * start, so 2 leaves the last 3 of those 5 ticks: only good timing pays.
     */
    perfectWindow: 2,
  },
  /**
   * In a fight, ticks between two things eaten or drunk: food and potions share the wait (owner,
   * 2026-12-23). Outside a fight there is none.
   */
  mealGap: 90,
  /**
   * Ticks a dodge or technique pressed while the body is busy waits for its moment. Longer than any
   * basic swing up to its hit, short enough that a stale press never surprises.
   */
  pressHold: 22,
  /** A dodge waits less: once the blow it was meant for has passed, a late roll only loses ground. */
  dodgeHold: 8,
  /** A technique this close to ready waits for its cooldown too. Further off, the press is denied. */
  pressEarly: 8,
  /** Fraction of walk speed while swinging, percent. */
  attackMoveFactor: 60,
  /** Flow: ticks between automatic swings. */
  flowGap: 2,
  /** Classic: ticks after the last combo hit before the combo resets. */
  comboResetGap: 6,
  lock: {
    /** Tap within this many px of an enemy to lock it. */
    tapRadius: 20,
    /** Lock drops past this distance. */
    leash: 160,
  },
  /** Flow auto attack target arc: half angle as cos*256 (128 is 60 degrees). */
  flowArcCos256: 128,
  /** The quiver (POW-M6-32): a count per arrow tier, never Bag slots. */
  quiver: {
    /** Most arrows held per tier. */
    cap: 999,
    /** Damage bonus by tier, percent: plain to skysteel. */
    tierBonusPct: [0, 10, 20, 30, 40, 50, 60] as readonly number[],
    /** A save that owns a bow when the quiver arrives gets this many T0, so no one is locked out. */
    migrationGrant: 200,
    /** A new character's first bow comes with this many T0. */
    firstBow: 50,
  },
  /** Weapon speed, percent (POW-M6-31): the range a weapon's `speed` is clamped to. 100 is normal. */
  weaponSpeed: { min: 80, max: 125, quickFrom: 110, heavyBelow: 90 },
  death: {
    /** Ticks on the ground before respawn. */
    respawnDelay: 60,
    /** Ticks an enemy body stays before it is removed. */
    enemyLinger: 12,
    /** Percent of carried coin left as an Echo. */
    echoPercent: 20,
    /** ...and never more than this, so a full purse is not a reason to stay home (POW-M12-23). */
    echoMax: 2500,
    /** Reach, px, within which the avatar recovers an Echo. */
    echoPickup: 12,
  },
  /** Shortest allowed wind-up of any creature attack, in ms (design/04): 350 at tier 1 to 200 at tier 8. */
  telegraphMs: { tier1: 350, tier8: 200 },
  crit: {
    /** Base crit chance, percent. */
    chancePct: 5,
  },
  /** The built-in property of each weapon family (design/04, POW-M3-04). */
  weapons: {
    blades: {
      /** Damage from behind, percent. Behind means the attacker is more than 120 degrees from where the target faces. */
      behindPct: 130,
      /** Cosine of 120 degrees times 256, the cut-off for "behind". */
      behindCos256: -128,
      /** Damage on a staggered target, percent, on top of the general stagger bonus. */
      staggeredPct: 120,
    },
    heavy: {
      /** Stagger points added by a heavy hit are multiplied by this, percent. */
      staggerPct: 200,
    },
    polearms: {
      /** A polearm hit leaves the target at least this far from the wielder, px. Outreaches a common melee swipe. */
      keepOutPx: 30,
    },
    archery: {
      /** Ticks of standing still before a shot reaches full charge. */
      chargeTicks: 45,
      /** Damage at no charge, and at full charge, percent. */
      minPct: 70,
      maxPct: 170,
    },
    unarmed: {
      /** Stamina refunded by every hit that lands, in tenths. */
      refund: 20,
    },
  },
  /** Shieldcraft (design/04). */
  guard: {
    /** Walk speed while guarding, percent. */
    walkPct: 50,
    /** Cosine times 256 of the frontal arc's half angle: 60 degrees each side is 120 degrees. */
    frontCos256: 128,
    /** Damage taken through a block, percent. */
    takenPct: 25,
    /** Stamina per blocked hit, in tenths. A hit that finds less than this breaks the guard. */
    cost: 80,
    /** A block begun this many ticks or fewer before an impact is a parry. */
    parryWindow: 6,
    /** Stagger bar points a parry adds to the attacker. */
    parryStagger: 40,
  },
} as const;
