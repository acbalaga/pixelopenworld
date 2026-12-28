import {
  FORM,
  FORM_IDS,
  formFlag,
  FORMS,
  THIN_TILES,
  type FormDef,
  type FormId,
} from '../content/forms';
import { TILESET } from '../content/world/tileset';
import { roomAt } from '../content/world/rooms';
import type { Command } from './kernel/commands';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { currentRegion } from './region';
import type { SimState } from './state';
import { feetTile } from './tide';
import { dayPhase } from './time';
import { overlapsSolid, TILE_FX, type CollisionGrid } from './systems/collision';

/**
 * The shapes a player can take (POW-M10-09). What is known is a flag on the journal, set by a hidden quest
 * or by the last room. Only which one is on is kept here, and it can always be put off.
 */
export interface FormState {
  on: FormId | null;
  /** The tick it was last changed. */
  at: number;
}

/** The shape someone has on, or none. Only the player has any. */
export function formOf(state: SimState, who: EntityId): FormDef | null {
  const on = state.form?.on;
  return on && getComp(state.entities, who, 'avatar') ? FORMS[on] : null;
}

/** The shapes that are known, in their order. */
export function formsKnown(state: SimState, who: EntityId): FormId[] {
  const flags = getComp(state.entities, who, 'journal')?.flags ?? [];
  return FORM_IDS.filter((id) => flags.includes(formFlag(id)));
}

export function normalForm(raw: Partial<FormState> | undefined): FormState | undefined {
  const on = FORM_IDS.find((id) => id === raw?.on);
  return on ? { on, at: Number.isFinite(raw?.at) ? raw!.at! : 0 } : undefined;
}

/** Why a shape cannot be taken now, or null. Being oneself again is always allowed. */
export function whyNotForm(
  state: SimState,
  who: EntityId,
  steady: boolean,
): 'here' | 'soon' | null {
  if (state.form && state.tick - state.form.at < FORM.every) return 'soon';
  return steady && getComp(state.entities, who, 'fighter')?.state === 'idle' ? null : 'here';
}

/** Takes a shape, or with null is oneself again. `steady` is false in water, on a wall, a sled or a boat. */
export function takeForm(state: SimState, who: EntityId, id: FormId | null, steady: boolean): void {
  if (id === null) return leaveForm(state, who, null);
  if (!formsKnown(state, who).includes(id) || state.form?.on === id) return;
  const why = whyNotForm(state, who, steady);
  if (why) {
    emit(state.events, { type: 'formRefused', who, why });
    return;
  }
  state.form = { on: id, at: state.tick };
  if (state.taming?.mounted) state.taming.mounted = false;
  emit(state.events, { type: 'formChanged', who, form: id, lost: null });
}

export function leaveForm(
  state: SimState,
  who: EntityId,
  lost: 'day' | 'water' | 'down' | null,
): void {
  if (!state.form?.on) return;
  const thin = FORMS[state.form.on].passesThin === true;
  state.form = { on: null, at: state.tick };
  if (thin) stepClear(state, who);
  emit(state.events, { type: 'formChanged', who, form: null, lost });
}

/** Out of the fence a wisp was drifting through, to the nearest clear ground, when it is a body again. */
function stepClear(state: SimState, who: EntityId): void {
  const p = getComp(state.entities, who, 'pos');
  const b = getComp(state.entities, who, 'body');
  const world = state.world;
  if (!p || !b || !world) return;
  const clear = (dx: number, dy: number): boolean =>
    !overlapsSolid(world, {
      x: p.x + dx - Math.floor(b.w / 2),
      y: p.y + dy - b.h,
      w: b.w,
      h: b.h,
    });
  if (clear(0, 0)) return;
  // Quarter tiles outward, the four ways first and then the corners.
  for (let r = TILE_FX / 4; r <= TILE_FX * 3; r += TILE_FX / 4)
    for (const [x, y] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const)
      if (clear(x * r, y * r)) {
        p.x += x * r;
        p.y += y * r;
        return;
      }
}

const HANDS: ReadonlySet<string> = new Set(['attack', 'guard', 'technique', 'perform']);
const TRADE: ReadonlySet<string> = new Set([
  'buy',
  'sell',
  'buyback',
  'mend',
  'haggle',
  'buyRecipe',
  'market',
  'order',
  'shop',
  'quay',
]);

const TALK: ReadonlySet<string> = new Set(['poke', 'hail', 'duel', 'chip', 'friend', 'guildAsk']);

/** True if the shape someone has on refuses a command. It says so, once a second at most. */
export function formRefuses(state: SimState, who: EntityId, c: Command): boolean {
  const f = formOf(state, who);
  if (!f) return false;
  // A guard let go is always heard.
  if (c.type === 'guard' && !c.on) return false;
  const why =
    f.noHands && HANDS.has(c.type)
      ? 'hands'
      : f.noTrade && TRADE.has(c.type)
        ? 'trade'
        : f.unseen && TALK.has(c.type)
          ? 'answer'
          : null;
  if (!why) return c.type === 'companion' && c.op === 'mount';
  if (state.tick % 30 === 0 || c.type !== 'attack')
    emit(state.events, { type: 'formRefused', who, why });
  return true;
}

/** True for daylight on the head: outdoors, by day. */
export function inDaylight(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p || dayPhase(state.worldTick) !== 'day' || currentRegion(state) === 'undercroft')
    return false;
  const t = feetTile(p);
  const room = roomAt(t.x, t.y, currentRegion(state));
  return !room || room.outdoors === true;
}

/** Percent of the usual range someone in a shape is noticed from. */
export function formNoticePct(state: SimState, who: EntityId): number {
  if (formOf(state, who)?.id !== 'shade') return 100;
  const phase = dayPhase(state.worldTick);
  return phase === 'night' || phase === 'dusk' ? FORM.shadeNoticePct : 100;
}

const THIN: ReadonlySet<number> = new Set(
  THIN_TILES.map((t) => (TILESET as readonly string[]).indexOf(t)).filter((i) => i > 0),
);
const THIN_GRIDS = new WeakMap<object, CollisionGrid>();
/** The world as a wisp meets it: a fence or a low field wall is nothing. */
export function thinGrid(w: CollisionGrid, things: CollisionGrid): CollisionGrid {
  let g = THIN_GRIDS.get(w);
  if (!g) {
    g = {
      solidAt: (tx, ty) => (THIN.has(things.objectAt?.(tx, ty) ?? 0) ? 0 : w.solidAt(tx, ty)),
      ...(w.terrainAt ? { terrainAt: (tx, ty, f) => w.terrainAt!(tx, ty, f) } : {}),
      ...(things.objectAt ? { objectAt: (tx, ty) => things.objectAt!(tx, ty) } : {}),
    };
    THIN_GRIDS.set(w, g);
  }
  return g;
}

/** Daylight on a shade, a stone in the water, and anyone who has gone down. Runs after movement. */
export function formSystem(state: SimState, swimming: (who: EntityId) => boolean): void {
  if (!state.form?.on) return;
  for (const who of query(state.entities, 'avatar', 'pools')) {
    const f = formOf(state, who)!;
    const p = getComp(state.entities, who, 'pools')!;
    if (getComp(state.entities, who, 'fighter')?.state === 'dead') leaveForm(state, who, 'down');
    else if (f.noSwim && swimming(who)) leaveForm(state, who, 'water');
    else if (f.hurtByDay && state.tick % FORM.day.every === 0 && inDaylight(state, who)) {
      const least = Math.ceil((p.hpMax * FORM.day.leastPct) / 100);
      p.hp = Math.max(Math.min(p.hp, least), p.hp - Math.ceil((p.hpMax * FORM.day.pct) / 100));
      if (p.hp <= least) leaveForm(state, who, 'day');
    }
  }
}
