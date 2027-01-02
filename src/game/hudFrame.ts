import { FROST } from '../content/balance/frost';
import { UI_BALANCE } from '../content/balance/ui';
import { computeLayout } from '../platform/input/layout';
import { readSafeInsets } from '../render/viewport';
import { BUILD_LABEL } from '../shared/version';
import { playerFighting } from '../sim/chat/common';
import { activeStep } from '../sim/crafting';
import { isHot } from '../sim/desert';
import { pressPlays } from '../sim/pressPlays';
import { pinnedLine } from '../sim/requestLog';
import { PinnedLine } from '../ui/dom/ambient';
import { Notices } from '../ui/dom/notices';
import { drawLockFrame } from '../ui/hud/combatHud';
import { Hud, POOLS_HEIGHT, STATUS_HEIGHT } from '../ui/hud/hud';
import { SkillFeed } from '../ui/hud/skillFeed';
import { shownTitle } from '../ui/menu/model';
import { drawFloaters } from '../ui/messages/floaters';
import { lanesFor, minimapRect } from '../ui/messages/layout';
import { MessageRouter } from '../ui/messages/router';
import { MessageView } from '../ui/messages/view';
import { chooseTextRenderer } from '../ui/text/rule';

import type { ViewportInfo } from '../render/viewport';
import type { LaneRects } from '../ui/messages/layout';
import { DARK, GOLD, GREY } from './colors';
import type { Pad } from './controls';
import type { createActors } from './drawActors';
import type { createButtons } from './drawButtons';
import type { createMeter } from './drawMeter';
import type { createMinimap } from './drawMinimap';
import type { Frame, OpenSheet, Scene } from './scene';
import type { Sheets } from './sheets';

export interface HudDeps {
  canvas: HTMLCanvasElement;
  /** Reads the device's safe insets. */
  insets: () => ReturnType<typeof readSafeInsets>;
  pad: Pad;
  router: MessageRouter;
  notices: Notices;
  messageView: MessageView;
  skillFeed: SkillFeed;
  sheets: Sheets;
  pinned: PinnedLine;
  actors: ReturnType<typeof createActors>;
  meter: ReturnType<typeof createMeter>;
  minimap: ReturnType<typeof createMinimap>;
  buttons: ReturnType<typeof createButtons>;
}

/** Everything in screen space: bars, lanes, the action meter, the minimap and the buttons. */
export function createHudFrame(scene: Scene, deps: HudDeps) {
  const { state, who, renderer, camera, settings, fonts, iconOf, live, fly } = scene;
  const { canvas, pad, router, notices, messageView, skillFeed, pinned, actors, meter } = deps;
  const { partyFrames, lockNote } = deps.sheets;
  const hud = new Hud();
  const { drawRime, cold } = actors;

  /** The shown Path's title, above the avatar's head, where the text rule allows pixel text. */
  const drawTitle = (v: ViewportInfo, x: number, y: number): void => {
    const shownPath = state.entities.comps.paths[who]?.shown;
    const title = shownTitle(shownPath);
    if (
      title &&
      chooseTextRenderer({ text: title, lines: 1, physicalMmPerLogicalPx: v.mmPerLogicalPx })
        .renderer === 'pixel'
    )
      fonts.small.draw(renderer, title, x, y - 40, GOLD, { align: 'center', outline: DARK });
  };
  const drawBars = (v: ViewportInfo, now: number): void => {
    drawRime(v.width, v.height);
    hud.draw({
      r: renderer,
      fonts,
      state,
      who,
      now,
      safe: v.safe,
      width: v.width,
      mmPerLogicalPx: v.mmPerLogicalPx,
      settings: settings.get(),
      cold: state.frost.cold > 0 || cold() > 0 ? state.frost.cold / FROST.cold.full : null,
      hot: isHot(state),
      icon: iconOf,
    });
    drawLockFrame(renderer, fonts.small, state, who, Math.floor(v.width / 2), v.safe.y + 15);
  };
  /** The message lanes (design/09), placed from the control layout, clear of the meter and the thumbs. */
  const drawMessages = (
    { now, v }: Frame,
    lanes: LaneRects,
    height: number,
    kCss: number,
    panelStep: boolean,
  ): void => {
    const up = (s: OpenSheet): boolean => live.open.has(s);
    router.update(
      now,
      up('menu') ||
        up('talk') ||
        up('mirror') ||
        notices.tabletOpen ||
        messageView.open ||
        panelStep,
    );
    messageView.setBusy(
      panelStep,
      panelStep || !!state.entities.comps.gather[who] || pressPlays(state, who),
    );
    messageView.setFighting(playerFighting(state));
    partyFrames.update(state, now);
    lockNote.update(state, who);
    messageView.layout(lanes, height * (1 - UI_BALANCE.messages.sheetFraction));
    messageView.render();
    drawFloaters(renderer, fonts.small, router, {
      x: lanes.floaters.x / kCss,
      y: lanes.floaters.y / kCss,
      w: lanes.floaters.w / kCss,
      h: lanes.floaters.h / kCss,
    });
    skillFeed.draw(
      renderer,
      fonts.small,
      now,
      v.safe.x + 3,
      v.safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + 4,
      settings.get().reducedMotion,
    );
    // The pinned request is clear text in the DOM (design/09), under the bars and status icons.
    const pin = up('menu') || up('talk') || panelStep ? null : pinnedLine(state, who);
    pinned.set(pin, lanes.pin);
    partyFrames.under(pin ? lanes.pin.y + lanes.pin.h + UI_BALANCE.messages.laneGap : null);
  };
  /** Build id and time, so a refreshed page can be told from a stale one: dim, opposite the chat lane. */
  const drawBuild = (v: ViewportInfo): void => {
    const labelRight = settings.get().handedness !== 'left';
    fonts.small.draw(
      renderer,
      BUILD_LABEL,
      labelRight ? v.safe.x + v.safe.w - 3 : v.safe.x + 3,
      v.safe.y + v.safe.h - 9,
      GREY,
      {
        outline: DARK,
        align: labelRight ? 'right' : 'left',
        alpha: UI_BALANCE.messages.buildLabelAlpha,
      },
    );
  };

  return (f: Frame): void => {
    const { now, v, shake } = f;
    const x = Math.round(f.x - camera.x - shake.x);
    const feetY = Math.round(f.y - camera.y - shake.y);
    drawTitle(v, x, feetY);
    drawBars(v, now);
    const css = canvas.getBoundingClientRect();
    const st = settings.get();
    const left = st.handedness === 'left';
    const layout = computeLayout(css.width, css.height, left, {
      scheme: st.controlScheme,
      guard: pad.shield,
      spare: pad.spare,
      hudScale: st.hudScale,
      buttonScale: st.buttonScale,
      insets: deps.insets(),
    });
    const swap = layout.buttons.swap;
    const small = st.minimap && swap ? minimapRect(swap, st.hudScale, left) : null;
    const lanes = lanesFor(v, layout, deps.insets(), small);
    const kCss = v.cssWidth / v.width;
    // A craft's step is a panel over the avatar: lanes wait behind it like any panel.
    const panelStep = activeStep(state, who) !== null;
    drawMessages(f, lanes, css.height, kCss, panelStep);
    const anchor = { x, headY: feetY - UI_BALANCE.meter.headDy, feetY };
    // The context button sits on the avatar's column, a third up from the bottom.
    pad.column = x * kCss;
    const zoneTop = Math.round(layout.stickZone.y * (v.dpr / v.scale));
    meter.draw(f, anchor, Math.ceil(lanes.meterTop / kCss), zoneTop);
    drawBuild(v);
    if (fly) return;
    // A craft's step takes a press anywhere, so nothing else there may take it.
    const busy = live.open.has('menu') || live.open.has('talk') || live.open.has('mirror');
    deps.minimap(now, !st.minimap || busy || panelStep, swap, css.left, css.top);
    deps.buttons(v, layout, css);
  };
}
