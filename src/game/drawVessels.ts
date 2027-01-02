import { BOAT_TIERS } from '../content/balance/boats';
import { DOCK_BY_ID } from '../content/boats';
import { HAZARDS, hazardBlocks } from '../content/sea';
import { Layer } from '../render/renderer';
import { berthTile } from '../sim/boats';
import { railFacing, railNet } from '../sim/railRide';

import type { Scene } from './scene';

/** Boats, their berths, the rocks and reefs they steer round, and the cart on the rails. */
export function createVessels({ state, renderer, atlas, camera }: Scene) {
  // The three boats' frames by facing and sail, found once (POW-M8-05 part B).
  const boatFrames = {
    wake: [0, 1].map((v) => atlas.frame(`fx.wake_${v}`, 'base')),
    hull: new Map<string, number>(),
  };
  const boatFrame = (tier: string, dir: string, sail: string): number => {
    const key = `${tier}.${dir}_${sail}`;
    let h = boatFrames.hull.get(key);
    if (h === undefined) {
      h = atlas.frame(`boat.${tier}`, `${dir}_${sail}`);
      boatFrames.hull.set(key, h);
    }
    return h;
  };
  /** Draws a boat at a tile-foot point. `face` is the avatar's facing (0 north, 2 east, 4 south, 6 west). */
  const drawBoat = (tier: string, face: number, sailUp: boolean, x: number, y: number): void => {
    const dir = face === 0 ? 'n' : face === 4 ? 's' : 'e';
    renderer.drawSprite(
      Layer.Objects,
      boatFrame(tier, dir, sailUp ? 'up' : 'down'),
      x,
      y,
      face === 6,
      1,
    );
  };
  // The cart that is out (POW-M8-07 part D). Its near side is drawn over whoever stands in it.
  const cartFrames: Record<number, number> = {
    0: atlas.frame('prop.rail_cart', 'n'),
    2: atlas.frame('prop.rail_cart', 'e'),
    4: atlas.frame('prop.rail_cart', 's'),
    6: atlas.frame('prop.rail_cart', 'e'),
  };
  const drawCart = (x: number, y: number): void => {
    const r = state.rail;
    const net = railNet(state);
    if (!r || !net) return;
    const face = railFacing(net, r.track, r.s, r.dir);
    renderer.drawSprite(Layer.Objects, cartFrames[face] as number, x, y + 1, face === 6, 1);
  };
  const hazardFrames = {
    rock: atlas.frame('sea.rock', 'base'),
    dry: atlas.frame('sea.reef_dry', 'base'),
    awash: atlas.frame('sea.reef_awash', 'base'),
  };
  /** Rocks and reefs in view (POW-M8-05 part C): a reef the tide has covered is drawn pale and flat. */
  const drawHazards = (): void => {
    const list = HAZARDS[state.region ?? ''];
    if (!list) return;
    const x0 = camera.x - 16;
    const y0 = camera.y - 16;
    const x1 = camera.x + renderer.width + 16;
    const y1 = camera.y + renderer.height + 32;
    for (const h of list) {
      const x = h.x * 16 + 8;
      const y = h.y * 16 + 14;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const f =
        h.kind === 'rock'
          ? hazardFrames.rock
          : hazardBlocks(h, state.world?.tideHeight ?? -1)
            ? hazardFrames.dry
            : hazardFrames.awash;
      renderer.drawSprite(Layer.Objects, f, x, y, false, 1);
    }
  };
  const berths = new Map<string, { x: number; y: number }>();
  /** The boats lying at their berths in view, sails down, bow east. */
  const drawBerthed = (): void => {
    if (state.region !== 'saltreach') return;
    for (const t of BOAT_TIERS) {
      const boat = state.boats.owned[t];
      if (!boat || !boat.at) continue;
      const dock = DOCK_BY_ID[boat.at];
      if (!dock) continue;
      // Low water moves a berth out to the sea.
      const at = `${dock.id}${Math.floor((state.world?.tideHeight ?? 0) / 10)}`;
      let b = berths.get(at);
      if (!b) {
        const found = berthTile(state, dock);
        if (!found) continue;
        b = found;
        berths.set(at, b);
      }
      // Tiers lying at one berth stand a little apart so each can be seen.
      const off = BOAT_TIERS.indexOf(t) * 12;
      drawBoat(t, 2, false, b.x * 16 + 8, b.y * 16 + 14 + off);
    }
  };
  /** What a boat under way leaves behind it. */
  const wake = boatFrames.wake;
  return { drawBoat, drawCart, drawHazards, drawBerthed, wake };
}
