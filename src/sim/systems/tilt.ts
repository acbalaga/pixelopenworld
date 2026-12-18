/**
 * Tilting decks (POW-M8-06 part B1). A deck is weighed every tick: the avatar, pushed blocks,
 * creatures and ballast (lines not yet cut, barrels stowed) each press on the half of the deck they
 * stand on. The heavier half goes down once it outweighs the other by the margin. On a tipped deck
 * loose blocks and creatures slide to the low side until a wall or another body stops them. The
 * tip is read from the weight every tick, so nothing about it needs saving beyond the fixture.
 */
import { TILT } from '../../content/balance/dungeons';
import { findCreature } from '../../content/registry';
import { FIXTURES } from '../../content/world/fixtures';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { nudge } from './movement';

const TILE = 16;

type Side = 'port' | 'level' | 'starboard';

/** A deck's rectangle in px: left, top, right, bottom. */
function deckRect(state: SimState, id: EntityId): [number, number, number, number] | null {
  const f = getComp(state.entities, id, 'fixture');
  const p = getComp(state.entities, id, 'pos');
  const t = f ? FIXTURES[f.kind]?.tilt : undefined;
  if (!f || !p || !t) return null;
  const x0 = Math.floor(p.x / SUBPX / TILE) * TILE;
  const y0 = Math.floor((p.y / SUBPX - 1) / TILE) * TILE;
  return [x0, y0, x0 + t.w * TILE, y0 + t.h * TILE];
}

const onDeck = (r: [number, number, number, number], x: number, y: number): boolean =>
  x >= r[0] && x < r[2] && y >= r[1] && y < r[3];

/** True if any fixture of this kind is in the state asked for (open, or shut). */
function anyIs(state: SimState, kind: string, open: boolean): boolean {
  for (const id of query(state.entities, 'fixture')) {
    const f = getComp(state.entities, id, 'fixture');
    if (f?.kind === kind && f.open === open) return true;
  }
  return false;
}

/** The weight on each half of a deck, as [port, starboard]. */
export function deckWeights(state: SimState, id: EntityId): [number, number] {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind]?.tilt : undefined;
  const r = deckRect(state, id);
  if (!def || !r) return [0, 0];
  const mid = (r[0] + r[2]) / 2;
  const w: [number, number] = [0, 0];
  const add = (x: number, weight: number): void => {
    w[x < mid ? 0 : 1] += weight;
  };
  const feet = (e: EntityId): { x: number; y: number } | null => {
    const p = getComp(state.entities, e, 'pos');
    return p ? { x: p.x / SUBPX, y: p.y / SUBPX - 1 } : null;
  };
  for (const e of query(state.entities, 'avatar', 'pos')) {
    if (getComp(state.entities, e, 'fighter')?.state === 'dead') continue;
    const q = feet(e);
    if (q && onDeck(r, q.x, q.y)) add(q.x, TILT.weight.avatar);
  }
  for (const e of query(state.entities, 'fixture', 'pos')) {
    const g = getComp(state.entities, e, 'fixture');
    if (!g || FIXTURES[g.kind]?.type !== 'block') continue;
    const q = feet(e);
    if (q && onDeck(r, q.x, q.y)) add(q.x, TILT.weight.block);
  }
  for (const e of query(state.entities, 'ai', 'fighter', 'pos')) {
    if (getComp(state.entities, e, 'fighter')?.state === 'dead') continue;
    const q = feet(e);
    if (q && onDeck(r, q.x, q.y)) add(q.x, TILT.weight.creature);
  }
  for (const b of def.ballast ?? [])
    if (anyIs(state, b.kind, b.while === 'open')) w[b.side === 'port' ? 0 : 1] += b.weight;
  return w;
}

/** Which side of a deck is low, from the weights. */
export function sideFor(port: number, starboard: number, margin: number = TILT.margin): Side {
  if (port - starboard >= margin) return 'port';
  if (starboard - port >= margin) return 'starboard';
  return 'level';
}

/** A creature that is open at each tip (the Drowned Captain) is thrown off balance when its deck tips. */
function openOnTip(state: SimState, r: [number, number, number, number]): void {
  for (const e of query(state.entities, 'ai', 'fighter', 'pos')) {
    const ai = getComp(state.entities, e, 'ai');
    const f = getComp(state.entities, e, 'fighter');
    const p = getComp(state.entities, e, 'pos');
    if (!ai || !f || !p || f.state === 'dead' || !findCreature(ai.creature)?.openOnTilt) continue;
    if (!onDeck(r, p.x / SUBPX, p.y / SUBPX - 1)) continue;
    f.state = 'stagger';
    f.t = 0;
    f.atk = null;
    f.dv = { x: 0, y: 0 };
    emit(state.events, { type: 'staggerBreak', id: e });
  }
}

/** Once per tick: weigh each deck, settle its tip and slide what is loose to the low side. */
export function tiltSystem(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    if (!f || FIXTURES[f.kind]?.type !== 'tilt') continue;
    const r = deckRect(state, id);
    if (!r) continue;
    const [port, starboard] = deckWeights(state, id);
    const side = sideFor(port, starboard, FIXTURES[f.kind]?.tilt?.margin);
    if ((f.tilt ?? 'level') !== side) {
      f.tilt = side;
      emit(state.events, { type: 'deckTilted', id, to: side });
      openOnTip(state, r);
    }
    if (side === 'level') continue;
    const dir = side === 'port' ? -1 : 1;
    const loose = [
      ...query(state.entities, 'fixture', 'pos', 'body').filter(
        (e) => FIXTURES[getComp(state.entities, e, 'fixture')?.kind ?? '']?.type === 'block',
      ),
      ...query(state.entities, 'ai', 'fighter', 'pos', 'body').filter(
        (e) => getComp(state.entities, e, 'fighter')?.state !== 'dead',
      ),
    ];
    for (const e of loose) {
      const p = getComp(state.entities, e, 'pos');
      const b = getComp(state.entities, e, 'body');
      if (!p || !b || b.pass) continue;
      if (!onDeck(r, p.x / SUBPX, p.y / SUBPX - 1)) continue;
      // Keep the body inside the deck: the rail stops what the walls do not.
      const edge = dir < 0 ? r[0] + b.w / SUBPX / 2 : r[2] - b.w / SUBPX / 2;
      const room = Math.abs(edge - p.x / SUBPX) * SUBPX;
      const step = Math.min(TILT.slidePx * SUBPX, Math.floor(room));
      if (step > 0) nudge(state, e, dir * step, 0);
    }
  }
}
