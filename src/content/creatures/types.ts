import type { FarTwist } from '../world/unwritten/twists';

/** Creature data types. Pure types, so the client never pulls in zod (the schema is build-time). */

/**
 * The behavior archetypes built so far. The full set of 12 arrives with later milestones.
 *
 * - chaser: runs at its target and strikes.
 * - skirmisher: strikes, then backs off before coming in again.
 * - guard: holds ground within its `tether` of home and never follows past it.
 * - swarm: small and many. One that notices alerts every packmate within its pack radius.
 * - flyer: crosses water, cliffs and walls. In a dungeon, walls stop it (`sim/roof.ts`).
 * - burrower: tunnels toward its target unhurtable, rises to strike, sinks again. Walls as for a flyer.
 */
export type Archetype =
  | 'chaser'
  | 'shooter'
  | 'charger'
  | 'dummy'
  | 'skirmisher'
  | 'guard'
  | 'swarm'
  | 'flyer'
  | 'burrower';

/** One attack a creature can use, with when it will choose it. */
export interface CreatureAttack {
  /** Attack id in `content/combat/attacks`. Its `windup` is the telegraph. */
  attack: string;
  /** Starts the attack when the target is within this many px. */
  range: number;
  /** Ticks before this creature may use it again. */
  cooldown: number;
  /** Only used from this phase on. 0 is always. */
  phase?: number;
}

/** What a creature may drop. Item ids are defined with items (M1-05). */
export interface DropDef {
  item: string;
  /** Percent chance, 0 to 100. */
  chance: number;
  min: number;
  max: number;
}

/** A change at a Health threshold. Phases only add things, they never remove them. */
export interface PhaseDef {
  /** Enters when Health falls to this percent. */
  hpPct: number;
  /** Speed multiplier in percent from this phase on. */
  speedPct: number;
}

/**
 * How a creature decides whether and when to attack (design/04, D20). Hostile attacks on notice.
 * Territorial warns inside its territory, then attacks. Defensive fights only when hit. Skittish
 * runs. Passive never fights. Curious follows, and fights only when hit.
 */
export type Temperament =
  'hostile' | 'territorial' | 'defensive' | 'skittish' | 'passive' | 'curious';

/** A creature. Archetype plus stats, telegraph timings (through its attacks), drops and sounds. */
export interface CreatureDef {
  id: string;
  /** Name on the lock frame. */
  name: string;
  archetype: Archetype;
  /** 1 to 8. Sets the minimum telegraph. */
  tier: number;
  hp: number;
  defense: number;
  power: number;
  /** Walking speed, sub-pixel units per tick. 0 for a creature that does not move. */
  speed: number;
  /** Sees the avatar within this many px. */
  notice: number;
  /** Gives up the chase beyond this many px from itself to the target. */
  lose: number;
  /** Returns home and resets when it is this far from where it started. */
  leash: number;
  /** How it decides to fight. Read by the AI before it can start a chase. */
  temperament: Temperament;
  /** Replaces `temperament` from dusk to dawn. */
  night?: Temperament;
  /** Replaces both while a storm is overhead (POW-M9-08). */
  stormy?: Temperament;
  /** Members of one pack id within `radius` px of a member that is hit are provoked too. */
  pack?: { id: string; radius: number };
  /**
   * Territorial: a target inside `radius` px of the creature's home starts a warning, and a target
   * still inside after `warnTicks` is chased.
   */
  territory?: { radius: number; warnTicks: number };
  /** Curious: stops this many px from its target and follows from there. */
  approach?: number;
  /** Guard: the farthest, px, from home it will follow a target. Beyond that it lets go. */
  tether?: number;
  /** Runs away below this Health percent, if set. Skittish: fights below it instead. */
  fleeHpPct?: number;
  /** Shooters keep within this band of distance, px. */
  keepRange?: { min: number; max: number };
  /** Wanders near home while idle. */
  wander: boolean;
  staggerMax: number;
  /** Body size, px. */
  bodyW: number;
  bodyH: number;
  /** Sprite id. */
  sprite: string;
  attacks: readonly CreatureAttack[];
  phases?: readonly PhaseDef[];
  drops: readonly DropDef[];
  /** Sound effect ids. */
  sounds: { notice: string; die: string };
  /**
   * A sea creature (POW-M8-05 part C): it moves on water and in the shallows and never on land. What
   * it hits while the player is aboard a boat lands on the hull.
   */
  habitat?:
    | 'sea'
    /** Any of the Mire's water, or only its deep water (POW-M9-02): it never comes ashore. */
    | 'wade'
    | 'deep';
  /**
   * Walks and swims alike (POW-M8-06 part B1). The tide's flooding does not block it or sweep it
   * away, and it moves this percent as fast while the tile it stands on is under water.
   */
  amphibious?: { waterSpeedPct: number };
  /** Thrown off balance, and so open to hits, each time a deck it stands on tips (POW-M8-06 part B1). */
  openOnTilt?: true;
  /**
   * Living gas (POW-M8-08 part B1, the Firedamp). It cannot start an attack while it hangs over
   * water, and an Ember hit feeds it: the Health it would take is given back instead.
   */
  gas?: true;
  /**
   * Charges along the rails (POW-M8-08 part B1, Clatterjaw). Standing on a track with a target in
   * sight, it rides the track toward it, following the levers. At a buffer it crashes: it is thrown
   * off, open to hits, and the crash takes `RAILS_BALANCE.rider.crashPct` of its Health.
   */
  railCharger?: true;
  /**
   * Cooling slag (POW-M8-08 part B2a, the Slag Golem). Hot, it turns most of a blow
   * (`MINES_BALANCE.slag.hotTakePct`); wet (a Tide hit, or a quench tub it passes) it is slowed,
   * cracks and takes more (`quenchedTakePct`) until it dries out.
   */
  slag?: true;
  /**
   * Walks its round whatever happens (POW-M9-03 part A, the Sexton): it never gives chase, strikes
   * only what is ahead of it, and stone turns a blow from ahead (`MIRE.sexton`).
   */
  treads?: true;
  /** Its heavy blow passes sentence: the Bog Court's mark lands on whoever it hits (the Peat Judge). */
  sentences?: true;
}

/** A placed spawner: keeps up to `cap` of a creature alive near a point. */
export interface SpawnerDef {
  /** Object kind used in map data, for example `spawner.mossling`. */
  kind: string;
  creature: string;
  cap: number;
  /** Ticks between respawns once below the cap. */
  respawn: number;
  /** Spawns within this many px of the spawner. */
  radius: number;
  /** Dungeon enemies: once all are down they return on the next in-game day, at dawn, not on a timer (M4-08). */
  daily?: boolean;
  /** Its creatures snatch an item from the bag with a hit and run (POW-M4-11, m6 Fox Hollow). */
  steals?: true;
  /** A boss spawner: makes this boss (`creatures/bosses`) in place of the plain creature. */
  boss?: string;
  /** Zone spawners (M4-05): the step whose multipliers scale what it makes. */
  step?: 'a' | 'b' | 'c';
  /** Zone spawners: fills only by day (dawn, day) or only by night (dusk, night). Absent: always. */
  when?: 'day' | 'night';
  /** Fills only while the weather is a storm, and its creatures go to ground when it ends. */
  weather?: 'storm';
  /** Fills only at low tide (the tide below half), and its creature digs in when the tide turns (Kingclaw). */
  tide?: 'low';
  /** Its creature rides the cart on the track it stands on from the moment it is made (the Switchyard). */
  rides?: true;
  /**
   * Its creature is a watching statue (POW-M8-08 part B2c): it moves only while no avatar in the
   * light is looking at it (`sim/unseen`).
   */
  unseen?: true;
  /** Its creature walks this round (`content/world/rounds`), and sees only what is ahead of it (POW-M9-03 part A). */
  round?: string;
  /** Made land (POW-M11-03): how hard its creature is, 5 to 10, and what it has turned into. */
  far?: { tier: number; twists: readonly FarTwist[] };
}

/** What a creature will take from a hand (POW-M4-05): item ids it accepts. */
export interface FeedDef {
  /** Item ids the creature accepts. */
  items: readonly string[];
  /** Takes food only from a hand with at least these points in this skill (Cinderwing: Taming 30). */
  skill?: { skill: string; points: number };
  /** Takes food only in these phases of the day (Cinderwing: while it roosts, dusk to dawn). */
  phases?: readonly ('dawn' | 'day' | 'dusk' | 'night')[];
  /** Stays calm this many ticks once fed, in place of `TEMPERAMENT.feed.calmTicks`. */
  calmTicks?: number;
  /**
   * Stays calm until this minute of the day comes round, in place of a fixed span (Cinderwing: the
   * minute it leaves its roost, so a late feed buys only the rest of the night).
   */
  calmUntilMinute?: number;
}

/** A creature that roams a daily route (POW-M4-05). Positions are region tiles, times minutes of the day. */
export interface RoamStop {
  x: number;
  y: number;
  /** Minute of the day it gets here, and the minute it sets off for the next stop. */
  arrive: number;
  leave: number;
}

export interface RoamerDef {
  creature: string;
  /** The region whose map it roams. */
  region: string;
  /** The spawner kind placed in the region's spec. */
  spawner: string;
  /**
   * The stops in order. It walks from each to the next between `leave` and the next `arrive`, and
   * from the last back to the first (its `arrive` taken as a minute of the next day).
   */
  stops: readonly RoamStop[];
  /** Minutes to find, read and beat or avoid it, for the pacing ledger (M4-12). */
  estMinutes: number;
  /**
   * A tide roamer (POW-M8-06): the stops are a line it walks evenly across each low tide, from the
   * first to the last, and the `arrive` and `leave` minutes are ignored. At high tide it is dug in
   * (its spawner has `tide: 'low'`).
   */
  tide?: true;
}
