/** Audio buses. */
export type BusId = 'master' | 'music' | 'effects' | 'ambience' | 'ui';

/** A plucked string: lute, harp, low string. */
export interface PluckDef {
  kind: 'pluck';
  /** Seconds a middle note rings. */
  ring: number;
  /** 0 dull to 1 bright. */
  bright: number;
  /** Where along the string the finger is, 0 to 0.5. */
  pick?: number;
  /** How much the wooden body answers, 0 to 1. */
  body?: number;
  /** A hand laid on the string when the note ends: seconds to quiet. Left out, it rings on. */
  damp?: number;
  gain?: number;
}
/** A struck thing that rings: bells, bars, an anvil. */
export interface StruckDef {
  kind: 'struck';
  /** Its partials: times the pitch, how loud, and how long against `ring`. */
  modes: readonly (readonly [number, number, number])[];
  ring: number;
  /** Partials above this many Hz fall away: a soft mallet. */
  soft?: number;
  /** The knock of the mallet itself. */
  knock?: number;
  damp?: number;
  gain?: number;
}
/** A blown pipe: flute, whistle, reed. */
export interface BlownDef {
  kind: 'blown';
  /** How loud each harmonic is, the pitch first. */
  harm: readonly number[];
  breath: number;
  attack: number;
  release: number;
  vib?: number;
  gain?: number;
}
/** Bowed strings: one fiddle, or a few players a hair apart. */
export interface BowedDef {
  kind: 'bowed';
  n: number;
  spread: number;
  /** Where the sound rounds off, Hz. */
  cut: number;
  attack: number;
  release: number;
  vib?: number;
  /** A harder start to the note. */
  bite?: number;
  gain?: number;
}
/** A drum skin. Its pitch is its own, not the note's. */
export interface SkinDef {
  kind: 'skin';
  hz: number;
  /** How far the pitch falls after the blow. */
  drop: number;
  ring: number;
  slap: number;
  tone?: number;
  gain?: number;
}
/** A breath of noise: shakers, cloth, water, leaves. */
export interface HissDef {
  kind: 'hiss';
  hz: number;
  q: number;
  attack: number;
  ring: number;
  /** Where the noise moves to by its end, Hz. */
  to?: number;
  high?: true;
  gain?: number;
}
/** A throat: every creature's voice, and a blade through the air. */
export interface CallDef {
  kind: 'call';
  /** Hz at the start, the middle and the end. */
  bend: readonly [number, number, number];
  /** 0 a pure tone, 1 all rasp. */
  rasp: number;
  /** How much of it is breath. */
  air: number;
  /** Hz of the mouth it comes through. */
  mouth: number;
  /** Beats a second the voice breaks into, and how deeply. */
  flutter?: readonly [number, number];
  attack: number;
  release: number;
  gain?: number;
}
export type InstrumentDef =
  PluckDef | StruckDef | BlownDef | BowedDef | SkinDef | HissDef | CallDef;

/** One sound within an effect. */
export interface LayerDef {
  play: InstrumentDef;
  /** Note names, one after another `gap` seconds apart. Left out for what has no pitch. */
  notes?: string;
  gap?: number;
  /** Seconds after the effect starts. */
  at?: number;
  dur?: number;
  vel?: number;
  gain?: number;
}
/** An effect: a few layers played once. The audio worker turns it into samples. */
export interface EffectDef {
  id: string;
  bus: 'effects' | 'ui';
  layers: readonly LayerDef[];
  /** How loud its loudest moment is to the ear, dB. The worker sets every effect to this. */
  level: number;
  /** Random pitch spread each time it plays, as a fraction. */
  vary?: number;
  /** How much of the small hall is on it, 0 to 1. */
  hall?: number;
}

/** A melody of five phrases of four bars, and the chords under them, one a bar (`G_D` splits a bar). */
export interface TuneDef {
  /** Eighths in a bar: 6 for three in a bar or a jig, 8 for four. */
  bar: 6 | 8;
  /** Seconds to an eighth, walking. */
  eighth: number;
  /** The scale's notes, for a second voice that keeps to it. */
  scale: string;
  /** Asks, answers, and closes. */
  a1: string;
  a2: string;
  a3: string;
  /** The other half. */
  b1: string;
  b2: string;
  chords: { a1: string; a2: string; a3: string; b1: string; b2: string };
}

/** Who plays in a land. Names are in `INSTRUMENTS`. */
export interface BandDef {
  lead: string;
  second: string;
  pluck: string;
  /** What sparkles over the top, and what answers it. */
  bright: string;
  drum: string;
  tick: string;
  shake: string;
  hall: { t60: number; dark: number; wet: number };
  /** Louder or softer drums, 1 as written. */
  beat?: number;
  /** The second voice sings a harmony. Off where the scale makes a third sound wrong. */
  harmony?: false;
}

/** How a tune is set: out walking, at night, in town, in a fight, and the rest. */
export type Setting =
  'day' | 'night' | 'town' | 'fight' | 'boss' | 'below' | 'feast' | 'home' | 'sea' | 'title';

export interface TrackDef {
  id: string;
  tune: string;
  band: string;
  set: Setting;
  /** Seconds to an eighth, where it is not the setting's own. */
  eighth?: number;
  /** Semitones up or down. */
  shift?: number;
}
