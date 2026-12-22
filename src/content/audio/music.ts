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

/** Each region's day and night track ids. Nothing plays them by region yet (in-play music is a later ticket). */
export const REGION_MUSIC: Readonly<Record<string, { day: string; night: string }>> = {
  whisperwood: { day: WHISPERWOOD_DAY_TRACK.id, night: WHISPERWOOD_NIGHT_TRACK.id },
  saltreach: { day: SALTREACH_DAY_TRACK.id, night: SALTREACH_NIGHT_TRACK.id },
  ironvale: { day: IRONVALE_DAY_TRACK.id, night: IRONVALE_NIGHT_TRACK.id },
};
