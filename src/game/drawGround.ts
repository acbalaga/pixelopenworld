import { FIXTURES } from '../content/world/fixtures';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { ChunkRenderer, TILE_PX } from '../render/chunks';
import { farView } from '../render/farHook';
import { Layer } from '../render/renderer';
import { underView } from '../render/under/hook';
import { farLandNow } from '../sim/far/hook';
import { traceBeams } from '../sim/systems/beams';

import { DARK } from './colors';
import type { createFixtures } from './drawFixtures';
import type { Frame, Room, Scene } from './scene';

/** The ground and what lies flat on it, and the black past a closed room's walls. */
export function createGround(
  scene: Scene,
  chunkRenderer: ChunkRenderer,
  { drawFixtures, fixturesIn }: ReturnType<typeof createFixtures>,
  drawFestivals: () => void,
  drawClouds: (now: number) => void,
) {
  const { state, who, renderer, camera, settings, pen, drawn, desertView, crownView } = scene;
  /** Four bands of black over whatever lies past the room's walls: the sea over the Rootway, or rock. */
  const roomWalls = (room: Room): void => {
    const x0 = room.x0 * TILE_PX;
    const y0 = room.y0 * TILE_PX;
    const x1 = room.x1 * TILE_PX;
    const y1 = room.y1 * TILE_PX;
    const vx1 = camera.x + renderer.width;
    const vy1 = camera.y + renderer.height;
    const band = (x: number, y: number, w: number, h: number): void => {
      if (w > 0 && h > 0) renderer.drawRect(Layer.Overhead, x, y, w, h, DARK);
    };
    band(camera.x, camera.y, renderer.width, y0 - camera.y);
    band(camera.x, y1, renderer.width, vy1 - y1);
    band(
      camera.x,
      Math.max(y0, camera.y),
      x0 - camera.x,
      Math.min(y1, vy1) - Math.max(y0, camera.y),
    );
    band(x1, Math.max(y0, camera.y), vx1 - x1, Math.min(y1, vy1) - Math.max(y0, camera.y));
  };
  return (f: Frame): void => {
    const { now, dt, room, view, dark, drawnRoom } = f;
    const still = settings.get().reducedMotion;
    if (f.tunnel) {
      renderer.drawRect(Layer.Ground, view.x, view.y, view.w, view.h, DARK);
      return;
    }
    const time = Math.floor(now / 500);
    chunkRenderer.drawVisible(
      renderer,
      view.x,
      view.y,
      view.w,
      view.h,
      time,
      { x: f.x, y: f.y },
      dt,
    );
    const working = drawnRoom ? fixturesIn(room) : [];
    if (drawnRoom) drawn.now?.drawDungeonFloor(pen, drawnRoom, working, now);
    crownView.now?.drawDrift(pen, view, now, still);
    desertView.now?.drawShade(pen, view);
    if (state.region === UNWRITTEN) farView()?.ground(renderer, state, now);
    drawFixtures(now);
    if (!drawnRoom) drawn.now?.drawHome(pen, state, view, now);
    desertView.now?.drawMirages(pen, who, now, still);
    crownView.now?.drawWarning(pen);
    if (drawnRoom && !dark) drawn.now?.drawWind(pen, working, now);
    else if (farLandNow(state) === 'white_fells') drawn.now?.drawWind(pen, fixturesIn(room), now);
    if (drawnRoom && !dark && working.some((f) => FIXTURES[f.kind]?.type === 'beam'))
      drawn.now?.drawBeams(pen, traceBeams(state).runs, now);
    drawFestivals();
    drawClouds(now);
    if (drawnRoom) drawn.now?.drawNoonRoom(pen, state, who, now);
    if (drawnRoom) drawn.now?.drawCrownBoss(pen, state, now);
    underView()?.draw(pen, state, { x: f.x, y: f.y - 8 }, now);
    if (!room.outdoors) roomWalls(room);
  };
}
