import { TECHNIQUE_BALANCE as TB } from '../balance/techniques';
import type { StatusId } from './statuses';

/** Attack and technique data. Hitboxes are shapes in the attacker's aim frame, active on listed ticks. */

/** A hit region. Measured from the attacker's feet, along the aim vector. All px. */
export type HitShape =
  /** Wedge: reach in px and a half angle given as cos * 256 (128 is 60 degrees). */
  | { kind: 'arc'; reach: number; cos256: number }
  /** Corridor: how far ahead it reaches and how wide it is each side of the aim line. */
  | { kind: 'line'; reach: number; halfWidth: number }
  /** Everything within `radius` of the attacker. Used for slams, with a ground marker. */
  | { kind: 'circle'; radius: number };

export type Family =
  'blades' | 'heavy' | 'polearms' | 'archery' | 'unarmed' | 'creature' | 'magic' | 'shield';

/** One attack. `windup` is the telegraph: the hit shape is dangerous only during `active`. */
export interface AttackDef {
  id: string;
  family: Family;
  windup: number;
  active: number;
  recover: number;
  /** Damage multiplier, percent of weapon power. */
  mult: number;
  /** Stagger bar points added on hit. */
  stagger: number;
  /** Knockback distance, px. */
  knock: number;
  shape: HitShape;
  /** Pierces: the hit shape can reach more than one target. Otherwise the first in line only. */
  pierce?: boolean;
  /** Dash during the active frames, px along aim. For lunges and charges. */
  dash?: number;
  /** A melee attack that carries an element (ember, tide, gale, stone, mending, hexing). */
  element?: string;
  /** A hit applies its element's paired status (`ELEMENT_STATUS`). Set per technique by data. */
  applies?: boolean;
  /** Launches a projectile when the active frames begin (spells, spat seeds). */
  projectile?: { speed: number; ttl: number; element: string };
  /** The active frames hold this many separate hits, evenly spaced (Crosscut, Flurry). */
  hits?: number;
  /** The last of several hits counts the target as staggered (Crosscut). */
  lastHitStaggers?: true;
  /** A volley of projectiles in a fan: how many, and the angle between them in degrees (Scatter). */
  volley?: { arrows: number; spreadDeg: number };
  /** Targets are drawn in toward the caster instead of pushed (Undertow). `knock` is how far. */
  pull?: true;
  /** Percent of the damage dealt that heals the caster (Drain). */
  drain?: number;
  /** Every hit is a critical hit (Ambush). */
  crit?: true;
  /** Heavy hits add to hit pause. */
  heavy?: boolean;
  /**
   * Statuses a landed hit puts on the target (POW-M8-09B), for `ticks` (the status's own length
   * when absent). `staggeredPct` lengthens it on a target that was Staggered (Rend).
   */
  inflict?: readonly { status: StatusId; ticks?: number; staggeredPct?: number }[];
  /** With `pull`: only units no wider or taller than this many px are drawn in (Cyclone). */
  pullMaxBodyPx?: number;
}

export const ATTACKS: Readonly<Record<string, AttackDef>> = {
  'attack.sword_slash': {
    id: 'attack.sword_slash',
    family: 'blades',
    windup: 4,
    active: 2,
    recover: 4,
    mult: 100,
    stagger: 8,
    knock: 6,
    shape: { kind: 'arc', reach: 24, cos256: 100 },
  },
  'attack.sword_combo_1': {
    id: 'attack.sword_combo_1',
    family: 'blades',
    windup: 3,
    active: 2,
    recover: 5,
    mult: 100,
    stagger: 8,
    knock: 5,
    shape: { kind: 'arc', reach: 24, cos256: 100 },
  },
  'attack.sword_combo_2': {
    id: 'attack.sword_combo_2',
    family: 'blades',
    windup: 3,
    active: 2,
    recover: 5,
    mult: 100,
    stagger: 8,
    knock: 5,
    shape: { kind: 'arc', reach: 24, cos256: 100 },
  },
  'attack.sword_combo_3': {
    id: 'attack.sword_combo_3',
    family: 'blades',
    windup: 4,
    active: 3,
    recover: 7,
    mult: 160,
    stagger: 16,
    knock: 12,
    shape: { kind: 'arc', reach: 26, cos256: 90 },
    heavy: true,
  },
  'attack.spear_thrust': {
    id: 'attack.spear_thrust',
    family: 'polearms',
    windup: 6,
    active: 2,
    recover: 6,
    mult: 150,
    stagger: 6,
    knock: 10,
    shape: { kind: 'line', reach: 40, halfWidth: 7 },
    pierce: true,
  },
  'attack.spear_combo_1': {
    id: 'attack.spear_combo_1',
    family: 'polearms',
    windup: 5,
    active: 2,
    recover: 6,
    mult: 135,
    stagger: 6,
    knock: 8,
    shape: { kind: 'line', reach: 40, halfWidth: 7 },
    pierce: true,
  },
  'attack.spear_combo_2': {
    id: 'attack.spear_combo_2',
    family: 'polearms',
    windup: 5,
    active: 2,
    recover: 6,
    mult: 135,
    stagger: 6,
    knock: 8,
    shape: { kind: 'line', reach: 40, halfWidth: 7 },
    pierce: true,
  },
  'attack.spear_combo_3': {
    id: 'attack.spear_combo_3',
    family: 'polearms',
    windup: 7,
    active: 3,
    recover: 8,
    mult: 225,
    stagger: 10,
    knock: 16,
    shape: { kind: 'line', reach: 44, halfWidth: 8 },
    pierce: true,
    heavy: true,
  },
  /** Heavy Arms: slow and wide. The arc reaches well past the sides, the stagger is large. */
  'attack.maul_swing': {
    id: 'attack.maul_swing',
    family: 'heavy',
    windup: 10,
    active: 3,
    recover: 9,
    mult: 170,
    stagger: 14,
    knock: 10,
    shape: { kind: 'arc', reach: 26, cos256: 40 },
    heavy: true,
  },
  'attack.maul_combo_1': {
    id: 'attack.maul_combo_1',
    family: 'heavy',
    windup: 8,
    active: 3,
    recover: 9,
    mult: 160,
    stagger: 14,
    knock: 8,
    shape: { kind: 'arc', reach: 26, cos256: 40 },
    heavy: true,
  },
  'attack.maul_combo_2': {
    id: 'attack.maul_combo_2',
    family: 'heavy',
    windup: 8,
    active: 3,
    recover: 9,
    mult: 160,
    stagger: 14,
    knock: 8,
    shape: { kind: 'arc', reach: 26, cos256: 40 },
    heavy: true,
  },
  'attack.maul_combo_3': {
    id: 'attack.maul_combo_3',
    family: 'heavy',
    windup: 11,
    active: 3,
    recover: 12,
    mult: 260,
    stagger: 26,
    knock: 16,
    shape: { kind: 'arc', reach: 28, cos256: 20 },
    heavy: true,
  },
  /** Archery: the arrow is a projectile. Its damage follows how long the archer stood still. */
  'attack.bow_shot': {
    id: 'attack.bow_shot',
    family: 'archery',
    windup: 8,
    active: 1,
    recover: 8,
    mult: 140,
    stagger: 4,
    knock: 4,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 36, element: 'archery' },
  },
  'attack.bow_combo_1': {
    id: 'attack.bow_combo_1',
    family: 'archery',
    windup: 7,
    active: 1,
    recover: 8,
    mult: 140,
    stagger: 4,
    knock: 4,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 36, element: 'archery' },
  },
  'attack.bow_combo_2': {
    id: 'attack.bow_combo_2',
    family: 'archery',
    windup: 7,
    active: 1,
    recover: 8,
    mult: 140,
    stagger: 4,
    knock: 4,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 36, element: 'archery' },
  },
  'attack.bow_combo_3': {
    id: 'attack.bow_combo_3',
    family: 'archery',
    windup: 9,
    active: 1,
    recover: 11,
    mult: 196,
    stagger: 8,
    knock: 8,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 6, ttl: 36, element: 'archery' },
  },
  /** Bare hands: quick, short, light. Used whenever nothing is held. */
  'attack.fist_jab': {
    id: 'attack.fist_jab',
    family: 'unarmed',
    windup: 3,
    active: 2,
    recover: 4,
    mult: 100,
    stagger: 5,
    knock: 4,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  'attack.fist_combo_1': {
    id: 'attack.fist_combo_1',
    family: 'unarmed',
    windup: 3,
    active: 2,
    recover: 4,
    mult: 100,
    stagger: 5,
    knock: 3,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  'attack.fist_combo_2': {
    id: 'attack.fist_combo_2',
    family: 'unarmed',
    windup: 3,
    active: 2,
    recover: 4,
    mult: 110,
    stagger: 5,
    knock: 3,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  'attack.fist_combo_3': {
    id: 'attack.fist_combo_3',
    family: 'unarmed',
    windup: 4,
    active: 2,
    recover: 7,
    mult: 140,
    stagger: 10,
    knock: 8,
    shape: { kind: 'arc', reach: 18, cos256: 100 },
  },
  /** Wrapped fists: the bare-hand swings, with more behind them. */
  'attack.wraps_jab': {
    id: 'attack.wraps_jab',
    family: 'unarmed',
    windup: 3,
    active: 2,
    recover: 4,
    mult: 150,
    stagger: 5,
    knock: 4,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  'attack.wraps_combo_1': {
    id: 'attack.wraps_combo_1',
    family: 'unarmed',
    windup: 3,
    active: 2,
    recover: 4,
    mult: 150,
    stagger: 5,
    knock: 3,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  'attack.wraps_combo_2': {
    id: 'attack.wraps_combo_2',
    family: 'unarmed',
    windup: 3,
    active: 2,
    recover: 4,
    mult: 165,
    stagger: 5,
    knock: 3,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  'attack.wraps_combo_3': {
    id: 'attack.wraps_combo_3',
    family: 'unarmed',
    windup: 4,
    active: 2,
    recover: 7,
    mult: 210,
    stagger: 10,
    knock: 8,
    shape: { kind: 'arc', reach: 18, cos256: 100 },
  },
  /** Blades technique: a fast dash that cuts through whoever it reaches. */
  'technique.blades_lunge': {
    id: 'technique.blades_lunge',
    family: 'blades',
    windup: 3,
    active: 4,
    recover: 6,
    mult: 170,
    stagger: 14,
    knock: 8,
    shape: { kind: 'line', reach: 22, halfWidth: 9 },
    dash: 40,
    heavy: true,
  },
  /** Polearms technique: a stepping thrust that runs the whole line through. Longer and narrower than the blades lunge. */
  'technique.polearms_lunge': {
    id: 'technique.polearms_lunge',
    family: 'polearms',
    windup: 4,
    active: 3,
    recover: 7,
    mult: 160,
    stagger: 12,
    knock: 14,
    shape: { kind: 'line', reach: 34, halfWidth: 7 },
    dash: 28,
    pierce: true,
    heavy: true,
  },
  /** Ember technique: casting only. The bolt itself is a projectile. */
  'technique.ember_bolt': {
    id: 'technique.ember_bolt',
    family: 'magic',
    windup: 6,
    active: 1,
    recover: 6,
    mult: 140,
    stagger: 6,
    knock: 6,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 40, element: 'ember' },
    applies: true,
  },
  // ---- Band 0 and band 15 techniques (M3-13) ----
  /** Blades band 15: two quick cuts. The second lands as if the target were staggered. */
  'technique.blades_crosscut': {
    id: 'technique.blades_crosscut',
    family: 'blades',
    windup: 3,
    active: 6,
    recover: 6,
    mult: 80,
    stagger: 6,
    knock: 4,
    shape: { kind: 'arc', reach: 24, cos256: 100 },
    hits: 2,
    lastHitStaggers: true,
  },
  /** Heavy Arms band 0: a slow slam with a ground marker, and a great deal of stagger. */
  'technique.heavy_overhead': {
    id: 'technique.heavy_overhead',
    family: 'heavy',
    windup: 12,
    active: 3,
    recover: 12,
    mult: 270,
    stagger: 30,
    knock: 14,
    shape: { kind: 'circle', radius: 26 },
    heavy: true,
    pierce: true,
  },
  /** Heavy Arms band 15: a full circle. Costly, and it breaks a raised guard. */
  'technique.heavy_whirl': {
    id: 'technique.heavy_whirl',
    family: 'heavy',
    windup: 8,
    active: 4,
    recover: 12,
    mult: 140,
    stagger: 18,
    knock: 16,
    shape: { kind: 'circle', radius: 34 },
    heavy: true,
    pierce: true,
  },
  /** Polearms band 15: a wide sweep that throws what it hits well back. */
  'technique.polearms_sweep': {
    id: 'technique.polearms_sweep',
    family: 'polearms',
    windup: 8,
    active: 3,
    recover: 10,
    mult: 120,
    stagger: 10,
    knock: 30,
    shape: { kind: 'arc', reach: 38, cos256: 0 },
    pierce: true,
  },
  /** Archery band 0: hold to charge, loose along a line. Standing still charges it faster. */
  'technique.archery_aimed': {
    id: 'technique.archery_aimed',
    family: 'archery',
    windup: 10,
    active: 1,
    recover: 8,
    mult: 140,
    stagger: 10,
    knock: 8,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 6, ttl: 36, element: 'archery' },
  },
  /** Archery band 15: three arrows in a cone. */
  'technique.archery_scatter': {
    id: 'technique.archery_scatter',
    family: 'archery',
    windup: 8,
    active: 1,
    recover: 10,
    mult: 80,
    stagger: 4,
    knock: 5,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 30, element: 'archery' },
    volley: { arrows: 3, spreadDeg: 16 },
  },
  /** Unarmed band 0: a palm strike that sends them back. Every hit refunds Stamina, as unarmed hits do. */
  'technique.unarmed_palm': {
    id: 'technique.unarmed_palm',
    family: 'unarmed',
    windup: 4,
    active: 2,
    recover: 5,
    mult: 230,
    stagger: 8,
    knock: 28,
    shape: { kind: 'arc', reach: 18, cos256: 100 },
  },
  /** Unarmed band 15: five fast hits, each refunding a little Stamina. */
  'technique.unarmed_flurry': {
    id: 'technique.unarmed_flurry',
    family: 'unarmed',
    windup: 3,
    active: 10,
    recover: 8,
    mult: 55,
    stagger: 4,
    knock: 2,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
    hits: 5,
  },
  /** Shieldcraft band 0: a short shove with the shield, and a lot of stagger. */
  'technique.shieldcraft_bash': {
    id: 'technique.shieldcraft_bash',
    family: 'shield',
    windup: 4,
    active: 2,
    recover: 8,
    mult: 60,
    stagger: 30,
    knock: 18,
    shape: { kind: 'arc', reach: 18, cos256: 100 },
  },
  /** Ember band 15: a ring of fire around the caster. */
  'technique.ember_flame_ring': {
    id: 'technique.ember_flame_ring',
    family: 'magic',
    windup: 8,
    active: 2,
    recover: 10,
    mult: 90,
    stagger: 4,
    knock: 10,
    shape: { kind: 'circle', radius: 38 },
    element: 'ember',
    applies: true,
    pierce: true,
  },
  /** Tide band 0: a cone of water. Wet, and a small push. */
  'technique.tide_splash': {
    id: 'technique.tide_splash',
    family: 'magic',
    windup: 6,
    active: 2,
    recover: 8,
    mult: 140,
    stagger: 4,
    knock: 8,
    shape: { kind: 'arc', reach: 34, cos256: 60 },
    pierce: true,
    element: 'tide',
    applies: true,
  },
  /** Tide band 15: a line that drags whoever it touches in toward the caster. */
  'technique.tide_undertow': {
    id: 'technique.tide_undertow',
    family: 'magic',
    windup: 8,
    active: 2,
    recover: 10,
    mult: 110,
    stagger: 0,
    knock: 40,
    shape: { kind: 'line', reach: 64, halfWidth: 10 },
    pierce: true,
    pull: true,
    element: 'tide',
    applies: true,
  },
  /** Gale band 0: a line of wind with a strong knockback. */
  'technique.gale_gust': {
    id: 'technique.gale_gust',
    family: 'magic',
    windup: 6,
    active: 2,
    recover: 8,
    mult: 50,
    stagger: 6,
    knock: 44,
    shape: { kind: 'line', reach: 56, halfWidth: 12 },
    pierce: true,
    element: 'gale',
  },
  /** Stone band 0: a heavy, short-ranged stone. Stagger more than damage. */
  'technique.stone_fist': {
    id: 'technique.stone_fist',
    family: 'magic',
    windup: 8,
    active: 1,
    recover: 10,
    mult: 165,
    stagger: 30,
    knock: 10,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 4, ttl: 14, element: 'stone' },
  },
  /** Hexing band 0: a line that Hexes what it hits. */
  'technique.hexing_hex': {
    id: 'technique.hexing_hex',
    family: 'magic',
    windup: 6,
    active: 1,
    recover: 8,
    mult: 40,
    stagger: 0,
    knock: 2,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 30, element: 'hexing' },
    applies: true,
  },
  /** Hexing band 15: a short line of damage that heals the caster for half of it. */
  'technique.hexing_drain': {
    id: 'technique.hexing_drain',
    family: 'magic',
    windup: 8,
    active: 2,
    recover: 10,
    mult: 100,
    stagger: 0,
    knock: 0,
    shape: { kind: 'line', reach: 50, halfWidth: 8 },
    element: 'hexing',
    drain: 50,
  },
  /** Stealth band 15: the first strike out of Hide, and it always crits. */
  'technique.stealth_ambush': {
    id: 'technique.stealth_ambush',
    family: 'blades',
    windup: 3,
    active: 2,
    recover: 8,
    mult: 120,
    stagger: 10,
    knock: 6,
    shape: { kind: 'arc', reach: 22, cos256: 100 },
    crit: true,
  },
  // ---- The third band, rank 30 (POW-M8-09 part B, design/14 section 5) ----
  /** Blades 30: a drawing cut. Bleeding, twice as long on a Staggered target. */
  'technique.blades_rend': {
    id: 'technique.blades_rend',
    family: 'blades',
    windup: 5,
    active: 3,
    recover: 8,
    mult: 130,
    stagger: 8,
    knock: 4,
    shape: { kind: 'arc', reach: 26, cos256: 100 },
    inflict: [
      { status: 'bleeding', ticks: TB.rend.bleedTicks, staggeredPct: TB.rend.staggeredPct },
    ],
  },
  /** Heavy Arms 30: a slam that runs a shockwave along a line. Dazed; a heavy hit breaks a guard. */
  'technique.heavy_quake': {
    id: 'technique.heavy_quake',
    family: 'heavy',
    windup: 12,
    active: 4,
    recover: 14,
    mult: 200,
    stagger: 20,
    knock: 8,
    shape: { kind: 'line', reach: 80, halfWidth: 10 },
    pierce: true,
    heavy: true,
    inflict: [{ status: 'dazed', ticks: TB.quake.dazedTicks }],
  },
  /** Polearms 30: the sweep the vault lands in. */
  'technique.polearms_vault': {
    id: 'technique.polearms_vault',
    family: 'polearms',
    windup: 4,
    active: 3,
    recover: 10,
    mult: 140,
    stagger: 12,
    knock: 20,
    shape: { kind: 'circle', radius: 30 },
    pierce: true,
  },
  /** Archery 30: a heavy arrow that roots. Charges like Aimed Shot. */
  'technique.archery_pinning': {
    id: 'technique.archery_pinning',
    family: 'archery',
    windup: 12,
    active: 1,
    recover: 10,
    mult: 160,
    stagger: 14,
    knock: 4,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 6, ttl: 36, element: 'archery' },
    inflict: [{ status: 'rooted', ticks: TB.pinning.rootedTicks }],
  },
  /** Tide 30: wraps a target in water. Wet and Rooted for a moment. */
  'technique.tide_bubble': {
    id: 'technique.tide_bubble',
    family: 'magic',
    windup: 8,
    active: 1,
    recover: 10,
    mult: 50,
    stagger: 0,
    knock: 0,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 5, ttl: 30, element: 'tide' },
    applies: true,
    inflict: [{ status: 'rooted', ticks: TB.bubble.rootedTicks }],
  },
  /** Gale 30: a whirlwind that draws small units to the caster. */
  'technique.gale_cyclone': {
    id: 'technique.gale_cyclone',
    family: 'magic',
    windup: 10,
    active: 3,
    recover: 12,
    mult: 70,
    stagger: 6,
    knock: 30,
    shape: { kind: 'circle', radius: 56 },
    pierce: true,
    pull: true,
    pullMaxBodyPx: TB.cyclone.maxBodyPx,
    element: 'gale',
  },
  /** A common creature's swipe. Telegraph of 12 ticks is 400 ms, above the 350 ms tier 1 minimum. */
  'attack.creature_swipe': {
    id: 'attack.creature_swipe',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 10,
    mult: 100,
    stagger: 0,
    knock: 8,
    shape: { kind: 'arc', reach: 20, cos256: 100 },
  },
  /** A Shooter's seed. The 14 tick wind-up (467 ms) is the telegraph. */
  'attack.spitbloom_seed': {
    id: 'attack.spitbloom_seed',
    family: 'creature',
    windup: 14,
    active: 1,
    recover: 14,
    mult: 90,
    stagger: 0,
    knock: 6,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 3.5, ttl: 40, element: 'none' },
  },
  /** A Charger's close attack. */
  'attack.boar_gore': {
    id: 'attack.boar_gore',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 12,
    mult: 100,
    stagger: 0,
    knock: 10,
    shape: { kind: 'arc', reach: 20, cos256: 100 },
  },
  /** The charge: a long wind-up while it paws the ground, then a straight rush. */
  'attack.boar_charge': {
    id: 'attack.boar_charge',
    family: 'creature',
    windup: 18,
    active: 8,
    recover: 30,
    mult: 130,
    stagger: 0,
    knock: 16,
    shape: { kind: 'line', reach: 12, halfWidth: 8 },
    dash: 88,
    heavy: true,
  },
  'attack.boss_gore': {
    id: 'attack.boss_gore',
    family: 'creature',
    windup: 13,
    active: 3,
    recover: 14,
    mult: 100,
    stagger: 0,
    knock: 14,
    shape: { kind: 'arc', reach: 30, cos256: 90 },
    heavy: true,
  },
  'attack.boss_charge': {
    id: 'attack.boss_charge',
    family: 'creature',
    windup: 20,
    active: 10,
    recover: 34,
    mult: 140,
    stagger: 0,
    knock: 22,
    shape: { kind: 'line', reach: 18, halfWidth: 14 },
    dash: 140,
    heavy: true,
  } /** Old Bramblehide's charge in the Rootway: a full second of pawing before it runs (a long tell). */,
  'attack.bramble_charge': {
    id: 'attack.bramble_charge',
    family: 'creature',
    windup: 36,
    active: 10,
    recover: 34,
    mult: 140,
    stagger: 0,
    knock: 22,
    shape: { kind: 'line', reach: 18, halfWidth: 14 },
    dash: 140,
    heavy: true,
  },
  /** Phase two: it rears and slams. The ground marker is the circle. */
  'attack.boss_slam': {
    id: 'attack.boss_slam',
    family: 'creature',
    windup: 24,
    active: 2,
    recover: 22,
    mult: 160,
    stagger: 0,
    knock: 20,
    shape: { kind: 'circle', radius: 44 },
    heavy: true,
  },
  /** A small animal's nip. 11 ticks is 367 ms, just over the 350 ms tier 1 minimum. */
  'attack.nip': {
    id: 'attack.nip',
    family: 'creature',
    windup: 11,
    active: 2,
    recover: 10,
    mult: 70,
    stagger: 0,
    knock: 4,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  /** A bird's peck. */
  'attack.peck': {
    id: 'attack.peck',
    family: 'creature',
    windup: 11,
    active: 2,
    recover: 10,
    mult: 65,
    stagger: 0,
    knock: 3,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
  },
  /** A wasp's sting. */
  'attack.sting': {
    id: 'attack.sting',
    family: 'creature',
    windup: 11,
    active: 2,
    recover: 12,
    mult: 85,
    stagger: 0,
    knock: 3,
    shape: { kind: 'arc', reach: 17, cos256: 100 },
  },
  /** A hound's bite. */
  'attack.bite': {
    id: 'attack.bite',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 12,
    mult: 105,
    stagger: 0,
    knock: 8,
    shape: { kind: 'arc', reach: 20, cos256: 100 },
  },
  /** A ram's butt, head down. */
  'attack.ram_butt': {
    id: 'attack.ram_butt',
    family: 'creature',
    windup: 14,
    active: 2,
    recover: 14,
    mult: 120,
    stagger: 0,
    knock: 14,
    shape: { kind: 'arc', reach: 22, cos256: 100 },
  },
  /** A crab's pinch. A guard reaches a little. */
  'attack.pinch': {
    id: 'attack.pinch',
    family: 'creature',
    windup: 14,
    active: 2,
    recover: 14,
    mult: 100,
    stagger: 0,
    knock: 6,
    shape: { kind: 'arc', reach: 22, cos256: 100 },
  },
  /** A rubblet's slow stone fist. */
  'attack.rock_slam': {
    id: 'attack.rock_slam',
    family: 'creature',
    windup: 16,
    active: 2,
    recover: 16,
    mult: 110,
    stagger: 0,
    knock: 12,
    shape: { kind: 'arc', reach: 24, cos256: 100 },
  },
  /** Old bones with a rusted blade. */
  'attack.bone_slash': {
    id: 'attack.bone_slash',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 12,
    mult: 100,
    stagger: 0,
    knock: 8,
    shape: { kind: 'arc', reach: 22, cos256: 100 },
  },
  /** A strawman flails its pole arms. */
  'attack.straw_flail': {
    id: 'attack.straw_flail',
    family: 'creature',
    windup: 14,
    active: 3,
    recover: 14,
    mult: 90,
    stagger: 0,
    knock: 8,
    shape: { kind: 'arc', reach: 24, cos256: 100 },
  },
  /** A mole claws up from the ground. It reaches past where it rises. */
  'attack.mole_claw': {
    id: 'attack.mole_claw',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 14,
    mult: 100,
    stagger: 0,
    knock: 8,
    shape: { kind: 'arc', reach: 26, cos256: 100 },
  },
  /** The Hedge Warden's briar lash: a long line with a long tell. */
  'attack.warden_lash': {
    id: 'attack.warden_lash',
    family: 'creature',
    windup: 28,
    active: 4,
    recover: 26,
    mult: 120,
    stagger: 0,
    knock: 18,
    shape: { kind: 'line', reach: 70, halfWidth: 10 },
    heavy: true,
  },
  /** Thorns burst round it in a ring. The ground marker is the circle. */
  'attack.warden_thorns': {
    id: 'attack.warden_thorns',
    family: 'creature',
    windup: 26,
    active: 3,
    recover: 26,
    mult: 130,
    stagger: 0,
    knock: 18,
    shape: { kind: 'circle', radius: 48 },
    heavy: true,
  },
  /** The Foreman's Engine rams along its rail: a long dash with a long tell. */
  'attack.engine_ram': {
    id: 'attack.engine_ram',
    family: 'creature',
    windup: 34,
    active: 10,
    recover: 32,
    mult: 150,
    stagger: 0,
    knock: 24,
    shape: { kind: 'line', reach: 20, halfWidth: 16 },
    dash: 150,
    heavy: true,
  },
  /** The Gatekeeper's arm: a wide, slow sweep across the front half of the floor (POW-M8-08 B2b). */
  'attack.gatekeeper_sweep': {
    id: 'attack.gatekeeper_sweep',
    family: 'creature',
    windup: 30,
    active: 4,
    recover: 26,
    mult: 125,
    stagger: 0,
    knock: 22,
    shape: { kind: 'arc', reach: 54, cos256: 0 },
    heavy: true,
  },
  /** It vents steam in a ring. The ground marker is the circle. */
  'attack.engine_steam': {
    id: 'attack.engine_steam',
    family: 'creature',
    windup: 26,
    active: 3,
    recover: 24,
    mult: 120,
    stagger: 0,
    knock: 16,
    shape: { kind: 'circle', radius: 46 },
    heavy: true,
  },
  /** The Millrace Eel snaps at what stands at the lip of the channel. */
  'attack.eel_snap': {
    id: 'attack.eel_snap',
    family: 'creature',
    windup: 16,
    active: 3,
    recover: 18,
    mult: 110,
    stagger: 0,
    knock: 14,
    shape: { kind: 'arc', reach: 34, cos256: 90 },
    heavy: true,
  },
  /** It whips its length along the channel: a long, narrow line with a long tell. */
  'attack.eel_lash': {
    id: 'attack.eel_lash',
    family: 'creature',
    windup: 30,
    active: 4,
    recover: 26,
    mult: 130,
    stagger: 0,
    knock: 20,
    shape: { kind: 'line', reach: 76, halfWidth: 9 },
    heavy: true,
  },
  /** A Root Grub bites as it comes up. */
  'attack.grub_bite': {
    id: 'attack.grub_bite',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 14,
    mult: 100,
    stagger: 0,
    knock: 6,
    shape: { kind: 'arc', reach: 22, cos256: 100 },
  },
  /** A Glowcap's spore. Its wind-up glows in the dark: the telegraph is what a player can see there. */
  'attack.glowcap_spore': {
    id: 'attack.glowcap_spore',
    family: 'creature',
    windup: 16,
    active: 1,
    recover: 14,
    mult: 90,
    stagger: 0,
    knock: 6,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 3.2, ttl: 44, element: 'none' },
  },
  /** A boarlet's nip. */
  'attack.boarlet_nip': {
    id: 'attack.boarlet_nip',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 12,
    mult: 90,
    stagger: 0,
    knock: 8,
    shape: { kind: 'arc', reach: 20, cos256: 100 },
  },
  /** A thornling scout's jab. Tier 2 minimum is 329 ms, so 12 ticks. */
  'attack.thorn_jab': {
    id: 'attack.thorn_jab',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 12,
    mult: 115,
    stagger: 0,
    knock: 6,
    shape: { kind: 'arc', reach: 20, cos256: 100 },
  },
  /** A leech latches and drinks, half of the bite heals it. */
  'attack.leech_latch': {
    id: 'attack.leech_latch',
    family: 'creature',
    windup: 12,
    active: 2,
    recover: 14,
    mult: 80,
    stagger: 0,
    knock: 0,
    shape: { kind: 'arc', reach: 16, cos256: 100 },
    drain: 50,
  },
  /** A hawk drops on its target in a straight dive. The wind-up is it circling up. */
  'attack.hawk_dive': {
    id: 'attack.hawk_dive',
    family: 'creature',
    windup: 14,
    active: 5,
    recover: 24,
    mult: 115,
    stagger: 0,
    knock: 10,
    shape: { kind: 'line', reach: 10, halfWidth: 8 },
    dash: 56,
  },
  /**
   * The Firedamp's ignite (POW-M8-08 part B1): the shimmer brightens and rises on a long tell, then
   * the gas around it catches. It cannot start over water (`gas` creatures).
   */
  'attack.firedamp_ignite': {
    id: 'attack.firedamp_ignite',
    family: 'creature',
    windup: 40,
    active: 3,
    recover: 30,
    mult: 140,
    stagger: 0,
    knock: 14,
    shape: { kind: 'circle', radius: 40 },
    element: 'ember',
    applies: true,
    pierce: true,
    heavy: true,
  },
  /** A wisp's spark. It only throws it once it has been hit. */
  'attack.wisp_spark': {
    id: 'attack.wisp_spark',
    family: 'creature',
    windup: 14,
    active: 1,
    recover: 16,
    mult: 90,
    stagger: 0,
    knock: 4,
    shape: { kind: 'line', reach: 0, halfWidth: 0 },
    projectile: { speed: 3, ttl: 36, element: 'none' },
  },
};

/** What a weapon family does. */
export interface WeaponDef {
  id: string;
  family: Family;
  /** Base damage before multipliers. */
  power: number;
  /** The swing Flow repeats automatically. */
  auto: string;
  /** The Classic combo, in order. */
  combo: readonly [string, string, string];
  /** Ticks near the end of recovery during which the next combo press chains. */
  chainWindow: number;
  /** Reach used to decide whether Flow has a target. */
  reach: number;
  /** The band 0 technique every weapon of this family gives its holder, in slot 1. Null for none. */
  signature: string | null;
}

export const WEAPONS: Readonly<Record<string, WeaponDef>> = {
  sword: {
    id: 'sword',
    family: 'blades',
    power: 10,
    auto: 'attack.sword_slash',
    combo: ['attack.sword_combo_1', 'attack.sword_combo_2', 'attack.sword_combo_3'],
    chainWindow: 4,
    reach: 24,
    signature: 'technique.blades_lunge',
  },
  spear: {
    id: 'spear',
    family: 'polearms',
    power: 11,
    auto: 'attack.spear_thrust',
    combo: ['attack.spear_combo_1', 'attack.spear_combo_2', 'attack.spear_combo_3'],
    chainWindow: 4,
    reach: 40,
    signature: 'technique.polearms_lunge',
  },
  /** What the avatar fights with when nothing is held. */
  fists: {
    id: 'fists',
    family: 'unarmed',
    power: 5,
    auto: 'attack.fist_jab',
    combo: ['attack.fist_combo_1', 'attack.fist_combo_2', 'attack.fist_combo_3'],
    chainWindow: 4,
    reach: 16,
    signature: 'technique.unarmed_palm',
  },
  /** Heavy Arms. */
  maul: {
    id: 'maul',
    family: 'heavy',
    power: 12,
    auto: 'attack.maul_swing',
    combo: ['attack.maul_combo_1', 'attack.maul_combo_2', 'attack.maul_combo_3'],
    chainWindow: 5,
    reach: 26,
    signature: 'technique.heavy_overhead',
  },
  /** Archery. Reach is its range: the arrow flies speed times ttl px. */
  bow: {
    id: 'bow',
    family: 'archery',
    power: 10,
    auto: 'attack.bow_shot',
    combo: ['attack.bow_combo_1', 'attack.bow_combo_2', 'attack.bow_combo_3'],
    chainWindow: 4,
    reach: 120,
    signature: 'technique.archery_aimed',
  },
  /** Wrapped fists: the bare-hand swings with a little more behind them. */
  wraps: {
    id: 'wraps',
    family: 'unarmed',
    power: 7,
    auto: 'attack.wraps_jab',
    combo: ['attack.wraps_combo_1', 'attack.wraps_combo_2', 'attack.wraps_combo_3'],
    chainWindow: 4,
    reach: 16,
    signature: 'technique.unarmed_palm',
  },
  /** What a common creature fights with. */
  claws: {
    id: 'claws',
    family: 'creature',
    power: 8,
    auto: 'attack.creature_swipe',
    combo: ['attack.creature_swipe', 'attack.creature_swipe', 'attack.creature_swipe'],
    chainWindow: 0,
    reach: 20,
    signature: null,
  },
};
