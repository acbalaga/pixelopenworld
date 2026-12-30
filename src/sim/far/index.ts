import { FAR, FAR_GROUND, FAR_WARN } from '../../content/balance/unwritten';
import type { FarLand } from '../../content/world/unwritten/lands';
import { tilesetId } from '../../content/world/tileset';
import { getComp, query, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { feetTile } from '../tide';
import { farTier, landAt } from '../world/far/place';
import { dress, holds, noticed, sightPct, takes, turn } from './creatures';
import type { FarSim } from './hook';

/** The rules of the Unwritten's lands (POW-M11-02, design/17), built on the ones the Continent has. */

const TALL = new Set([0, 1, 2].map((v) => tilesetId(`tile.long_grass_${v}`)));

/** The land of the last tile asked for: the sky, the cold and every creature's eyes ask many times a tick. */
let last: { x: number; y: number; land: FarLand } | null = null;
function landOf(x: number, y: number): FarLand {
  if (last?.x !== x || last.y !== y) last = { x, y, land: landAt(x, y) };
  return last.land;
}

function landNow(state: SimState): FarLand | null {
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  if (!p) return null;
  const t = feetTile(p);
  return landOf(t.x, t.y);
}

/** Whether somebody stands in grass taller than they are. */
export function inTallGrass(state: SimState, who: EntityId): boolean {
  const p = getComp(state.entities, who, 'pos');
  if (!p) return false;
  const t = feetTile(p);
  return TALL.has(state.world?.objectAt?.(t.x, t.y) ?? 0);
}

/** Forgets the warnings of tiers well past where the player is now: they are met again on the next trip. */
function forget(state: SimState): void {
  const who = query(state.entities, 'avatar', 'pos')[0];
  const p = who === undefined ? undefined : getComp(state.entities, who, 'pos');
  if (!p || !state.farMet) return;
  const t = feetTile(p);
  const here = farTier(Math.floor(t.x / 32), Math.floor(t.y / 32));
  for (const k of Object.keys(state.farMet))
    if (Number(k) >= here + FAR_WARN.forget) delete state.farMet[Number(k)];
}

export const FAR_SIM: FarSim = {
  system: (state) => {
    if (state.tick % 30 === 0) forget(state);
  },
  landNow,
  exposure: (_state, tx, ty) => {
    const land = landOf(tx, ty);
    if (land !== 'white_fells' && land !== 'red_waste') return null;
    const tier = farTier(Math.floor(tx / 32), Math.floor(ty / 32));
    return tier >= FAR.bands.harsh ? 'c' : 'b';
  },
  dress,
  turn,
  holds,
  noticed,
  notices: (state, by, who) =>
    (sightPct(state, by) * (inTallGrass(state, who) ? FAR_GROUND.grassNotice : 100)) / 100,
  takes,
};
