/**
 * The Crown's harder ways in (POW-M9-08, regions/08 "Ways in and out"). Each stands beside a plain road
 * anybody can walk, so none of them shuts anybody out.
 */
import { CROWN, IRON_DOOR_FLAG } from '../content/balance/crown';
import type { WayNeeds } from '../content/world/crossings';
import type { FixtureDef } from '../content/world/fixtures';
import { countItem, removeItem } from './items';
import { getComp, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { pointsOf } from './skills';
import type { SimState } from './state';

const W = CROWN.ways;

/** What a way asks for that this avatar lacks, or null when it lets them by. */
export function crownWayShut(
  state: SimState,
  who: EntityId,
  needs: Exclude<WayNeeds, 'ford' | 'glide'>,
): string | null {
  if (needs === 'iron')
    return getComp(state.entities, who, 'journal')?.flags.includes(IRON_DOOR_FLAG) ? null : 'iron';
  const n = W[needs];
  if (pointsOf(state, who, n.skill) >= n.points) return null;
  if (needs !== 'soar') return needs;
  // On a Skimmer nobody has to know anything about the wind.
  const tm = state.taming;
  const mount = tm?.mounted ? tm.owned.find((o) => o.id === tm.active)?.kind : undefined;
  return mount === CROWN.drift.skimmer ? null : 'soar';
}

/** Turns the iron door's handle, from its own side. True when it stands open. */
export function openIronDoor(state: SimState, who: EntityId): boolean {
  const j = getComp(state.entities, who, 'journal');
  if (!j) return false;
  if (j.flags.includes(IRON_DOOR_FLAG)) return true;
  if (!W.iron.some((n) => pointsOf(state, who, n.skill) >= n.points)) {
    emit(state.events, { type: 'wayShut', who, way: 'iron', why: 'handle' });
    return false;
  }
  j.flags.push(IRON_DOOR_FLAG);
  emit(state.events, { type: 'ironDoor', who });
  return true;
}

/** Gives a place all it asks for at once, or says what is still missing. */
export function offer(
  state: SimState,
  who: EntityId,
  o: NonNullable<FixtureDef['offering']>,
): void {
  const inv = getComp(state.entities, who, 'inventory');
  const j = getComp(state.entities, who, 'journal');
  if (!inv || !j || j.flags.includes(o.flag)) return;
  const missing = o.items.filter((i) => countItem(inv, i.item) < i.qty);
  if (missing.length > 0) {
    emit(state.events, { type: 'offering', who, flag: o.flag, missing });
    return;
  }
  for (const i of o.items) removeItem(inv, i.item, i.qty);
  j.flags.push(o.flag);
  emit(state.events, { type: 'offering', who, flag: o.flag, missing: [] });
}
