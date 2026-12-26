/**
 * Pacing budgets (POW-M4-12, design/10 and regions/01 section 14). `tools/pacing-ledger` sums the
 * `estMinutes` of authored content by category and region and holds each region against this
 * table. A region's numbers are its planning estimates; `count` is how many pieces the budget
 * assumes, so the report can show how much is still to author.
 */
export type PacingCategory =
  | 'dungeons'
  | 'miniDungeons'
  | 'pois'
  | 'requests'
  | 'threads'
  | 'trials15'
  | 'trials30'
  | 'trials50'
  | 'trials75'
  | 'singulars'
  | 'extras';

export interface PacingBudget {
  /** Pieces the budget assumes. */
  count: number;
  /** Minutes the category should reach. */
  minutes: number;
}

export const PACING_LABELS: Readonly<Record<PacingCategory, string>> = {
  dungeons: 'Dungeons',
  miniDungeons: 'Mini-dungeons',
  pois: 'Points of interest',
  requests: 'Requests',
  threads: 'Threads',
  trials15: 'Rank 15 Trials',
  trials30: 'Rank 30 Trials',
  trials50: 'Rank 50 Trials',
  trials75: 'Rank 75 Trials',
  singulars: 'Singulars',
  extras: 'Field boss, Waystones, routes',
};

/** Order the report lists the categories in. */
export const PACING_ORDER: readonly PacingCategory[] = [
  'dungeons',
  'miniDungeons',
  'pois',
  'requests',
  'threads',
  'trials15',
  'trials30',
  'trials50',
  'trials75',
  'singulars',
  'extras',
];

export const PACING_BUDGETS: Readonly<
  Record<string, Readonly<Record<PacingCategory, PacingBudget>>>
> = {
  // regions/01-dawnmeadow section 14: 1,178 minutes, about 20 hours.
  dawnmeadow: {
    dungeons: { count: 4, minutes: 120 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 28, minutes: 290 },
    threads: { count: 5, minutes: 235 },
    trials15: { count: 32, minutes: 192 },
    // Dawnmeadow sets no rank 30 or 50 Trials (planning decision on PR #111).
    trials30: { count: 0, minutes: 0 },
    trials50: { count: 0, minutes: 0 },
    trials75: { count: 0, minutes: 0 },
    singulars: { count: 3, minutes: 90 },
    // One harder way west since POW-M8-38. The Fernside climb's 15 minutes went with it.
    extras: { count: 0, minutes: 75 },
  },
  // regions/02-whisperwood section 14: 1,171 minutes, about 20 hours. Its rank 15 Trials are
  // Dawnmeadow's (the first map's), so it budgets none here.
  whisperwood: {
    dungeons: { count: 4, minutes: 130 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 25, minutes: 255 },
    threads: { count: 5, minutes: 225 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 12, minutes: 120 },
    trials50: { count: 3, minutes: 45 },
    trials75: { count: 0, minutes: 0 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 90 },
  },
  // regions/03-saltreach section 14: 1,143 minutes, about 19 hours. Sailing time between islands is
  // not counted: POW-M8-05 measures it (`npm run sea-report`) and the ledger lists it beside this.
  saltreach: {
    dungeons: { count: 4, minutes: 125 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 25, minutes: 247 },
    threads: { count: 5, minutes: 225 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 12, minutes: 120 },
    trials50: { count: 2, minutes: 30 },
    trials75: { count: 0, minutes: 0 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 90 },
  },
  // regions/04-ironvale section 14: 1,177 minutes, about 20 hours. Time spent running a claimed
  // shaft is Routine time and is not counted (POW-M8-08 part C2).
  ironvale: {
    dungeons: { count: 4, minutes: 140 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 25, minutes: 261 },
    threads: { count: 5, minutes: 225 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 11, minutes: 110 },
    trials50: { count: 3, minutes: 45 },
    trials75: { count: 0, minutes: 0 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 90 },
  },
  // regions/05-sunken-mire section 14: 1,191 minutes, about 20 hours.
  sunken_mire: {
    dungeons: { count: 4, minutes: 135 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 25, minutes: 255 },
    threads: { count: 5, minutes: 225 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 0, minutes: 0 },
    trials50: { count: 0, minutes: 0 },
    trials75: { count: 9, minutes: 180 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 90 },
  },
  // regions/06-frostspine section 14: 1,191 minutes, about 20 hours.
  frostspine: {
    dungeons: { count: 4, minutes: 135 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 25, minutes: 255 },
    threads: { count: 5, minutes: 225 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 0, minutes: 0 },
    trials50: { count: 0, minutes: 0 },
    trials75: { count: 9, minutes: 180 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 90 },
  },
  // regions/07-glass-desert section 14: 1,251 minutes, about 21 hours.
  glass_desert: {
    dungeons: { count: 4, minutes: 135 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 25, minutes: 255 },
    threads: { count: 5, minutes: 225 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 0, minutes: 0 },
    trials50: { count: 0, minutes: 0 },
    trials75: { count: 12, minutes: 240 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 90 },
  },
  // regions/08-the-crown section 14: 1,160 minutes, about 19 hours, once part B's dungeons are in.
  crown: {
    dungeons: { count: 4, minutes: 160 },
    miniDungeons: { count: 12, minutes: 96 },
    pois: { count: 30, minutes: 120 },
    requests: { count: 16, minutes: 184 },
    threads: { count: 4, minutes: 220 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 0, minutes: 0 },
    trials50: { count: 0, minutes: 0 },
    trials75: { count: 6, minutes: 120 },
    singulars: { count: 3, minutes: 90 },
    extras: { count: 0, minutes: 170 },
  },
  // regions/09-the-undercroft: 900 minutes over ten depths, with their five bosses and ten return secrets,
  // and the Underway. Its quest line is told in Hearthford, and so are its three requests.
  undercroft: {
    dungeons: { count: 10, minutes: 570 },
    miniDungeons: { count: 0, minutes: 0 },
    pois: { count: 0, minutes: 0 },
    requests: { count: 0, minutes: 0 },
    threads: { count: 0, minutes: 0 },
    trials15: { count: 0, minutes: 0 },
    trials30: { count: 0, minutes: 0 },
    trials50: { count: 0, minutes: 0 },
    trials75: { count: 0, minutes: 0 },
    singulars: { count: 0, minutes: 0 },
    extras: { count: 0, minutes: 245 },
  },
};

/** A Waystone found, read and attuned, in minutes (counted under `extras`). */
export const WAYSTONE_MINUTES = 5;

/**
 * Content with no region of its own (the Trials the first map shipped with) belongs here: they
 * were authored for the first map, which is Dawnmeadow's home ground.
 */
export const HOME_REGION = 'dawnmeadow';
