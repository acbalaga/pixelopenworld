import { WAKE_ASTERN } from '../content/balance/boats';
import { FROST } from '../content/balance/frost';
import { SWIM } from '../content/balance/swim';
import { NODES } from '../content/items/recipes';
import { STATIONS } from '../content/items/stations';
import { PALETTE } from '../content/sprites/palette';
import { farView } from '../render/farHook';
import { paleness } from '../render/formView';
import { Layer } from '../render/renderer';
import { isUnder } from '../render/under/hook';
import { isClimbing } from '../sim/climb';
import { exposureOf } from '../sim/cold';
import { cardinalOf } from '../sim/combat/fighter';
import { isHot } from '../sim/desert';
import { isDiving } from '../sim/dive';
import { inWater } from '../sim/mireWater';
import { isSledding } from '../sim/sled';
import { onStilts } from '../sim/stilts';
import { isSwimming } from '../sim/swim';

import type { createVessels } from './drawVessels';
import type { Scene } from './scene';

type Vessels = ReturnType<typeof createVessels>;

/** The avatar, creatures and companions, and what water, snow and work put on them. */
export function createActors(scene: Scene, vessels: Vessels, born: (now: number) => number) {
  const { state, who, renderer, atlas, settings, feedback, drawn, animOf, tallOf, seatOf } = scene;
  const { drawBoat, drawCart } = vessels;
  const lastDrawn = new Map<number, { x: number; y: number }>();
  /** What the avatar is working on, if anything: the animation, the thing's position and its box. */
  const workOf = (): { anim: string; x: number; y: number; box: number[] } | null => {
    const e = state.entities;
    const g = e.comps.gather[who];
    if (g) {
      const n = e.comps.node[g.node];
      const p = e.comps.pos[g.node];
      const def = n ? NODES[n.kind] : undefined;
      if (def && p) {
        const x = Math.round(p.x / 256);
        const y = Math.round(p.y / 256);
        return { anim: def.workAnim, x, y, box: [x - 7, y - 11, 14, 14] };
      }
    }
    const c = e.comps.craft[who];
    const st = c ? STATIONS[c.station] : undefined;
    const ap = e.comps.pos[who];
    if (c && st && ap) {
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (const id of e.comps.interactable.keys()) {
        const it = e.comps.interactable[id];
        const p = e.comps.pos[id];
        if (it?.kind !== c.station || !p) continue;
        const d = Math.hypot(p.x - ap.x, p.y - ap.y);
        if (d < bestD) {
          bestD = d;
          best = { x: Math.round(p.x / 256), y: Math.round(p.y / 256) };
        }
      }
      if (best) return { anim: st.workAnim, ...best, box: [best.x - 8, best.y - 12, 16, 14] };
    }
    return null;
  };
  const swimFrames = {
    ring: [0, 1].map((v) => atlas.frame(`fx.swim_ring_${v}`, 'base')),
    wave: [0, 1].map((v) => atlas.frame(`fx.swim_wave_${v}`, 'base')),
  };
  const mireFrames = {
    wade: [0, 1].map((v) => atlas.frame(`fx.wade_line_${v}`, 'base')),
    stilts: [0, 1, 2].map((v) => atlas.frame(`fx.stilts_${v}`, 'base')),
    bubbles: [0, 1].map((v) => atlas.frame(`fx.bubbles_${v}`, 'base')),
  };
  /** Rings a wader sends out and bubbles over a diver, each for half a second (POW-M9-02). */
  const ripples: { x: number; y: number; born: number; bubbles: boolean }[] = [];
  const drawRipples = (now: number): void => {
    while (ripples[0] && now - ripples[0].born > 500) ripples.shift();
    for (const p of ripples) {
      const k = now - p.born < 250 ? 0 : 1;
      const f = p.bubbles ? mireFrames.bubbles[k] : swimFrames.ring[k];
      renderer.drawSprite(Layer.Detail, f as number, p.x, p.y, false, k === 0 ? 0.8 : 0.4);
    }
  };
  // Frostspine (POW-M9-04): the sled under its rider, the snow it throws, and breath on cold air.
  const frostFrames = {
    sled: atlas.frame('fx.sled', 'base'),
    over: atlas.frame('fx.sled_over', 'base'),
    spray: [0, 1].map((v) => atlas.frame(`fx.sled_spray_${v}`, 'base')),
    breath: [0, 1].map((v) => atlas.frame(`fx.breath_${v}`, 'base')),
  };
  /** The cold where the avatar stands, asked of the sim twice a second, and when a breath last showed. */
  let coldNow = 0;
  let coldAskedAt = 0;
  let breathAt = 0;
  const drawBreath = (now: number, x: number, y: number): void => {
    if (now - coldAskedAt > 500) {
      coldAskedAt = now;
      coldNow = exposureOf(state, who);
    }
    if (coldNow <= 0 || isHot(state) || settings.get().reducedMotion) return;
    if (now - breathAt > 2800) breathAt = now;
    const t = now - breathAt;
    if (t > 900) return;
    const f = state.entities.comps.avatar[who]?.facing ?? 4;
    if (f === 0) return;
    const side = f === 2 ? 1 : f === 6 ? -1 : 0;
    renderer.drawSprite(
      Layer.Objects,
      frostFrames.breath[t < 400 ? 0 : 1] as number,
      Math.round(x + side * (7 + t / 180)),
      Math.round(y - 15 - t / 220),
      side < 0,
      t < 400 ? 0.8 : 0.45,
    );
  };
  /** Rime creeping in from the edges of the screen, from half cold to freezing, or a glare in the sun. */
  const drawRime = (w: number, h: number): void => {
    const k = Math.min(1, (state.frost.cold - FROST.cold.half) / FROST.cold.half);
    if (k <= 0) return;
    const c = PALETTE[isHot(state) ? 22 : 31] as string;
    for (let i = 0; i < 4; i++) {
      const d = Math.round((i + 1) * (2 + 3 * k));
      const a = 0.05 + 0.13 * k;
      renderer.drawRect(Layer.Hud, 0, 0, w, d, c, a);
      renderer.drawRect(Layer.Hud, 0, h - d, w, d, c, a);
      renderer.drawRect(Layer.Hud, 0, d, d, h - 2 * d, c, a);
      renderer.drawRect(Layer.Hud, w - d, d, d, h - 2 * d, c, a);
    }
  };
  const drawActor = (
    spriteId: string,
    id: number,
    now: number,
    x: number,
    y: number,
    face?: number,
  ): void => {
    // A diver is under the water: only their bubbles show (POW-M9-02).
    if (isDiving(state, id) || isUnder(state, id)) return;
    const f = state.entities.comps.fighter[id];
    const v = state.entities.comps.vel[id];
    let facing = face ?? state.entities.comps.avatar[id]?.facing ?? (f ? cardinalOf(f.aim) : 4);
    const working = id === who ? workOf() : null;
    let name = 'idle';
    let t = now;
    const last = lastDrawn.get(id);
    lastDrawn.set(id, { x, y });
    const walking = last !== undefined && (last.x !== x || last.y !== y);
    if (state.entities.comps.ai[id]?.state === 'warn' && f?.state === 'idle') {
      // The warning pose: the wind-up frame, held. A creature that rears is telling you to back off.
      name = 'attack';
      t = 0;
    } else if (f?.state === 'attack') {
      name = 'attack';
      t = Math.min(Math.max(0, f.t) * (1000 / 30), 249);
    } else if (f?.state === 'dodge') {
      name = 'dodge';
      t = Math.min(Math.max(0, f.t) * (1000 / 30), 249);
    } else if (f?.state === 'hurt' || f?.state === 'stagger' || f?.state === 'dead') name = 'hurt';
    else if (id === who && working) {
      name = working.anim;
      // Face the thing being worked.
      const wx = working.x - x;
      const wy = working.y - y;
      facing = Math.abs(wx) > Math.abs(wy) ? (wx > 0 ? 2 : 6) : wy > 0 ? 4 : 0;
    } else if ((v && (v.x !== 0 || v.y !== 0)) || (!state.entities.comps.avatar[id] && walking))
      name = 'walk';
    // The body's part in a spell or skill that no swing shows (POW-M9-21). A singer on the move walks.
    const cast = id === who && !working ? scene.skillFx?.pose(id, now) : null;
    if (cast && !(name === 'walk' && cast.name === 'work_hands')) [name, t] = [cast.name, cast.t];
    // On a wall the climber faces it, whichever way they move (POW-M9-04).
    if (id === who && isClimbing(state, id)) facing = 0;
    else if (id === who && isSledding(state, id)) facing = 4;
    const a = animOf(spriteId, name, facing);
    const dead = f?.state === 'dead';
    const twists = state.entities.comps.ai[id]?.twists;
    const twisted = twists
      ? farView()?.twists(renderer, state, id, twists, { x, y, tall: tallOf(id), facing }, now)
      : undefined;
    if (twisted?.hidden) return;
    // A blink always means "hit". A creature winding up a blow has a mark of its own (`drawTells`).
    const blink = feedback.flashing(id, now);
    // Swimming: the body bobs on a two-phase stroke, the water hides the legs to the waist and a
    // ripple spreads from the feet (POW-M8-05). The doll layers are one sprite, so the waist line
    // is the water strip drawn over the lower body, not a clipped redraw.
    const swim = id === who && isSwimming(state, id);
    // Sunken Mire (POW-M9-02): shins under in knee-deep water, or up on two poles above it.
    const wade = id === who && !swim && inWater(state, id);
    const poles = id === who && onStilts(state, id);
    // Frostspine (POW-M9-04): on a sled, the sled is under the rider and snow flies off its runners.
    const sledding = id === who && isSledding(state, id);
    const spilled = sledding && state.tick < (state.sled?.spilled ?? 0);
    if (sledding && !spilled) {
      if (v && v.y > FROST.sled.min)
        renderer.drawSprite(
          Layer.Detail,
          frostFrames.spray[Math.floor(now / 90) % 2] as number,
          x,
          y - 10,
          false,
          0.9,
        );
      renderer.drawSprite(Layer.Objects, frostFrames.sled, x, y + 2, false, 1);
    }
    // Aboard: the boat under the avatar, who sits a little higher, with a wake while it moves.
    const aboard = id === who ? state.boats.aboard : null;
    if (aboard) {
      const moving = !!v && (v.x !== 0 || v.y !== 0);
      const face = state.entities.comps.avatar[id]?.facing ?? 4;
      drawBoat(aboard, face, moving, x, y - 1);
      if (moving) {
        const k = Math.floor(now / 160) % 2;
        const back = face === 2 ? -1 : face === 6 ? 1 : 0;
        const down = face === 0 ? 1 : face === 4 ? -1 : 0;
        renderer.drawSprite(
          Layer.Detail,
          vessels.wake[k] as number,
          x + back * WAKE_ASTERN[aboard],
          y + down * (WAKE_ASTERN[aboard] - 4),
          false,
          0.9,
        );
      }
    }
    // Off the edge of the Crown (POW-M9-08): down and away, small and then gone.
    if (id === who && state.drift?.fall !== undefined) {
      const { drop, alpha } = drawn.now?.falling(state.drift.fall) ?? { drop: 0, alpha: 1 };
      renderer.drawSprite(
        Layer.Detail,
        atlas.animFrame(a, t),
        x,
        y + drop,
        atlas.animFlip(a),
        alpha,
      );
      return;
    }
    // In a room with a glass in it, everybody is there twice (POW-M9-07).
    const twin = dead ? null : drawn.now?.inTheGlass(state, id, facing);
    const shows = drawn.now?.bossShows(state, id);
    if (twin) {
      const g = animOf(shows ? spriteId.replace('creature.', 'fx.') : spriteId, name, twin.facing);
      renderer.drawSprite(
        Layer.Objects,
        atlas.animFrame(g, t),
        twin.x,
        twin.y,
        atlas.animFlip(g),
        0.82,
      );
    }
    // The Noon Lion at the last is only in the glass: out here there is its shadow, and nothing over it.
    if (shows === 'glass') {
      renderer.drawRect(Layer.Detail, x - 13, y - 5, 26, 7, '#2b1a4d', 0.4);
      renderer.drawRect(Layer.Detail, x - 10, y - 7, 20, 11, '#2b1a4d', 0.3);
      return;
    }
    // Manyfold shows as five, and only one of the five has a shadow (POW-M9-06). So does the Noon Lion.
    if ((spriteId === 'creature.manyfold' || shows === 'five') && !dead) {
      const b = animOf(spriteId.replace('creature.', 'fx.'), name, facing);
      for (const o of drawn.now?.manyfoldOthers(now) ?? [])
        renderer.drawSprite(
          Layer.Objects,
          atlas.animFrame(b, t),
          x + o.x,
          y + o.y,
          atlas.animFlip(b),
          0.92,
        );
    }
    const carted = id === who && state.rail?.rider === who;
    const seat = id === who ? seatOf() : 0;
    const stroke = Math.floor(now / (SWIM.strokeTicks * (1000 / 30))) % 2;
    renderer.drawSprite(
      Layer.Objects,
      atlas.animFrame(a, t),
      x,
      swim
        ? y + 4 - stroke
        : aboard
          ? y - 2
          : carted
            ? y - 6
            : poles
              ? y - 10
              : wade
                ? y + 2
                : sledding
                  ? y - 4
                  : y - seat,
      atlas.animFlip(a),
      (dead ? 0.35 : blink ? 0.45 : 1) *
        (id === who ? born(now) * (scene.skillFx?.solid(id) ?? 1) * paleness(state, id, now) : 1),
      twisted?.scale,
      // Facing us, the mount's head is before its rider. Every other way, the rider's leg is.
      seat > 0 ? seat + (facing === 4 ? -1 : 1) : 0,
    );
    if (spilled) renderer.drawSprite(Layer.Objects, frostFrames.over, x + 9, y + 2, false, 1);
    if (carted) drawCart(x, y);
    if (poles) {
      const moving = !!v && (v.x !== 0 || v.y !== 0);
      const k = moving ? 1 + (Math.floor(now / 180) % 2) : 0;
      renderer.drawSprite(Layer.Objects, mireFrames.stilts[k] as number, x, y + 1, false, 1);
    } else if (wade)
      renderer.drawSprite(Layer.Objects, mireFrames.wade[stroke] as number, x, y + 3, false, 0.9);
    if (swim) {
      renderer.drawSprite(Layer.Detail, swimFrames.ring[stroke] as number, x, y, false, 0.8);
      renderer.drawSprite(Layer.Objects, swimFrames.wave[stroke] as number, x, y + 6, false, 1);
    }
  };
  return { workOf, drawActor, drawBreath, drawRime, drawRipples, ripples, cold: () => coldNow };
}
