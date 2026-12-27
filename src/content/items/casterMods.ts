import { MAGIC, type MagicTier } from '../balance/magic';
import type { Mod } from './affixes';

/** What caster cloth and charms do for their wearer (POW-M9-18), read from `balance/magic.ts`. */

export type CasterPart = keyof typeof MAGIC.cloth.share;

/** The mods of one piece of caster cloth: its share of the set of its tier. */
export function casterMods(part: CasterPart, tier: MagicTier): readonly Mod[] {
  const C = MAGIC.cloth;
  const of = (n: number): number => Math.round((n * C.share[part]) / 100);
  return [
    { stat: 'spellPct', pct: of(C.spellPct[tier]) },
    { stat: 'focMax', add: of(C.focMax[tier]) },
    { stat: 'focRegen', pct: of(C.focRegen[tier]) },
    { stat: 'hpMax', add: of(C.hpMax[tier]) },
  ];
}

/** The mods of a charm or an amulet. */
export const charmMods = (tier: MagicTier): readonly Mod[] => [
  { stat: 'focMax', add: MAGIC.charm.focMax[tier] },
];
