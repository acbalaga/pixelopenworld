import { PERFORM } from '../content/balance/festivals';
import { FISHING as FISH_BAL } from '../content/balance/fishing';
import { TAMING } from '../content/balance/taming';
import { UI_BALANCE } from '../content/balance/ui';
import { fill } from '../content/strings/skills';
import { UI_STRINGS } from '../content/strings/ui';
import {
  drawGatherMeter,
  drawReelMeter,
  drawSongMeter,
  faded,
  meterRect,
  type Draws,
} from '../render/actionMeter';
import { craftMeter } from '../sim/crafting';
import { NEEDLE_STEPS, stepWaits } from '../sim/craftSteps';
import { gatherSweep } from '../sim/gathering';
import { sweepAt } from '../sim/taming';
import { POOLS_HEIGHT, STATUS_HEIGHT } from '../ui/hud/hud';

import type { SimEvent } from '../sim/kernel/events';
import { DARK, GOLD, INK } from './colors';
import type { Pad } from './controls';
import type { Frame, Scene } from './scene';

const TRACK = { ink: INK, dark: DARK, gold: GOLD, track: '#3a3f46' };

/** One picture of the meter, and a line of words beside it. */
interface MeterDraw {
  draw: (r: Draws) => void;
  words?: () => unknown;
}

/** The action meter (design/09): over the avatar while it works, faded out over fadeMs after. */
export function createMeter(scene: Scene, pad: Pad) {
  const { state, who, renderer, settings, drawn, fonts } = scene;
  let lastMeter: { draw: (r: Draws) => void; until: number } | null = null;
  /** The last stroke's word over the scene, and when it was judged. */
  let craftWord: { how: 0 | 1 | 2; at: number } | null = null;
  const onEvents = (events: readonly SimEvent[], now: number): void => {
    for (const e of events)
      if (e.type === 'craftMark' && e.id === who) craftWord = { how: e.how, at: now };
      else if (e.type === 'craftStarted' && e.id === who) craftWord = null;
  };
  type Anchor = Parameters<typeof meterRect>[0];
  type Box = Parameters<typeof meterRect>[1];

  const gathering = (anchor: Anchor, mvp: Box): MeterDraw | null => {
    const gat = state.entities.comps.gather[who];
    const gs = gat ? gatherSweep(state, who) : null;
    if (!gat || !gs) return null;
    const r = meterRect(anchor, mvp, 'track');
    const fight = gat.fish;
    if (fight && fight.phase === 'reel') {
      // The fight (M6-05): the band, the marker and the catch bar.
      const view = {
        track: FISH_BAL.track,
        center: FISH_BAL.center,
        band: fight.band,
        m: fight.m,
        fill: fight.fill,
        full: FISH_BAL.fill.full,
      };
      return { draw: (rr) => drawReelMeter(rr, r, view, TRACK) };
    } else {
      // A cast fills while it waits, then the bite window is gold.
      const total = gs.def.fishing ? gat.wait + FISH_BAL.biteTicks : gs.sweep.ticks;
      const view = {
        total,
        from: gs.def.fishing ? gat.wait : gs.sweep.sweetFrom,
        to: gs.def.fishing ? total - 1 : gs.sweep.sweetTo,
        t: gat.t,
        swing: gat.swing,
        swings: gs.sweep.swings,
      };
      return { draw: (rr) => drawGatherMeter(rr, r, view, TRACK) };
    }
  };
  /** A hand held out (M6-06): the same track as a gather, with the middle of the sweep gold. */
  const taming = (anchor: Anchor, mvp: Box): MeterDraw | null => {
    const pos = sweepAt(state);
    if (!state.tameTry || pos === null) return null;
    const r = meterRect(anchor, mvp, 'track');
    const S = TAMING.sweep.sweepTicks;
    const half = (TAMING.sweep.windowPct / 200) * S;
    const view = {
      total: S,
      from: Math.round(S / 2 - half),
      to: Math.round(S / 2 + half),
      t: Math.min(S - 1, Math.round(pos * S)),
      swing: 0,
      swings: 1,
    };
    return { draw: (rr) => drawGatherMeter(rr, r, view, TRACK) };
  };
  /** A song (M6-10): the beats come at the cursor, and the context button taps. */
  const singing = (anchor: Anchor, mvp: Box): MeterDraw | null => {
    if (state.stage?.who !== who) return null;
    const r = meterRect(anchor, mvp, 'track');
    const sg = state.stage;
    const view = {
      total: (sg.times[sg.times.length - 1] ?? 1) + PERFORM.windowTicks * 2,
      beats: sg.times,
      window: PERFORM.windowTicks,
      t: state.tick - sg.start,
      taps: sg.taps,
    };
    return { draw: (rr) => drawSongMeter(rr, r, view, TRACK) };
  };
  /** A craft (POW-M9-12): the station's own step, or the bar of a piece being worked. */
  const crafting = (f: Frame, anchor: Anchor, mvp: Box): MeterDraw | null => {
    const { now, v } = f;
    const cs = state.entities.comps.craft[who];
    const meterNow = craftMeter(state, who);
    pad.step = null;
    if (cs && meterNow && 'step' in meterNow) {
      const view = meterNow.step;
      const r = meterRect(anchor, mvp, NEEDLE_STEPS.has(view.kind) ? 'panel' : 'scene');
      pad.step = { ...r, k: v.dpr / v.scale };
      const t = state.tick - cs.start;
      const still = settings.get().reducedMotion;
      const draw = (rr: Draws): void => drawn.now?.drawCraftStep(rr, r, view, t, still, waits);
      // One short line in the strip under it: how it is played, then how each stroke went.
      const waits = stepWaits(cs);
      // How it is played, from the press that starts it until the first stroke is judged.
      const fresh = view.marks.length === 0 && t < UI_BALANCE.meter.cueTicks;
      const word = craftWord && now - craftWord.at < UI_BALANCE.meter.wordMs ? craftWord : null;
      const text = word
        ? (UI_STRINGS.craft.marks[word.how] ?? '')
        : waits
          ? (UI_STRINGS.craft.starts[view.kind] ?? UI_STRINGS.craft.start)
          : fresh
            ? UI_STRINGS.craft.cues[view.kind]
            : '';
      if (!text) return { draw };
      const words = () =>
        fonts.small.draw(renderer, text, r.x + r.w, r.y + r.h + 3, word?.how === 2 ? GOLD : INK, {
          outline: DARK,
          align: 'right',
        });
      return { draw, words };
    }
    if (!meterNow || !('work' in meterNow)) return null;
    const r = meterRect(anchor, mvp, 'track');
    const { done, n, of } = meterNow.work;
    const draw = (rr: Draws): void => drawn.now?.drawCraftWork(rr, r, done);
    if (of <= 1) return { draw };
    const count = fill(UI_STRINGS.craft.runAt, { n: String(n), of: String(of) });
    const words = () =>
      fonts.small.draw(renderer, count, r.x + r.w / 2, r.y + r.h + 3, INK, {
        outline: DARK,
        align: 'center',
      });
    return { draw, words };
  };

  /** `meterTop` is the bottom of the message lanes, and `zoneTop` the top of the thumb zone, logical px. */
  const draw = (f: Frame, anchor: Anchor, meterTop: number, zoneTop: number): void => {
    const { now, v } = f;
    const mvp = {
      safe: v.safe,
      // Under the status row and under the message lanes, so the meter never rises into them.
      topLimit: Math.max(v.safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + 4, meterTop),
      zoneTop,
    };
    // The craft is asked first, since it says where its step is; it is never on beside another.
    const craft = crafting(f, anchor, mvp);
    const shown = craft ?? gathering(anchor, mvp) ?? taming(anchor, mvp) ?? singing(anchor, mvp);
    if (shown) {
      shown.draw(renderer);
      shown.words?.();
      lastMeter = { draw: shown.draw, until: now + UI_BALANCE.meter.fadeMs };
    } else if (lastMeter && now < lastMeter.until) {
      const fade = Math.max(0, (lastMeter.until - now) / UI_BALANCE.meter.fadeMs);
      lastMeter.draw(faded(renderer, fade));
    } else lastMeter = null;
  };
  return { onEvents, draw };
}
