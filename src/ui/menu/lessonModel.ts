import { findNpc } from '../../content/registry';
import { INDEX_NPCS } from '../../content/regionIndex';
import { TRIALS } from '../../content/skills';
import { fill } from '../../content/strings/skills';
import { TRAINER_STRINGS as L } from '../../content/strings/trainers';
import { recipePrice, soldBy } from '../../sim/recipeShop';
import { knowsRecipe } from '../../sim/recipesKnown';
import type { SimState } from '../../sim/state';
import type { Lesson } from '../../sim/trainers';
import { aboutItem } from './model';
import { recipeName, runeNote } from './recipeModel';
import { RECIPE_KINDS, kindOf } from './stationModel';

/** Why a trainer gives no lesson in a skill now, in their pupil's words. Empty when they do. */
export function lessonWhy(l: Lesson, npc: string): string {
  const name = findNpc(npc)?.name ?? '';
  if (l.block === 'cap') return fill(L.why.cap, { name });
  if (l.block === 'coin') return fill(L.why.coin, { n: l.price });
  if (l.block !== 'trial') return '';
  const t = Object.values(TRIALS).find((x) => x.skill === l.skill && x.threshold === l.trial);
  const giver = t && 'npc' in t.giver ? t.giver.npc : npc;
  if (giver === npc) return fill(L.why.trialSelf, { n: l.trial ?? 0 });
  // The Trial may be another region's, whose people are not loaded: the index has every name.
  const who = INDEX_NPCS.find((x) => x.id === giver)?.name ?? '';
  return fill(L.why.trial, { n: l.trial ?? 0, name: who });
}

export interface RecipeOffer {
  id: string;
  name: string;
  tier: number;
  price: number;
  /** What it makes, in words. What goes into it is not told before it is paid for. */
  about: string;
}

/** The recipes a person sells that the player has yet to learn, by tier, then kind, then name (POW-M9-23). */
export const recipesToBuy = (state: SimState, who: number, npc: string): RecipeOffer[] =>
  soldBy(npc)
    .filter((r) => !knowsRecipe(state, who, r.id))
    .map((r) => ({
      id: r.id,
      name: recipeName(r),
      tier: r.tier,
      price: recipePrice(r),
      about: r.enchant ? runeNote(r.enchant) : aboutItem(state, who, r.result),
      kind: RECIPE_KINDS.indexOf(kindOf(r)),
    }))
    .sort((a, b) => a.tier - b.tier || a.kind - b.kind || a.name.localeCompare(b.name));
