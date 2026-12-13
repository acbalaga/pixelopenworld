import { AUTOMATION } from '../../content/balance/automation';
import { PATROL_ZONES } from '../../content/automation/patrol';
import { ITEMS } from '../../content/items';
import { zoneIdAtTile } from '../../content/world/regions/dawnmeadow/zones';
import { bossSettled } from '../automation/routine';
import { getComp, type EntityId } from '../kernel/entities';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';

/**
 * What Patrol asks before it runs (POW-M7-06, design/06 Patrol). Each requirement has a reason in
 * words (`content/strings/patrol.ts`). Pure reads.
 */
export type PatrolNeed = 'boss' | 'bestiary' | 'weapon' | 'tactics';

export interface PatrolCheck {
  need: PatrolNeed;
  ok: boolean;
  /** Bestiary: the first creature short of its hand kills, and how many it has of how many. */
  creature?: string;
  have?: number;
  want?: number;
}

/** The tile the avatar's feet are on. */
export function feetTile(state: SimState, who: EntityId): { tx: number; ty: number } | null {
  const p = getComp(state.entities, who, 'pos');
  return p ? { tx: Math.floor(p.x / SUBPX / 16), ty: Math.floor((p.y / SUBPX - 1) / 16) } : null;
}

/** The Patrol zone at a region tile, or null. */
export function zoneAt(state: SimState, tx: number, ty: number): string | null {
  if (state.region !== 'dawnmeadow') return null;
  const z = zoneIdAtTile(tx, ty);
  return z && PATROL_ZONES[z] ? z : null;
}

/** The Patrol zone the avatar stands in, or null. */
export function zoneHere(state: SimState, who: EntityId): string | null {
  const t = feetTile(state, who);
  return t ? zoneAt(state, t.tx, t.ty) : null;
}

/** Kills of a creature made by hand: the ledger's count less those made while Patrol drove. */
export function handKills(state: SimState, creature: string): number {
  const all = state.ledger.kills[creature] ?? 0;
  return Math.max(0, all - (state.automation.patrol.autoKills[creature] ?? 0));
}

/** The tier of the worn main-hand weapon, or 0 with none. */
export function weaponTier(state: SimState, who: EntityId): number {
  const main = getComp(state.entities, who, 'inventory')?.equipment.main;
  return main ? (ITEMS[main.item]?.tier ?? 0) : 0;
}

/** Every requirement for a zone, in order, met or not. */
export function patrolChecks(state: SimState, who: EntityId, zone: string): PatrolCheck[] {
  const z = PATROL_ZONES[zone];
  const out: PatrolCheck[] = [{ need: 'boss', ok: bossSettled(state, who) }];
  const want = AUTOMATION.patrol.handKills;
  const short = (z?.all ?? []).find((c) => handKills(state, c) < want);
  out.push(
    short === undefined
      ? { need: 'bestiary', ok: z !== undefined }
      : { need: 'bestiary', ok: false, creature: short, have: handKills(state, short), want },
  );
  out.push({ need: 'weapon', ok: weaponTier(state, who) >= (z?.tier ?? Infinity) });
  out.push({ need: 'tactics', ok: state.automation.tactics.rules.length > 0 });
  return out;
}

/**
 * Why Patrol cannot start for the avatar where it stands, or null. `zone` (not in a Patrol zone)
 * and `asleep` come before the four requirements.
 */
export function whyNotPatrol(
  state: SimState,
  who: EntityId,
): { why: string; creature?: string } | null {
  if (state.automation.sleep) return { why: 'asleep' };
  if (getComp(state.entities, who, 'fighter')?.state === 'dead') return { why: 'dead' };
  const zone = zoneHere(state, who);
  if (!zone) return { why: 'zone' };
  const miss = patrolChecks(state, who, zone).find((c) => !c.ok);
  if (!miss) return null;
  return miss.creature ? { why: miss.need, creature: miss.creature } : { why: miss.need };
}
