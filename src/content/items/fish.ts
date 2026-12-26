import { FISH, type FishDef } from '../fishing/fish';
import { item } from './define';
import type { ItemDef } from './types';

/**
 * Fish (POW-M6-05), from the species table. Value follows difficulty. The two fish that existed
 * before the minigame, and the ones the placeholder paid, keep their items in `materials.ts`.
 */
const VALUE: Readonly<Record<number, number>> = { 1: 6, 2: 13, 3: 24, 4: 52, 5: 0 };
const OLD = new Set(['item.fish_river', 'item.fish_silver']);
/** The sea's catches are worth more: it is tier 3 water (POW-M8-05 part C). */
const SEA_VALUE: Readonly<Record<number, number>> = { 1: 12, 2: 26, 3: 48, 4: 80, 5: 0 };
/** Ironvale's catches, tier 4 water (POW-M8-08 part A): the hot springs and its own streams. */
const IRONVALE_VALUE: Readonly<Record<number, number>> = { 1: 16, 2: 34, 3: 62, 4: 100, 5: 0 };

/** Sunken Mire's catches, tier 5 water (POW-M9-02): the shallows and the deep pools. */
const MIRE_VALUE: Readonly<Record<number, number>> = { 1: 22, 2: 44, 3: 80, 4: 128, 5: 0 };
/** Tier 5 waters: Sunken Mire's, and the Underlake (POW-M9-09). */
const mire = (f: FishDef): boolean => f.region === 'sunken_mire' || f.region === 'undercroft';

/** Frostspine's catches, tier 6 water (POW-M9-04): the ice holes and the meltwater. */
const FROST_VALUE: Readonly<Record<number, number>> = { 1: 28, 2: 56, 3: 102, 4: 164, 5: 0 };
const frost = (f: FishDef): boolean => f.region === 'frostspine';
/** The Glass Desert's, tier 7 water (POW-M9-06): the wells, the oasis and the lake under the salt. */
const DESERT_VALUE: Readonly<Record<number, number>> = { 1: 41, 2: 82, 3: 150, 4: 242, 5: 0 };
/** The Crown's, tier 8 water (POW-M9-08): the palace's ponds and the streets under it. */
const CROWN_VALUE: Readonly<Record<number, number>> = { 1: 58, 2: 116, 3: 212, 4: 344, 5: 0 };
const crown = (f: FishDef): boolean => f.region === 'crown';
const desert = (f: FishDef): boolean => f.region === 'glass_desert';

const ironvale = (f: FishDef): boolean => f.region === 'ironvale' || f.water.includes('hot_spring');
/** Whisperwood's catches, tier 2 water (POW-M8-09 part C): Glimmerpool and the Hushbrook. */
const WHISPERWOOD_VALUE: Readonly<Record<number, number>> = { 1: 9, 2: 18, 3: 34, 4: 66, 5: 0 };
const whisperwood = (f: FishDef): boolean => f.region === 'whisperwood';

export const FISH_ITEMS: readonly ItemDef[] = [
  ...FISH.filter((f) => !OLD.has(f.item) && !f.legend).map((f) =>
    item(f.item, 'material', {
      value: crown(f)
        ? (CROWN_VALUE[f.difficulty] ?? 58)
        : desert(f)
          ? (DESERT_VALUE[f.difficulty] ?? 41)
          : frost(f)
            ? (FROST_VALUE[f.difficulty] ?? 28)
            : mire(f)
              ? (MIRE_VALUE[f.difficulty] ?? 22)
              : ironvale(f)
                ? (IRONVALE_VALUE[f.difficulty] ?? 16)
                : f.water.includes('sea')
                  ? (SEA_VALUE[f.difficulty] ?? 12)
                  : whisperwood(f)
                    ? (WHISPERWOOD_VALUE[f.difficulty] ?? 9)
                    : (VALUE[f.difficulty] ?? 6),
      tier: crown(f)
        ? 8
        : desert(f)
          ? 7
          : frost(f)
            ? 6
            : mire(f)
              ? 5
              : ironvale(f)
                ? 4
                : f.water.includes('sea')
                  ? 3
                  : whisperwood(f) || f.difficulty >= 3
                    ? 2
                    : 1,
      quality: true,
    }),
  ),
  // The legend never stacks twice (once per save) and carries no quality: it is the fish.
  ...FISH.filter((f) => f.legend).map((f) =>
    item(f.item, 'misc', { value: 400, tier: 3, stack: 1 }),
  ),
];
