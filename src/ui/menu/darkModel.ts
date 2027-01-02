import { FAR_MAP_STRINGS as D } from '../../content/strings/unwritten';
import { isBelow } from '../../content/world/unwritten/slot';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { FAR_WAYS, farLanding } from '../../content/world/unwritten/ways';
import { farSim } from '../../sim/far/hook';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';
import { feetTile } from '../../sim/tide';
import { stoneIn } from '../../sim/waystoneAt';
import { mapView, stonesFor, type MapContext, type MapView, type PlaceView } from './mapModel';

/**
 * The map of the Unwritten (POW-M11-06, design/17, The dark map). It never draws itself: there are the
 * Waystones the player has mended, by name, the four ways out, and the player. Nothing else is ever on it,
 * not even what a request asks for.
 */
export function darkMapView(state: SimState, who: EntityId, ctx: MapContext): MapView {
  const p = getComp(state.entities, who, 'pos');
  const player = p ? feetTile(p) : null;
  const under = player !== null && isBelow(player.y);
  const stones = stonesFor(state, who, UNWRITTEN);
  const places = [
    ...FAR_WAYS.map((w): PlaceView => {
      const { x, y } = farLanding(w);
      return { key: `way.${w.id}`, kind: 'landmark', name: D.ways[w.id], x, y };
    }),
    ...stones.flatMap((s): PlaceView[] => {
      const at = s.region ? null : stoneIn(UNWRITTEN, s.id);
      if (!at) return [];
      return [{ key: `waystone.${s.id}`, kind: 'waystone', name: s.name, x: at.x, y: at.y }];
    }),
  ];
  return {
    ...{ region: ctx.region, regionName: ctx.regionName, player, places, stones },
    outside: under ? (farSim(state)?.through(player.x, player.y, 'up') ?? null) : null,
    ...{ sheet: null, percent: 0, revealed: 0, points: 0, tides: '' },
    ...{ marks: [], notes: [], edges: [], own: [] },
  };
}

/** The map of wherever the player is. */
export const mapHere = (state: SimState, who: EntityId, ctx: MapContext): MapView =>
  (ctx.region === UNWRITTEN ? darkMapView : mapView)(state, who, ctx);
