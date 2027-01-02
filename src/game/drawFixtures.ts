import { FIXTURES } from '../content/world/fixtures';
import { PILLAR } from '../content/world/shutRooms';
import { TILE_PX } from '../render/chunks';
import type { FxFixture } from '../render/dungeonFx';
import { fixtureFrame, openingFrame } from '../render/fixtureFrame';
import { Layer } from '../render/renderer';
import { underView } from '../render/under/hook';
import { isPresent } from '../sim/fixturePresent';
import { entityFlooded } from '../sim/tide';
import { pillarFrame } from '../ui/menu/roomsModel';

import type { createLandDressing } from './landDressing';
import type { Scene } from './scene';

/** Doors, gates, plates, blocks, chests, tablets and Waystones. Portals have no art. */
export function createFixtures(
  scene: Scene,
  { drawPlot, drawPen }: ReturnType<typeof createLandDressing>,
) {
  const { state, who, renderer, atlas, spriteFrame, drawn } = scene;
  /** When each door, gate or chest opened this session, for its opening frames. */
  const openedAt = new Map<number, number>();
  const OPENING_STEP_MS = 90;
  /** Where each block was last drawn, so a push is seen as a slide. Speeds in px a second. */
  const slides = new Map<number, { x: number; y: number }>();
  let slidAt = 0;
  const BLOCK_SPEED = 110;
  const CART_SPEED = 260;
  const SLIDE_MAX = 32 * TILE_PX;
  const drawFixtures = (now: number): void => {
    const e = state.entities;
    for (const id of e.comps.fixture.keys()) {
      const f = e.comps.fixture[id];
      const p = e.comps.pos[id];
      const def = f ? FIXTURES[f.kind] : undefined;
      // Under the tide a fixture is hidden until the tile dries (POW-M8-04 part C).
      if (entityFlooded(state, id)) continue;
      if (f && p && def?.type === 'plot' && def.plot !== undefined) {
        drawPlot(
          def.plot,
          Math.round(p.x / 256) - 8,
          Math.round(p.y / 256) - 16,
          now,
          def.plotTiles,
        );
        continue;
      }
      if (f && p && def?.type === 'pen' && def.pen !== undefined) {
        drawPen(def.pen, Math.round(p.x / 256) - 8, Math.round(p.y / 256) - 16, now);
        continue;
      }
      if (!f || !p || !def?.sprite) continue;
      // A depot's cart is not there while it is out on the line.
      if (def.type === 'railcart' && state.rail?.depot === def.rail) continue;
      // The slab over a hidden way is drawn only while the way is shut.
      if (def.unlockedBy && f.open) continue;
      if (def.openSprite && f.open) {
        renderer.drawSprite(
          Layer.Objects,
          spriteFrame(def.openSprite, 'base'),
          Math.round(p.x / 256),
          Math.round(p.y / 256),
        );
        continue;
      }
      let x = Math.round(p.x / 256);
      let y = Math.round(p.y / 256);
      if (def.type === 'block') {
        // A pushed block slides to its tile, and a cart runs to where it stops.
        const seen = slides.get(id);
        const step = ((now - slidAt) / 1000) * (def.rolls ? CART_SPEED : BLOCK_SPEED);
        if (seen && Math.hypot(x - seen.x, y - seen.y) < SLIDE_MAX) {
          x = seen.x + Math.max(-step, Math.min(step, x - seen.x));
          y = seen.y + Math.max(-step, Math.min(step, y - seen.y));
        }
        slides.set(id, { x, y });
        x = Math.round(x);
        y = Math.round(y);
      }
      if (def.type === 'waystone' && !def.mends) {
        const glow = atlas.anim(def.sprite, 'glow');
        renderer.drawSprite(Layer.Objects, atlas.animFrame(glow, now), x, y);
        continue;
      }
      // A hidden niche is drawn only once Hexing has revealed it.
      if (def.hidden && !f.revealed) continue;
      if (def.when && 'mirage' in def.when) continue;
      if ((def.present || def.when) && !isPresent(state, who, def)) continue;
      let frame = fixtureFrame(def.type, f.open);
      if (def.type === 'door' || def.type === 'gate' || def.type === 'chest') {
        // A fixture opened this session plays its opening frames first. One loaded already open
        // just shows open.
        const since = f.open ? openedAt.get(id) : undefined;
        if (since !== undefined) {
          const k = Math.floor((now - since) / OPENING_STEP_MS);
          const sprite = def.sprite;
          const step = openingFrame(def.type, k, (name) => atlas.has(sprite, name));
          if (step) frame = step;
          else openedAt.delete(id);
        }
      }
      const layer =
        def.type === 'plate' ||
        def.type === 'vent' ||
        (def.type === 'door' && frame === 'open') ||
        (def.type === 'element' && f.open && !def.hidden) ||
        def.flat ||
        (def.type === 'decor' && !def.size)
          ? Layer.Detail
          : Layer.Objects;
      const own = drawn.now?.desertFixture(state, id, now);
      if (own && own.sprite !== def.sprite) frame = 'base';
      if (def.kind === PILLAR) frame = pillarFrame(state, id);
      frame = drawn.now?.crownFrame(state, id, frame) ?? frame;
      frame = underView()?.frame(state, id, frame) ?? frame;
      renderer.drawSprite(
        layer,
        spriteFrame(own?.sprite ?? def.sprite, frame),
        x + (own?.dx ?? 0),
        y,
        false,
        1,
        1,
        // Whoever is on a stair or a ladder is in front of it, not behind (POW-M12-37).
        def.sprite.endsWith('_up') ? -TILE_PX : 0,
      );
      // A sign hangs where it was put (POW-M9-07).
      const sign = drawn.now?.signSprite(f.fed?.[0]);
      if (sign && def.type === 'slot')
        renderer.drawSprite(Layer.Objects, spriteFrame(sign, 'base'), x, y - 6);
    }
    slidAt = now;
  };

  /** The fixtures of a room by tile, as the dungeon drawings want them. */
  const fixturesIn = (r: { x0: number; y0: number; x1: number; y1: number }): FxFixture[] => {
    const out: FxFixture[] = [];
    for (const id of state.entities.comps.fixture.keys()) {
      const f = state.entities.comps.fixture[id];
      const p = state.entities.comps.pos[id];
      if (!f || !p) continue;
      const size = FIXTURES[f.kind]?.flood;
      const tx = Math.floor((p.x / 256 - ((size?.w ?? 1) - 1) * 8) / TILE_PX);
      const ty = Math.floor((p.y / 256 - 1) / TILE_PX) - ((size?.h ?? 1) - 1);
      if (tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1)
        out.push({ kind: f.kind, tx, ty, open: f.open, tilt: f.tilt });
    }
    return out;
  };
  return { drawFixtures, fixturesIn, openedAt };
}
