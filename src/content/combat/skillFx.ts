import { MAGIC } from '../balance/magic';
import { TECHNIQUE_BALANCE as TB } from '../balance/techniques';
import { T75 } from '../balance/techniques75';
import type { StatusId } from './statuses';

/**
 * What every spell and skill looks like as it goes off (POW-M9-21, owner 2026-12-26: "the fire/flame
 * ring doesn't have any drawing or sprite. Other spells too"). A drawing is a few parts, and a part
 * is one picture (`sprites/gen/skillFx.ts`) set out in a lay. Reach is a share of the blow's own
 * reach, so a change to a hit shape changes its drawing with it. Read by `render/skillFx.ts`, which
 * the game loads after it has started.
 */

/** The pictures, `fx.sk_<name>`, and how many frames each has. */
export const PIECES = {
  flame: 6,
  wave: 5,
  windr: 5,
  windd: 5,
  windu: 5,
  rock: 5,
  dust: 4,
  smoke: 4,
  hex: 5,
  mote: 5,
  spark: 5,
  pane: 4,
  plate: 4,
  note: 2,
  lull: 2,
  rally: 2,
  star: 4,
  drop: 3,
  halo: 2,
  bubble: 2,
  hand: 2,
  coin: 3,
  sliver: 2,
  pin: 1,
  root: 2,
} as const;
export type Piece = keyof typeof PIECES;

/** How the pictures of one part are set out round whoever cast it, or along the way they aimed. */
export type Lay =
  /** All round, going out (or in) from `from` to `to` of the reach. `spin` turns the ring. */
  | 'ring'
  /** Across the arc of the blow, going out. */
  | 'cone'
  /** Standing along the line, one after another over `travel` ms. */
  | 'line'
  /** Flying along the line, one behind the other. `from` over `to` flies home. */
  | 'fly'
  /** On the spot, drifting up. */
  | 'rise'
  /** Circling a body. */
  | 'orbit'
  /** One picture ahead of the caster. */
  | 'front'
  /** One picture over the head, or at the feet. */
  | 'above'
  | 'feet'
  /** One picture round the body. */
  | 'body'
  /** From where the caster (or the thing) was to where it is now. */
  | 'trail'
  | 'toss'
  /** Drawn from the shape itself: a blade's sweep, a thrust, a crack in the ground, light. */
  | 'sweep'
  | 'thrust'
  | 'crack'
  | 'glow';

/** A color ramp for what is drawn from the shape: palette indices, dark to light. */
export const INKS = {
  steel: [28, 30, 31, 3],
  gold: [44, 46, 47, 3],
  red: [20, 21, 22, 23],
  violet: [24, 26, 27, 3],
  sky: [12, 14, 15, 3],
  leaf: [8, 10, 11, 3],
  fire: [20, 21, 22, 23],
} as const;
export type Ink = keyof typeof INKS;

export interface Part {
  lay: Lay;
  /** The picture. `wind` turns with the way it blows. */
  of?: Piece | 'wind';
  ink?: Ink;
  /** How many. One when absent. */
  n?: number;
  /** Shares of the reach where the part starts and ends. 1 is the edge of the blow. */
  from?: number;
  to?: number;
  /** How long each picture lives, ms, and how long after the start it appears. */
  ms: number;
  at?: number;
  /** Over how long the first to the last picture appears, ms. */
  travel?: number;
  /** Radians a second. */
  spin?: number;
  /** Px a picture drifts up over its life. */
  up?: number;
  /** Px over the ground where a rising picture starts. */
  high?: number;
  /** One frame held, in place of the run from first to last. */
  frame?: number;
}

export interface SkillFx {
  /** What the body does while nothing else moves it. An attack swings by itself. */
  pose: 'swing' | 'cast' | 'song' | 'leap';
  /** Reach in px, where the technique has no hit shape of its own to take it from. */
  r?: number;
  /** As the button is pressed. */
  cast?: readonly Part[];
  /** As the blow lands, or as the button is pressed when there is no blow. */
  go?: readonly Part[];
  /** `go` is drawn on the foe locked on to. */
  onFoe?: true;
  /** While the song lasts, over and over, and when it has been sung to its end. */
  song?: readonly Part[];
  sung?: readonly Part[];
  /** What else shows it, drawn elsewhere: a shot in flight, a cloud, a thing that stands. */
  also?: 'shot' | 'cloud' | 'fixture' | 'creature';
}

const NOTES = (of: Piece): readonly Part[] => [
  { lay: 'rise', of, n: 3, ms: 1200, up: 18, high: 20, from: 1.3 },
];

export const SKILL_FX: Readonly<Record<string, SkillFx>> = {
  // ---- Ember ----
  'technique.ember_bolt': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'front', of: 'flame', ms: 200 }],
  },
  'technique.ember_flame_ring': {
    pose: 'swing',
    go: [
      { lay: 'glow', ink: 'fire', ms: 520 },
      { lay: 'ring', of: 'flame', n: 9, from: 0.15, to: 0.5, ms: 320 },
      { lay: 'ring', of: 'flame', n: 20, from: 0.4, to: 1, ms: 520 },
    ],
  },
  'technique.ember_fire_field': {
    pose: 'cast',
    also: 'cloud',
    r: TB.fireField.ahead,
    go: [{ lay: 'line', of: 'flame', n: 4, from: 0.2, to: 0.9, travel: 120, ms: 260 }],
  },
  'technique.ember_falling_star': {
    pose: 'cast',
    also: 'cloud',
    r: 16,
    go: [{ lay: 'ring', of: 'star', n: 7, from: 1, to: 0.3, ms: 420 }],
  },
  // ---- Tide ----
  'technique.tide_splash': {
    pose: 'swing',
    go: [
      { lay: 'cone', of: 'wave', n: 4, from: 0.3, to: 0.7, ms: 300 },
      { lay: 'cone', of: 'wave', n: 7, from: 0.45, to: 1, ms: 380, at: 50 },
      { lay: 'cone', of: 'drop', n: 6, from: 0.4, to: 1.05, ms: 420, at: 60, up: 7 },
    ],
  },
  'technique.tide_undertow': {
    pose: 'swing',
    go: [
      { lay: 'fly', of: 'wave', n: 8, from: 1, to: 0.12, travel: 160, ms: 380 },
      { lay: 'fly', of: 'drop', n: 6, from: 0.95, to: 0.2, travel: 200, ms: 340, up: 4 },
    ],
  },
  'technique.tide_bubble': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'cone', of: 'drop', n: 3, from: 0.4, to: 1, ms: 260 }],
  },
  'technique.tide_spring_tide': {
    pose: 'swing',
    go: [
      { lay: 'glow', ink: 'sky', ms: 640 },
      { lay: 'ring', of: 'wave', n: 26, from: 0.2, to: 1, ms: 640 },
      { lay: 'ring', of: 'wave', n: 14, from: 0.1, to: 0.7, ms: 560, at: 120 },
      { lay: 'ring', of: 'drop', n: 16, from: 0.3, to: 1, ms: 600, at: 60, up: 10 },
    ],
  },
  // ---- Gale ----
  'technique.gale_gust': {
    pose: 'swing',
    go: [
      { lay: 'fly', of: 'wind', n: 8, from: 0.12, to: 0.95, travel: 160, ms: 320 },
      { lay: 'fly', of: 'dust', n: 4, from: 0.2, to: 0.9, travel: 160, ms: 320, at: 40 },
    ],
  },
  'technique.gale_tailwind': {
    pose: 'cast',
    r: 24,
    go: [{ lay: 'ring', of: 'wind', n: 7, from: 1, to: 0.45, ms: 460, spin: 6 }],
  },
  'technique.gale_cyclone': {
    pose: 'swing',
    go: [
      { lay: 'ring', of: 'wind', n: 13, from: 1, to: 0.45, ms: 680, spin: 4 },
      { lay: 'ring', of: 'wind', n: 8, from: 0.65, to: 0.2, ms: 600, spin: 6, at: 80 },
      { lay: 'ring', of: 'dust', n: 8, from: 0.95, to: 0.3, ms: 620, spin: 5, at: 60 },
    ],
  },
  'technique.gale_skystep': {
    pose: 'leap',
    r: 18,
    go: [
      { lay: 'trail', of: 'wind', n: 4, ms: 360, travel: 80 },
      { lay: 'ring', of: 'wind', n: 6, from: 0.3, to: 1, ms: 360 },
    ],
  },
  // ---- Stone ----
  'technique.stone_fist': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'cone', of: 'dust', n: 2, from: 0.4, to: 1, ms: 260 }],
  },
  'technique.stone_earth_wall': {
    pose: 'cast',
    also: 'fixture',
    r: TB.earthWall.ahead,
    go: [{ lay: 'cone', of: 'dust', n: 5, from: 0.9, to: 1.1, ms: 420 }],
  },
  'technique.stone_stoneskin': {
    pose: 'cast',
    r: 24,
    go: [
      { lay: 'ring', of: 'rock', n: 7, from: 1, to: 0.45, ms: 460 },
      { lay: 'ring', of: 'dust', n: 6, from: 0.4, to: 0.9, ms: 360, at: 260 },
    ],
  },
  'technique.stone_standing_stones': {
    pose: 'cast',
    also: 'fixture',
    r: T75.stones.out * 1.4,
    go: [{ lay: 'ring', of: 'dust', n: 12, from: 0.8, to: 1.15, ms: 460 }],
  },
  // ---- Mending ----
  'technique.mending_mend': {
    pose: 'cast',
    r: 24,
    go: [
      { lay: 'glow', ink: 'leaf', ms: 520 },
      { lay: 'ring', of: 'mote', n: 9, from: 1, to: 0.35, ms: 520, up: 6 },
    ],
  },
  'technique.mending_ward': {
    pose: 'cast',
    r: 24,
    go: [
      { lay: 'glow', ink: 'sky', ms: 480 },
      { lay: 'ring', of: 'pane', n: 9, from: 1, to: 0.5, ms: 500, spin: 3 },
    ],
  },
  'technique.mending_cleanse': {
    pose: 'cast',
    r: TB.cleanse.radius,
    go: [
      { lay: 'glow', ink: 'leaf', ms: 640 },
      { lay: 'ring', of: 'mote', n: 20, from: 0.15, to: 1, ms: 640, up: 5 },
      { lay: 'ring', of: 'drop', n: 9, from: 0.1, to: 0.6, ms: 520, at: 80 },
    ],
  },
  'technique.mending_second_breath': {
    pose: 'cast',
    r: T75.breath.radius,
    go: [
      { lay: 'glow', ink: 'gold', ms: 700 },
      { lay: 'ring', of: 'mote', n: 24, from: 0.1, to: 1, ms: 700, up: 4 },
      { lay: 'ring', of: 'star', n: 8, from: 0.05, to: 0.3, ms: 560 },
    ],
  },
  // ---- Hexing ----
  'technique.hexing_hex': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'front', of: 'hex', ms: 260 }],
  },
  'technique.hexing_drain': {
    pose: 'swing',
    go: [
      { lay: 'fly', of: 'hex', n: 8, from: 1, to: 0.1, travel: 200, ms: 380 },
      { lay: 'fly', of: 'sliver', n: 5, from: 0.95, to: 0.1, travel: 220, ms: 340, at: 40 },
    ],
  },
  'technique.hexing_echo': {
    pose: 'cast',
    r: 24,
    onFoe: true,
    go: [
      { lay: 'ring', of: 'spark', n: 10, from: 1, to: 0.35, ms: 420 },
      { lay: 'ring', of: 'spark', n: 10, from: 1, to: 0.35, ms: 420, at: 200 },
    ],
  },
  'technique.hexing_borrowed_shadow': {
    pose: 'cast',
    also: 'creature',
    r: 24,
    go: [
      { lay: 'ring', of: 'smoke', n: 8, from: 0.2, to: 1, ms: 560 },
      { lay: 'ring', of: 'hex', n: 5, from: 1, to: 0.4, ms: 520 },
    ],
  },
  // ---- Blades ----
  'technique.blades_lunge': {
    pose: 'swing',
    go: [
      { lay: 'thrust', ink: 'steel', ms: 230 },
      { lay: 'trail', of: 'dust', n: 4, ms: 340, travel: 60 },
    ],
  },
  'technique.blades_crosscut': {
    pose: 'swing',
    go: [{ lay: 'sweep', ink: 'steel', ms: 200 }],
  },
  'technique.blades_rend': {
    pose: 'swing',
    go: [
      { lay: 'sweep', ink: 'red', ms: 280 },
      { lay: 'cone', of: 'sliver', n: 5, from: 0.5, to: 1, ms: 380, at: 60 },
    ],
  },
  'technique.blades_thousand_cuts': {
    pose: 'swing',
    go: [{ lay: 'sweep', ink: 'gold', ms: 170 }],
  },
  'technique.stealth_ambush': {
    pose: 'swing',
    cast: [{ lay: 'rise', of: 'smoke', n: 3, ms: 320, up: 6, high: 0, from: 0.5 }],
    go: [
      { lay: 'sweep', ink: 'violet', ms: 240 },
      { lay: 'front', of: 'star', ms: 300, from: 0.8, to: 0.8 },
    ],
  },
  // ---- Heavy arms ----
  'technique.heavy_overhead': {
    pose: 'swing',
    go: [
      { lay: 'ring', of: 'rock', n: 7, from: 0.5, to: 0.55, ms: 420 },
      { lay: 'ring', of: 'dust', n: 13, from: 0.4, to: 1, ms: 420 },
    ],
  },
  'technique.heavy_whirl': {
    pose: 'swing',
    go: [
      { lay: 'sweep', ink: 'steel', ms: 340 },
      { lay: 'ring', of: 'dust', n: 11, from: 0.7, to: 1, ms: 420, at: 80 },
    ],
  },
  'technique.heavy_quake': {
    pose: 'swing',
    go: [
      { lay: 'line', of: 'rock', n: 10, from: 0.14, to: 0.98, travel: 170, ms: 420 },
      { lay: 'line', of: 'dust', n: 8, from: 0.1, to: 0.95, travel: 180, ms: 420, at: 40 },
    ],
  },
  'technique.heavy_fault_line': {
    pose: 'swing',
    go: [
      { lay: 'crack', ink: 'fire', ms: 900, travel: 180 },
      { lay: 'line', of: 'rock', n: 16, from: 0.08, to: 0.98, travel: 240, ms: 520 },
      { lay: 'line', of: 'dust', n: 10, from: 0.08, to: 0.95, travel: 240, ms: 460, at: 60 },
    ],
  },
  // ---- Polearms ----
  'technique.polearms_lunge': {
    pose: 'swing',
    go: [
      { lay: 'thrust', ink: 'steel', ms: 260 },
      { lay: 'trail', of: 'dust', n: 3, ms: 340, travel: 60 },
    ],
  },
  'technique.polearms_sweep': {
    pose: 'swing',
    go: [
      { lay: 'sweep', ink: 'steel', ms: 280 },
      { lay: 'cone', of: 'dust', n: 7, from: 0.7, to: 1, ms: 400, at: 60 },
    ],
  },
  'technique.polearms_vault': {
    pose: 'leap',
    cast: [{ lay: 'trail', of: 'dust', n: 4, ms: 420, travel: 60 }],
    go: [
      { lay: 'sweep', ink: 'steel', ms: 300 },
      { lay: 'ring', of: 'dust', n: 10, from: 0.5, to: 1, ms: 420 },
    ],
  },
  'technique.polearms_hold_the_line': {
    pose: 'cast',
    r: 20,
    go: [{ lay: 'ring', of: 'dust', n: 8, from: 0.4, to: 1, ms: 400 }],
  },
  // ---- Archery ----
  'technique.archery_aimed': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'front', of: 'star', ms: 240 }],
  },
  'technique.archery_scatter': {
    pose: 'swing',
    also: 'shot',
    r: 18,
    go: [{ lay: 'cone', of: 'star', n: 3, from: 0.6, to: 1, ms: 240 }],
  },
  'technique.archery_pinning': {
    pose: 'swing',
    also: 'shot',
    r: 16,
    go: [
      { lay: 'front', of: 'star', ms: 260 },
      { lay: 'cone', of: 'dust', n: 3, from: 0.3, to: 0.8, ms: 320 },
    ],
  },
  'technique.archery_arrowfall': {
    pose: 'cast',
    also: 'cloud',
    r: 10,
    go: [{ lay: 'rise', of: 'star', n: 3, ms: 360, up: 34, high: 16, from: 0.6, travel: 120 }],
  },
  // ---- Unarmed ----
  'technique.unarmed_palm': {
    pose: 'swing',
    go: [
      { lay: 'sweep', ink: 'gold', ms: 220 },
      { lay: 'front', of: 'hand', ms: 320, from: 0.5, to: 1.2 },
    ],
  },
  'technique.unarmed_flurry': {
    pose: 'swing',
    go: [{ lay: 'cone', of: 'star', n: 2, from: 0.7, to: 1, ms: 200 }],
  },
  'technique.unarmed_counter_grip': {
    pose: 'cast',
    r: 18,
    go: [{ lay: 'ring', of: 'star', n: 6, from: 1, to: 0.5, ms: 320 }],
  },
  'technique.unarmed_open_hand': {
    pose: 'cast',
    r: T75.openHand.reachPx,
    go: [
      { lay: 'front', of: 'hand', ms: 420, from: 0.4, to: 1 },
      { lay: 'fly', of: 'wind', n: 4, from: 0.4, to: 1.4, travel: 100, ms: 300, at: 60 },
    ],
  },
  // ---- Shieldcraft ----
  'technique.shieldcraft_bash': {
    pose: 'swing',
    go: [
      { lay: 'front', of: 'plate', ms: 300, from: 0.45, to: 1 },
      { lay: 'cone', of: 'star', n: 3, from: 0.8, to: 1.1, ms: 260, at: 60 },
    ],
  },
  'technique.shieldcraft_bulwark': {
    pose: 'cast',
    r: 22,
    go: [{ lay: 'ring', of: 'plate', n: 5, from: 1, to: 0.6, ms: 520, spin: 3 }],
  },
  'technique.shieldcraft_reflect': {
    pose: 'cast',
    r: 16,
    go: [{ lay: 'cone', of: 'star', n: 3, from: 0.6, to: 1, ms: 300 }],
  },
  'technique.shieldcraft_gatehouse': {
    pose: 'cast',
    also: 'cloud',
    r: T75.gatehouse.ahead,
    go: [{ lay: 'cone', of: 'pane', n: 5, from: 0.8, to: 1.2, ms: 420 }],
  },
  // ---- Evasion and stealth ----
  'technique.evasion_shadowstep': {
    pose: 'leap',
    r: 18,
    go: [
      { lay: 'trail', of: 'smoke', n: 6, ms: 420, travel: 80 },
      { lay: 'ring', of: 'smoke', n: 6, from: 0.3, to: 1, ms: 420 },
    ],
  },
  'technique.stealth_hide': {
    pose: 'cast',
    r: 18,
    go: [{ lay: 'ring', of: 'smoke', n: 7, from: 1, to: 0.3, ms: 520 }],
  },
  'technique.stealth_vanish': {
    pose: 'cast',
    r: 30,
    go: [
      { lay: 'ring', of: 'smoke', n: 13, from: 0.2, to: 1, ms: 620 },
      { lay: 'rise', of: 'smoke', n: 5, ms: 620, up: 14, high: 2, from: 0.5 },
    ],
  },
  'technique.stealth_pickpocket': {
    pose: 'cast',
    r: TB.pickpocket.reachPx,
    go: [{ lay: 'front', of: 'star', ms: 260, from: 0.5, to: 0.5 }],
  },
  // ---- Performance ----
  'technique.performance_hum': {
    pose: 'song',
    r: 26,
    song: NOTES('note'),
    sung: [{ lay: 'ring', of: 'note', n: 7, from: 0.2, to: 1, ms: 620, up: 4 }],
  },
  'technique.performance_lullaby': {
    pose: 'song',
    r: TB.lullaby.radius,
    song: NOTES('lull'),
    sung: [
      { lay: 'glow', ink: 'sky', ms: 900 },
      { lay: 'ring', of: 'lull', n: 18, from: 0.1, to: 1, ms: 900, up: 4 },
    ],
  },
  'technique.performance_rally': {
    pose: 'song',
    r: TB.rally.radius,
    song: NOTES('rally'),
    go: [{ lay: 'ring', of: 'rally', n: 16, from: 0.1, to: 1, ms: 800, up: 4 }],
    sung: [{ lay: 'ring', of: 'star', n: 12, from: 0.1, to: 0.6, ms: 600 }],
  },
  'technique.performance_whole_room': {
    pose: 'song',
    r: T75.room.radius,
    song: [...NOTES('note'), ...NOTES('rally')],
    sung: [
      { lay: 'glow', ink: 'gold', ms: 1000 },
      { lay: 'ring', of: 'note', n: 20, from: 0.1, to: 1, ms: 1000, up: 5 },
      { lay: 'ring', of: 'rally', n: 12, from: 0.05, to: 0.65, ms: 900, up: 5, at: 120 },
    ],
  },
  // ---- Magic weapons. Orb and Siphon also ring where they go off (`EVENT_FX.magicBurst`). ----
  'technique.staff_orb': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'ring', of: 'spark', n: 6, from: 1, to: 0.3, ms: 260 }],
  },
  'technique.wand_quickfire': {
    pose: 'swing',
    also: 'shot',
    r: 14,
    go: [{ lay: 'front', of: 'spark', ms: 140 }],
  },
  'technique.rod_siphon': {
    pose: 'swing',
    go: [{ lay: 'ring', of: 'spark', n: 14, from: 1, to: 0.2, ms: 460, at: 100 }],
  },
};

/** The picture each school leaves on what it hits, and round an Orb or a Siphon. */
export const SCHOOL_PIECE: Readonly<Record<string, Piece | 'wind'>> = {
  ember: 'flame',
  tide: 'drop',
  gale: 'wind',
  stone: 'rock',
  mending: 'mote',
  hexing: 'hex',
};

/** What happens later than the cast: a blow caught, a star landing. `r` in px. */
export const EVENT_FX: Readonly<Record<string, { r: number; parts: readonly Part[] }>> = {
  star: {
    r: T75.star.radius,
    parts: [
      { lay: 'glow', ink: 'fire', ms: 700 },
      { lay: 'ring', of: 'rock', n: 9, from: 0.35, to: 0.6, ms: 560 },
      { lay: 'ring', of: 'flame', n: 22, from: 0.2, to: 1, ms: 620 },
    ],
  },
  stone: {
    r: T75.stones.radius,
    parts: [
      { lay: 'ring', of: 'rock', n: 12, from: 0.2, to: 1, ms: 480 },
      { lay: 'ring', of: 'dust', n: 10, from: 0.2, to: 0.8, ms: 480, at: 60 },
    ],
  },
  caught: {
    r: 20,
    parts: [
      { lay: 'ring', of: 'star', n: 7, from: 0.3, to: 1, ms: 320 },
      { lay: 'body', of: 'hand', ms: 360 },
    ],
  },
  turned: { r: 24, parts: [{ lay: 'ring', of: 'star', n: 9, from: 0.3, to: 1, ms: 360 }] },
  reflected: { r: 16, parts: [{ lay: 'ring', of: 'star', n: 5, from: 0.4, to: 1, ms: 280 }] },
  absorbed: { r: 18, parts: [{ lay: 'ring', of: 'rock', n: 6, from: 0.4, to: 1, ms: 340 }] },
  secondBreath: {
    r: 34,
    parts: [
      { lay: 'glow', ink: 'gold', ms: 800 },
      { lay: 'ring', of: 'mote', n: 14, from: 0.2, to: 1, ms: 700, up: 10 },
      { lay: 'ring', of: 'star', n: 8, from: 0.2, to: 0.7, ms: 560 },
    ],
  },
  pickpocketed: { r: 8, parts: [{ lay: 'toss', of: 'coin', n: 3, ms: 460, travel: 140, up: 12 }] },
  /** An Orb or a Siphon. A part with no picture named takes the school's (`SCHOOL_PIECE`). */
  magicBurst: {
    r: MAGIC.orb.burstRadius,
    parts: [
      { lay: 'ring', n: 14, from: 0.2, to: 1, ms: 420 },
      { lay: 'ring', of: 'spark', n: 10, from: 0.1, to: 0.7, ms: 380 },
    ],
  },
};

/** On whoever is struck: a little of the school, or the flash of a weapon skill. */
export const HIT_FX: Readonly<Record<'spell' | 'arms', readonly Part[]>> = {
  spell: [{ lay: 'ring', n: 3, from: 0.2, to: 1, ms: 280 }],
  arms: [{ lay: 'body', of: 'star', ms: 220 }],
};

/** What a body wears while a status a skill gave it lasts. Each part runs over and over. */
export const STATUS_FX: Partial<Record<StatusId, readonly Part[]>> = {
  warded: [{ lay: 'orbit', of: 'pane', n: 3, ms: 2400, frame: 2 }],
  stoneskin: [{ lay: 'orbit', of: 'rock', n: 2, ms: 2800, frame: 0 }],
  tailwind: [{ lay: 'feet', of: 'wind', ms: 420 }],
  mending: [{ lay: 'rise', of: 'mote', n: 3, ms: 1100, up: 20, high: 2, from: 1 }],
  courage: [{ lay: 'rise', of: 'star', ms: 1500, up: 9, high: 0, from: 1.2, frame: 0 }],
  encore: [{ lay: 'rise', of: 'note', ms: 1500, up: 14, high: 18, from: 1.3 }],
  second_breath: [{ lay: 'above', of: 'halo', ms: 700 }],
  gripping: [{ lay: 'orbit', of: 'hand', n: 2, ms: 900, frame: 0 }],
  reflecting: [{ lay: 'front', of: 'plate', ms: 500, frame: 2 }],
  riposte: [{ lay: 'above', of: 'star', ms: 300 }],
  planted: [{ lay: 'front', of: 'star', ms: 700 }],
  hidden: [{ lay: 'rise', of: 'smoke', ms: 1500, up: 3, high: -1, from: 1 }],
  burning: [{ lay: 'rise', of: 'flame', n: 2, ms: 520, up: 2, high: 0, from: 0.7 }],
  wet: [{ lay: 'rise', of: 'drop', ms: 800, up: -7, high: 9, from: 0.7 }],
  bleeding: [{ lay: 'rise', of: 'sliver', n: 2, ms: 900, up: -7, high: 8, from: 0.6 }],
  hexed: [{ lay: 'orbit', of: 'hex', n: 2, ms: 1800 }],
  echoed: [{ lay: 'orbit', of: 'spark', n: 4, ms: 1300 }],
  dazed: [{ lay: 'above', of: 'star', n: 3, ms: 1100, frame: 1 }],
  rooted: [{ lay: 'feet', of: 'root', ms: 900 }],
};
/** Rooted by Bubble, and by Pinning Shot. */
export const WRAPPED: readonly Part[] = [{ lay: 'body', of: 'bubble', ms: 700 }];
export const PINNED: readonly Part[] = [{ lay: 'feet', of: 'pin', ms: 900 }];
