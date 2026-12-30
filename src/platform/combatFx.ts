import { ATTACKS } from '../content/combat/attacks';
import type { SimEvent } from '../sim/kernel/events';

/** The warning sound at the start of each creature attack, which is the start of its telegraph. */
const CREATURE_ATTACK_SFX: Readonly<Record<string, string>> = {
  'attack.creature_swipe': 'sfx.creature_growl',
  'attack.boar_gore': 'sfx.creature_growl',
  'attack.boar_charge': 'sfx.charge',
  'attack.boss_gore': 'sfx.creature_growl',
  'attack.boss_charge': 'sfx.charge',
  'attack.boss_slam': 'sfx.slam',
  'attack.spitbloom_seed': 'sfx.creature_growl',
  'attack.hawk_dive': 'sfx.charge',
  'attack.ram_butt': 'sfx.creature_growl',
  'attack.rock_slam': 'sfx.slam',
  'attack.wisp_spark': 'sfx.spit',
  ...Object.fromEntries(
    [
      'nip',
      'peck',
      'sting',
      'bite',
      'pinch',
      'bone_slash',
      'straw_flail',
      'mole_claw',
      'thorn_jab',
      'leech_latch',
    ].map((n) => [`attack.${n}`, 'sfx.creature_growl']),
  ),
};

/**
 * The warning sound of an attack. One not named above is told apart by what it does, so a new
 * creature is never silent before it strikes: a rush, a slam, or a growl.
 */
function attackSfx(attack: string): string | null {
  const named = CREATURE_ATTACK_SFX[attack];
  if (named) return named;
  const def = ATTACKS[attack];
  if (def?.family !== 'creature') return null;
  if (def.dash) return 'sfx.charge';
  return def.shape.kind === 'circle' ? 'sfx.slam' : 'sfx.creature_growl';
}

/** What the Undercroft's own happenings sound like, where it isn't the plain chime. */
const UNDER_SFX: Readonly<Record<string, string>> = {
  snuffed: 'sfx.error',
  slipped: 'sfx.error',
  hauled: 'sfx.slam',
  stirs: 'sfx.slam',
  caught: 'sfx.slam',
  swung: 'sfx.sail',
  flung: 'sfx.slam',
  stone: 'sfx.rail_tick',
  stonesBack: 'sfx.rail_brake',
  panLess: 'sfx.rail_tick',
  panMore: 'sfx.rail_tick',
  draft: 'sfx.sail',
  through: 'sfx.slam',
  wrongDoor: 'sfx.ui_tap',
  onlyDoor: 'sfx.ui_tap',
  wickStays: 'sfx.error',
  wickTurn: 'sfx.error',
  wickOut: 'sfx.ui_tap',
  awake: 'sfx.error',
  north: 'sfx.rail_lever',
};

/** Which sound effect an event makes, or null for silence. Ids are in content/audio/sfx. */
export function sfxFor(
  e: SimEvent,
  playerId: number,
  /** The creature behind an entity id, so each kind has its own voice (M4-05). */
  voiceOf?: (id: number) => { notice: string; die: string } | undefined,
): string | null {
  switch (e.type) {
    case 'attackStarted':
      return attackSfx(e.attack);
    case 'noticed':
      return voiceOf?.(e.id)?.notice ?? 'sfx.creature_notice';
    case 'creatureWarn':
    // A Loud one calls the rest (POW-M11-03).
    case 'creatureCalls':
      return 'sfx.creature_warn';
    case 'projectileLaunched':
      return e.owner === playerId ? null : 'sfx.spit';
    case 'damageDealt':
      return e.heavy || e.crit || e.bonus ? 'sfx.hit_heavy' : 'sfx.hit_light';
    case 'gatherSwing':
    case 'gatherResolved':
      return e.id === playerId && e.sweet ? 'sfx.hit_light' : null;
    // The step's own sounds (POW-M9-12): a pump of the bellows, and each stroke by how it went.
    case 'craftTap':
      return e.id === playerId && e.step === 'bellows' ? 'sfx.oar' : null;
    case 'craftMark':
      if (e.id !== playerId) return null;
      if (e.step === 'quench') return e.how === 2 ? 'sfx.chime' : 'sfx.splash';
      if (e.how === 0) return 'sfx.step';
      return e.step === 'strike'
        ? e.how === 2
          ? 'sfx.hit_heavy'
          : 'sfx.hit_light'
        : e.how === 2
          ? 'sfx.pickup'
          : 'sfx.hit_light';
    case 'perfectDodge':
    case 'parried':
      return 'sfx.chime';
    // The third technique band (POW-M8-09 part B).
    case 'caught':
    case 'fireFieldSet':
    case 'bombBroke':
    case 'magicBurst':
    case 'turned':
      return 'sfx.slam';
    case 'formChanged':
      return e.who === playerId ? 'sfx.shift' : null;
    case 'loreOpened':
      // A door, a long way off (POW-M10-05).
      return e.who === playerId ? 'sfx.door_far' : null;
    case 'loreFound':
      return e.who === playerId ? 'sfx.chime' : null;
    case 'mastery':
      return e.what === 'star' || e.what === 'stone' ? 'sfx.slam' : 'sfx.chime';
    case 'secondBreath':
      return 'sfx.chime';
    case 'absorbed':
      return 'sfx.hit_heavy';
    case 'reflected':
    case 'cleansed':
      return 'sfx.chime';
    case 'vaulted':
      return e.who === playerId ? 'sfx.charge' : null;
    case 'pickpocketed':
    case 'rallyTipped':
      return e.who === playerId ? 'sfx.pickup' : null;
    case 'dodgeStarted':
      return 'sfx.step';
    case 'swimSplash':
    case 'dive':
    case 'poolCleared':
    case 'badWater':
      return e.who === playerId ? 'sfx.splash' : null;
    case 'ripple':
    case 'stilts':
      return e.who === playerId ? 'sfx.step' : null;
    // Frostspine (POW-M9-04).
    case 'slipped':
      return e.who === playerId ? 'sfx.slam' : null;
    case 'handWarmer':
      return e.who === playerId ? (e.ok ? 'sfx.pickup' : 'sfx.error') : null;
    case 'sled':
      if (e.who !== playerId) return null;
      return e.step === 'spill' ? 'sfx.hit_heavy' : e.step === 'on' ? 'sfx.sail' : 'sfx.step';
    case 'sledRun':
      return e.who === playerId ? 'sfx.chime' : null;
    // The Glass Desert (POW-M9-06).
    case 'well':
      return e.who === playerId ? 'sfx.splash' : null;
    case 'waterSkin':
      return e.who === playerId ? (e.ok ? 'sfx.splash' : 'sfx.error') : null;
    case 'wayShut':
      return e.who === playerId ? 'sfx.error' : null;
    case 'campMoved':
      return e.who === playerId ? 'sfx.chime' : null;
    case 'stormWarning':
      return 'sfx.sail';
    // The Crown (POW-M9-08).
    case 'stoneRide':
      return e.who === playerId ? 'sfx.step' : null;
    case 'stoneCalled':
      return e.who === playerId ? (e.ok ? 'sfx.chime' : 'sfx.error') : null;
    case 'tumbled':
      return e.who === playerId ? 'sfx.sail' : null;
    case 'boltComing':
      return e.drawn ? null : 'sfx.charge';
    case 'boltStruck':
      return 'sfx.slam';
    case 'ironDoor':
      return e.who === playerId ? 'sfx.hit_heavy' : null;
    case 'offering':
      return e.who !== playerId ? null : e.missing.length > 0 ? 'sfx.error' : 'sfx.chime';
    case 'charmBell':
    case 'blizzardBell':
      return 'sfx.chime';
    // Its dungeons (POW-M9-05).
    case 'slid':
      return e.who === playerId ? 'sfx.sail' : null;
    case 'dug':
      return e.who === playerId ? 'sfx.step' : null;
    case 'roofFell':
    case 'bossCrash':
    case 'sandFall':
    case 'turnedBack':
      return 'sfx.slam';
    case 'flame':
      return e.who !== playerId ? null : e.step === 'out' ? 'sfx.splash' : 'sfx.chime';
    case 'shattered':
      return e.step === 'melted' ? 'sfx.chime' : 'sfx.slam';
    // The Glass Desert's (POW-M9-07).
    case 'slotUsed':
      return e.who === playerId ? 'sfx.pickup' : null;
    case 'handsWet':
      return e.who === playerId ? 'sfx.splash' : null;
    case 'wokeRoom':
      return e.who === playerId ? 'sfx.error' : null;
    case 'decree':
      return e.step === 'broken' ? 'sfx.error' : 'sfx.chime';
    case 'basking':
      return e.step === 'up' ? 'sfx.slam' : 'sfx.chime';
    case 'bossDrag':
      return 'sfx.slam';
    // The Crown's (POW-M9-08).
    case 'dialTurned':
      return e.who === playerId ? 'sfx.rail_lever' : null;
    case 'stepGone':
      return e.who === playerId ? 'sfx.hit_heavy' : null;
    case 'evening':
      return e.who === playerId ? 'sfx.chime' : null;
    case 'channel':
      return e.step === 'stopped' || e.step === 'last' ? 'sfx.slam' : 'sfx.chime';
    case 'drill':
      return e.step === 'taken' ? 'sfx.error' : 'sfx.slam';
    case 'relieve':
      return e.who !== playerId
        ? null
        : e.step === 'kept' || e.step === 'begun' || e.step === 'skill'
          ? 'sfx.chime'
          : 'sfx.error';
    // The Undercroft's (POW-M9-09).
    case 'under':
      if (e.who !== playerId) return null;
      return UNDER_SFX[e.step] ?? 'sfx.chime';
    case 'doused':
      return 'sfx.splash';
    case 'nightWatch':
      return e.who !== playerId
        ? null
        : e.step === 'begun' || e.step === 'kept'
          ? 'sfx.chime'
          : 'sfx.error';
    case 'mark':
      return e.who !== playerId ? null : e.step === 'bit' ? 'sfx.hit_heavy' : 'sfx.chime';
    case 'brewCloud':
      return 'sfx.splash';
    case 'bossDrank':
      return 'sfx.slam';
    case 'followed':
      return e.who === playerId ? 'sfx.chime' : null;
    case 'boatStroke':
      return e.who === playerId ? 'sfx.oar' : null;
    case 'boatBoarded':
    case 'boatLeft':
      return e.who === playerId ? 'sfx.sail' : null;
    case 'hullHit':
    case 'boatWrecked':
      return e.who === playerId ? 'sfx.hit_heavy' : null;
    case 'boatBuilt':
    case 'boatRepaired':
      return e.who === playerId ? 'sfx.hit_light' : null;
    case 'denied':
      return e.id === playerId ? 'sfx.error' : null;
    case 'echoRecovered':
      return 'sfx.pickup';
    case 'died':
      return e.team === 1 ? (voiceOf?.(e.id)?.die ?? 'sfx.creature_die') : 'sfx.hit_heavy';
    case 'staggerBreak':
      return 'sfx.ui_open';
    case 'blocked':
      return e.who === playerId ? 'sfx.hit_light' : null;
    case 'guardBroken':
      return e.who === playerId ? 'sfx.hit_heavy' : null;
    case 'liftCalled':
    case 'liftHere':
      return e.who === playerId ? 'sfx.ui_open' : null;
    case 'railTick':
      return e.who === playerId ? 'sfx.rail_tick' : null;
    case 'railBrake':
      return e.who === playerId ? 'sfx.rail_brake' : null;
    case 'railLever':
      return e.who === playerId ? 'sfx.rail_lever' : null;
    case 'railBoarded':
    case 'railStarted':
    case 'railLeft':
    case 'railStopped':
    case 'railArrived':
      return e.who === playerId ? 'sfx.step' : null;
    case 'liftStarted':
    case 'liftArrived':
      return e.who === playerId ? 'sfx.slam' : null;
    case 'doorOpened':
    case 'gateOpened':
      return 'sfx.slam';
    case 'doorLocked':
      return 'sfx.error';
    case 'chestOpened':
      return 'sfx.pickup';
    case 'wallBroken':
      return 'sfx.slam';
    case 'blockPushed':
      return 'sfx.step';
    // The working parts of a puzzle answer the hand: a plate sinks, a wheel or mirror turns.
    case 'plateChanged':
      return e.pressed ? 'sfx.step' : null;
    case 'switchChanged':
      return 'sfx.rail_lever';
    case 'roomReset':
      return e.count > 0 ? 'sfx.slam' : 'sfx.ui_open';
    case 'waystoneSet':
    case 'traveled':
      return 'sfx.chime';
    case 'pathEarned':
      return e.who === playerId ? 'sfx.chime' : null;
    default:
      return null;
  }
}

/** Vibration pattern (ms) for an event, or null. Only things the player feels in their hands. */
export function hapticFor(e: SimEvent, playerId: number): number | number[] | null {
  switch (e.type) {
    case 'damageDealt':
      return e.dst === playerId ? 25 : e.heavy || e.crit ? 14 : 8;
    case 'perfectDodge':
      return [10, 30, 10];
    case 'parried':
      return e.who === playerId ? [10, 30, 20] : null;
    case 'blocked':
      return e.who === playerId ? 12 : null;
    case 'guardBroken':
      return e.who === playerId ? 40 : null;
    default:
      return null;
  }
}

/** Vibrates if the device and the setting allow it. Safe to call anywhere. */
export function vibrate(pattern: number | number[], enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function')
    return;
  navigator.vibrate(pattern);
}
