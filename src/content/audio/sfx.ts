import { INSTRUMENTS as I } from './instruments';
import type {
  CallDef,
  EffectDef,
  HissDef,
  InstrumentDef,
  LayerDef,
  SkinDef,
  StruckDef,
} from './types';

/**
 * The game's effects (POW-M12-34), made of the same wood, string and skin as its music, so a coin and
 * a chime belong to the tune they ring over. Notes keep to D, G and A, which sit in every land's scale.
 */

const play = (
  def: InstrumentDef,
  notes: string,
  o: Omit<LayerDef, 'play' | 'notes'> = {},
): LayerDef => ({
  play: def,
  notes,
  ...o,
});
/** Noise that moves: cloth, water, leaves, a blade. */
const air = (
  hz: number,
  to: number,
  attack: number,
  ring: number,
  gain = 1,
  q = 1.1,
  o: Omit<LayerDef, 'play'> = {},
): LayerDef => ({ play: { kind: 'hiss', hz, to, q, attack, ring, gain } satisfies HissDef, ...o });
const thud = (hz: number, ring: number, slap: number, gain = 1, tone = 900, at = 0): LayerDef => ({
  play: { kind: 'skin', hz, drop: 0.8, ring, slap, tone, gain } satisfies SkinDef,
  at,
});

/** A dry knock of wood, and a ring of iron. */
const WOOD: StruckDef = {
  kind: 'struck',
  modes: [
    [1, 1, 1],
    [2.7, 0.5, 0.5],
    [5.1, 0.2, 0.3],
  ],
  ring: 0.16,
  knock: 0.8,
};
const IRON: StruckDef = {
  kind: 'struck',
  modes: [
    [1, 0.6, 0.6],
    [2.76, 1, 1],
    [5.4, 0.7, 0.7],
    [8.9, 0.4, 0.4],
  ],
  ring: 0.7,
  soft: 7000,
  knock: 0.5,
};
const COIN: StruckDef = {
  kind: 'struck',
  modes: [
    [1, 1, 1],
    [1.52, 0.8, 0.8],
    [2.9, 0.4, 0.5],
  ],
  ring: 0.55,
};

const fx = (
  id: string,
  layers: readonly LayerDef[],
  o: Partial<Omit<EffectDef, 'id' | 'layers'>> = {},
): EffectDef => ({ id: `sfx.${id}`, bus: 'effects', vary: 0.05, level: -22, layers, ...o });

/** A creature's two calls: seeing somebody, and the end of it. */
function voice(
  name: string,
  notice: Partial<CallDef> & { dur?: number },
  die: typeof notice,
  gain = 1,
): EffectDef[] {
  const one = (o: Partial<CallDef> & { dur?: number }, g: number): LayerDef => {
    const { dur = 0.12, ...c } = o;
    return {
      play: {
        kind: 'call',
        bend: [300, 330, 280],
        rasp: 0.5,
        air: 0.08,
        mouth: 900,
        attack: 0.012,
        release: 0.1,
        ...c,
        gain: g * (c.gain ?? 1) * gain,
      },
      dur,
    };
  };
  return [
    fx(`${name}_notice`, [one(notice, 0.8)], { vary: 0.1, level: -24 }),
    fx(`${name}_die`, [one({ ...notice, ...die }, 0.9)], { vary: 0.08, hall: 0.2, level: -22 }),
  ];
}

const CREATURES: readonly EffectDef[] = [
  ...voice(
    'creature',
    { bend: [300, 420, 380], mouth: 1000 },
    { bend: [360, 260, 120], dur: 0.3, release: 0.2 },
  ),
  ...voice(
    'squeak',
    { bend: [1100, 1500, 1350], rasp: 0.1, mouth: 2200, dur: 0.06 },
    { bend: [1400, 1000, 500], dur: 0.16 },
  ),
  ...voice(
    'chirp',
    { bend: [1800, 2500, 2100], rasp: 0.05, air: 0.03, mouth: 2600, flutter: [26, 0.9], dur: 0.14 },
    { bend: [2200, 1500, 800], dur: 0.2 },
    0.8,
  ),
  ...voice(
    'screech',
    { bend: [900, 1450, 1050], rasp: 0.7, air: 0.2, mouth: 1900, dur: 0.22 },
    { bend: [1300, 900, 380], dur: 0.34, release: 0.2 },
    0.6,
  ),
  ...voice(
    'bark',
    { bend: [240, 330, 190], rasp: 0.85, air: 0.14, mouth: 850, dur: 0.09 },
    { bend: [330, 240, 110], dur: 0.3 },
  ),
  ...voice(
    'snort',
    { bend: [130, 110, 90], rasp: 0.5, air: 0.7, mouth: 620, flutter: [32, 0.6], dur: 0.16 },
    { bend: [210, 150, 75], air: 0.35, dur: 0.38 },
  ),
  ...voice(
    'buzz',
    { bend: [230, 260, 240], rasp: 1, air: 0.05, mouth: 1500, flutter: [44, 0.7], dur: 0.24 },
    { bend: [260, 180, 70], dur: 0.26 },
    0.6,
  ),
  ...voice(
    'click',
    { bend: [1500, 1200, 900], rasp: 0.4, air: 0.5, mouth: 2400, flutter: [34, 1], dur: 0.1 },
    { bend: [1200, 800, 300], dur: 0.22 },
    0.8,
  ),
  ...voice(
    'squelch',
    { bend: [170, 320, 130], rasp: 0.3, air: 0.4, mouth: 520, dur: 0.14 },
    { bend: [300, 150, 70], air: 0.5, dur: 0.34 },
  ),
  ...voice(
    'rattle',
    { bend: [700, 720, 700], rasp: 0.3, air: 0.75, mouth: 2700, flutter: [28, 1], dur: 0.28 },
    { bend: [700, 500, 260], dur: 0.45 },
    0.9,
  ),
  ...voice(
    'rustle',
    {
      bend: [500, 700, 600],
      rasp: 0.1,
      air: 0.95,
      mouth: 2100,
      flutter: [13, 0.8],
      dur: 0.24,
      attack: 0.05,
    },
    { bend: [600, 400, 240], dur: 0.42 },
    1.1,
  ),
  ...voice(
    'crumble',
    { bend: [90, 80, 70], rasp: 0.6, air: 0.7, mouth: 420, flutter: [19, 0.8], dur: 0.26 },
    { bend: [90, 60, 40], dur: 0.6, release: 0.3 },
    1.3,
  ),
  ...voice(
    'wisp',
    {
      bend: [620, 940, 820],
      rasp: 0,
      air: 0.1,
      mouth: 1200,
      flutter: [7, 0.4],
      dur: 0.3,
      attack: 0.06,
      release: 0.25,
    },
    { bend: [900, 620, 240], dur: 0.5, release: 0.3 },
  ),
  ...voice(
    'roar',
    {
      bend: [85, 130, 95],
      rasp: 0.95,
      air: 0.25,
      mouth: 560,
      flutter: [21, 0.5],
      dur: 0.5,
      attack: 0.05,
      release: 0.3,
    },
    { bend: [130, 90, 42], dur: 0.9, release: 0.5 },
    1.4,
  ),
];

export const SFX: readonly EffectDef[] = [
  // Menus: a fingernail on wood, two strings up to open, two down to shut, and a hand laid on them for no.
  fx('ui_tap', [play(WOOD, 'D6', { gain: 0.5 })], { level: -31, bus: 'ui', vary: 0.02 }),
  fx(
    'ui_open',
    [play(I.lute, 'D4 A4', { gap: 0.055, vel: 0.6, gain: 0.6 }), air(1800, 2600, 0.03, 0.07, 0.35)],
    { level: -28, bus: 'ui', vary: 0 },
  ),
  fx(
    'ui_close',
    [play(I.lute, 'A4 D4', { gap: 0.055, vel: 0.5, gain: 0.5 }), air(2200, 1400, 0.02, 0.06, 0.3)],
    { level: -31, bus: 'ui', vary: 0 },
  ),
  fx(
    'error',
    [play(I.low, 'D3+Eb3', { dur: 0.09, vel: 0.8, gain: 0.9 }), thud(120, 0.12, 0.3, 0.4)],
    { level: -23, vary: 0 },
  ),

  // Feet, by what is under them.
  fx('step', [air(900, 500, 0.008, 0.045, 0.5), thud(95, 0.09, 0.1, 0.18)], {
    level: -38,
    vary: 0.15,
  }),
  fx('step_stone', [air(2600, 1500, 0.002, 0.02, 0.4), play(WOOD, 'G4', { gain: 0.16 })], {
    level: -38,
    vary: 0.12,
  }),
  fx('step_wood', [play(WOOD, 'D4', { gain: 0.4 }), thud(130, 0.1, 0.1, 0.25)], {
    level: -37,
    vary: 0.12,
  }),
  fx('step_snow', [air(3400, 2200, 0.02, 0.04, 0.5, 1.6), air(1500, 900, 0.03, 0.05, 0.4)], {
    level: -37,
    vary: 0.14,
  }),
  fx('step_sand', [air(1900, 1100, 0.025, 0.05, 0.45)], { level: -38, vary: 0.14 }),
  fx('step_wet', [air(1100, 480, 0.01, 0.07, 0.6, 1.6), air(2600, 1700, 0.02, 0.05, 0.25, 1.4)], {
    level: -36,
    vary: 0.16,
  }),

  // Water and sail.
  fx('splash', [air(900, 380, 0.012, 0.16, 0.9), air(3200, 1800, 0.03, 0.2, 0.4)], {
    level: -25,
    vary: 0.18,
  }),
  fx(
    'plop',
    [
      {
        play: {
          kind: 'call',
          bend: [260, 420, 760],
          rasp: 0,
          air: 0.05,
          mouth: 800,
          attack: 0.004,
          release: 0.07,
        },
        dur: 0.05,
      },
      air(1300, 700, 0.005, 0.06, 0.3),
    ],
    { level: -25, vary: 0.15 },
  ),
  fx('oar', [air(620, 380, 0.05, 0.14, 0.7), play(WOOD, 'D3', { at: 0.02, gain: 0.25 })], {
    level: -31,
    vary: 0.2,
  }),
  fx('sail', [air(420, 900, 0.1, 0.24, 0.9, 0.9), air(1600, 2400, 0.08, 0.12, 0.25)], {
    level: -28,
    vary: 0.12,
  }),

  // Rails and levers.
  fx('rail_tick', [play(IRON, 'D4', { gain: 0.09 }), play(WOOD, 'A3', { gain: 0.25 })], {
    level: -35,
    vary: 0.08,
  }),
  fx('rail_brake', [air(2900, 1900, 0.05, 0.3, 0.55, 4), air(900, 500, 0.02, 0.3, 0.3)], {
    level: -27,
  }),
  fx('rail_lever', [play(WOOD, 'D4', { gain: 0.5 }), play(IRON, 'D3', { at: 0.05, gain: 0.3 })], {
    level: -27,
  }),

  // Blades, bows and magic leaving the hand.
  fx('swing', [air(700, 2100, 0.05, 0.07, 0.75, 1.5)], { level: -30, vary: 0.14 }),
  fx('swing_heavy', [air(380, 1100, 0.09, 0.13, 1, 1.3), thud(70, 0.2, 0, 0.2)], {
    level: -27,
    vary: 0.1,
  }),
  fx(
    'bow',
    [play(I.low, 'A3', { dur: 0.05, vel: 1, gain: 0.7 }), air(1500, 3400, 0.01, 0.09, 0.5, 1.6)],
    { level: -25, vary: 0.08 },
  ),
  fx('fire', [air(500, 1600, 0.05, 0.24, 1, 0.8), air(3600, 2400, 0.02, 0.16, 0.25, 2)], {
    level: -24,
    vary: 0.1,
  }),
  fx(
    'water',
    [air(800, 1900, 0.06, 0.16, 0.7, 2), play(I.drip, 'D5 A5 D6', { gap: 0.04, gain: 0.3 })],
    { level: -26, vary: 0.08 },
  ),
  fx('earth', [thud(62, 0.4, 0.5, 1, 500), air(420, 200, 0.02, 0.24, 0.8)], {
    level: -23,
    vary: 0.08,
  }),
  fx('wind', [air(600, 2600, 0.12, 0.2, 0.9, 2.2)], { level: -27, vary: 0.12 }),
  fx(
    'light',
    [play(I.chime, 'D6 A6', { gap: 0.05, vel: 0.5, gain: 0.5 }), air(4200, 5200, 0.06, 0.14, 0.2)],
    { level: -25, vary: 0.02, hall: 0.4 },
  ),
  fx(
    'dark',
    [
      {
        play: {
          kind: 'call',
          bend: [150, 110, 78],
          rasp: 0.25,
          air: 0.3,
          mouth: 420,
          attack: 0.09,
          release: 0.25,
        },
        dur: 0.16,
      },
    ],
    { level: -25, hall: 0.5 },
  ),
  fx(
    'cast',
    [
      play(I.harp, 'D5 G5 A5', { gap: 0.035, vel: 0.5, gain: 0.45 }),
      air(1400, 2600, 0.05, 0.12, 0.4),
    ],
    { level: -27, vary: 0.03 },
  ),

  // Blows, and what stops them.
  fx('hit_light', [thud(170, 0.14, 0.9, 0.75, 1700), air(1900, 800, 0.001, 0.04, 0.5)], {
    level: -21,
    vary: 0.12,
  }),
  fx(
    'hit_heavy',
    [
      thud(84, 0.34, 1, 1.25, 1000),
      air(1200, 420, 0.001, 0.09, 0.8),
      play(WOOD, 'D3', { gain: 0.4 }),
    ],
    { level: -17, vary: 0.08 },
  ),
  fx('hurt', [thud(110, 0.24, 0.8, 1.1, 700), play(I.chop, 'D3+Eb3', { dur: 0.07, gain: 0.4 })], {
    level: -18,
    vary: 0.06,
  }),
  fx(
    'block',
    [
      play(WOOD, 'G3', { vel: 1, gain: 0.8 }),
      play(IRON, 'D4', { gain: 0.14 }),
      thud(120, 0.14, 0.4, 0.5),
    ],
    { level: -21, vary: 0.08 },
  ),
  fx(
    'parry',
    [play(IRON, 'D5', { vel: 1, gain: 0.5 }), play(I.chime, 'A6', { at: 0.02, gain: 0.3 })],
    { level: -19, vary: 0.03, hall: 0.4 },
  ),
  fx('dodge', [air(500, 1500, 0.05, 0.09, 0.8, 1)], { level: -31, vary: 0.12 }),
  fx(
    'stagger',
    [
      thud(92, 0.3, 0.6, 0.9),
      thud(78, 0.4, 0.6, 1, 900, 0.09),
      play(I.chime, 'D6', { at: 0.09, gain: 0.25 }),
    ],
    { vary: 0.03 },
  ),
  fx('slam', [thud(52, 0.7, 0.9, 1.6, 420), air(500, 160, 0.004, 0.26, 1)], {
    level: -19,
    vary: 0.06,
    hall: 0.2,
  }),
  fx('spit', [air(900, 1700, 0.01, 0.07, 0.8, 2)], { level: -28, vary: 0.12 }),
  fx(
    'fall',
    [
      play(I.fiddle, 'A4 G4 F4 D4', { gap: 0.17, dur: 0.2, gain: 0.7 }),
      thud(66, 0.6, 0.5, 1, 600, 0.5),
    ],
    { level: -20, vary: 0, hall: 0.6 },
  ),
  fx('burn', [air(2700, 1700, 0.02, 0.14, 0.5, 2.4), air(600, 900, 0.03, 0.14, 0.5)], {
    level: -29,
    vary: 0.14,
  }),
  fx(
    'frost',
    [
      play(I.chime, 'A6 D7 G6', { gap: 0.03, vel: 0.5, gain: 0.3 }),
      air(5200, 4000, 0.01, 0.1, 0.3, 2),
    ],
    { level: -28, vary: 0.05, hall: 0.3 },
  ),
  fx(
    'heal',
    [
      play(I.harp, 'D5 F#5 A5 D6', { gap: 0.06, vel: 0.6, gain: 0.55 }),
      play(I.flute, 'A5', { at: 0.1, dur: 0.24, vel: 0.5, gain: 0.3 }),
    ],
    { level: -25, vary: 0, hall: 0.5 },
  ),

  // Hands at work.
  fx(
    'chop',
    [
      play(WOOD, 'D4', { vel: 1, gain: 0.9 }),
      air(1700, 900, 0.001, 0.05, 0.5),
      thud(140, 0.12, 0.4, 0.5),
    ],
    { level: -22, vary: 0.1 },
  ),
  fx('pick', [play(IRON, 'G4', { vel: 0.9, gain: 0.3 }), air(2400, 1200, 0.001, 0.05, 0.6)], {
    level: -23,
    vary: 0.08,
  }),
  fx(
    'rustle',
    [air(2300, 1500, 0.04, 0.09, 0.6, 1.3), air(3100, 2000, 0.05, 0.08, 0.4, 1.3, { at: 0.11 })],
    { level: -28, vary: 0.15 },
  ),
  fx('dig', [air(700, 380, 0.02, 0.12, 0.9), air(1900, 1100, 0.03, 0.08, 0.3, 1.1, { at: 0.07 })], {
    level: -27,
    vary: 0.12,
  }),
  fx('hammer', [play(IRON, 'D5', { vel: 1, gain: 0.5 }), thud(150, 0.1, 0.5, 0.5)], {
    level: -22,
    vary: 0.04,
    hall: 0.2,
  }),
  fx(
    'made',
    [
      play(IRON, 'D5', { vel: 0.8, gain: 0.3 }),
      play(I.lute, 'D4 A4 D5', { at: 0.06, gap: 0.07, gain: 0.7 }),
      play(I.chime, 'A6', { at: 0.24, gain: 0.25 }),
    ],
    { level: -21, vary: 0, hall: 0.3 },
  ),
  fx('bite', [play(I.drip, 'A5 D6', { gap: 0.09, gain: 0.9 }), play(WOOD, 'D6', { gain: 0.3 })], {
    level: -20,
    vary: 0,
  }),
  fx('reel', [play(WOOD, 'A5 A5 A5 A5', { gap: 0.04, gain: 0.3 })], { level: -32, vary: 0.05 }),

  // Things: taken, worn, eaten, paid for.
  fx(
    'pickup',
    [play(I.harp, 'A5 D6', { gap: 0.045, vel: 0.6, gain: 0.6 }), play(WOOD, 'D6', { gain: 0.15 })],
    { level: -26, vary: 0.02 },
  ),
  fx(
    'coin',
    [
      play(COIN, 'D7', { vel: 0.7, gain: 0.3 }),
      play(COIN, 'G7', { at: 0.055, vel: 0.6, gain: 0.26 }),
    ],
    { level: -25, vary: 0.03 },
  ),
  fx(
    'equip',
    [air(900, 1700, 0.03, 0.08, 0.6), play(IRON, 'D5', { at: 0.07, vel: 0.6, gain: 0.16 })],
    { level: -28, vary: 0.05 },
  ),
  fx(
    'eat',
    [air(1500, 900, 0.004, 0.04, 0.7, 1.8), air(1300, 800, 0.004, 0.05, 0.6, 1.8, { at: 0.13 })],
    { level: -29, vary: 0.1 },
  ),
  fx(
    'chest',
    [
      play(WOOD, 'A3 D3', { gap: 0.07, gain: 0.5 }),
      play(I.harp, 'D5 A5 D6 F#6', { at: 0.16, gap: 0.055, gain: 0.6 }),
    ],
    { level: -21, vary: 0, hall: 0.4 },
  ),
  fx('door', [play(WOOD, 'D3 A3', { gap: 0.09, gain: 0.7 }), air(500, 300, 0.05, 0.16, 0.6)], {
    level: -26,
    vary: 0.05,
  }),
  fx(
    'plant',
    [air(800, 450, 0.02, 0.09, 0.7), play(I.harp, 'G5', { at: 0.08, vel: 0.5, gain: 0.35 })],
    { level: -28, vary: 0.06 },
  ),

  // News, small to large. All of it is one rising shape, so bigger news is the same news told longer.
  fx('chime', [play(I.chime, 'D6 A6', { gap: 0.08, vel: 0.7, gain: 0.6 })], {
    level: -22,
    vary: 0,
    hall: 0.5,
  }),
  fx('note', [play(I.lute, 'D5 G5', { gap: 0.09, vel: 0.7, gain: 0.7 })], {
    level: -24,
    vary: 0,
    hall: 0.2,
  }),
  fx(
    'quest',
    [
      play(I.flute, 'D5 G5 A5', { gap: 0.13, dur: 0.14, vel: 0.8, gain: 0.55 }),
      play(I.lute, 'D4+A4', { gain: 0.5 }),
    ],
    { level: -21, vary: 0, hall: 0.4 },
  ),
  fx(
    'done',
    [
      play(I.flute, 'D5 G5 A5 D6', { gap: 0.13, dur: 0.17, vel: 0.9, gain: 0.6 }),
      play(I.lute, 'D4+A4 G4+D5 A4+D5 D4+A4+D5', { gap: 0.13, gain: 0.5 }),
      play(I.chime, 'A6', { at: 0.42, gain: 0.3 }),
    ],
    { level: -19, vary: 0, hall: 0.5 },
  ),
  fx(
    'rank',
    [
      play(I.harp, 'G5 A5 D6', { gap: 0.07, vel: 0.7, gain: 0.7 }),
      play(I.chime, 'D7', { at: 0.18, vel: 0.5, gain: 0.25 }),
    ],
    { level: -23, vary: 0, hall: 0.4 },
  ),
  fx(
    'great',
    [
      play(I.fiddle, 'D4+A4 G4+B4 A4+D5 D5+F#5', { gap: 0.19, dur: 0.22, gain: 0.5 }),
      play(I.flute, 'A5 B5 D6 F#6', { gap: 0.19, dur: 0.24, gain: 0.5 }),
      play(I.chime, 'D6 A6 D7', { at: 0.58, gap: 0.08, gain: 0.35 }),
      thud(98, 0.6, 0.4, 0.8, 1500, 0.57),
    ],
    { level: -18, vary: 0, hall: 0.6 },
  ),
  fx(
    'bell',
    [
      {
        play: {
          kind: 'struck',
          modes: [
            [0.5, 0.5, 1],
            [1, 1, 0.9],
            [1.19, 0.5, 0.7],
            [2, 0.5, 0.5],
            [2.74, 0.3, 0.35],
          ],
          ring: 2.6,
          knock: 0.3,
        },
        notes: 'D5',
        gain: 0.7,
      },
    ],
    { level: -22, vary: 0, hall: 0.6 },
  ),
  fx(
    'mail',
    [
      air(2100, 3000, 0.03, 0.07, 0.4, 1.4),
      play(I.box, 'A5 D6', { at: 0.08, gap: 0.09, gain: 0.5 }),
    ],
    { level: -25, vary: 0, hall: 0.2 },
  ),

  // What a creature does before it strikes.
  fx(
    'creature_warn',
    [
      {
        play: {
          kind: 'call',
          bend: [130, 145, 120],
          rasp: 0.85,
          air: 0.14,
          mouth: 600,
          flutter: [17, 0.45],
          attack: 0.06,
          release: 0.18,
        },
        dur: 0.34,
      },
    ],
    { level: -22 },
  ),
  fx(
    'creature_growl',
    [
      {
        play: {
          kind: 'call',
          bend: [115, 130, 90],
          rasp: 0.95,
          air: 0.2,
          mouth: 680,
          flutter: [26, 0.6],
          attack: 0.02,
          release: 0.12,
        },
        dur: 0.2,
      },
    ],
    { level: -22, vary: 0.1 },
  ),
  fx(
    'charge',
    [
      {
        play: {
          kind: 'call',
          bend: [85, 120, 175],
          rasp: 0.9,
          air: 0.3,
          mouth: 620,
          flutter: [14, 0.5],
          attack: 0.04,
          release: 0.12,
        },
        dur: 0.3,
      },
      thud(70, 0.16, 0.5, 0.6, 600, 0.1),
      thud(74, 0.16, 0.5, 0.7, 600, 0.22),
    ],
    { level: -21, vary: 0.08 },
  ),
  // One shape giving way to another (POW-M10-09).
  fx(
    'shift',
    [
      {
        play: {
          kind: 'call',
          bend: [200, 420, 310],
          rasp: 0.05,
          air: 0.2,
          mouth: 900,
          flutter: [9, 0.5],
          attack: 0.1,
          release: 0.4,
        },
        dur: 0.3,
      },
      play(I.chime, 'D6 G6', { at: 0.2, gap: 0.07, gain: 0.2 }),
    ],
    { level: -22, vary: 0, hall: 0.7 },
  ),
  // A bolt drawn back a long way off, heard through a good deal of rock (POW-M10-05).
  fx('door_far', [thud(58, 0.8, 0.3, 0.9, 260), thud(50, 0.9, 0.2, 1, 220, 0.28)], {
    level: -29,
    vary: 0,
    hall: 1,
  }),
  ...CREATURES,
];
