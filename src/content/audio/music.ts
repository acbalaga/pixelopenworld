import type { TrackDef } from './types';

// Rows are eighth notes. 16 rows = 2 bars of 4/4. A minor pentatonic leads over Am F C G.
// Percussion notes pick the noise band: C3 low thump, C7 hat.
export const THEME_TRACK: TrackDef = {
  id: 'music.theme',
  bpm: 108,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'square', attack: 0.01, release: 0.12, gain: 0.16 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.01, release: 0.08, gain: 0.3 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.15, release: 0.4, gain: 0.12 } },
    { name: 'perc', instrument: { wave: 'noise', attack: 0, release: 0.05, gain: 0.12 } },
  ],
  patterns: {
    lead1: ['E5:2', 'C5:1', 'D5:1', 'E5:2', 'A5:2', 'G5:2', 'E5:2', 'F5:1', 'E5:1', 'C5:2'],
    lead2: ['G5:2', 'E5:1', 'G5:1', 'C6:2', 'G5:2', 'D5:2', 'G5:2', 'E5:2', 'D5:2'],
    lead3: ['A5:2', 'G5:1', 'E5:1', 'C5:2', 'E5:2', 'F5:3', 'E5:1', 'C5:2', 'A4:2'],
    lead4: ['D5:2', 'E5:2', 'G5:2', 'E5:2', 'A5:4', 'E5:2', '.:2'],
    bassAmF: ['A2:2', 'A3:2', 'A2:2', 'E3:2', 'F2:2', 'F3:2', 'F2:2', 'C3:2'],
    bassCG: ['C3:2', 'C4:2', 'C3:2', 'G3:2', 'G2:2', 'G3:2', 'G2:2', 'D3:2'],
    bassGAm: ['G2:2', 'G3:2', 'G2:2', 'D3:2', 'A2:2', 'A3:2', 'A2:2', 'E3:2'],
    padAmF: ['A3:8', 'F3:8'],
    padCG: ['C4:8', 'B3:8'],
    padGAm: ['B3:8', 'A3:8'],
    perc: [
      'C3:2',
      'C7:1',
      'C7:1',
      'C3:1',
      'C7:1',
      'C7:2',
      'C3:2',
      'C7:1',
      'C7:1',
      'C3:1',
      'C7:1',
      'C7:1',
      'C3:1',
    ],
  },
  order: [
    ['lead1', 'bassAmF', 'padAmF', 'perc'],
    ['lead2', 'bassCG', 'padCG', 'perc'],
    ['lead3', 'bassAmF', 'padAmF', 'perc'],
    ['lead4', 'bassGAm', 'padGAm', 'perc'],
    ['lead3', 'bassAmF', 'padAmF', 'perc'],
    ['lead2', 'bassCG', 'padCG', 'perc'],
    ['lead1', 'bassAmF', 'padAmF', 'perc'],
    ['lead4', 'bassGAm', 'padGAm', 'perc'],
  ],
};

// Whisperwood (regions/02 section 3): slow and hushed. Day is D dorian on a soft triangle lead over
// Dm C; night drops the beat and leaves a sine lead and a long pad over Dm Bb.
export const WHISPERWOOD_DAY_TRACK: TrackDef = {
  id: 'music.whisperwood_day',
  bpm: 84,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.03, release: 0.2, gain: 0.18 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.02, release: 0.1, gain: 0.26 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.3, release: 0.6, gain: 0.12 } },
    { name: 'perc', instrument: { wave: 'noise', attack: 0, release: 0.04, gain: 0.06 } },
  ],
  patterns: {
    lead1: ['D5:3', 'E5:1', 'F5:2', 'A5:2', 'G5:3', 'F5:1', 'E5:4'],
    lead2: ['C5:2', 'D5:2', 'E5:2', 'G5:2', 'F5:3', 'E5:1', 'D5:4'],
    lead3: ['A5:3', 'G5:1', 'F5:2', 'E5:2', 'D5:2', 'B4:2', 'C5:4'],
    lead4: ['D5:6', 'F5:2', 'E5:4', 'D5:4'],
    bassDmC: ['D3:4', 'A2:4', 'C3:4', 'G2:4'],
    bassCDm: ['C3:4', 'G2:4', 'D3:4', 'A2:4'],
    padDmC: ['F3:8', 'E3:8'],
    padCDm: ['E3:8', 'F3:8'],
    perc: ['C7:4', 'C7:2', 'C7:2', 'C7:4', 'C7:4'],
  },
  order: [
    ['lead1', 'bassDmC', 'padDmC', 'perc'],
    ['lead2', 'bassCDm', 'padCDm', 'perc'],
    ['lead3', 'bassDmC', 'padDmC', 'perc'],
    ['lead4', 'bassCDm', 'padCDm', 'perc'],
  ],
};

export const WHISPERWOOD_NIGHT_TRACK: TrackDef = {
  id: 'music.whisperwood_night',
  bpm: 66,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'sine', attack: 0.08, release: 0.5, gain: 0.16 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.05, release: 0.3, gain: 0.2 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.6, release: 1, gain: 0.1 } },
  ],
  patterns: {
    lead1: ['A4:4', 'D5:4', 'C5:4', '.:4'],
    lead2: ['F5:4', 'E5:2', 'D5:2', 'A4:8'],
    lead3: ['D5:4', 'F5:4', 'G5:4', 'F5:2', 'E5:2'],
    lead4: ['D5:12', '.:4'],
    bassDmBb: ['D2:8', 'A#1:8'],
    padDmBb: ['A3:8', 'A#3:8'],
  },
  order: [
    ['lead1', 'bassDmBb', 'padDmBb'],
    ['lead2', 'bassDmBb', 'padDmBb'],
    ['lead3', 'bassDmBb', 'padDmBb'],
    ['lead4', 'bassDmBb', 'padDmBb'],
  ],
};

// Saltreach (regions/03 section 1): salt wind and a busy harbor. Day is A mixolydian, a bright
// triangle lead over a walking bass in A and G; night slows to a sine lead and a long pad over A and F.
export const SALTREACH_DAY_TRACK: TrackDef = {
  id: 'music.saltreach_day',
  bpm: 104,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.02, release: 0.18, gain: 0.18 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.01, release: 0.1, gain: 0.26 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.2, release: 0.5, gain: 0.1 } },
    { name: 'perc', instrument: { wave: 'noise', attack: 0, release: 0.05, gain: 0.07 } },
  ],
  patterns: {
    lead1: ['A5:2', 'C#6:2', 'E6:2', 'D6:2', 'C#6:3', 'B5:1', 'A5:4'],
    lead2: ['G5:2', 'B5:2', 'D6:2', 'C#6:2', 'B5:3', 'A5:1', 'G5:4'],
    lead3: ['E6:3', 'D6:1', 'C#6:2', 'B5:2', 'A5:2', 'G5:2', 'A5:4'],
    lead4: ['A5:4', 'E5:4', 'G5:4', 'A5:4'],
    bassAG: ['A2:4', 'E3:4', 'G2:4', 'D3:4'],
    bassGA: ['G2:4', 'D3:4', 'A2:4', 'E3:4'],
    padAG: ['E4:8', 'D4:8'],
    padGA: ['D4:8', 'E4:8'],
    perc: ['C7:2', '.:2', 'C7:2', 'C7:2', '.:2', 'C7:2', 'C7:4'],
  },
  order: [
    ['lead1', 'bassAG', 'padAG', 'perc'],
    ['lead2', 'bassGA', 'padGA', 'perc'],
    ['lead3', 'bassAG', 'padAG', 'perc'],
    ['lead4', 'bassGA', 'padGA', 'perc'],
  ],
};

export const SALTREACH_NIGHT_TRACK: TrackDef = {
  id: 'music.saltreach_night',
  bpm: 70,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'sine', attack: 0.06, release: 0.5, gain: 0.16 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.04, release: 0.3, gain: 0.2 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.5, release: 1, gain: 0.1 } },
  ],
  patterns: {
    lead1: ['E5:4', 'A5:4', 'G5:4', '.:4'],
    lead2: ['C6:4', 'B5:2', 'A5:2', 'E5:8'],
    lead3: ['A5:4', 'C6:4', 'D6:4', 'C6:2', 'B5:2'],
    lead4: ['A5:12', '.:4'],
    bassAF: ['A2:8', 'F2:8'],
    padAF: ['E3:8', 'F3:8'],
  },
  order: [
    ['lead1', 'bassAF', 'padAF'],
    ['lead2', 'bassAF', 'padAF'],
    ['lead3', 'bassAF', 'padAF'],
    ['lead4', 'bassAF', 'padAF'],
  ],
};

// Ironvale (regions/04 section 1): smoke and stone, a hammer always ringing somewhere. Day is D
// dorian over a stamping bass, with the hammer on the second and fourth beats; night drops to a
// slow sine lead over D and Bb, the fires banked.
export const IRONVALE_DAY_TRACK: TrackDef = {
  id: 'music.ironvale_day',
  bpm: 96,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'square', attack: 0.01, release: 0.14, gain: 0.09 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.01, release: 0.08, gain: 0.28 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.2, release: 0.5, gain: 0.1 } },
    { name: 'perc', instrument: { wave: 'noise', attack: 0, release: 0.06, gain: 0.08 } },
  ],
  patterns: {
    lead1: ['D5:3', 'F5:1', 'A5:4', 'G5:2', 'F5:2', 'E5:4'],
    lead2: ['C5:3', 'E5:1', 'G5:4', 'F5:2', 'E5:2', 'D5:4'],
    lead3: ['A5:2', 'B5:2', 'C6:4', 'B5:2', 'A5:2', 'G5:4'],
    lead4: ['F5:4', 'E5:2', 'C5:2', 'D5:8'],
    bassDC: ['D2:2', 'D2:2', 'A2:2', 'D2:2', 'C2:2', 'C2:2', 'G2:2', 'C2:2'],
    bassCD: ['C2:2', 'C2:2', 'G2:2', 'C2:2', 'D2:2', 'D2:2', 'A2:2', 'D2:2'],
    padDC: ['A3:8', 'G3:8'],
    padCD: ['G3:8', 'A3:8'],
    perc: ['.:4', 'C7:4', '.:4', 'C7:2', 'C7:2'],
  },
  order: [
    ['lead1', 'bassDC', 'padDC', 'perc'],
    ['lead2', 'bassCD', 'padCD', 'perc'],
    ['lead3', 'bassDC', 'padDC', 'perc'],
    ['lead4', 'bassCD', 'padCD', 'perc'],
  ],
};

export const IRONVALE_NIGHT_TRACK: TrackDef = {
  id: 'music.ironvale_night',
  bpm: 64,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'sine', attack: 0.06, release: 0.5, gain: 0.16 } },
    { name: 'bass', instrument: { wave: 'triangle', attack: 0.04, release: 0.3, gain: 0.22 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.5, release: 1, gain: 0.1 } },
  ],
  patterns: {
    lead1: ['D5:6', 'F5:2', 'A5:8'],
    lead2: ['G5:4', 'F5:4', 'D5:8'],
    lead3: ['A4:4', 'D5:4', 'E5:4', 'F5:4'],
    lead4: ['D5:12', '.:4'],
    bassDB: ['D2:8', 'A#1:8'],
    padDB: ['A3:8', 'F3:8'],
  },
  order: [
    ['lead1', 'bassDB', 'padDB'],
    ['lead2', 'bassDB', 'padDB'],
    ['lead3', 'bassDB', 'padDB'],
    ['lead4', 'bassDB', 'padDB'],
  ],
};

// Sunken Mire (regions/05 section 1): flat black water and a plank path. Day is a hollow, unhurried
// tune in A minor that stops as often as it moves, over a drone and a slow drip; night is two notes
// at a time, a long way apart.
export const MIRE_DAY_TRACK: TrackDef = {
  id: 'music.sunken_mire_day',
  bpm: 72,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.02, release: 0.3, gain: 0.2 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.06, release: 0.4, gain: 0.26 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.4, release: 0.8, gain: 0.09 } },
    { name: 'drip', instrument: { wave: 'sine', attack: 0, release: 0.09, gain: 0.06 } },
  ],
  patterns: {
    lead1: ['A4:3', 'C5:1', 'E5:4', '.:2', 'D5:2', 'C5:4'],
    lead2: ['B4:3', 'D5:1', 'G5:4', '.:2', 'E5:2', 'D5:4'],
    lead3: ['C5:2', 'E5:2', 'A5:4', 'G5:2', 'E5:2', '.:4'],
    lead4: ['D5:4', 'B4:4', 'A4:6', '.:2'],
    bassAF: ['A1:8', 'F2:8'],
    bassGA: ['G1:8', 'A1:8'],
    padAF: ['E4:8', 'C4:8'],
    padGA: ['D4:8', 'E4:8'],
    drip: ['.:5', 'E7:1', '.:6', 'B6:1', '.:3'],
  },
  order: [
    ['lead1', 'bassAF', 'padAF', 'drip'],
    ['lead2', 'bassGA', 'padGA', 'drip'],
    ['lead3', 'bassAF', 'padAF', 'drip'],
    ['lead4', 'bassGA', 'padGA', 'drip'],
  ],
};

export const MIRE_NIGHT_TRACK: TrackDef = {
  id: 'music.sunken_mire_night',
  bpm: 54,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'sine', attack: 0.08, release: 0.7, gain: 0.15 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.1, release: 0.6, gain: 0.24 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.8, release: 1.2, gain: 0.08 } },
  ],
  patterns: {
    lead1: ['E5:4', '.:4', 'A4:8'],
    lead2: ['.:6', 'D5:2', 'C5:8'],
    lead3: ['G4:4', '.:6', 'B4:6'],
    lead4: ['A4:10', '.:6'],
    bassA: ['A1:16'],
    bassF: ['F1:16'],
    padA: ['E4:16'],
    padF: ['A3:16'],
  },
  order: [
    ['lead1', 'bassA', 'padA'],
    ['lead2', 'bassF', 'padF'],
    ['lead3', 'bassA', 'padA'],
    ['lead4', 'bassF', 'padF'],
  ],
};

// Frostspine (regions/06 section 1): white light and thin air. Day is a slow bright tune in D with a
// bell on every other bar and a lot of sky between the notes; night is a low hum and one bell.
export const FROST_DAY_TRACK: TrackDef = {
  id: 'music.frostspine_day',
  bpm: 66,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.04, release: 0.5, gain: 0.18 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.1, release: 0.6, gain: 0.24 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.6, release: 1, gain: 0.09 } },
    { name: 'bell', instrument: { wave: 'sine', attack: 0, release: 1.2, gain: 0.08 } },
  ],
  patterns: {
    lead1: ['D5:4', 'F#5:2', 'A5:6', '.:4'],
    lead2: ['G5:4', 'F#5:2', 'E5:6', '.:4'],
    lead3: ['F#5:3', 'A5:3', 'D6:6', '.:4'],
    lead4: ['B5:2', 'A5:2', 'F#5:4', 'D5:4', '.:4'],
    bassDG: ['D2:8', 'G2:8'],
    bassAD: ['A1:8', 'D2:8'],
    padDG: ['A4:8', 'B4:8'],
    padAD: ['E4:8', 'F#4:8'],
    bell: ['D6:1', '.:15'],
    hush: ['.:12', 'A6:1', '.:3'],
  },
  order: [
    ['lead1', 'bassDG', 'padDG', 'bell'],
    ['lead2', 'bassAD', 'padAD', 'hush'],
    ['lead3', 'bassDG', 'padDG', 'bell'],
    ['lead4', 'bassAD', 'padAD', 'hush'],
  ],
};

export const FROST_NIGHT_TRACK: TrackDef = {
  id: 'music.frostspine_night',
  bpm: 50,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'sine', attack: 0.1, release: 0.9, gain: 0.14 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.2, release: 0.8, gain: 0.24 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 1, release: 1.4, gain: 0.08 } },
  ],
  patterns: {
    lead1: ['A5:4', '.:8', 'F#5:4'],
    lead2: ['.:8', 'E5:8'],
    lead3: ['D5:6', '.:10'],
    lead4: ['.:4', 'B4:4', 'D5:8'],
    bassD: ['D2:16'],
    bassB: ['B1:16'],
    padD: ['F#4:16'],
    padB: ['D4:16'],
  },
  order: [
    ['lead1', 'bassD', 'padD'],
    ['lead2', 'bassB', 'padB'],
    ['lead3', 'bassD', 'padD'],
    ['lead4', 'bassB', 'padB'],
  ],
};

// The Glass Desert (regions/07 section 1): heat, distance and a road. Day walks on a low drum of a bass
// in E with a reed tune that keeps turning back on itself; night is cool, wide and nearly empty.
export const DESERT_DAY_TRACK: TrackDef = {
  id: 'music.glass_desert_day',
  bpm: 84,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.03, release: 0.35, gain: 0.18 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.01, release: 0.3, gain: 0.28 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.7, release: 1.1, gain: 0.09 } },
    { name: 'bell', instrument: { wave: 'sine', attack: 0, release: 0.8, gain: 0.07 } },
  ],
  patterns: {
    lead1: ['E4:3', 'F4:1', 'G#4:2', 'A4:4', 'G#4:2', '.:4'],
    lead2: ['B4:3', 'A4:1', 'G#4:2', 'F4:2', 'E4:4', '.:4'],
    lead3: ['A4:2', 'B4:2', 'C5:4', 'B4:2', 'A4:2', '.:4'],
    lead4: ['G#4:2', 'A4:1', 'G#4:1', 'F4:2', 'E4:6', '.:4'],
    walkE: ['E2:3', '.:3', 'E2:2', 'B2:2', '.:2', 'E2:2', '.:2'],
    walkF: ['F2:3', '.:3', 'F2:2', 'C3:2', '.:2', 'E2:2', '.:2'],
    padE: ['B3:8', 'G#3:8'],
    padF: ['A3:8', 'B3:8'],
    bell: ['.:6', 'E6:1', '.:9'],
    hush: ['.:16'],
  },
  order: [
    ['lead1', 'walkE', 'padE', 'bell'],
    ['lead2', 'walkF', 'padF', 'hush'],
    ['lead3', 'walkE', 'padE', 'bell'],
    ['lead4', 'walkF', 'padF', 'hush'],
  ],
};

export const DESERT_NIGHT_TRACK: TrackDef = {
  id: 'music.glass_desert_night',
  bpm: 52,
  rowsPerPattern: 16,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.08, release: 0.8, gain: 0.13 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.2, release: 0.8, gain: 0.24 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 1, release: 1.4, gain: 0.08 } },
  ],
  patterns: {
    lead1: ['E5:4', '.:4', 'C5:2', 'B4:6'],
    lead2: ['.:6', 'A4:4', '.:6'],
    lead3: ['B4:3', 'C5:1', 'B4:4', '.:8'],
    lead4: ['.:4', 'G#4:4', 'E4:8'],
    bassE: ['E2:16'],
    bassA: ['A1:16'],
    padE: ['B3:16'],
    padA: ['C4:16'],
  },
  order: [
    ['lead1', 'bassE', 'padE'],
    ['lead2', 'bassA', 'padA'],
    ['lead3', 'bassE', 'padE'],
    ['lead4', 'bassA', 'padA'],
  ],
};

// The Crown (regions/08 "Identity"): very high, very quiet, bright air. Day is a court dance in C with
// most of the dancers gone; night is one voice in a big room and a bell a long way down.
export const CROWN_DAY_TRACK: TrackDef = {
  id: 'music.crown_day',
  bpm: 76,
  rowsPerPattern: 12,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.02, release: 0.45, gain: 0.17 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.02, release: 0.4, gain: 0.24 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 0.5, release: 1, gain: 0.09 } },
    { name: 'bell', instrument: { wave: 'sine', attack: 0, release: 0.9, gain: 0.07 } },
  ],
  patterns: {
    lead1: ['G5:3', 'E5:1', 'C5:2', 'D5:4', '.:2'],
    lead2: ['E5:3', 'F5:1', 'G5:2', 'A5:5', '.:1'],
    lead3: ['G5:2', 'F5:2', 'E5:2', 'D5:3', 'C5:3'],
    lead4: ['B4:3', 'D5:1', 'G4:2', 'C5:5', '.:1'],
    bassC: ['C3:2', 'G3:2', 'G3:2', 'C3:2', 'G3:2', '.:2'],
    bassF: ['F2:2', 'C3:2', 'C3:2', 'G2:2', 'D3:2', '.:2'],
    padC: ['E4:6', 'G4:6'],
    padF: ['A3:6', 'B3:6'],
    bell: ['.:8', 'C6:2', '.:2'],
    hush: ['.:12'],
  },
  order: [
    ['lead1', 'bassC', 'padC', 'bell'],
    ['lead2', 'bassF', 'padF', 'hush'],
    ['lead3', 'bassC', 'padC', 'hush'],
    ['lead4', 'bassF', 'padF', 'bell'],
  ],
};

export const CROWN_NIGHT_TRACK: TrackDef = {
  id: 'music.crown_night',
  bpm: 50,
  rowsPerPattern: 12,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.06, release: 0.9, gain: 0.13 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.3, release: 0.9, gain: 0.22 } },
    { name: 'pad', instrument: { wave: 'sine', attack: 1, release: 1.4, gain: 0.08 } },
  ],
  patterns: {
    lead1: ['E5:3', '.:3', 'C5:2', 'B4:4'],
    lead2: ['.:4', 'A4:4', '.:4'],
    lead3: ['C5:2', 'D5:2', 'E5:4', '.:4'],
    lead4: ['.:3', 'G4:3', 'A4:6'],
    bassA: ['A2:12'],
    bassF: ['F2:12'],
    padA: ['C4:12'],
    padF: ['A3:12'],
  },
  order: [
    ['lead1', 'bassA', 'padA'],
    ['lead2', 'bassF', 'padF'],
    ['lead3', 'bassA', 'padA'],
    ['lead4', 'bassF', 'padF'],
  ],
};

// The Undercroft (regions/09): one lamp, a drip, and somebody humming a long way along. It has no day, so the
// night is the same tune with the hummer farther off.
export const UNDER_DAY_TRACK: TrackDef = {
  id: 'music.undercroft_day',
  bpm: 54,
  rowsPerPattern: 12,
  channels: [
    { name: 'lead', instrument: { wave: 'triangle', attack: 0.08, release: 0.8, gain: 0.12 } },
    { name: 'bass', instrument: { wave: 'sine', attack: 0.4, release: 1, gain: 0.24 } },
    { name: 'drip', instrument: { wave: 'sine', attack: 0, release: 0.5, gain: 0.06 } },
  ],
  patterns: {
    lead1: ['.:2', 'D4:3', 'F4:1', 'E4:4', '.:2'],
    lead2: ['A3:4', 'C4:2', 'D4:4', '.:2'],
    lead3: ['.:12'],
    lead4: ['F4:2', 'E4:2', 'D4:6', '.:2'],
    bassD: ['D2:12'],
    bassA: ['A2:8', 'C3:4'],
    drip1: ['.:5', 'A5:1', '.:6'],
    drip2: ['.:9', 'D6:1', '.:2'],
  },
  order: [
    ['lead1', 'bassD', 'drip1'],
    ['lead3', 'bassA', 'drip2'],
    ['lead2', 'bassD', 'drip1'],
    ['lead4', 'bassA', 'drip2'],
  ],
};

export const UNDER_NIGHT_TRACK: TrackDef = {
  ...UNDER_DAY_TRACK,
  id: 'music.undercroft_night',
  bpm: 46,
  order: [
    ['lead3', 'bassD', 'drip1'],
    ['lead1', 'bassD', 'drip2'],
    ['lead3', 'bassA', 'drip2'],
    ['lead4', 'bassA', 'drip1'],
  ],
};

/** Each region's day and night track ids. Nothing plays them by region yet (in-play music is a later ticket). */
export const REGION_MUSIC: Readonly<Record<string, { day: string; night: string }>> = {
  whisperwood: { day: WHISPERWOOD_DAY_TRACK.id, night: WHISPERWOOD_NIGHT_TRACK.id },
  saltreach: { day: SALTREACH_DAY_TRACK.id, night: SALTREACH_NIGHT_TRACK.id },
  ironvale: { day: IRONVALE_DAY_TRACK.id, night: IRONVALE_NIGHT_TRACK.id },
  sunken_mire: { day: MIRE_DAY_TRACK.id, night: MIRE_NIGHT_TRACK.id },
  frostspine: { day: FROST_DAY_TRACK.id, night: FROST_NIGHT_TRACK.id },
  glass_desert: { day: DESERT_DAY_TRACK.id, night: DESERT_NIGHT_TRACK.id },
  crown: { day: CROWN_DAY_TRACK.id, night: CROWN_NIGHT_TRACK.id },
  undercroft: { day: UNDER_DAY_TRACK.id, night: UNDER_NIGHT_TRACK.id },
};
