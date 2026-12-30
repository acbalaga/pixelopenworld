/**
 * Twists (POW-M11-03, design/17): what a creature of the Continent has turned into out here. Each is one
 * thing you can see and one rule. Percents are of the creature's own. A creature has at most one before
 * chunk 105, and two after.
 */
export type FarTwist =
  'old' | 'paired' | 'loud' | 'shelled' | 'restless' | 'bright' | 'thieving' | 'buried';

export interface FarTwistDef {
  id: FarTwist;
  /** Put before its name. */
  name: string;
  hpPct?: number;
  powerPct?: number;
  speedPct?: number;
  noticePct?: number;
  /** How big it is drawn. */
  sizePct?: number;
  /** What a blow does to it from ahead while it has its balance, percent. */
  frontPct?: number;
  /** What a blow does to it while its other stands within `twinPx`. */
  twinPct?: number;
  twinPx?: number;
  /** It calls whatever is this near when it notices somebody, px. */
  callPx?: number;
  /** It gives ground after every strike and never stands idle. */
  restless?: true;
  /** The light it throws, px. */
  lightPx?: number;
  steals?: true;
  /** It waits under the ground until somebody is this near, px. */
  buriedPx?: number;
  /** Twists it can't have beside it. */
  not?: readonly FarTwist[];
}

export const FAR_TWISTS: Readonly<Record<FarTwist, FarTwistDef>> = {
  old: {
    id: 'old',
    name: 'Old',
    hpPct: 150,
    powerPct: 115,
    speedPct: 62,
    sizePct: 200,
    not: ['restless', 'buried'],
  },
  paired: { id: 'paired', name: 'Paired', hpPct: 72, powerPct: 82, twinPct: 65, twinPx: 44 },
  loud: { id: 'loud', name: 'Loud', callPx: 170 },
  shelled: { id: 'shelled', name: 'Shelled', hpPct: 80, speedPct: 88, frontPct: 30 },
  restless: {
    id: 'restless',
    name: 'Restless',
    hpPct: 85,
    speedPct: 118,
    restless: true,
    not: ['old', 'buried'],
  },
  bright: { id: 'bright', name: 'Bright', noticePct: 125, lightPx: 74, not: ['buried'] },
  thieving: { id: 'thieving', name: 'Thieving', speedPct: 112, steals: true },
  buried: { id: 'buried', name: 'Buried', buriedPx: 46, not: ['old', 'restless', 'bright'] },
};

export const FAR_TWIST_IDS = Object.keys(FAR_TWISTS) as readonly FarTwist[];
