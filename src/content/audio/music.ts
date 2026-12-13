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

/** Each region's day and night track ids. Nothing plays them by region yet (in-play music is a later ticket). */
export const REGION_MUSIC: Readonly<Record<string, { day: string; night: string }>> = {
  whisperwood: { day: WHISPERWOOD_DAY_TRACK.id, night: WHISPERWOOD_NIGHT_TRACK.id },
};
