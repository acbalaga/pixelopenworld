import { UI_BALANCE } from '../content/balance/ui';
import { ITEMS } from '../content/items';
import { findCreature } from '../content/registry';
import { arrowFrame } from '../content/sprites/gen/projectiles';
import { PALETTE } from '../content/sprites/palette';
import { Layer } from '../render/renderer';
import { shotSprite } from '../render/shots';
import { inPieces } from '../sim/bossFires';
import { formOf } from '../sim/forms';
import { bitingAt } from '../sim/gathering';
import { glints } from '../sim/glint';
import { contextTarget } from '../sim/systems/interact';
import { companionDrawList } from '../sim/taming';

import type { SimEvent } from '../sim/kernel/events';
import { GOLD, HURT, INK } from './colors';
import type { createActors } from './drawActors';
import type { Frame, Scene } from './scene';

/** The tail behind the player's bolts, by school. Arrows fly clean. */
const BOLT_TAIL: Readonly<Record<string, string>> = {
  ember: PALETTE[22] as string,
  tide: PALETTE[14] as string,
  gale: PALETTE[15] as string,
  stone: PALETTE[18] as string,
  hexing: PALETTE[26] as string,
};
/** The tail of a wand's or staff's bolt with no school behind it. */
const BOLT_PLAIN = PALETTE[27] as string;

/** Creatures, companions and the avatar, what they work on and aim at, and every shot in the air. */
export function createLife(
  scene: Scene,
  actors: ReturnType<typeof createActors>,
  born: (now: number) => number,
) {
  const { state, who, renderer, atlas, settings, avatar, animOf, iconOf, spriteFrame, fly } = scene;
  const { workOf, drawActor, drawBreath } = actors;
  /** Hit sparks at the thing being worked: render only, off under reduced motion. */
  const sparks: { x: number; y: number; born: number }[] = [];
  /** A good stroke this tick throws sparks. */
  const strike = (events: readonly SimEvent[], now: number): void => {
    if (settings.get().reducedMotion) return;
    const w = workOf();
    if (!w) return;
    for (const e of events)
      if (
        (e.type === 'craftMark' && e.id === who && e.how > 0) ||
        ((e.type === 'gatherSwing' || e.type === 'gatherResolved') && e.id === who && e.sweet)
      )
        sparks.push({ x: w.x, y: w.y, born: now });
  };
  const drawWorked = (now: number): void => {
    const worked = workOf();
    if (worked) {
      const [bx, by, bw, bh] = worked.box as [number, number, number, number];
      renderer.drawRect(Layer.Overhead, bx, by, bw, 1, GOLD);
      renderer.drawRect(Layer.Overhead, bx, by + bh - 1, bw, 1, GOLD);
      renderer.drawRect(Layer.Overhead, bx, by + 1, 1, bh - 2, GOLD);
      renderer.drawRect(Layer.Overhead, bx + bw - 1, by + 1, 1, bh - 2, GOLD);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i] as (typeof sparks)[number];
      const age = (now - sp.born) / UI_BALANCE.meter.sparkMs;
      if (age >= 1) {
        sparks.splice(i, 1);
        continue;
      }
      const d = 2 + Math.round(5 * age);
      for (const [sx, sy] of [
        [-d, -d],
        [d, -d],
        [-d, d],
        [d, d],
      ] as const)
        renderer.drawRect(Layer.Overhead, sp.x + sx - 1, sp.y - 6 + sy, 2, 2, GOLD, 1 - age);
    }
  };
  /** What glints for this player: hidden things under a Clear Eye, veins after a ringing strike. */
  const drawGlints = (now: number): void => {
    for (const g of glints(state, who)) {
      const beat = Math.sin(now / 220 + g.x * 0.7 + g.y);
      if (beat < 0) continue;
      const c = g.kind === 'vein' ? '#cfe3ff' : GOLD;
      renderer.drawRect(Layer.Overhead, g.x - 1, g.y - 12, 2, 6, c, beat);
      renderer.drawRect(Layer.Overhead, g.x - 3, g.y - 10, 6, 2, c, beat);
    }
  };
  /** A borrowed shadow is the creature it was cast by, and dark. */
  const drawShadow = (now: number): void => {
    const shade = state.mastery?.shadow;
    const sp0 = shade && state.entities.comps.pos[shade.ent];
    if (shade && sp0) {
      const x = Math.round(sp0.x / 256);
      const y = Math.round(sp0.y / 256);
      const sprite = findCreature(shade.kind)?.sprite;
      for (let i = 0; i < 5; i++) {
        const a = now / 500 + i * 1.26;
        renderer.drawRect(
          Layer.Objects,
          x + Math.round(Math.cos(a) * 9) - 2,
          y - 6 + Math.round(Math.sin(a) * 6),
          4,
          4,
          '#2a1f3d',
          0.55,
        );
      }
      if (sprite) drawActor(sprite, shade.ent, now, x, y);
    }
  };
  /** A companion is drawn like the creature it is, and a rider sits on it (M6-06). */
  const drawCompanions = (f: Frame): void => {
    companionDrawList(state).forEach((c, i) => {
      const p = state.entities.comps.pos[c.id];
      if (!p) return;
      // Under a rider it is where the rider is, to the px, and looks where the rider looks.
      if (i === 0 && state.taming.mounted)
        drawActor(c.sprite, c.id, f.now, f.x, f.y, avatar.facing);
      else drawActor(c.sprite, c.id, f.now, Math.round(p.x / 256), Math.round(p.y / 256));
    });
  };
  const drawCreatures = (now: number): void => {
    for (const id of state.entities.comps.ai.keys()) {
      const ai = state.entities.comps.ai[id];
      const p = state.entities.comps.pos[id];
      const def = ai ? findCreature(ai.creature) : undefined;
      // A boss in pieces is its pieces, until they come together (the Shardback).
      if (ai && p && def && state.entities.alive[id] && !inPieces(state, id))
        drawActor(def.sprite, id, now, Math.round(p.x / 256), Math.round(p.y / 256));
    }
  };
  const drawAvatar = ({ now, x: pxX, y: pxY }: Frame): void => {
    if (fly) {
      const moving = avatar.intent !== null;
      const a = animOf('char.player', moving ? 'walk' : 'idle', avatar.facing);
      renderer.drawSprite(Layer.Objects, atlas.animFrame(a, now), pxX, pxY, atlas.animFlip(a));
    } else {
      drawActor(formOf(state, who)?.sprite ?? 'char.player', who, now, pxX, pxY);
      drawBreath(now, pxX, pxY);
    }
    const b = born(now);
    if (b < 1) {
      // The materialize beam: wide and bright at first, narrowing to nothing as the avatar fills in.
      const k = 1 - b;
      const w = 2 + Math.round(12 * k);
      renderer.drawRect(Layer.Objects, pxX - Math.floor(w / 2), pxY - 46, w, 46, GOLD, 0.5 * k);
      renderer.drawRect(Layer.Objects, pxX - 1, pxY - 46, 2, 46, INK, 0.7 * k);
    }
  };
  /** A mark above whatever the context button would use, and what is biting there (POW-M9-10B). */
  const drawTarget = (): void => {
    const target = contextTarget(state, who);
    const tp = target === null ? undefined : state.entities.comps.pos[target];
    if (target === null || !tp) return;
    const mx = Math.round(tp.x / 256);
    const my = Math.round(tp.y / 256) - 20;
    renderer.drawRect(Layer.Objects, mx - 2, my - 2, 4, 4, '#ffd96a');
    // What is biting here, for a hand that reads the water (POW-M9-10B).
    const biting = bitingAt(state, who, target).slice(0, 3);
    biting.forEach((item, i) => {
      const icon = ITEMS[item]?.icon;
      if (icon)
        renderer.drawSprite(
          Layer.Overhead,
          iconOf(icon),
          mx + Math.round((i - (biting.length - 1) / 2) * 18) - 8,
          my - 22,
        );
    });
  };
  const drawShots = (now: number): void => {
    for (const id of state.entities.comps.projectile.keys()) {
      const bp = state.entities.comps.pos[id];
      const pr = state.entities.comps.projectile[id];
      if (bp && pr) {
        const bx = Math.round(bp.x / 256);
        const by = Math.round(bp.y / 256);
        const kind = shotSprite(pr);
        const frame =
          kind === 'archery' || kind === 'pinning'
            ? arrowFrame(pr.vx, pr.vy)
            : Math.floor(now / 90) % 2 === 0
              ? 'a'
              : 'b';
        // A short tail in the school's color shows where a bolt came from and whose it is: a
        // creature's burns red.
        const tail =
          pr.team === 1 ? HURT : (BOLT_TAIL[pr.element] ?? (pr.plain ? BOLT_PLAIN : undefined));
        if (tail && pr.burst) {
          // An Orb is a big slow light: a glow round the bolt, in the school's color.
          const beat = Math.floor(now / 90) % 2;
          renderer.drawRect(Layer.Objects, bx - 5 - beat, by - 3, 10 + 2 * beat, 6, tail, 0.6);
          renderer.drawRect(Layer.Objects, bx - 3, by - 5 - beat, 6, 10 + 2 * beat, tail, 0.6);
        }
        const vl = Math.hypot(pr.vx, pr.vy) || 1;
        if (tail)
          for (let k = 1; k <= (pr.dim ? 1 : 3); k++)
            renderer.drawRect(
              Layer.Objects,
              Math.round(bx - (pr.vx / vl) * k * 4) - 1,
              Math.round(by - (pr.vy / vl) * k * 4) - 1,
              2,
              2,
              tail,
              0.8 - 0.2 * k,
            );
        renderer.drawSprite(Layer.Objects, spriteFrame(`proj.${kind}`, frame), bx, by);
      }
    }
    for (const id of state.entities.comps.echo.keys()) {
      const ep = state.entities.comps.pos[id];
      if (ep && state.entities.comps.echo[id])
        renderer.drawRect(
          Layer.Objects,
          Math.round(ep.x / 256) - 3,
          Math.round(ep.y / 256) - 6,
          6,
          6,
          '#ffd96a',
        );
    }
  };
  /** Everything that lives, under its marks and over the ground. */
  const draw = (f: Frame): void => {
    const { now, dark } = f;
    drawWorked(now);
    if (!dark) {
      drawGlints(now);
      drawShadow(now);
      drawCompanions(f);
      drawCreatures(now);
    }
    drawAvatar(f);
    drawTarget();
    drawShots(now);
  };
  return { strike, draw };
}
