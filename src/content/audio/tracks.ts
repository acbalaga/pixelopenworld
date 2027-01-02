import type { Setting, TrackDef } from './types';

/** Each land's band. Its tune has the land's own name. */
const LANDS = {
  dawnmeadow: 'road',
  whisperwood: 'road',
  saltreach: 'harbor',
  ironvale: 'forge',
  sunken_mire: 'marsh',
  frostspine: 'snow',
  glass_desert: 'sand',
  crown: 'court',
} as const;

const land = (set: Setting): TrackDef[] =>
  Object.entries(LANDS).map(([tune, band]) => ({ id: `music.${tune}_${set}`, tune, band, set }));

/**
 * Everything the game can play (POW-M12-34): a tune, who plays it, and how it is set. The worker makes
 * one the first time it is called for, so a track costs its line here and nothing on the way in.
 */
export const TRACKS: readonly TrackDef[] = [
  { id: 'music.title', tune: 'title', band: 'road', set: 'title' },
  ...land('day'),
  ...land('night'),
  ...land('town'),
  ...land('fight'),
  { id: 'music.undercroft_day', tune: 'undercroft', band: 'deep', set: 'below' },
  { id: 'music.undercroft_night', tune: 'undercroft', band: 'deep', set: 'below', eighth: 0.52 },
  { id: 'music.undercroft_fight', tune: 'undercroft', band: 'deep', set: 'fight', eighth: 0.18 },
  { id: 'music.halls', tune: 'halls', band: 'deep', set: 'below' },
  { id: 'music.wells', tune: 'wells', band: 'marsh', set: 'below' },
  { id: 'music.works', tune: 'halls', band: 'forge', set: 'below', eighth: 0.27, shift: -2 },
  { id: 'music.boss', tune: 'great', band: 'forge', set: 'boss' },
  { id: 'music.boss_deep', tune: 'last', band: 'forge', set: 'boss' },
  { id: 'music.fair', tune: 'fair', band: 'harbor', set: 'feast' },
  { id: 'music.home', tune: 'hearth', band: 'road', set: 'home' },
  { id: 'music.sea', tune: 'saltreach', band: 'harbor', set: 'sea', eighth: 0.25 },
];

/** A land's four tracks. The Undercroft has no town, and the Unwritten no music yet. */
export const LAND_MUSIC: Readonly<
  Record<string, { day: string; night: string; fight: string; town?: string }>
> = Object.fromEntries([
  ...Object.keys(LANDS).map((r) => [
    r,
    {
      day: `music.${r}_day`,
      night: `music.${r}_night`,
      town: `music.${r}_town`,
      fight: `music.${r}_fight`,
    },
  ]),
  [
    'undercroft',
    {
      day: 'music.undercroft_day',
      night: 'music.undercroft_night',
      fight: 'music.undercroft_fight',
    },
  ],
]);
