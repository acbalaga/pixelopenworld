import { isClue, isHandmade } from '../../../content/world/unwritten/ids';
import { FAR_BELOW } from '../../../content/balance/unwritten';
import { FAR_LANDS } from '../../../content/world/unwritten/lands';
import { FIXTURES } from '../../../content/world/fixtures';
import { UNWRITTEN } from '../../../content/world/unwritten/region';
import { stoneKey } from '../../../content/world/waystones';
import { getComp, query } from '../../kernel/entities';
import type { SimState } from '../../state';
import { stoneOn } from '../../waystoneAt';
import { oddById } from './odd';
import { outpostById } from './outposts';
import { CHUNK_TILES as T } from '../chunk';
import type { Deltas } from '../deltas';
import { newFarState, type FarState } from '../../farState';

/**
 * How the Unwritten's changes are kept (`farState`): called as its chunks come and go.
 */

/** A tile of a chunk, as two letters. */
export const tileCode = (tx: number, ty: number): string => {
  const mod = (v: number): number => ((v % T) + T) % T;
  return (mod(ty) * T + mod(tx)).toString(36).padStart(2, '0');
};
export function isDone(far: FarState | undefined, key: string, code: string): boolean {
  const s = far?.done[key] ?? '';
  for (let i = 0; i < s.length; i += 2) if (s.startsWith(code, i)) return true;
  return false;
}
/** How many things were opened for good. */
export const doneCount = (far: FarState): number =>
  Object.values(far.done).reduce((n, s) => n + s.length / 2, 0);

/** Whether a fixture stays as the player left it: a chest anywhere, and whatever opens in the rooms below. */
const stays = (kind: string, ty: number): boolean =>
  FIXTURES[kind]?.type === 'chest' || (ty >= FAR_BELOW.from * T && FIXTURES[kind] !== undefined);

/** A fixture out there is about to be put away: remembers it, if it is one to remember. */
export function putAway(state: SimState, id: number, kind: string, tx: number, ty: number): void {
  if (!getComp(state.entities, id, 'fixture')?.open || !stays(kind, ty)) return;
  const far = (state.far ??= newFarState());
  const key = `${Math.floor(tx / T)},${Math.floor(ty / T)}`;
  const code = tileCode(tx, ty);
  if (!isDone(far, key, code)) far.done[key] = (far.done[key] ?? '') + code;
}

/** A chunk's things have been placed: what was opened is open, and what was mended works. */
export function setOut(state: SimState, id: number, kind: string, tx: number, ty: number): void {
  const f = getComp(state.entities, id, 'fixture');
  if (!f) return;
  const def = FIXTURES[kind];
  const stone = def?.mends ? stoneOn(UNWRITTEN, tx, ty) : null;
  const open = def?.mends
    ? stone !== null && state.map.waystones.includes(stoneKey(UNWRITTEN, stone.id))
    : stays(kind, ty) &&
      isDone(state.far, `${Math.floor(tx / T)},${Math.floor(ty / T)}`, tileCode(tx, ty));
  if (!open) return;
  f.open = true;
  const body = getComp(state.entities, id, 'body');
  if (body && (def?.type === 'gate' || def?.type === 'door' || def?.type === 'breakable'))
    body.solid = false;
}

/** Finds that stand open where the player is now, and are not written down until they are left. */
export const liveFinds = (state: SimState): number =>
  query(state.entities, 'fixture').filter((id) => {
    const f = getComp(state.entities, id, 'fixture');
    return f?.open === true && FIXTURES[f.kind]?.find === true;
  }).length;

/** What is wrong with a saved record, or null. */
export function farProblem(far: FarState): string | null {
  for (const [key, codes] of Object.entries(far.done)) {
    const tiles = codes.match(/../g) ?? [];
    const ok =
      /^-?\d{1,7},-?\d{1,7}$/.test(key) &&
      codes.length % 2 === 0 &&
      new Set(tiles).size === tiles.length &&
      tiles.every((t) => /^[0-9a-z]{2}$/.test(t) && parseInt(t, 36) < T * T);
    if (!ok) return `opened ${key.slice(0, 40)}`;
  }
  for (const land of far.lands ?? [])
    if (!Object.hasOwn(FAR_LANDS, land)) return `no land ${land.slice(0, 40)}`;
  for (const land of Object.keys(far.foes ?? {}))
    if (!Object.hasOwn(FAR_LANDS, land)) return `no foe of ${land.slice(0, 40)}`;
  if (Object.keys(far.odd ?? {}).some((id) => oddById(id) === null)) return 'no such spot';
  const once = (l: readonly string[]): boolean => new Set(l).size === l.length;
  if (!once(far.seen) || !once(far.read)) return 'found twice';
  const place = (id: string): boolean => isHandmade(id) || outpostById(id) !== null;
  const bad = far.seen.find((id) => !place(id)) ?? far.read.find((id) => !isClue(id));
  return bad === undefined ? null : `no ${bad.slice(0, 40)}`;
}

/** Drops what has grown back from the record of what was gathered. Run once a day, and on the way out. */
export function tidyFar(deltas: Deltas, worldTick: number): void {
  for (const [key, d] of Object.entries(deltas)) {
    for (const [o, delta] of Object.entries(d.objects)) {
      const ready = (delta.node as { readyAt?: number } | undefined)?.readyAt;
      if (ready === undefined || ready <= worldTick) delete d.objects[o];
    }
    if (Object.keys(d.objects).length === 0) delete deltas[key];
  }
}
