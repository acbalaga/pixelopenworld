import { findNpc } from '../../content/registry';
/**
 * The Chronicle as the journal (POW-M4-22B): what is under way, what is finished, and the recipes
 * the avatar knows. Words only: no position leaves the sim (design/02). Unknown recipes are never
 * listed and no total is given, so discovery is not given away.
 */

import { ITEMS } from '../../content/items';
import { RECIPES } from '../../content/items/recipes';
import type { Craft } from '../../content/items/stations';
import type { RecipeDef } from '../../content/items/types';
import { ITEM_STRINGS } from '../../content/strings/items';
import { REQUEST_STRINGS as RS } from '../../content/strings/requests';
import { SKILLS, TRIALS } from '../../content/skills';
import { fill, TRIAL_STRINGS } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { requestLog, type RequestView } from '../../sim/requestLog';
import type { SimState } from '../../sim/state';
import { trialLog, type TrialLogRow } from './model';
import { ingredientLine, itemName, recipeName } from './recipeModel';

export const CRAFT_ORDER: readonly Craft[] = [
  'cooking',
  'smithing',
  'woodworking',
  'tailoring',
  'alchemy',
  'enchanting',
  'tinkering',
];

export interface UnderWayView {
  /** Active and ready, the pinned one first. */
  requests: RequestView[];
  trials: TrialLogRow[];
}

/** Requests and Trials the avatar has in hand. */
export function underWay(state: SimState, who: number): UnderWayView {
  return {
    requests: requestLog(state, who).filter((r) => r.state !== 'done'),
    trials: trialLog(state, who),
  };
}

export interface FinishedRow {
  kind: 'request' | 'trial';
  /** A stable key for the row and its sheet. */
  key: string;
  title: string;
  /** The state line: who gave it. */
  state: string;
  /** The sheet's words: the asker's own words, or the Trial's intro. */
  desc: string;
  /** The reward line, for a request. */
  reward: string;
}

export interface FinishedView {
  requests: FinishedRow[];
  trials: FinishedRow[];
}

/** Finished requests (newest first, then by title) and passed Trials (by skill name, then rank). */
export function finished(state: SimState, who: number): FinishedView {
  const j = state.entities.comps.journal[who];
  const s = state.entities.comps.skills[who];
  const done = requestLog(state, who)
    .filter((r) => r.state === 'done')
    .map((r) => ({ r, day: j?.requests[r.id]?.doneDay ?? -1 }))
    .sort((a, b) => b.day - a.day || a.r.title.localeCompare(b.r.title));
  const requests = done.map(({ r }): FinishedRow => ({
    kind: 'request',
    key: r.id,
    title: r.title,
    state: r.giver,
    desc: r.ask,
    reward: r.reward,
  }));
  const trials: (FinishedRow & { skill: string; threshold: number })[] = [];
  for (const key of s?.passed ?? []) {
    const t = Object.values(TRIALS).find((d) => `${d.skill}@${d.threshold}` === key);
    // A passed key with no matching Trial is skipped.
    if (!t) continue;
    const skill = SKILLS[t.skill]?.name ?? '';
    const giver = 'npc' in t.giver ? (findNpc(t.giver.npc)?.name ?? '') : '';
    trials.push({
      kind: 'trial',
      key: t.id,
      title: fill(S.journal.trialTitle, { skill }),
      state: giver
        ? fill(S.journal.trialState, { n: t.threshold, giver })
        : fill(S.journal.trialStateNoGiver, { n: t.threshold }),
      desc: TRIAL_STRINGS[t.intro] ?? '',
      reward: '',
      skill,
      threshold: t.threshold,
    });
  }
  trials.sort((a, b) => a.skill.localeCompare(b.skill) || a.threshold - b.threshold);
  return { requests, trials };
}

export interface RecipeRow {
  id: string;
  name: string;
  ingredients: string;
  /** The icon of what it makes, or null for an enchant. */
  icon: string | null;
  /** The Bag holds everything it takes (POW-M8-29). */
  can: boolean;
}

export interface RecipeGroup {
  craft: Craft;
  label: string;
  rows: RecipeRow[];
  /**
   * Cooking only (M6-04): the known rows again, by tier, with how many of each tier are still
   * unknown, shown as silhouettes. Unknown recipes are counted, never named.
   */
  tiers?: { label: string; rows: RecipeRow[]; unknown: number }[];
}

const inBag = (state: SimState, who: number, item: string): number =>
  (state.entities.comps.inventory[who]?.slots ?? []).reduce(
    (n, s) => n + (s?.item === item ? s.qty : 0),
    0,
  );

/** True when the Bag holds all a recipe takes. An enchant also needs a piece to put it on. */
const canMake = (state: SimState, who: number, r: RecipeDef): boolean =>
  !r.enchant && r.ingredients.every((i) => inBag(state, who, i.item) >= i.qty);

/** What a request asks for next: the first step not done of the way furthest along. */
export function nextStep(r: RequestView): { text: string; status: string } {
  const doneWord = RS['request.step.done'];
  const left = r.ways
    .map((w) => ({ w, done: w.steps.filter((s) => s.status === doneWord).length }))
    .sort((a, b) => b.done - a.done)[0];
  const step = left?.w.steps.find((s) => s.status !== doneWord);
  return step ? { text: step.text, status: step.status } : { text: r.giver, status: '' };
}

export interface RecipeSheetView {
  name: string;
  desc: string;
  icon: string | null;
  where: string;
  can: boolean;
  needs: { name: string; icon: string | null; have: number; need: number; text: string }[];
}

/** One known recipe in full. Null for one the player does not know. */
export function recipeSheetView(state: SimState, who: number, id: string): RecipeSheetView | null {
  const r = RECIPES[id];
  if (!r || !(state.entities.comps.inventory[who]?.recipes ?? []).includes(id)) return null;
  const made = ITEMS[r.result];
  return {
    name: recipeName(r),
    desc: made ? (ITEM_STRINGS[made.descKey] ?? '') : '',
    icon: made?.icon ?? null,
    where: fill(S.journal.madeAt, { station: S.craft.title[r.station] ?? r.station }),
    can: canMake(state, who, r),
    needs: r.ingredients.map((i) => {
      const have = inBag(state, who, i.item);
      return {
        name: itemName(i.item),
        icon: ITEMS[i.item]?.icon ?? null,
        have,
        need: i.qty,
        text: fill(S.journal.haveOf, { have, need: i.qty }),
      };
    }),
  };
}

/** The recipes the avatar knows, by craft in the fixed order. A craft with none is left out. */
export function knownRecipes(state: SimState, who: number): RecipeGroup[] {
  const known = new Set(state.entities.comps.inventory[who]?.recipes ?? []);
  const out: RecipeGroup[] = [];
  for (const craft of CRAFT_ORDER) {
    const rows = Object.values(RECIPES)
      .filter((r) => r.craft === craft && known.has(r.id))
      .map((r): RecipeRow => ({
        id: r.id,
        name: recipeName(r),
        ingredients: ingredientLine(r),
        icon: r.result ? (ITEMS[r.result]?.icon ?? null) : null,
        can: canMake(state, who, r),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (rows.length === 0) continue;
    const group: RecipeGroup = { craft, label: S.journal.crafts[craft] ?? craft, rows };
    if (craft === 'cooking') {
      const all = Object.values(RECIPES).filter((r) => r.craft === 'cooking');
      const tiers = [...new Set(all.map((r) => r.tier))].sort((a, b) => a - b);
      group.tiers = tiers.map((t) => ({
        label: S.journal.cookTier.replace('{n}', String(t)),
        rows: rows.filter((row) => RECIPES[row.id]?.tier === t),
        unknown: all.filter((r) => r.tier === t && !known.has(r.id)).length,
      }));
    }
    out.push(group);
  }
  return out;
}
