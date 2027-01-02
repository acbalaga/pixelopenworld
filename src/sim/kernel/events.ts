import type { WayNeeds } from '../../content/world/crossings';
import type { FarLand } from '../../content/world/unwritten/lands';

/** Per-tick event queue. Render, audio, UI and chat read events. They never poll state. */

/** All sim events. Extend this union as systems appear. */
export type SimEvent =
  | { type: 'bounce'; id: number; axis: 'x' | 'y' }
  | { type: 'attackStarted'; id: number; attack: string }
  | {
      type: 'damageDealt';
      src: number;
      dst: number;
      amount: number;
      crit: boolean;
      /** The target was already staggered, so bonus damage applied. */
      bonus: boolean;
      heavy: boolean;
      /** What dealt it: the weapon family of a swing, or the element of a bolt. Pays skill XP. */
      tag: string;
      /** The element the hit carried, and whether it applies the paired status (M3-09). */
      elem?: string;
      applies?: boolean;
      /** Statuses the hit puts on the target (POW-M8-09B). `bonus` lengthens them where they say. */
      inflict?: readonly { status: string; ticks?: number; staggeredPct?: number }[];
    }
  | { type: 'dodgeStarted'; id: number }
  /** An attack found the target inside its invulnerable frames. */
  | { type: 'dodged'; src: number; dst: number }
  | { type: 'perfectDodge'; id: number; src: number }
  // ---- The third technique band (POW-M8-09 part B) ----
  /** Counter Grip caught `src`'s blow: no damage, and `src` is thrown and Dazed. */
  | { type: 'caught'; who: number; src: number }
  /** Stoneskin absorbed a hit. `left` is how many more it takes. */
  | { type: 'absorbed'; who: number; src: number; left: number }
  /** Reflect turned projectile `id` back at its source. */
  | { type: 'reflected'; who: number; id: number }
  | { type: 'vaulted'; who: number }
  | { type: 'fireFieldSet'; who: number; id: number }
  | { type: 'cleansed'; who: number }
  | {
      type: 'pickpocketed';
      who: number;
      target: number;
      kind: string;
      items: { item: string; qty: number }[];
    }
  | { type: 'rallyTipped'; who: number; coin: number }
  // ---- Rank 75 (POW-M9-10B) ----
  /** Hold the Line turned `src`'s blow back. `power` and `mult` are the blow's own. */
  | { type: 'turned'; who: number; src: number; power: number; mult: number; charge: boolean }
  /** Second Breath: a blow that would have felled `who` left 1 Health. */
  | { type: 'secondBreath'; who: number }
  /** Something of rank 75 showed itself at a point (px): a star landing, a stone bursting. */
  | { type: 'mastery'; who: number; what: string; x: number; y: number }
  | { type: 'staggerBreak'; id: number }
  /** A hit landed on a raised guard from the front. `who` blocked it, `src` swung. `amount` is what got through. */
  | { type: 'blocked'; who: number; src: number; amount: number }
  /** A guard raised just before the impact turned the hit aside. `who` parried `src`. */
  | { type: 'parried'; who: number; src: number }
  /** The guard dropped: out of Stamina, or the hit was a guard break. */
  | { type: 'guardBroken'; who: number }
  | {
      type: 'denied';
      id: number;
      reason:
        | 'stamina'
        | 'focus'
        | 'cooldown'
        | 'requires'
        | 'skill'
        | 'locked'
        | 'ammo'
        | 'meal'
        | 'bench';
    }
  | { type: 'techniqueUsed'; who: number; technique: string }
  | { type: 'channelStarted'; who: number; technique: string; ticks: number }
  | { type: 'channelCancelled'; who: number; technique: string }
  /** A song finished. Pays Performance XP. */
  | { type: 'perform'; who: number; technique: string }
  /** A creature that would have noticed a hidden unit did not. Pays Stealth XP. */
  | { type: 'sneak'; who: number; creature: number }
  /** Health restored by a technique. `src` is who cast it. */
  | { type: 'healed'; id: number; src: number; amount: number; tag: string }
  /** A creature died to `src`'s blow. `tag` is the weapon family or element, `kind` the creature. */
  | { type: 'killed'; src: number; dst: number; kind: string; tag: string }
  /** A creature of this kind came close to `who`, once per approach. Counts toward Mossfriend. */
  | { type: 'met'; who: number; id: number; kind: string }
  /** A fight ended that was won with nothing taken. Sent by the deed system. */
  | { type: 'untouchedFight'; who: number }
  | { type: 'pathEarned'; who: number; path: string }
  | { type: 'pathWorn'; who: number; path: string; on: boolean }
  /** A thrown flask broke (POW-M9-10A). */
  /** A wand's or staff's bolt flew weak, for want of Focus (POW-M9-19). */
  | { type: 'boltDim'; who: number }
  /** An Orb burst, or a Siphon went off: where, how far, and in which school's color. */
  | { type: 'magicBurst'; who: number; x: number; y: number; radius: number; school: string }
  | { type: 'bombBroke'; who: number; kind: string; x: number; y: number }
  | { type: 'gadgetUsed'; who: number; item: string; gadget: string }
  /** Frostspine (POW-M9-04): the cold gauge's steps, a hand warmer, a slip off a wall, a sled, the bell. */
  | { type: 'cold'; who: number; step: 'half' | 'full' | 'eased' }
  | { type: 'handWarmer'; who: number; ok: boolean }
  | { type: 'slipped'; who: number }
  | { type: 'sled'; who: number; step: 'on' | 'off' | 'spill' | 'noSnow' }
  | { type: 'sledRun'; who: number; run: string; ticks: number; best: boolean }
  | { type: 'blizzardBell' }
  /** The Glass Desert (POW-M9-06): the city moves, a storm's warning, a well, a water skin, a shut way. */
  | { type: 'campMoved'; who: number; to: string; inside: boolean }
  | { type: 'stormWarning' }
  | { type: 'well'; who: number; filled: boolean }
  | { type: 'waterSkin'; who: number; left: number; ok: boolean }
  | { type: 'stoneRide'; who: number; stone: string }
  | { type: 'stoneCalled'; who: number; ok: boolean; why?: 'far' | 'rest'; stone?: string }
  | { type: 'tumbled'; who: number }
  | { type: 'boltComing'; x: number; y: number; drawn: boolean }
  | { type: 'boltStruck'; x: number; y: number; drawn: boolean }
  | { type: 'ironDoor'; who: number }
  | {
      type: 'offering';
      who: number;
      flag: string;
      missing: readonly { item: string; qty: number }[];
    }
  | { type: 'wayShut'; who: number; way: WayNeeds; why: string }
  /** The tenth bell, in the bag, before the monastery's own (POW-M9-05 part B). */
  | { type: 'charmBell'; who: number; of?: 'sandstorm' }
  /** Frostspine's dungeons (POW-M9-05). */
  | { type: 'slid'; who: number }
  | { type: 'dug'; who: number; id: number }
  | { type: 'roofFell'; id: number; x: number; y: number; radius: number }
  | { type: 'flame'; who: number; step: 'taken' | 'given' | 'out' }
  | { type: 'keepStill'; who: number; ticks: number }
  /** Where a request sent them, and it does not count yet: a skill too low, or someone looking (POW-M9-30). */
  | { type: 'vigilWait'; who: number; why: 'skill' | 'seen'; skill?: string; points?: number }
  | { type: 'shattered'; id: number; boss: string; step: 'apart' | 'whole' | 'melted' }
  | { type: 'doused'; id: number; by: number }
  | { type: 'bossCrash'; id: number; boss: string }
  | { type: 'nightWatch'; who: number; step: 'begun' | 'dark' | 'lost' | 'kept' | 'skill' }
  /** Sunken Mire's water (POW-M9-02): a wader's ripple, stilts on or off, a pool cleared, and a dive. */
  | { type: 'ripple'; who: number; x: number; y: number }
  | { type: 'stilts'; who: number; on: boolean; knocked: boolean }
  | { type: 'poolCleared'; who: number; x: number; y: number }
  | { type: 'badWater'; who: number }
  | { type: 'noBadWater'; who: number }
  | { type: 'dive'; who: number; step: 'down' | 'up' | 'back' }
  | { type: 'bubbles'; who: number; x: number; y: number }
  /** Sunken Mire's dungeons (POW-M9-03 part A). */
  | { type: 'poured'; id: number; who: number }
  | { type: 'brewCloud'; who: number; x: number; y: number; radius: number; salt: boolean }
  | { type: 'mark'; who: number; step: 'set' | 'passed' | 'held' | 'bit' }
  | { type: 'followed'; who: number; creature: string; done: boolean }
  | { type: 'bossDrank'; id: number; boss: string; tap: string }
  /** The Crown's dungeons (POW-M9-08): a winch or an order board turned, a step that was not there,
   *  and what its bosses do besides strike. */
  | { type: 'dialTurned'; id: number; who: number; at: number }
  | { type: 'stepGone'; who: number; amount: number }
  | { type: 'evening'; who: number; part: number }
  | { type: 'channel'; id: number; boss: string; step: 'begun' | 'stopped' | 'done' | 'last' }
  | { type: 'drill'; id: number; step: 'taken' | 'back' }
  | { type: 'relieve'; who: number; step: 'begun' | 'skill' | 'pull' | 'lost' | 'kept' }
  /** The Undercroft (POW-M9-09): what became of a rope or a light, and a road or a street all lit. */
  | {
      type: 'under';
      who: number;
      step:
        | 'roped'
        | 'tied'
        | 'slipped'
        | 'swung'
        | 'hauled'
        | 'snuffed'
        | 'road'
        | 'street'
        | 'stirs'
        | 'keyed'
        | 'caught'
        // Iron, weight, doors and lamps (depths 6 to 10). `n` is a weight, or how many in a row.
        | 'flung'
        | 'stone'
        | 'stonesBack'
        | 'panLess'
        | 'panMore'
        | 'draft'
        | 'through'
        | 'rightDoor'
        | 'wrongDoor'
        | 'straight'
        | 'onlyDoor'
        | 'stair'
        | 'bottom'
        | 'wickStays'
        | 'wickTurn'
        | 'wickOut'
        | 'dark'
        | 'awake'
        // Two of the pieces, wherever they are worn.
        | 'north'
        | 'coat';
      n?: number;
    }
  /** The Glass Desert's dungeons (POW-M9-07). */
  | { type: 'slotUsed'; who: number; id: number; item: string; step: 'taken' | 'put' | 'changed' }
  | { type: 'wokeRoom'; who: number; room: string }
  | { type: 'handsWet'; who: number }
  | { type: 'turnedBack'; id: number; boss: string }
  | {
      type: 'decree';
      id: number;
      step: 'made' | 'broken' | 'lifted';
      rule: 'roll' | 'run' | 'cast';
    }
  | { type: 'sandFall'; x: number; y: number; hit: boolean }
  | { type: 'bossDrag'; id: number }
  | { type: 'basking'; id: number; step: 'down' | 'up' }
  | { type: 'tideStranded'; who: number; cause: 'tide' | 'swim' }
  | { type: 'tideSplash'; x: number; y: number }
  | { type: 'swimSplash'; who: number; enter: boolean }
  | { type: 'boatBoarded'; who: number; tier: 'skiff' | 'sloop' | 'cutter'; dock: string }
  | { type: 'boatLeft'; who: number; tier: 'skiff' | 'sloop' | 'cutter'; dock: string }
  | { type: 'boatBuilt'; who: number; tier: 'skiff' | 'sloop' | 'cutter' }
  | { type: 'boatRepaired'; who: number; tier: 'skiff' | 'sloop' | 'cutter' }
  | { type: 'boatWrecked'; who: number; tier: 'skiff' | 'sloop' | 'cutter' }
  | { type: 'hullHit'; who: number; tier: 'skiff' | 'sloop' | 'cutter'; hull: number }
  | { type: 'boatRefused'; who: number; reason: string }
  | { type: 'boatStroke'; who: number }
  | { type: 'boatTurnedBack'; who: number; tier: 'skiff' | 'sloop' | 'cutter' }
  | { type: 'seaHazard'; who: number; kind: 'rock' | 'reef' }
  | { type: 'seaStorm'; who: number; tier: 'skiff' | 'sloop' | 'cutter' }
  | { type: 'boatSheet'; who: number; mode: 'aboard' | 'dock' | 'yard' }
  | { type: 'boatHold'; who: number; tier: 'skiff' | 'sloop' | 'cutter' }
  | { type: 'tideBell'; bell: 'harbor' | 'lampwick'; kind: 'low' | 'high' | 'warn' | 'flood' }
  | { type: 'lanternHung'; who: number; x: number; y: number; hung: number }
  | { type: 'lanternTakenDown'; who: number; x: number; y: number }
  | { type: 'lanternRefused'; who: number; reason: 'trunk' | 'taken' | 'full' }
  | { type: 'snareSprung'; id: number; foe: number }
  | { type: 'loadoutSwapped'; who: number; active: number; locked: boolean }
  | { type: 'died'; id: number; team: 0 | 1 }
  | { type: 'respawned'; id: number }
  | { type: 'echoDropped'; id: number; coin: number }
  | { type: 'echoLost'; id: number }
  | { type: 'echoRecovered'; id: number; coin: number }
  | { type: 'projectileLaunched'; id: number; owner: number }
  | { type: 'lockChanged'; id: number; target: number | null }
  | { type: 'noticed'; id: number; target: number }
  /** A territorial creature began its warning: pose, sound and a marker at the territory edge. */
  | { type: 'creatureWarn'; id: number; target: number }
  /** A creature acted on its temperament in front of `target`. The Bestiary stores the first (M4-05). */
  | { type: 'temperamentSeen'; id: number; target: number; kind: string; temperament: string }
  /** The avatar `who` fed `item` to creature `id`, which is now calm. */
  | { type: 'creatureFed'; who: number; id: number; kind: string; item: string }
  /** The avatar `who` made a friend of creature `id` of `kind` (fed, soothed). The Bestiary opens the entry. */
  | { type: 'befriended'; who: number; id: number; kind: string }
  | { type: 'leashReset'; id: number }
  /** A burrower went under, or rose to strike. */
  | { type: 'burrowed'; id: number }
  | { type: 'surfaced'; id: number }
  /** A Loud one has seen somebody and calls what is near (POW-M11-03). */
  | { type: 'creatureCalls'; id: number; target: number }
  | { type: 'phaseChanged'; id: number; phase: number }
  | { type: 'spawned'; id: number; creature: string }
  /** A gathering node was worked. Sent by the gathering system, read by skills. */
  | { type: 'gathered'; id: number; tag: string; item: string; tier: number; qty: number }
  /** A dish or item was made. Sent by the crafting system, read by skills. */
  /**
   * A craft finished. `tag` is the craft (the skill tag), `quality` 0 to 3. Sent by crafting,
   * read by skills, Trials and hints.
   */
  | {
      type: 'crafted';
      id: number;
      tag: string;
      recipe: string;
      tier: number;
      item: string;
      qty: number;
      quality: number;
      source: 'manual' | 'routine';
      /** The first one ever made, by trying: the recipe is known from now on (POW-M12-15). */
      found?: true;
      /** What the manual step was worth, 0 to 30. Absent when there was none. */
      grade?: number;
      /** One of many (POW-M9-12): how many were asked for, those made by quality, and if more follow. */
      run?: { of: number; made: number[]; grade: number; more: boolean };
    }
  /** The avatar used a crafting station: the client opens its panel. */
  | { type: 'stationOpened'; id: number; who: number; station: string }
  | { type: 'craftStarted'; id: number; station: string; recipe: string }
  | {
      type: 'craftTap';
      id: number;
      n: number;
      step: import('../../content/items/stations').StepKind;
    }
  /** One stroke of the step was judged: 0 a miss, 1 good, 2 perfect (POW-M9-12). */
  | {
      type: 'craftMark';
      id: number;
      step: import('../../content/items/stations').StepKind;
      how: 0 | 1 | 2;
    }
  | { type: 'repaired'; id: number; item: string; tier: number }
  /** Gear broken down at a tinker bench, and what came back (POW-M9-23). */
  | {
      type: 'brokenDown';
      id: number;
      item: string;
      tier: number;
      got: readonly { item: string; qty: number }[];
    }
  | { type: 'skillXp'; id: number; skill: string; amount: number }
  | { type: 'skillRankUp'; id: number; skill: string; points: number; mastery: string | null }
  /** XP has filled the bar but the next point waits on a Trial. */
  | { type: 'skillBanked'; id: number; skill: string }
  | { type: 'trialOffered'; id: number; trial: string }
  | { type: 'trialPassed'; id: number; trial: string }
  | { type: 'lootDropped'; id: number; item: string; qty: number }
  | { type: 'itemPickedUp'; id: number; item: string; qty: number }
  | { type: 'bagFull'; id: number; item: string }
  /** The Bag was full, so `qty` of `item` went to the storage chest. `free` is its empty slots now. */
  | { type: 'bagOverflow'; id: number; item: string; qty: number; free: number }
  | { type: 'equipped'; id: number; slot: string; item: string }
  | { type: 'unequipped'; id: number; slot: string; item: string }
  | { type: 'eaten'; id: number; item: string; raw?: boolean }
  /** A status was applied (or refreshed) on `id`. `src` is -1 for none. */
  /** The avatar slept on a bedroll. */
  | { type: 'slept'; id: number; who: number }
  /** A chosen sleep began (M7-14): the client shows the sleep card. */
  | { type: 'sleepStarted'; who: number }
  /** The avatar woke from a chosen sleep. `report` is the settlement of the span (a `SettleReport`). */
  | { type: 'woke'; who: number; report: unknown }
  /** The bedroll was used: the client opens the Rest panel. */
  | { type: 'bedOpened'; id: number; who: number }
  /** The avatar used a rest point in the wild (POW-M5-25): the camp panel opens. */
  | { type: 'campOpened'; id: number; who: number }
  /** The inn mirror was used: the client opens the look editor (M4-19). */
  | { type: 'mirrorOpened'; id: number; who: number }
  | { type: 'statusApplied'; id: number; status: string; src: number; refreshed: boolean }
  | { type: 'statusEnded'; id: number; status: string; how: 'expired' | 'cleared' }
  /** An element met a status: the reaction fired at `id`. */
  | { type: 'reaction'; id: number; reaction: string; src: number }
  /** An element hit a fixture and it changed. `action` is one of the fixture actions. */
  | { type: 'elementWorld'; id: number; element: string; action: string }
  | { type: 'fedStarted'; id: number; item: string; replaced: string | null }
  | { type: 'fedEnded'; id: number; item: string }
  | { type: 'gatherStarted'; id: number; node: number }
  /** A node was tried and cannot be worked: it needs a tool of this kind in the bag. */
  | { type: 'gatherRefused'; id: number; node: number; tool: string }
  | { type: 'gatherCancelled'; id: number; node: number }
  /** One sweep of a node that takes several is done. */
  | { type: 'gatherSwing'; id: number; node: number; sweet: boolean }
  /** A fish took the bait: the window to tap opens. */
  | { type: 'gatherBite'; id: number; node: number }
  /** Fishing (M6-05): a minnow went on the hook, the bite was tapped, the fish got away, the fish was landed. */
  | { type: 'fishBaited'; id: number }
  /** Furniture (M6-07): a piece placed, moved or stored, or a move the rules refused. */
  | { type: 'furniturePlaced' | 'furnitureMoved' | 'furnitureStored'; id: number; piece: string }
  | { type: 'furnitureDenied'; id: number; reason: string }
  /** A house plot (POW-M6-13): the player walked into the door of one they do not own, bought one, or was refused. */
  | { type: 'houseOffered'; id: number; plot: number }
  | { type: 'houseBought'; id: number; plot: number }
  | { type: 'visitorArrived'; who: number; slot: number }
  | { type: 'visitorSays'; who: number; slot: number; t: number; piece: string }
  | { type: 'pieceOpened'; id: number; who: number; piece: string }
  | { type: 'potHarvested'; who: number; item: string }
  | { type: 'potGrowing'; who: number; piece: string; ticksLeft: number }
  | { type: 'houseDenied'; id: number; reason: string }
  | { type: 'innPaid'; id: number; coin: number }
  | { type: 'fishHooked'; id: number; node: number; item: string }
  | { type: 'fishLost'; id: number; node: number; reason: string }
  | {
      type: 'fishLanded';
      id: number;
      item: string;
      /** Length in cm, the place it came from, and whether it is the species' best so far. */
      size: number;
      place: string;
      record: boolean;
    }
  | {
      type: 'gatherResolved';
      id: number;
      node: number;
      sweet: boolean;
      item: string;
      qty: number;
    }
  | { type: 'nodeReady'; id: number }
  | { type: 'recipeDiscovered'; id: number; recipe: string }
  /** A mix that made nothing. `fresh`: it was not tried before this session. */
  | { type: 'craftFailed'; id: number; fresh: boolean }
  | { type: 'doorOpened'; id: number; who: number }
  | { type: 'doorLocked'; id: number; who: number; key: string }
  | { type: 'gateOpened'; id: number }
  /** Mine lifts (POW-M8-07 part C). `id` is the cage's end; `to` the end it reached. */
  | { type: 'liftCalled'; id: number; who: number }
  | { type: 'liftHere'; id: number; who: number }
  | { type: 'liftStarted'; id: number; who: number }
  | { type: 'liftArrived'; who: number; to: string }
  /** Carts on the rails (POW-M8-07 part D). `to` and `station` are rail nodes. */
  | { type: 'railSheet'; who: number; station: string }
  | { type: 'railStarted' | 'railArrived'; who: number; to: string }
  | {
      type: 'railBoarded' | 'railLeft' | 'railBrake' | 'railStopped' | 'railTick' | 'railTunnel';
      who: number;
    }
  | { type: 'railRefused'; who: number; reason: string }
  /** An avatar kept a walker in sight for its whole round, and was not seen (POW-M9-03 part B). */
  | { type: 'roundWatched'; who: number; id: number; kind: string }
  | { type: 'railLever'; id: number; who: number; branch: boolean }
  | { type: 'gateClosed'; id: number }
  /** A gust began to blow (POW-M8-06 part B2), and one carried a unit over a gap. */
  | { type: 'gustBlew'; id: number; dir: number }
  | { type: 'gustCarried'; id: number; who: number }
  /** The Feeding Pool took a fish (`fish` is its item), and filled when all were in (POW-M8-06 part B2). */
  | { type: 'poolFed'; id: number; who: number; fish: string; left: number }
  | { type: 'poolFilled'; id: number; who: number }
  /** A tilting deck settled on a new side: the low side is `to` (POW-M8-06 part B1). */
  | { type: 'deckTilted'; id: number; to: 'port' | 'level' | 'starboard' }
  /** The avatar read a sign (`kind` is the sign's fixture kind). */
  | { type: 'signRead'; who: number; id: number; kind: string }
  /** The avatar climbed a ledge (the Bell Wall, the goat path). */
  | { type: 'climbed'; who: number; id: number }
  /** One tile swum (POW-M8-09 part D: Strong Stroke counts them). */
  | { type: 'swum'; who: number }
  | { type: 'plateChanged'; id: number; pressed: boolean }
  | { type: 'blockPushed'; id: number }
  | { type: 'blockReset'; id: number }
  /** A reset post was used. `count` is how many blocks went back (0 when nothing was out of place). */
  | { type: 'roomReset'; who: number; room: string; count: number }
  /** A block pressed a plate for the first time (M4-08). `id` is the plate. */
  | { type: 'blockSolved'; id: number; block: number }
  | { type: 'switchChanged'; id: number; on: boolean }
  | { type: 'wallBroken'; id: number; kind: string }
  /** A creature took a cart (POW-M8-08 part B1). */
  | { type: 'cartRidden'; id: number }
  /** A buffer threw a riding creature off, stunned. */
  | { type: 'cartThrown'; id: number }
  /** A firedamp pocket went off (POW-M8-08 part B1). */
  | { type: 'firedampBlast'; id: number }
  /** A burnt-out firedamp pocket has filled again. */
  | { type: 'firedampRefilled'; id: number }
  /** A molten flow crusted over (POW-M8-08 part B2a), by `tide` or a `valve`, and melting again. */
  | { type: 'moltenQuenched'; id: number; by: 'tide' | 'valve' }
  | { type: 'moltenMelted'; id: number }
  /** The melt moved a unit off a flow to `to` (a tile) and burned it. */
  | { type: 'moltenThrown'; id: number; who: number; to: { x: number; y: number } }
  /** A creature of living gas took an Ember hit as fuel (POW-M8-08 part B1). */
  | { type: 'gasFed'; id: number; amount: number }
  /** A rail charger crashed into a buffer (POW-M8-08 part B1). */
  | { type: 'cartCrash'; id: number }
  | { type: 'arenaStarted'; id: number; wave: number }
  | { type: 'arenaCleared'; id: number }
  | { type: 'shortcutWrongSide'; id: number; who: number }
  /** The avatar fell through a drop. */
  | { type: 'fell'; who: number; amount: number }
  /** The avatar entered a dungeon room (any entry; XP pays the first). */
  | { type: 'delved'; who: number; dungeon: string; room: string }
  /** The dungeon's boss fell or was passed another way. */
  | { type: 'dungeonCleared'; who: number; dungeon: string }
  | { type: 'bossPhase'; id: number; boss: string; phase: number }
  | { type: 'bossObjective'; id: number; boss: string; step: string }
  | { type: 'bossResolved'; id: number; boss: string; how: 'fight' | 'objective' }
  | { type: 'chestOpened'; id: number; who: number }
  /** A duel was taken, and how it ended: `player` won, `traveler` won, or a draw (M5-12). */
  | { type: 'duelStarted'; slot: number }
  | { type: 'duelEnded'; slot: number; result: 'player' | 'traveler' | 'draw' }
  /** A Rival turned up at a dungeon the player keeps going to (M5-12). */
  | { type: 'rivalAppeared'; slot: number; dungeon: string }
  /** The player opened a mailbox (M5-12). */
  | { type: 'mailOpened'; id: number; who: number }
  /** Guilds (M5-08): joined, left, a hall used, the stash, a goal given to or paid, an invitation. */
  | { type: 'guildJoined'; guild: number }
  | { type: 'guildLeft'; guild: number }
  | { type: 'guildHallOpened'; id: number; who: number; hall: number }
  | { type: 'guildStashMoved'; item: string; qty: number; dir: 'in' | 'out' }
  | { type: 'guildContributed'; goal: string; qty: number }
  | { type: 'guildGoalDone'; goal: string; coin: number }
  | { type: 'guildInvited'; slot: number; guild: number }
  | { type: 'travelerSwitchedGuild'; slot: number; guild: number }
  /** World events (M5-11): soon, started, ended; a raid setting out, its boss, its end; invasion waves and Renown; pay. */
  | { type: 'worldEventSoon'; kind: string; inMin: number }
  | { type: 'worldEventStarted'; kind: string; slot: number; site: string }
  | { type: 'worldEventEnded'; kind: string; slot: number }
  | { type: 'raidSetOut'; site: string; parties: number }
  | { type: 'raidBossUp'; id: number; site: string }
  | { type: 'raidEnded'; site: string; won: boolean }
  | { type: 'invasionWave'; wave: number }
  | { type: 'invasionRenown'; amount: number }
  | { type: 'eventRewarded'; kind: string; coin: number }
  /** An Iron Oath member stood on the muster ground as the raid parties set out (POW-M8-08 part C1). */
  | { type: 'raidMustered'; site: string; muster: string }
  /** A quality commission turned down what the bag held: none of it at the quality asked (POW-M8-08 part C1). */
  | { type: 'guildGoalRefused'; goal: string; why: 'quality' }
  /** The market (M5-10): listed, sold (proceeds by mail), cancelled, bought, a price moved, the terminal used. */
  | { type: 'marketListed'; id: number; item: string; qty: number; price: number; fee: number }
  | {
      type: 'marketSold';
      id: number;
      item: string;
      qty: number;
      coin: number;
      slot: number;
      hour: number;
    }
  | { type: 'marketCancelled'; id: number; item: string; qty: number }
  | { type: 'marketBought'; item: string; qty: number; coin: number; slot: number }
  | { type: 'priceMoved'; item: string; from: number; to: number }
  | { type: 'marketOpened'; id: number; who: number }
  /** A quay stall opened (stall counted north to south) and a good bought from it (C2e). */
  | { type: 'quayOpened'; id: number; who: number; stall: number }
  | { type: 'quayBought'; who: number; stall: number; item: string; qty: number; coin: number }
  /** Buy orders (C2d): a Traveler order filled, a player order posted, bought into, cancelled, collected. */
  | { type: 'orderFilled'; who: number; item: string; qty: number; coin: number; slot: number }
  | { type: 'orderPosted'; id: number; item: string; qty: number; price: number }
  | { type: 'orderBought'; id: number; item: string; qty: number; coin: number }
  | { type: 'orderCancelled'; id: number }
  | { type: 'orderCollected'; id: number }
  /** The player's shop (M6-11): a sale, a done command (license, rent, stock, ...), a refusal. */
  | {
      type: 'shopSold';
      venue: 'stall' | 'counter';
      item: string;
      qty: number;
      coin: number;
      slot: number;
    }
  | { type: 'shopDone'; op: string; item?: string; qty?: number }
  | { type: 'stallDenied'; reason: string }
  /** Friendship (POW-M6-09): a gift was taken, hearts rose, an unlock fired, a help was given. */
  | {
      type: 'giftGiven';
      who: number;
      npc: string;
      item: string;
      kind: 'loved' | 'liked' | 'neutral' | 'disliked';
    }
  | { type: 'heartsUp'; who: number; npc: string; hearts: number }
  | { type: 'friendUnlock'; who: number; npc: string; at: number }
  | { type: 'friendDenied'; who: number; npc: string; reason: string }
  /** A trainer's lesson was paid for and given (POW-M8-30). */
  /** A recipe bought from the person who sells it (POW-M9-23). */
  | { type: 'recipeBought'; who: number; npc: string; recipe: string; price: number }
  | { type: 'lessonTaken'; who: number; npc: string; skill: string; price: number }
  | { type: 'helpGiven'; who: number; npc: string }
  | { type: 'partnerChanged'; who: number; npc: string; partner: boolean }
  | { type: 'partnerRoutine'; npc: string; days: number }
  /** The homestead (M6-08): the deed was given, a structure built or raised, or a build was refused (`why` is a string key). */
  | { type: 'deedGiven'; who: number }
  | { type: 'homeBuilt'; who: number; id: number; kind: string; tier: number }
  | { type: 'homeDenied'; who: number; why: string }
  /** An outpost was claimed, and its chunk cleared; or given up (POW-M11-06B). */
  | { type: 'outpostClaimed'; who: number; outpost: string; cx: number; cy: number }
  | { type: 'outpostLeft'; who: number; outpost: string }
  /** A caravan came to the end of its road, and what it sold there (POW-M11-09); or could not be sent. */
  | { type: 'caravanIn'; who: number; routine: number; to: string; coin: number }
  | { type: 'caravanDenied'; who: number; why: string }
  /** The fair (M6-10): welcomed, entered, placed, a ribbon, bought, refused, the race, the bracket, the fair over. */
  | { type: 'fairAttended'; who: number }
  | { type: 'fairEntered'; who: number; contest: string }
  | {
      type: 'fairPlaced';
      who: number;
      contest: string;
      place: number;
      tokens: number;
      score: number;
    }
  | { type: 'fairRibbon'; who: number; contest: string }
  | { type: 'fairBought'; who: number; good: string }
  | { type: 'fairDenied'; who: number; why: string }
  | { type: 'fairRace'; who: number; step: 'go' | 'corner' | 'done' | 'dropped'; n: number }
  | { type: 'fairBout'; who: number; n: number; result: string }
  | { type: 'fairOver'; who: number }
  /** Performance (M6-10): a song began, was played through (percent on the beat), or fell apart. */
  | { type: 'songStarted'; who: number; song: string }
  | { type: 'songPlayed'; who: number; song: string; pct: number; tip: number }
  | { type: 'songFailed'; who: number; song: string; pct: number }
  | { type: 'songEffect'; who: number; song: string; effect: string }
  | { type: 'songDenied'; who: number; why: string }
  /** Taming (M6-06). A try began, was refused (`why` is a string key), landed, or got away. */
  | { type: 'tameStarted'; who: number; id: number; kind: string }
  | { type: 'tameDenied'; who: number; kind: string; why: string }
  | { type: 'tameFed'; who: number; id: number; kind: string; fed: number; need: number }
  | { type: 'tameFailed'; who: number; id: number; kind: string; fled: boolean }
  | { type: 'tamed'; who: number; kind: string; companion: number }
  | { type: 'companionOut'; who: number; companion: number; out: boolean }
  | { type: 'companionBond'; who: number; companion: number; hearts: number }
  | { type: 'companionDown'; id: number; companion: number }
  | { type: 'companionUp'; id: number; companion: number }
  | { type: 'mounted'; who: number; companion: number; on: boolean }
  | { type: 'sniffed'; who: number; companion: number; x: number; y: number; what: string }
  | { type: 'stallOpened'; id: number; who: number; stall: number }
  /** The Pit (M5-30): a bout between Travelers, a cheer, the "Next" board, the player's honor. */
  | { type: 'pitBoutStarted'; a: number; b: number }
  | { type: 'pitBoutEnded'; winner: number; loser: number; called: boolean }
  | { type: 'pitCheer'; slot: number; for: number }
  | { type: 'pitBoardOpened'; id: number; who: number }
  | { type: 'pitHonor'; tier: number }
  /** Farming (M6-02): a plot was worked, harvested, refused; the lease; the can; a giant. */
  | {
      type: 'farmed';
      who: number;
      plot: number;
      op: 'till' | 'plant' | 'water' | 'fertilize';
      crop?: string;
    }
  | {
      type: 'harvested';
      who: number;
      plot: number;
      crop: string;
      item: string;
      qty: number;
      quality: number;
      tier: number;
      /** In-game days of growth it took. */
      days?: number;
      giant?: true;
    }
  | { type: 'farmRefused'; who: number; plot: number; why: string }
  | { type: 'plotOpened'; who: number; plot: number }
  | { type: 'seedLearned'; who: number; crop: string }
  | { type: 'leased'; who: number; plots: number; weeks: number; coin: number }
  | { type: 'canFilled'; who: number }
  | { type: 'giantGrew'; who: number; crop: string; square: number }
  /** Cooking (M6-04): flour milled, a camp meal shared out, a dish given to a Traveler. */
  | { type: 'milled'; who: number }
  | { type: 'campMeal'; who: number; item: string; slots: number[] }
  | { type: 'foodShared'; who: number; slot: number; item: string }
  /** Husbandry (M6-03): a pen was worked, opened, refused; an animal bought; goods collected; the lease. */
  | {
      type: 'tended';
      who: number;
      pen: number;
      op: 'feed' | 'water' | 'clean' | 'collect' | 'pet' | 'brush';
      kind: string;
      slot: number;
    }
  | { type: 'penOpened'; who: number; pen: number }
  | { type: 'penRefused'; who: number; pen: number; why: string }
  | { type: 'animalBought'; who: number; pen: number; kind: string }
  | { type: 'animalNamed'; who: number; pen: number; slot: number }
  | { type: 'goodsCollected'; who: number; pen: number; kind: string; qty: number; hearts: number }
  | { type: 'pensLeased'; who: number; pens: number; weeks: number; coin: number }
  /** The party finder in the square was used (M5-07). */
  | { type: 'partyBoardOpened'; id: number; who: number }
  /** A letter arrived, or a letter's gift was claimed (M5-12). */
  | { type: 'mailArrived'; slot: number }
  | { type: 'mailClaimed'; id: number; who: number }
  /** A stack of crates slid aside for good (M5-29). */
  | { type: 'slideOpened'; id: number; who: number }
  | { type: 'tabletRead'; id: number; who: number }
  /** A piece of old writing was looked at, and kept for the first time (POW-M10-02). */
  | { type: 'loreRead'; id: number; who: number; piece: string }
  | { type: 'loreFound'; who: number; piece: string }
  /** Something that only has words to it was looked at (POW-M10-07). */
  | { type: 'lookedAt'; id: number; who: number; look: string }
  | { type: 'keeperAnswered'; who: number; answer: 'keep' | 'rest' }
  /** A shape was put on, or with null taken off; `lost` says why, if it was not asked for (POW-M10-09). */
  | {
      type: 'formChanged';
      who: number;
      form: import('../../content/forms').FormId | null;
      lost: 'day' | 'water' | 'down' | null;
    }
  /** A press that the shape, or the place, does not allow. */
  | { type: 'formRefused'; who: number; why: 'trade' | 'hands' | 'answer' | 'here' | 'soon' }
  /** One of the eight doors is no longer shut (POW-M10-05). A sound, and no word of it. */
  | { type: 'loreOpened'; who: number; place: number }
  | { type: 'storageOpened'; id: number; who: number }
  | { type: 'boardOpened'; id: number; who: number; board: string }
  | { type: 'storageMoved'; who: number; item: string; qty: number; dir: 'in' | 'out' }
  /** A Tactics set saved, or refused whole with why (POW-M7-05). */
  | { type: 'tacticsSaved'; who: number; rules: number }
  | { type: 'tacticsRefused'; who: number; why: string }
  /** Patrol (POW-M7-06): started in a zone, refused with the first requirement missing, or stopped. */
  | { type: 'patrolStarted'; who: number; zone: string }
  | { type: 'patrolRefused'; who: number; why: string; creature?: string }
  | { type: 'patrolStopped'; who: number; why: string }
  | { type: 'waystoneSet'; id: number; who: number }
  /** The avatar uncovered `blocks` blocks of the map for the first time (M4-06). */
  | { type: 'revealed'; who: number; blocks: number }
  /** An item left the bag onto the ground at `x`, `y` (px). `pickup` is the entity it became (M4-20). */
  /** A thief took an item from a bag (m6), or it came back. */
  | { type: 'itemStolen'; who: number; creature: number; item: string }
  | { type: 'itemReturned'; who: number; item: string; how: 'fell' | 'bag' | 'dropped' }
  | { type: 'itemDropped'; who: number; item: string; qty: number; pickup: number }
  /** An item came into the bag from the world, from any source but the Singulars' own gifts (M4-20). */
  | { type: 'itemGained'; who: number; item: string; qty: number }
  /** The avatar bedded down outdoors. `wake` is the wake point it was at, or null. */
  | { type: 'sleptOutdoors'; who: number; wake: string | null }
  /** The avatar used a world fixture of a kind that only records the use (a mound of earth). */
  | { type: 'fixtureUsed'; id: number; who: number; kind: string }
  /** A dialogue set a flag. */
  | { type: 'flagSet'; who: number; flag: string }
  /** A Singular fired (`step` 0) or finished a step. Shown as a banner, never named before. */
  | { type: 'singularStep'; who: number; id: string; step: number }
  | { type: 'singularDone'; who: number; id: string }
  /** The avatar finished a Singular. M5 reads this to tell the world. */
  | { type: 'worldFirst'; who: number; id: string }
  /** A Waystone was touched for the first time (M4-07). */
  | { type: 'waystoneAttuned'; who: number; region: string; stone: string }
  /** A broken Waystone was touched: `missing` is what it still asks for, or nothing, and it is mended. */
  | {
      type: 'stoneMend';
      who: number;
      id: number;
      stone: string;
      missing: readonly { item: string; qty: number }[];
    }
  /** How hard the land is here, and how hard a land what they wear is good for (POW-M11-03). */
  | { type: 'landTold'; who: number; tier: number; gear: number }
  /** A place out there was found for the first time, by its id (POW-M11-04). */
  | { type: 'farFound'; who: number; place: string }
  /** The great foes (POW-M11-08): a mended Waystone hears one, one takes what it is given, one is settled,
   * and one that was settled without a fight has gone. */
  | { type: 'foeHeard'; who: number; land: FarLand; dir: number; steps: number }
  | { type: 'foeTook'; who: number; land: FarLand; left: number }
  | { type: 'foeSettled'; who: number; land: FarLand; how: 'fight' | 'past'; first: boolean }
  | { type: 'foeGone'; id: number }
  /** The avatar travelled between Waystones. */
  | { type: 'traveled'; who: number; region: string; from: string | null; to: string }
  /** A crossing into another region was touched, or a trip to a stone there begun (POW-M8-10 part A). */
  | {
      type: 'regionCross';
      who: number;
      region: string;
      x: number;
      y: number;
      /** A boat that crosses too, and the dock or landing it lies at on the far side. */
      boat?: { tier: import('../../content/balance/boats').BoatTierId; berth: string };
    }
  /** A rumor was told to the avatar (M4-06). */
  | { type: 'rumorHeard'; who: number; rumor: string }
  /** The avatar took a portal. Render fades and snaps the camera. */
  | { type: 'talkStarted'; who: number; npc: string }
  | { type: 'requestStarted'; who: number; request: string }
  | { type: 'shortcutOpened'; id: number }
  | {
      type: 'techniqueLearned';
      who: number;
      technique: string;
      via: 'insight' | 'manual' | 'taught' | 'request';
    }
  /** A skill's first XP, a manual or a lesson woke it (M4-15). */
  | { type: 'skillAwakened'; id: number; skill: string }
  /** A bag item was used and the Bag grew to `slots`. */
  | { type: 'bagGrew'; who: number; item: string; slots: number }
  /** A bag item was used but the Bag is already that big, so it was kept. */
  | { type: 'bagBigEnough'; who: number; item: string }
  /** A manual was read and used up. */
  /** The avatar stopped at a camp, outdoors. One notice. */
  | { type: 'campSettled'; who: number }
  /** A camp has paid all it will today. One notice. */
  | { type: 'campSpent'; who: number }
  | { type: 'manualRead'; who: number; item: string; technique: string }
  /**
   * A manual was read whose technique is already known, by a reader whose skill has nothing more
   * to learn (at its highest points), so it was kept.
   */
  | { type: 'manualKnown'; who: number; item: string; technique: string; skill: string }
  /** A manual was read whose technique is already known: used up, and paid its skill XP (POW-M8-11). */
  | {
      type: 'manualStudied';
      who: number;
      item: string;
      technique: string;
      skill: string;
      xp: number;
    }
  | { type: 'requestProgress'; who: number; request: string; progress: number }
  /** One way of a request moved on to its next step. */
  | { type: 'requestStep'; who: number; request: string; solution: string }
  | { type: 'requestReady'; who: number; request: string }
  | { type: 'requestDropped'; who: number; request: string }
  | { type: 'requestCompleted'; who: number; request: string }
  | { type: 'shopOpened'; who: number; shop: string }
  | { type: 'bought'; who: number; item: string; qty: number; coin: number }
  /** `fresh` is how many of `qty` were not bought back from a shop before. Absent means all of them. */
  | {
      type: 'sold';
      who: number;
      item: string;
      qty: number;
      coin: number;
      haggled: boolean;
      fresh?: number;
    }
  | {
      type: 'shopDenied';
      who: number;
      reason: 'coin' | 'bag' | 'stock' | 'worthless' | 'range' | 'purse' | 'locked' | 'nothing';
    }
  | { type: 'boughtBack'; who: number; item: string; qty: number; coin: number }
  | { type: 'mended'; who: number; item: string; coin: number }
  /** One exchange of a haggle. `result` is the shopkeeper's answer; `price` is the sum that stands. */
  | {
      type: 'haggleStep';
      who: number;
      shop: string;
      item: string;
      price: number;
      round: number;
      result: 'open' | 'accept' | 'counter' | 'refuse';
    }
  | {
      type: 'haggleEnded';
      who: number;
      shop: string;
      item: string;
      price: number;
      won: boolean;
      /** The shopkeeper ended it: the price stands and the lot's items are closed until dawn. */
      refused: boolean;
      /** Units and different items in the lot. */
      units: number;
      kinds: number;
    }
  /** A haggle closed at a better price than the opening one. Pays Bartering XP. */
  | { type: 'haggleWon'; who: number; shop: string; item: string; price: number }
  | { type: 'hintShown'; who: number; hint: string }
  | { type: 'hintEnded'; who: number; hint: string; how: 'done' | 'expired' }
  | { type: 'roomChanged'; who: number; from: string; to: string }
  // ---- Travelers (M5-03). `slot` is the Traveler's slot, 0 to 239. ----
  /** A Traveler came online at `place` (an index into the places list). */
  | { type: 'travelerLoggedIn'; slot: number; place: number }
  | { type: 'travelerLoggedOut'; slot: number; place: number }
  /** A Traveler finished a trip and stands at `place`. */
  | { type: 'travelerArrived'; slot: number; place: number }
  /** A drop at a low chance (or a rare find): chat may talk about it. */
  | {
      type: 'travelerLooted';
      slot: number;
      item: string;
      qty: number;
      creature: string;
      chance: number;
    }
  /** A skill crossed a rank: `points` is the new total. */
  | { type: 'travelerRankUp'; slot: number; skill: string; points: number }
  | { type: 'travelerDied'; slot: number; creature: string; place: number }
  | { type: 'travelerCrafted'; slot: number; item: string; qty: number; recipe: string }
  | { type: 'travelerSold'; slot: number; item: string; qty: number; price: number }
  /** A login catch-up finished. `away` is at most six things that changed (rank-ups, big purses). */
  | { type: 'travelersAway'; away: TravelerAway[] }
  /** The player used the context button on a promoted Traveler: the UI opens its profile card. */
  | { type: 'travelerInspect'; slot: number }
  // ---- Rankings (M5-09). ----
  /** The player newly passed a Traveler in the top of a board. `rank` is where the player now stands. */
  | { type: 'playerPassed'; board: string; slot: number; rank: number }
  // ---- Chat (M5-05). ----
  /** The fact a chat line came from, sent just before the line: an event of this tick or a state. */
  | { type: 'chatSource'; id: string; fact: string }
  /** A Traveler said something. `source` is the id of the `chatSource` or event it came from. */
  | {
      type: 'travelerSpoke';
      channel: 'world' | 'local' | 'whisper' | 'party' | 'guild';
      slot: number;
      text: string;
      glyphs: string[];
      source: string;
      template: string;
      reply: boolean;
      /** The slot values the line was filled with, for the dev chat view and the tests. */
      slots: Record<string, string>;
      /** Reply chips the player may answer with (M5-06): 2 to 4, or none for a line nobody answers. */
      chips: { id: string; text: string }[];
      /** The line is for the player: a whisper, one that names them, or one they can answer. Absent when not. */
      toYou?: true;
      /** The chips carry a talk on: they do not ask for an answer, so the lane shows no button. */
      follow?: true;
    }
  /** The player spoke to a Traveler who could not hear: gone, out of earshot or asleep. */
  | {
      type: 'chatMissed';
      slot: number;
      channel: 'local' | 'whisper';
      why: 'offline' | 'far' | 'asleep';
    }
  /** Parties (M5-07). A Traveler joined, answered the player's listing, or left; notice, downs and loot. */
  | { type: 'partyJoined'; slot: number; activity: string }
  | { type: 'partyAnswered'; slot: number; activity: string }
  | { type: 'partyLeft'; slot: number; why: 'session' | 'player' | 'full' }
  | { type: 'partyPosted'; activity: string }
  | { type: 'partyWarned'; slot: number }
  | { type: 'partyBrb'; slot: number }
  | { type: 'partyDowned'; slot: number }
  | { type: 'partyRevived'; slot: number }
  | { type: 'partyWipe' }
  | { type: 'partyFightOver' }
  /** A creature brought down with a party at the player's side: by them or by one of the party. */
  | { type: 'ledKill'; who: number; kind: string; tier: number }
  /** A party fight is over and won: how many foes, how many of the party, and how many of them fell. */
  | { type: 'ledFight'; who: number; foes: number; members: number; downed: number }
  | {
      type: 'partyLootRoll';
      item: string;
      qty: number;
      rolls: { slot: number; need: boolean; roll: number }[];
      winner: number;
      rare: boolean;
    }
  /** The player said something with a chip (M5-06). `slot` is who they said it to. */
  | { type: 'playerSpoke'; channel: 'local' | 'whisper'; slot: number; text: string }
  /** A friendship changed (M5-06): a request was sent or declined, a friend added or removed. */
  | {
      type: 'friendChanged';
      slot: number;
      change: 'requested' | 'added' | 'declined' | 'removed';
    };

/** One thing the Travelers did while the player was away. */
export type TravelerAway =
  | { kind: 'rankUp'; slot: number; skill: string; rank: number }
  | { kind: 'coin'; slot: number; gain: number };

/** Transient queue. Cleared at the start of every tick. Not saved or hashed. */
export interface EventQueue {
  list: SimEvent[];
}

/** Creates an empty queue. */
export function createEventQueue(): EventQueue {
  return { list: [] };
}

/** Appends an event. */
export function emit(q: EventQueue, e: SimEvent): void {
  q.list.push(e);
}

/** Empties the queue. */
export function clearEvents(q: EventQueue): void {
  q.list.length = 0;
}
