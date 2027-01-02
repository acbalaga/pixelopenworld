import { TECHNIQUES } from '../content/combat/techniques';
import { ITEMS } from '../content/items';
import { BUTTON_ICONS } from '../content/ui/buttonIcons';
import { type ButtonId } from '../platform/input/actions';
import { attachInput } from '../platform/input/dom';
import { contextNear, type Rect } from '../platform/input/layout';
import { Layer } from '../render/renderer';
import { mealWait } from '../sim/items';
import { lanternAhead } from '../sim/lanterns';
import { pressPlays } from '../sim/pressPlays';
import { quiverOf, tierInUse } from '../sim/quiver';
import { contextTarget } from '../sim/systems/interact';
import { leftCartNear } from '../sim/systems/rails';
import { drawCanvasButton, type ButtonKit } from '../ui/hud/canvasButton';
import { instantButtons } from '../ui/hud/instantButtons';
import { quickCount, quickItem, quickSecond } from '../ui/hud/quickSlot';
import { PanelCache } from '../ui/panel';

import type { ControlLayout } from '../platform/input/layout';
import type { ViewportInfo } from '../render/viewport';
import type { Fighter } from '../sim/state';
import { DARK, INK, LABEL } from './colors';
import { CONTEXT_HIDDEN, type Pad } from './controls';
import type { Scene } from './scene';

const LABELS: Record<string, string> = {
  // Technique buttons show what they do: Lunge, Fire (Ember bolt).
  tech1: 'L',
  tech2: 'F',
  tech3: '3',
  tech4: '4',
  dodge: 'D',
  guard: 'G',
  context: 'E',
  menu: 'M',
  bag: 'B',
  swap: 'S',
  attack: 'A',
};
/** The technique slot a button fires. */
const SLOT_OF: Record<string, number> = { tech1: 0, tech2: 1, tech3: 2, tech4: 3 };
const NO_HIDDEN: ReadonlySet<ButtonId> = new Set();

export interface ButtonDeps {
  input: ReturnType<typeof attachInput>;
  pad: Pad;
  fighter: Fighter;
  /** What the browser tests read off the canvas. */
  marks: DOMStringMap;
}

/** The control buttons, and what touch is told about them. */
export function createButtons(scene: Scene, { input, pad, fighter: afight, marks }: ButtonDeps) {
  const { state, who, renderer, atlas, settings, fonts } = scene;
  const panels = new PanelCache(atlas);

  /** Places the context button and says which buttons fire as the finger lands. Its rect, CSS px. */
  const place = (
    layout: ControlLayout,
    width: number,
    height: number,
    hasTarget: boolean,
  ): Rect => {
    // A hidden context button takes no touch: the stick can start where it would be.
    input.sampler.touch.setHidden(hasTarget ? NO_HIDDEN : CONTEXT_HIDDEN);
    // Dodge, attack and any technique with nothing to aim fire as the finger lands (POW-M8-21).
    // So does the context button while it is a minigame's: its timing is the press, not the release.
    const instant = instantButtons(state.entities.comps.fighter[who]?.slots ?? []);
    input.sampler.touch.setInstant(
      pressPlays(state, who) ? new Set([...instant, 'context' as const]) : instant,
    );
    // It hangs under the avatar while shown (owner, 2026-12-13), in the drawing and for touch.
    const contextRect =
      pad.column !== null ? contextNear(layout, width, height, pad.column) : layout.buttons.context;
    input.sampler.touch.place('context', pad.column !== null ? contextRect : null);
    pad.context = hasTarget ? contextRect : null;
    // Where it is, for tests that tap it (CSS px in the canvas, empty while hidden).
    const tag = pad.context
      ? `${pad.context.x},${pad.context.y},${pad.context.w},${pad.context.h}`
      : '';
    if (marks.context !== tag) marks.context = tag;
    return contextRect;
  };

  return (v: ViewportInfo, layout: ControlLayout, css: { width: number; height: number }): void => {
    const k = v.dpr / v.scale;
    const kit: ButtonKit = {
      panels,
      fonts,
      mmPerLogicalPx: v.mmPerLogicalPx,
      ink: LABEL,
      outline: DARK,
      opacity: settings.get().hudOpacity,
    };
    const held = new Set<string>(input.sampler.keyboard.held());
    // A hand held out or a mount under you keeps the button up (M6-06).
    const hasTarget =
      contextTarget(state, who) !== null ||
      lanternAhead(state, who) !== null ||
      state.tameTry !== undefined ||
      state.stage !== undefined ||
      state.taming.mounted ||
      state.rail?.rider === who ||
      leftCartNear(state, who);
    const contextRect = place(layout, css.width, css.height, hasTarget);
    const guardUp = state.entities.comps.fighter[who]?.guard === true;
    const quickInv = state.entities.comps.inventory[who];
    const quickOf: Record<string, string | null> = {
      quick: quickItem(quickInv, settings.get()),
      quick2: quickSecond(quickInv, settings.get()),
    };
    pad.buttons.clear();
    for (const [id, laid] of Object.entries(layout.buttons)) {
      const r = id === 'context' ? contextRect : laid;
      // Slots with no technique and a context button with nothing to use are not shown.
      const slot = SLOT_OF[id];
      if (slot !== undefined && !afight.slots[slot]) continue;
      if (id === 'context' && !hasTarget) continue;
      // The quick slot shows while the Bag holds something it can use.
      const quickNow = quickOf[id] ?? null;
      if (id in quickOf && !quickNow) continue;
      pad.buttons.add(id as ButtonId);
      const rect = {
        x: Math.round(r.x * k),
        y: Math.round(r.y * k),
        w: Math.round(r.w * k),
        h: Math.round(r.h * k),
      };
      // The quick slot dims while the last meal goes down, as a technique does on cooldown.
      const cooling =
        (slot !== undefined && (afight.cooldowns[slot] ?? 0) > 0) ||
        (!!quickNow && !!ITEMS[quickNow]?.food && mealWait(state, who) > 0);
      const iconId =
        slot !== undefined
          ? TECHNIQUES[afight.slots[slot] as string]?.icon
          : quickNow
            ? ITEMS[quickNow]?.icon
            : BUTTON_ICONS[id];
      const icon = iconId
        ? { handle: atlas.frame(iconId, 'base'), size: 12, alpha: cooling ? 0.45 : 1 }
        : undefined;
      drawCanvasButton(
        renderer,
        kit,
        rect,
        // The swap button shows which loadout is in use.
        id === 'swap'
          ? String((state.entities.comps.loadouts[who]?.active ?? 0) + 1)
          : quickNow
            ? String(Math.min(99, quickCount(quickInv, quickNow)))
            : (LABELS[id] ?? '?'),
        held.has(id) || cooling || (id === 'guard' && guardUp),
        'small',
        icon,
      );
      if (quickNow) {
        // How many are left, in the corner, since the icon takes the label's place.
        const n = String(Math.min(99, quickCount(quickInv, quickNow)));
        fonts.small.draw(renderer, n, rect.x + rect.w - 2, rect.y + rect.h - 8, INK, {
          align: 'right',
          outline: DARK,
        });
      }
      if (slot === 0 && state.entities.comps.combatant[who]?.weapon === 'bow') {
        // The arrows left in the tier the bow is using, beside the technique button (POW-M6-32).
        const q = quiverOf(state, who);
        const tier = q ? tierInUse(q) : -1;
        const left = q && tier >= 0 ? q.n[tier]! : 0;
        fonts.small.draw(renderer, String(left), rect.x + rect.w - 2, rect.y + rect.h - 8, INK, {
          align: 'right',
          outline: DARK,
        });
      }
      if (cooling && slot !== undefined) {
        // The cooldown drains down the button: dark over what is still cooling.
        const total = TECHNIQUES[afight.slots[slot] as string]?.cooldown ?? 0;
        const left = afight.cooldowns[slot] ?? 0;
        const frac = total > 0 ? Math.min(1, left / total) : 1;
        const hh = Math.round(rect.h * frac);
        renderer.drawRect(Layer.Hud, rect.x, rect.y + rect.h - hh, rect.w, hh, DARK, 0.55);
      }
    }
  };
}
