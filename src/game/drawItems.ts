import { ITEMS_BALANCE } from '../content/balance/items';
import { BEACON_LIT_FLAG, LANDMARK_BALANCE } from '../content/balance/landmarks';
import { ITEMS } from '../content/items';
import { NODES } from '../content/items/recipes';
import { FOG_RING_BOX, fogRingStones } from '../content/sprites/gen/landmarks';
import { TILE_PX } from '../render/chunks';
import { cloudDabs, flameDabs, markDabs } from '../render/cloudArt';
import { DropIcons } from '../render/dropIcons';
import { edgeMarker, type PlaceBox } from '../render/edgeMarker';
import { Layer } from '../render/renderer';
import { HANGING_LANTERN, MOTH_LANTERN, liveLanterns } from '../sim/lanterns';
import { entityFlooded } from '../sim/tide';
import { POOLS_HEIGHT, STATUS_HEIGHT } from '../ui/hud/hud';

import type { RegionManifest } from '../platform/world/chunkSource';
import { DARK } from './colors';
import type { Scene } from './scene';

/** What lies and hangs in the world: landmarks, nodes, lanterns, drops and clouds. */
export function createItems(scene: Scene, regionManifest: RegionManifest) {
  const { state, who, renderer, atlas, iconOf, settings, animOf, desertView } = scene;
  const dropIcons = new DropIcons(atlas, iconOf);
  // Whisperwood's landmarks (POW-M8-02 part B): drawn above the canopy and lit at night. Each
  // stands on its tile: its sprite's bottom middle at the tile's bottom middle.
  const landmarkBoxes: (PlaceBox & { id: string; handle: number })[] =
    regionManifest.landmarkMarkers
      ? (regionManifest.landmarks ?? []).map((l) => {
          const handle = atlas.frame(`landmark.${l.id}`, 'base');
          const ring = l.id === 'fog_ring';
          const w = ring ? FOG_RING_BOX.w : atlas.width(handle);
          const h = ring ? FOG_RING_BOX.h : atlas.height(handle);
          return {
            id: l.id,
            handle,
            w,
            h,
            x: l.x * TILE_PX + 8 - (w >> 1),
            y: (l.y + 1) * TILE_PX - h,
          };
        })
      : [];
  const beaconLit = (): boolean =>
    state.entities.comps.journal[who]?.flags.includes(BEACON_LIT_FLAG) === true;
  const landmarkHandle = (b: (typeof landmarkBoxes)[number]): number =>
    b.id === 'causeway_beacon' && beaconLit()
      ? atlas.frame('landmark.causeway_beacon', 'lit')
      : b.handle;
  const ringStones = fogRingStones();
  /** The landmarks over the canopy, faded while the avatar stands under one, as crowns fade. */
  const drawLandmarks = (ax: number, ay: number): void => {
    for (const b of landmarkBoxes) {
      // The ring's stones are thin and stand round the avatar, so they never fade.
      const under =
        b.id !== 'fog_ring' && ax >= b.x && ax < b.x + b.w && ay >= b.y && ay < b.y + b.h;
      const L = LANDMARK_BALANCE;
      const alpha = (b.id === 'glimmerpool_shine' ? L.shineAlpha : 1) * (under ? L.underAlpha : 1);
      if (b.id === 'fog_ring')
        for (const p of ringStones)
          renderer.drawSprite(Layer.Overhead, b.handle, b.x + p.x, b.y + p.y, false, alpha);
      else renderer.drawSprite(Layer.Overhead, landmarkHandle(b), b.x, b.y, false, alpha);
    }
  };
  /** The caravan's smoke, marked at the screen edge from anywhere in the Glass Desert (POW-M9-06). */
  const drawCampMarker = (
    cx: number,
    cy: number,
    ax: number,
    ay: number,
    safe: { y: number; h: number },
  ): void => {
    const camp = desertView.now?.campBox(ax, ay);
    if (!camp) return;
    const L = LANDMARK_BALANCE;
    const h = iconOf('mark.mirage');
    const m = edgeMarker({ cx, cy, w: renderer.width, h: renderer.height }, camp, {
      size: atlas.width(h),
      inset: L.markerInsetPx,
      // Below the bars and the status row, and inside the phone's own safe area (POW-M8-32).
      top: safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + L.markerInsetPx,
      bottom: renderer.height - safe.y - safe.h + L.markerBottomPx,
    });
    if (m) renderer.drawSprite(Layer.Hud, h, m.x, m.y, false, 0.9);
  };
  /** Nodes, the camp pot and drops lying in the world. Drops arc out for a few ticks. */
  const drawItemsWorld = (): void => {
    const e = state.entities;
    // Hung lanterns (POW-M8-02) hang on the trunk, over it, under the roofs and crowns' fade.
    for (const l of liveLanterns(state)) {
      const h = iconOf(`icon.${(l.moth ? MOTH_LANTERN : HANGING_LANTERN).slice('item.'.length)}`);
      renderer.drawSprite(
        Layer.Overhead,
        h,
        l.x * 16 + 8 - Math.floor(atlas.width(h) / 2),
        l.y * 16 + 3,
      );
    }
    for (const id of e.comps.node.keys()) {
      const n = e.comps.node[id];
      const p = e.comps.pos[id];
      const def = n ? NODES[n.kind] : undefined;
      if (!n || !p || !def || entityFlooded(state, id)) continue;
      const sprite = state.worldTick >= n.readyAt ? def.sprite.ready : def.sprite.spent;
      // Feet at the node: centered across, with two px under the sprite's bottom edge (a 12 px icon
      // lands where it always did; a tall tree stands on its own trunk).
      const h = iconOf(sprite);
      renderer.drawSprite(
        Layer.Objects,
        h,
        Math.round(p.x / 256) - Math.floor(atlas.width(h) / 2),
        Math.round(p.y / 256) - (atlas.height(h) - 2),
      );
    }
    for (const id of e.comps.interactable.keys()) {
      const it = e.comps.interactable[id];
      const p = e.comps.pos[id];
      if (it?.kind !== 'camp_pot' || !p) continue;
      const x = Math.round(p.x / 256);
      const y = Math.round(p.y / 256);
      renderer.drawRect(Layer.Objects, x - 5, y - 6, 10, 6, DARK);
      renderer.drawRect(Layer.Objects, x - 4, y - 5, 8, 4, '#7a8088');
      renderer.drawRect(Layer.Objects, x - 3, y - 3, 6, 1, '#3a3f46');
      renderer.drawRect(Layer.Objects, x - 1, y - 1, 2, 2, '#ef8a2e');
    }
    for (const id of e.comps.pickup.keys()) {
      const k = e.comps.pickup[id];
      const p = e.comps.pos[id];
      if (!k || !p) continue;
      const pop = ITEMS_BALANCE.loot.popTicks;
      const t = Math.min(1, Math.max(0, k.age / pop));
      const lift = k.age >= pop ? 0 : Math.round(10 * 4 * t * (1 - t));
      const def = ITEMS[k.item];
      if (def) {
        // Centered on the drop by the picture's own width, so a 16 px icon does not sit left of it.
        const h = dropIcons.of(def);
        renderer.drawSprite(
          Layer.Objects,
          h,
          Math.round(p.x / 256) - Math.floor(atlas.width(h) / 2),
          Math.round(p.y / 256) - (atlas.height(h) - 2) - lift,
        );
      }
    }
  };

  /** Clouds a pour left in the air (POW-M9-03 part A). */
  const BREW_MS = 1400;
  const brews: { x: number; y: number; radius: number; kind: string; born: number }[] = [];
  // Clouds: steam, and what a flask or a Fire Field leaves (`render/cloudArt.ts`).
  const drawClouds = (now: number): void => {
    const e = state.entities;
    for (const id of e.comps.cloud.keys()) {
      const c = e.comps.cloud[id];
      const p = e.comps.pos[id];
      if (!c || !p) continue;
      const x = Math.round(p.x / 256);
      const y = Math.round(p.y / 256);
      if (scene.skillFx?.cloud(renderer, c, x, y, now, settings.get().reducedMotion)) continue;
      if (c.kind === 'double') {
        // What Afterimage leaves is the player, standing where they were (POW-M9-21).
        const a = animOf('char.player', 'idle', 4);
        const left = Math.min(1, (c.until - state.tick) / 45);
        renderer.drawSprite(Layer.Objects, atlas.animFrame(a, 0), x, y + 4, false, 0.5 * left);
        continue;
      }
      for (const d of cloudDabs(c.kind, c.radius, c.until - state.tick, now))
        renderer.drawRect(Layer.Objects, x + d.dx, y + d.dy, d.w, d.h, d.color, d.alpha);
    }
    // A wrong pour or a tub of salt: over at once in the sim, and a moment longer to the eye.
    while (brews[0] && now - brews[0].born > BREW_MS) brews.shift();
    for (const b of brews)
      for (const d of cloudDabs(b.kind, b.radius, ((BREW_MS - now + b.born) * 30) / 1000, now))
        renderer.drawRect(Layer.Objects, b.x + d.dx, b.y + d.dy, d.w, d.h, d.color, d.alpha);
    // The flame carried down the Pilgrims' Way (POW-M9-05), held up beside its bearer.
    const flame = state.flame === undefined ? undefined : e.comps.pos[state.flame];
    if (flame)
      for (const d of flameDabs(now))
        renderer.drawRect(
          Layer.Objects,
          Math.round(flame.x / 256) + 7 + d.dx,
          Math.round(flame.y / 256) - 18 + d.dy,
          d.w,
          d.h,
          d.color,
          d.alpha,
        );
    // The Bog Court's mark, over whoever carries it.
    const m = state.mark;
    const at = m && e.comps.pos[m.who];
    if (m && at)
      for (const d of markDabs((m.until - state.tick) / m.of, now))
        renderer.drawRect(
          Layer.Objects,
          Math.round(at.x / 256) + d.dx,
          Math.round(at.y / 256) - (e.comps.boss[m.who] ? 40 : 30) + d.dy,
          d.w,
          d.h,
          d.color,
          d.alpha,
        );
  };
  return {
    landmarkBoxes,
    beaconLit,
    drawLandmarks,
    drawCampMarker,
    drawItemsWorld,
    drawClouds,
    brews,
  };
}
