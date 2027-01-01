import { AFFIXES, parseAffix, type Mod, type ModStat } from '../content/items/affixes';
import { COOKING } from '../content/balance/cooking';
import { CRAFTING as C } from '../content/balance/crafting';
import { ITEMS_BALANCE as IB } from '../content/balance/items';
import { EQUIP_SLOTS } from '../content/items/types';
import { ITEMS } from '../content/items';
import { STATUSES, type StatusId } from '../content/combat/statuses';
import { TECHNIQUE_LIST } from '../content/combat/techniques';
import { FORMS } from '../content/forms';
import { PATHS } from '../content/paths';
import { getComp, type EntityId } from './kernel/entities';
import type { ItemStack, SimState, StatusEntry } from './state';

/**
 * The one path every bonus takes (M3 rule 8). Gear affixes feed it now. Passives, Path gifts and
 * statuses add their own mods here in their tickets. Nothing else may change these numbers.
 */

/** The mods one item stack carries: its affixes, in order. An unknown affix id adds nothing. */
export function stackMods(stack: ItemStack | null | undefined): Mod[] {
  const out: Mod[] = [];
  for (const key of stack?.affixes ?? []) {
    const { id, q } = parseAffix(key);
    const pct = C.affixStrengthPct[q] ?? 100;
    for (const m of AFFIXES[id]?.mods ?? [])
      out.push({
        stat: m.stat,
        ...(m.add !== undefined ? { add: Math.max(1, Math.floor((m.add * pct) / 100)) } : {}),
        ...(m.pct !== undefined ? { pct: Math.max(1, Math.floor((m.pct * pct) / 100)) } : {}),
      });
  }
  return out;
}

/**
 * What a worn piece does by itself (`equip.mods`, POW-M9-18), as strong as its quality and wear
 * leave it.
 */
export function innateMods(stack: ItemStack | null | undefined): Mod[] {
  const def = stack ? ITEMS[stack.item] : undefined;
  if (!stack || !def?.equip?.mods) return [];
  const worn = def.durability !== undefined && (stack.dur ?? def.durability) <= 0;
  const pct = ((IB.qualityPct[stack.q ?? 0] ?? 100) * (worn ? IB.brokenPct : 100)) / 100;
  const scale = (n: number): number => Math.trunc((n * pct) / 100);
  return def.equip.mods.map((m) => ({
    stat: m.stat,
    ...(m.arg !== undefined ? { arg: m.arg } : {}),
    ...(m.add !== undefined ? { add: scale(m.add) } : {}),
    ...(m.pct !== undefined ? { pct: scale(m.pct) } : {}),
  }));
}

/** The innate mods of everything worn. */
export function wornMods(state: SimState, who: EntityId): Mod[] {
  const inv = getComp(state.entities, who, 'inventory');
  return inv ? EQUIP_SLOTS.flatMap((slot) => innateMods(inv.equipment[slot])) : [];
}

/** The unit's active statuses, or an empty list. */
export function statusesOf(state: SimState, who: EntityId): readonly StatusEntry[] {
  return getComp(state.entities, who, 'statuses') ?? [];
}

/** True if the unit has the status. */
export function hasStatus(state: SimState, who: EntityId, id: StatusId): boolean {
  return statusesOf(state, who).some((s) => s.id === id);
}

/**
 * The mods of every status on an entity. A Fed or Baked status takes its pool bonuses from the
 * dish that started it. Statuses of any unit, avatar or creature, go through this one path.
 */
export function statusMods(state: SimState, who: EntityId): Mod[] {
  const list = getComp(state.entities, who, 'statuses');
  if (!list) return [];
  const out: Mod[] = [];
  for (const st of list) {
    const def = STATUSES[st.id as StatusId];
    if (!def) continue;
    if (def.mods) out.push(...def.mods);
    // Shadow: hiding slows you less.
    if (st.id === 'hidden') {
      const more = modAdd([...pathMods(state, who), ...wornMods(state, who)], 'hideSpeedPct');
      if (more) out.push({ stat: 'moveSpeed', pct: more });
    }
    const fed = st.id === 'fed' && st.item ? ITEMS[st.item]?.food?.fed : undefined;
    const bake = st.id === 'baked' && st.item ? ITEMS[st.item]?.food?.fed : undefined;
    const elixir = st.id === 'elixir' && st.item ? ITEMS[st.item]?.elixir : undefined;
    if (elixir) out.push(...elixir.mods);
    if (bake) {
      const part = (n: number): number => Math.floor((n * COOKING.bake.maxPct) / 100);
      out.push(
        { stat: 'hpMax', add: part(bake.hpMax) },
        { stat: 'staMax', add: part(bake.staMax) },
        { stat: 'focMax', add: part(bake.focMax) },
      );
    }
    if (fed) {
      out.push(
        { stat: 'hpMax', add: fed.hpMax },
        { stat: 'staMax', add: fed.staMax },
        { stat: 'focMax', add: fed.focMax },
      );
    }
  }
  return out;
}

/**
 * The mods of the passive techniques the entity knows: the points reach the band, and one learned
 * by practice, a teacher or a manual has been learned. `knows` holds the same rule for actives; it
 * is not called here because it reads skills, which read these mods.
 */
export function passiveMods(state: SimState, who: EntityId): Mod[] {
  const s = getComp(state.entities, who, 'skills');
  if (!s) return [];
  const out: Mod[] = [];
  const flags = getComp(state.entities, who, 'journal')?.flags;
  for (const t of TECHNIQUE_LIST)
    if (
      t.kind === 'passive' &&
      t.passive &&
      (s.points[t.skill] ?? 0) >= t.band &&
      (t.source === 'trial' || flags?.includes(`learned.${t.id}`))
    )
      out.push(...t.passive);
  out.push(...formMods(state, who));
  return out;
}

/** What the shape someone has on does by itself (POW-M10-09). */
export const formMods = (state: SimState, who: EntityId): readonly Mod[] =>
  state.form?.on && getComp(state.entities, who, 'avatar') ? FORMS[state.form.on].mods : [];

/** The gifts of the Paths the entity wears. Only worn Paths give anything. */
export function pathMods(state: SimState, who: EntityId): Mod[] {
  const worn = getComp(state.entities, who, 'paths')?.worn;
  if (!worn) return [];
  const out: Mod[] = [];
  for (const id of worn) out.push(...(PATHS[id]?.gift ?? []));
  return out;
}

/** Every active mod for an entity: what is worn now, and what its statuses do. */
export function activeMods(state: SimState, who: EntityId): Mod[] {
  const out: Mod[] = [];
  const inv = getComp(state.entities, who, 'inventory');
  if (inv) for (const slot of EQUIP_SLOTS) out.push(...stackMods(inv.equipment[slot]));
  out.push(...wornMods(state, who));
  out.push(...statusMods(state, who));
  out.push(...passiveMods(state, who));
  out.push(...pathMods(state, who));
  return out;
}

/** The flat total for a stat. A mod with an `arg` counts only when asked for that `arg`. */
export function modAdd(mods: readonly Mod[], stat: ModStat, arg?: string): number {
  let n = 0;
  for (const m of mods)
    if (m.stat === stat && (m.arg === undefined || m.arg === arg)) n += m.add ?? 0;
  return n;
}

/** The percent total for a stat. A mod with an `arg` counts only when asked for that `arg`. */
export function modPct(mods: readonly Mod[], stat: ModStat, arg?: string): number {
  let n = 0;
  for (const m of mods)
    if (m.stat === stat && (m.arg === undefined || m.arg === arg)) n += m.pct ?? 0;
  return n;
}

/** `base` changed by every mod for `stat`: `(base + adds) * (100 + pcts) / 100`, rounded down. */
export function applyMods(base: number, stat: ModStat, mods: readonly Mod[], arg?: string): number {
  return Math.floor(((base + modAdd(mods, stat, arg)) * (100 + modPct(mods, stat, arg))) / 100);
}
