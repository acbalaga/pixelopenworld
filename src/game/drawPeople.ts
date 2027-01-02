import { UI_BALANCE } from '../content/balance/ui';
import { findNpc } from '../content/registry';
import { PALETTE } from '../content/sprites/palette';
import { TRAVELER_SHIMMER } from '../content/sprites/travelerShimmer';
import { FIXTURES } from '../content/world/fixtures';
import { NameTags, TAG_LINE, keepOut, type NameTag } from '../render/nameTags';
import { Layer } from '../render/renderer';
import { giverMarks, type GiverMark } from '../sim/giverMarks';
import { travelerViews } from '../sim/travelers/entities';
import { identitiesOf } from '../sim/travelers/generate';
import { visitorSpot } from '../sim/visits';
import { chooseTextRenderer } from '../ui/text/rule';

import type { TravelerView } from '../sim/travelers/entities';
import { DARK, GOLD, GREY, INK } from './colors';
import type { Frame, Scene } from './scene';
import type { Sheets } from './sheets';

const FACING = { up: 0, right: 2, down: 4, left: 6 } as const;

/** The people of the world, who has work or a place to rest, and the Travelers about. */
export function createPeople(scene: Scene, talk: Sheets['talk']) {
  const { state, who, renderer, atlas, camera, settings, apos, animOf, travelerDoll, fonts, live } =
    scene;
  const nameTags = new NameTags();
  // Who has work for the avatar (POW-M4-22D). Recomputed on a timer and when a request or Trial changes.
  let giverMarkMap = new Map<string, GiverMark>();
  let giverMarkTick = -1e9;
  /** A mark over something dips a pixel, twice a second. */
  const bob = (now: number): number =>
    !settings.get().reducedMotion && Math.sin((now / 1000) * Math.PI * 2) > 0 ? -1 : 0;

  /** People: they stand still and turn to face you when you are close. */
  const drawNpcs = (now: number, marksOn: boolean): void => {
    for (const id of state.entities.comps.npc.keys()) {
      const n = state.entities.comps.npc[id];
      const np = state.entities.comps.pos[id];
      const def = n ? findNpc(n.id) : undefined;
      if (!n || !np || !def) continue;
      const dx = apos.x - np.x;
      const dy = apos.y - np.y;
      const near = Math.hypot(dx, dy) / 256 < 48;
      const face = near
        ? Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? 2
            : 6
          : dy > 0
            ? 4
            : 0
        : FACING[def.facing];
      const a = animOf(`char.${n.id}`, 'idle', face);
      const frame = atlas.animFrame(a, now);
      renderer.drawSprite(
        Layer.Objects,
        frame,
        Math.round(np.x / 256),
        Math.round(np.y / 256),
        atlas.animFlip(a),
      );
      // A mark over a person who wants to talk, centered 2 px above the doll's head. Never
      // over the person being talked to, and never anywhere but on screen (design/02).
      const mark = marksOn ? giverMarkMap.get(n.id) : undefined;
      if (mark && talk.now?.speaker !== n.id) {
        renderer.drawSprite(
          Layer.Overhead,
          atlas.frame(mark === 'ready' ? 'ui.mark_ready' : 'ui.mark_offer', 'base'),
          Math.round(np.x / 256),
          Math.round(np.y / 256) - atlas.originY(frame) + 3 - 2 + bob(now),
        );
      }
    }
  };
  /** A mark over each rest point near the player, so a place to rest reads from a distance (M5-25). */
  const drawRests = (now: number): void => {
    for (const id of state.entities.comps.fixture.keys()) {
      const fx = state.entities.comps.fixture[id];
      const fp = state.entities.comps.pos[id];
      if (!fx || !fp || FIXTURES[fx.kind]?.type !== 'rest') continue;
      if (Math.hypot(apos.x - fp.x, apos.y - fp.y) / 256 > 20 * 16) continue;
      renderer.drawSprite(
        Layer.Overhead,
        atlas.frame('ui.mark_rest', 'base'),
        Math.round(fp.x / 256),
        Math.round(fp.y / 256) - 12 - 2 + bob(now),
      );
    }
  };
  /** A friend on a visit at home stands with the crowd, by the same rules. */
  const inView = (): TravelerView[] => {
    const visitor = visitorSpot(state);
    const crowdViews = travelerViews(state);
    if (!visitor) return crowdViews;
    const t = identitiesOf(state.seed)[visitor.slot]!;
    crowdViews.push({
      id: -1,
      slot: visitor.slot,
      x: visitor.x,
      y: visitor.y,
      face: 4,
      anim: 'idle',
      handle: t.handle,
      title: '',
      afk: false,
      asleep: false,
      look: t.look,
      mode: 'stand',
      glyph: '',
      dy: 0,
      group: 0,
    });
    crowdViews.sort((a, b) => a.y - b.y || a.slot - b.slot);
    return crowdViews;
  };
  /** Travelers near the player (M5-04): dolls, and names in pixel text over their heads. */
  const drawTravelers = (f: Frame): void => {
    const { now, shake, v } = f;
    const names = settings.get().showNames && !live.open.has('talk');
    const crowdViews = inView();
    const labels: NameTag[] = [];
    const overHead = new Map<number, number>();
    for (const tv of crowdViews) {
      const doll = travelerDoll(tv.slot, tv.look);
      const a = animOf(doll, tv.anim, tv.face);
      const frame = atlas.animFrame(a, now);
      const wx = Math.round(tv.x);
      const wy = Math.round(tv.y);
      renderer.drawSprite(Layer.Objects, frame, wx, wy + tv.dy, atlas.animFlip(a));
      if (!names && !tv.glyph && !tv.asleep) continue;
      const font = chooseTextRenderer({
        text: tv.handle,
        lines: 1,
        physicalMmPerLogicalPx: v.mmPerLogicalPx,
      });
      if (font.renderer !== 'pixel') continue;
      const head = wy + tv.dy - Math.round(camera.y + shake.y) - atlas.originY(frame) - 2;
      overHead.set(tv.slot, head);
      if (names)
        labels.push({
          slot: tv.slot,
          x: wx - Math.round(camera.x + shake.x),
          y: head,
          name: atlas.width(fonts.small.bake(tv.handle, INK, DARK)),
          title: tv.title ? atlas.width(fonts.small.bake(tv.title, GREY, DARK)) : 0,
        });
    }
    const placed = nameTags.place(
      labels,
      { x: apos.x / 256 - camera.x, y: apos.y / 256 - camera.y },
      { w: renderer.width, h: renderer.height },
      keepOut(v.safe, v.dpr / v.scale),
    );
    for (const tv of crowdViews) {
      const head = overHead.get(tv.slot);
      if (head === undefined) continue;
      const sx = Math.round(tv.x) - Math.round(camera.x + shake.x);
      // Baked labels: one draw each (the outline is part of the sprite), centered over the head.
      let y = head - TAG_LINE;
      const tag = placed.get(tv.slot);
      if (tag) {
        if (tag.title) {
          const lh = fonts.small.bake(tv.title, GREY, DARK);
          renderer.drawSprite(Layer.Hud, lh, tag.x - (atlas.width(lh) >> 1), y);
          y -= TAG_LINE;
        }
        const nh = fonts.small.bake(tv.handle, INK, DARK);
        renderer.drawSprite(Layer.Hud, nh, tag.x - (atlas.width(nh) >> 1), y);
        y -= TAG_LINE;
      }
      // Asleep: a small z that floats up and down beside the head (M5-31).
      if (tv.asleep) {
        const bob = Math.round(Math.sin(now / 350) * 1.5);
        renderer.drawSprite(
          Layer.Hud,
          atlas.frame('ui.mark_snore', 'base'),
          sx + 9,
          head + 2 + bob,
        );
      }
      // An emote shows as a glyph over the name, with its pose.
      if (tv.glyph) {
        const gh = fonts.small.bake(tv.glyph, GOLD, DARK);
        renderer.drawSprite(Layer.Hud, gh, sx - (atlas.width(gh) >> 1), y);
      }
    }
  };
  /** Logging in and out: the doll fades while a column of light rises and thins. */
  const drawShimmers = (now: number): void => {
    const ids = identitiesOf(state.seed);
    const shim = TRAVELER_SHIMMER;
    for (const fx of state.crowd?.fx ?? []) {
      const doll = travelerDoll(fx.slot, ids[fx.slot]!.look);
      const a = animOf(doll, 'idle', fx.face);
      const frame = atlas.animFrame(a, now);
      const k = Math.min(shim.ticks - 1, fx.t);
      const alpha = shim.alpha[fx.kind === 'in' ? k : shim.ticks - 1 - k] ?? 1;
      const wx = Math.round(fx.x);
      const wy = Math.round(fx.y);
      const w = shim.column[k] ?? 1;
      renderer.drawRect(
        Layer.Objects,
        wx - (w >> 1),
        wy - 30,
        w,
        30,
        PALETTE[shim.glow] as string,
        0.45 * (1 - k / shim.ticks),
        'lighter',
      );
      renderer.drawSprite(Layer.Objects, frame, wx, wy, atlas.animFlip(a), alpha);
    }
  };
  return (f: Frame): void => {
    if (f.dark) return;
    const marksOn = settings.get().showGiverMarks && !live.open.has('talk');
    if (
      marksOn &&
      (live.giverMarksDue || state.tick - giverMarkTick >= UI_BALANCE.giverMarkRecheckTicks)
    ) {
      giverMarkMap = giverMarks(state, who);
      giverMarkTick = state.tick;
      live.giverMarksDue = false;
    }
    drawNpcs(f.now, marksOn);
    if (marksOn) drawRests(f.now);
    if (!state.crowd) return;
    drawTravelers(f);
    drawShimmers(f.now);
  };
}
