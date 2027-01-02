import { UI_BALANCE } from '../content/balance/ui';
import { ITEMS } from '../content/items';
import { ITEM_STRINGS } from '../content/strings/items';
import { emptyRecord, type ButtonId } from '../platform/input/actions';
import { attachInput } from '../platform/input/dom';
import { buttonAt, inRect, type Rect } from '../platform/input/layout';
import { moveNeedle } from '../render/actionMeter';
import { activeStep } from '../sim/crafting';
import { PRESS_STEPS, TAP_STEPS, handDown, needleStart, stepWaits } from '../sim/craftSteps';
import type { Command } from '../sim/kernel/commands';
import { pressPlays } from '../sim/pressPlays';
import { quickItem, quickNext, quickSecond, quickSlotOf } from '../ui/hud/quickSlot';
import { MessageRouter } from '../ui/messages/router';

import type { StepKind } from '../content/items/stations';
import type { InputRecord } from '../platform/input/actions';
import type { CraftSession } from '../sim/state';
import type { Scene } from './scene';

/** Where the last frame drew what a finger can land on, and what is worn that has a button. */
export interface Pad {
  /** A craft step's picture, logical px, with `k` logical px to a CSS px. */
  step: { x: number; y: number; w: number; h: number; k: number } | null;
  /** The avatar's column in CSS px, which the context button centers on; null before the first frame. */
  column: number | null;
  /** The context button, CSS px in the canvas, or null while hidden. */
  context: Rect | null;
  /** The buttons drawn. A slot with nothing in it is not one. */
  buttons: Set<ButtonId>;
  /** A shield is worn, so the Guard button exists. */
  shield: boolean;
  /** The second quick slot is earned (Spare Hand, POW-M9-10B). */
  spare: boolean;
}

export const newPad = (): Pad => ({
  step: null,
  column: null,
  context: null,
  buttons: new Set(),
  shield: false,
  spare: false,
});

/** Buttons the touch layer skips when there is nothing to use. */
export const CONTEXT_HIDDEN: ReadonlySet<ButtonId> = new Set<ButtonId>(['context']);

export interface ControlDeps {
  canvas: HTMLCanvasElement;
  input: ReturnType<typeof attachInput>;
  pad: Pad;
  router: MessageRouter;
  send: (c: Command) => void;
}

/** The finger and the keys while a minigame plays, and the quick slots. */
export function createControls({ state, who, settings }: Scene, deps: ControlDeps) {
  const { canvas, input, pad, router, send } = deps;
  // The minigames read the fingers directly: a press anywhere plays them.
  const stepPtr = input.sampler.fingers;
  /** What the step and the line were last told of the hand, or null before either is read. */
  let holdSent: boolean | null = null;
  let reelSent: boolean | null = null;
  /** The needle of a trace or a rune (POW-M9-12), and the craft it belongs to. */
  let needle = { x: 500, y: 500, craft: -1 };
  /** The next tap on the world was a minigame's press, so it picks no target. */
  let pressSpent = false;
  const local = (e: PointerEvent): { x: number; y: number } => {
    const css = canvas.getBoundingClientRect();
    return { x: e.clientX - css.left, y: e.clientY - css.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = local(e);
    const g = pad.step;
    const onPanel =
      !!g &&
      p.x * g.k >= g.x &&
      p.x * g.k <= g.x + g.w &&
      p.y * g.k >= g.y &&
      p.y * g.k <= g.y + g.h;
    const hit =
      pad.context && inRect(pad.context, p)
        ? 'context'
        : buttonAt(input.layout(), p, CONTEXT_HIDDEN);
    const button = hit && pad.buttons.has(hit) ? hit : null;
    // The first finger on the glass is the primary one: no other is down, whatever was last heard.
    stepPtr.land(e.pointerId, p.x, p.y, button, onPanel, e.isPrimary);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    stepPtr.move(e.pointerId, p.x, p.y);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    canvas.addEventListener(type, (e) => stepPtr.lift(e.pointerId));

  /** A craft's step owns the pointer (POW-M9-12): no walking, no flick and no button under the thumb. */
  const playStep = (rec: InputRecord, craft: CraftSession, step: StepKind): void => {
    const kb = input.sampler.keyboard.move();
    // The context button fires as the finger lifts: that press was already counted.
    const context = rec.context && stepPtr.ups === 0;
    Object.assign(rec, { ...emptyRecord(), menu: rec.menu, bag: rec.bag, context });
    const waits = stepWaits(craft);
    if (TAP_STEPS.has(step)) {
      if (stepPtr.downs > 0) send({ type: 'craftStep' });
    } else if (PRESS_STEPS.has(step)) {
      const want = stepPtr.down || input.sampler.keyboard.contextHeld();
      // A craft loaded from a save can have the hand down with no finger there.
      holdSent ??= handDown(craft);
      if (want !== holdSent) {
        holdSent = want;
        send({ type: 'craftHold', on: want });
      }
    } else if (pad.step) {
      // The first press moves the craft's start to its own tick, and the needle goes on from there.
      if (needle.craft !== craft.start) {
        const [x, y] =
          waits || needle.craft < 0 ? needleStart(step, craft.recipe) : [needle.x, needle.y];
        needle = { x, y, craft: craft.start };
      }
      // The needle goes the way the thumb goes, wherever the thumb is, so it never hides it.
      const g = pad.step;
      const gain = stepPtr.onPanel ? 1 : UI_BALANCE.meter.needleGain;
      const keys = (UI_BALANCE.meter.needleKeys * g.w) / (1000 * g.k * gain);
      const travel = { x: stepPtr.dx + kb.x * keys, y: stepPtr.dy + kb.y * keys };
      Object.assign(needle, moveNeedle(needle, travel, g, g.k, gain));
      const moved = stepPtr.down || stepPtr.downs > 0 || kb.x !== 0 || kb.y !== 0;
      if (moved || (waits && context)) send({ type: 'craftPoint', x: needle.x, y: needle.y });
    }
  };
  /** A fish on the line (M6-05): the pointer anywhere, or the context key, holds the line. */
  const playFish = (rec: InputRecord): void => {
    // The walk, the flick and the lock are off while it fights, so a thumb on the screen only reels.
    const fish0 = state.entities.comps.gather[who]?.fish;
    if (fish0 && fish0.phase === 'reel') {
      rec.move = { x: 0, y: 0 };
      rec.moveDir = null;
      rec.full = false;
      rec.dodge = null;
      rec.targetTap = null;
      const want = stepPtr.down || input.sampler.keyboard.contextHeld();
      reelSent ??= fish0.hold;
      if (want !== reelSent) {
        reelSent = want;
        send({ type: 'reel', on: want });
      }
    } else {
      if (reelSent) send({ type: 'reel', on: false });
      reelSent = null;
    }
  };
  /** The quick slots (G4 playtest): a tap uses the item, a long press steps the first one on. */
  const quickSlots = (rec: InputRecord): void => {
    const inv = state.entities.comps.inventory[who];
    const use = (item: string | null): void => {
      const slot = item ? quickSlotOf(inv, item) : -1;
      if (slot >= 0) send({ type: 'use', slot });
    };
    if (rec.quickNext) {
      const next = quickNext(inv, settings.get());
      if (next && next !== quickItem(inv, settings.get())) {
        settings.set({ quickPick: next });
        router.post({
          lane: 'floater',
          text: ITEM_STRINGS[ITEMS[next]?.nameKey ?? ''] ?? next,
          key: 'quick',
        });
      }
    }
    if (rec.quick) use(quickItem(inv, settings.get()));
    if (rec.quick2 && pad.spare) use(quickSecond(inv, settings.get()));
  };
  /** Takes out of a tick's input what a minigame uses, and sends it on. */
  const minigames = (rec: InputRecord): void => {
    // A tap counts as the finger lands, anywhere on the screen.
    const craft = state.entities.comps.craft[who];
    const step = activeStep(state, who);
    if (craft && step) playStep(rec, craft, step);
    else {
      holdSent = null;
      // A swing, a bite, a held out hand and a song: a press on open ground is the context button's,
      // as the finger lands (POW-M12-15). The same tap picks no target when it lifts.
      if (stepPtr.free > 0 && pressPlays(state, who)) {
        rec.context = true;
        pressSpent = true;
      }
    }
    if (pressSpent && !stepPtr.down) {
      rec.targetTap = null;
      pressSpent = false;
    }
    stepPtr.clear();
    playFish(rec);
  };
  return { minigames, quickSlots };
}
