import { SIGN_LOOK } from './ids';
import type { FarLand } from './lands';

/**
 * The six great foes (POW-M11-08, design/17, Reasons to go): one to a kind of land. Each keeps to a den out
 * where the land is tier 8 or 9, leaves signs that point to it, and can be settled in a fight or in its own
 * other way, which the signs hint at. The first time, it leaves a piece there is one of.
 */
export type FoePast =
  /** So many of any of these, dropped where it can reach. */
  | { kind: 'give'; items: readonly string[]; qty: number }
  /** Any song played to its end in its hearing. */
  | { kind: 'song' }
  /** Nobody stirs in front of it for this long. */
  | { kind: 'still'; ticks: number }
  /** It is led a dance for this long, and never struck. */
  | { kind: 'outlast'; ticks: number }
  /** It is brought onto a vent as it blows. */
  | { kind: 'bath' };

export interface FoeDef {
  land: FarLand;
  creature: string;
  past: FoePast;
  piece: string;
}

const fish = (names: string): string[] => names.split(' ').map((n) => `item.fish_${n}`);

export const FAR_FOES: Readonly<Record<FarLand, FoeDef>> = {
  grey_marsh: {
    land: 'grey_marsh',
    creature: 'creature.old_sump',
    past: {
      kind: 'give',
      qty: 5,
      items: fish(
        'mudfish loach lamprey fen_eel reed_pike lantern_bream black_tench bowfin walking_catfish swamp_gar blind_carp ice_char snow_smelt ghost_perch blue_burbot glass_pike mirror_carp white_eel moon_perch cloud_trout',
      ),
    },
    piece: 'item.sump_stone',
  },
  white_fells: {
    land: 'white_fells',
    creature: 'creature.hoarmane',
    past: { kind: 'song' },
    piece: 'item.hoarmane_collar',
  },
  red_waste: {
    land: 'red_waste',
    creature: 'creature.noontide',
    past: { kind: 'still', ticks: 180 },
    piece: 'item.noon_scale',
  },
  long_grass: {
    land: 'long_grass',
    creature: 'creature.swathe',
    past: { kind: 'outlast', ticks: 900 },
    piece: 'item.swathe_whisker',
  },
  stone_wood: {
    land: 'stone_wood',
    creature: 'creature.the_last_step',
    past: {
      kind: 'give',
      qty: 5,
      items: [
        'moonwort',
        'cloudberry',
        'edelweiss',
        'frostberry',
        'night_bloom',
        'cloudcress',
        'bog_cotton',
        'cactus_fig',
      ].map((n) => `item.${n}`),
    },
    piece: 'item.green_twig',
  },
  warm_ground: {
    land: 'warm_ground',
    creature: 'creature.kettleback',
    past: { kind: 'bath' },
    piece: 'item.kettle_lid',
  },
};

export const FOE_LANDS = Object.keys(FAR_FOES) as readonly FarLand[];
const BY_CREATURE = new Map(Object.values(FAR_FOES).map((f) => [f.creature, f]));
export const foeOf = (creature: string): FoeDef | null => BY_CREATURE.get(creature) ?? null;

export const signLook = (land: FarLand, dir: number, n: number): string =>
  `${SIGN_LOOK}${land}.${dir}.${n}`;
export const signKind = (land: FarLand, dir: number, n: number): string =>
  `fixture.far_sign_${land}_${dir}_${n}`;
/** How many things there are to read on the signs of each. */
export const SIGNS = 3;
