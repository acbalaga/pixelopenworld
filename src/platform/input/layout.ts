import { INPUT_TUNABLES } from '../../content/balance/input';
import { UI_BALANCE } from '../../content/balance/ui';
import type { ButtonId, ScreenPoint } from './actions';

/** A rectangle in CSS px. */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Computed control layout for a screen size. */
export interface ControlLayout {
  /** Where a floating stick may begin. */
  stickZone: Rect;
  /** Every button except `attack`, which exists only in Classic. */
  buttons: Readonly<Record<Exclude<ButtonId, 'attack' | 'quickNext' | 'quick2'>, Rect>> & {
    readonly attack?: Rect;
    /** Only for a hand with Spare Hand. */
    readonly quick2?: Rect;
  };
}

/** True if the point is inside the rect. */
export function inRect(r: Rect, p: ScreenPoint): boolean {
  return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
}

const BUTTON: ButtonId[] = ['tech1', 'tech2', 'tech3', 'tech4'];

/**
 * Lays controls out for a screen of `width` x `height` CSS px. The stick is on the left by
 * default, buttons on the right. `leftHanded` mirrors horizontally. Every button is at least
 * the minimum touch target.
 */
export function computeLayout(
  width: number,
  height: number,
  leftHanded: boolean,
  opts: {
    /** Classic adds an attack button. Flow attacks on its own. */
    scheme?: 'flow' | 'classic';
    /** A shield is worn, so there is a Guard button. */
    guard?: boolean;
    /** The second quick slot is earned (Spare Hand, POW-M9-10B). */
    spare?: boolean;
    hudScale?: number;
    /** Button size on its own, on top of `hudScale`. */
    buttonScale?: number;
    insets?: { top: number; right: number; bottom: number; left: number };
  } = {},
): ControlLayout {
  const min = INPUT_TUNABLES.minTargetPx;
  const size = Math.max(
    min,
    Math.round(Math.min(width, height) * 0.14 * (opts.hudScale ?? 1) * (opts.buttonScale ?? 1)),
  );
  const gap = Math.round(size * 0.2);
  const margin = 12;
  const ins = opts.insets ?? { top: 0, right: 0, bottom: 0, left: 0 };
  // Right side and top are mirrored together with the buttons, so insets are applied before mirroring.
  const mirror = (r: Rect): Rect => (leftHanded ? { ...r, x: width - r.x - r.w } : r);

  const buttons = {} as Record<ButtonId, Rect | undefined>;
  // Technique buttons in an arc above the right thumb rest.
  const baseX = width - margin - ins.right - size;
  const baseY = height - margin - ins.bottom - size;
  const arc: [number, number][] = [
    [0, -(size + gap) * 2],
    [-(size + gap) * 0.75, -(size + gap) * 1.5],
    [-(size + gap) * 1.5, -(size + gap) * 0.75],
    [-(size + gap) * 2, 0],
  ];
  BUTTON.forEach((id, i) => {
    const a = arc[i] as [number, number];
    buttons[id] = mirror({ x: baseX + a[0], y: baseY + a[1], w: size, h: size });
  });
  buttons.dodge = mirror({ x: baseX, y: baseY - (size + gap), w: size, h: size });
  // Classic puts attack under the thumb and moves context beside it. In Flow attack has no button.
  const classic = opts.scheme === 'classic';
  if (classic) buttons.attack = mirror({ x: baseX, y: baseY, w: size, h: size });
  // Guard goes where it overlaps nothing. In Flow that is left of the thumb rest. Classic has
  // attack, context, dodge and the technique arc around the thumb, and the one free spot is on the
  // rim of the arc between technique 2 and 3.
  if (opts.guard)
    buttons.guard = mirror(
      classic
        ? {
            x: baseX - (size + gap) * 1.6,
            y: baseY - (size + gap) * 1.6,
            w: size,
            h: size,
          }
        : { x: baseX - (size + gap), y: baseY, w: size, h: size },
    );
  // The quick slot (G4 playtest) sits on the outer rim of the technique arc, in reach of the thumb
  // and clear of every other button. Classic's guard takes Flow's spot, so Classic goes one further.
  buttons.quick = mirror({
    x: baseX - (size + gap) * (classic ? 2.45 : 1.6),
    y: baseY - (size + gap) * 1.6,
    w: size,
    h: size,
  });
  // The second one stands on top of the first, where the arc has already turned away.
  if (opts.spare)
    buttons.quick2 = mirror({
      x: baseX - (size + gap) * (classic ? 2.45 : 1.6),
      y: baseY - (size + gap) * 2.6,
      w: size,
      h: size,
    });
  buttons.menu = mirror({
    x: width - margin - ins.right - min,
    y: margin + ins.top,
    w: min,
    h: min,
  });
  // The loadout swap sits under the menu button, out of the way of the thumb arc.
  buttons.swap = mirror({
    x: width - margin - ins.right - min,
    y: margin + ins.top + min + gap,
    w: min,
    h: min,
  });
  buttons.bag = mirror({
    x: width - margin - ins.right - min * 2 - gap,
    y: margin + ins.top,
    w: min,
    h: min,
  });

  // The context button (gather, fish, talk, open) sits at the bottom center, just above the chat
  // lane, so it reads as "do this here" and leaves the thumb arc to combat (owner, 2026-12-13). On
  // a narrow screen the arc reaches the middle, so it slides toward the stick side until it is clear
  // of every other button. It shows, and takes touches, only while there is something to use
  // (`TouchController.setHidden`).
  const m = UI_BALANCE.messages;
  const chatTop =
    height - UI_BALANCE.menu.edgePx - ins.bottom - m.laneGap - m.chatRowH * m.chatLines;
  const context: Rect = {
    x: Math.round((width - size) / 2),
    y: chatTop - m.laneGap - size,
    w: size,
    h: size,
  };
  const others = Object.values(buttons).filter((r): r is Rect => !!r);
  for (let moved = true; moved;) {
    moved = false;
    for (const r of others) {
      const hit =
        context.x < r.x + r.w + gap &&
        r.x < context.x + context.w + gap &&
        context.y < r.y + r.h &&
        r.y < context.y + context.h;
      if (!hit) continue;
      context.x = leftHanded ? r.x + r.w + gap : r.x - gap - size;
      moved = true;
    }
  }
  buttons.context = context;

  const zoneH = Math.round(height * INPUT_TUNABLES.stickZoneFraction);
  // The bottom edge belongs to the swipe up that opens the Menu, so the stick cannot start there.
  const edge = UI_BALANCE.menu.edgePx + ins.bottom;
  const stickZone: Rect = { x: 0, y: height - zoneH, w: width, h: zoneH - edge };
  return { stickZone, buttons: buttons as ControlLayout['buttons'] };
}

/**
 * Where the context button sits this frame (owner, 2026-12-13): centered on the avatar and a third
 * of the screen up from the bottom. That is clear of the minigames that draw around the avatar
 * (gather, cast, song, craft, alchemy, leatherwork) and still a short reach for the thumb, away
 * from the technique buttons. It never sinks below its fixed spot from `computeLayout`, and falls
 * back to that spot whenever it would touch another button. Pure.
 */
export function contextNear(
  layout: ControlLayout,
  width: number,
  height: number,
  avatarX: number,
): Rect {
  const home = layout.buttons.context;
  const size = home.w;
  const margin = 12;
  const x = Math.min(width - margin - size, Math.max(margin, Math.round(avatarX - size / 2)));
  const y = Math.min(home.y, Math.round(height * (1 - CONTEXT_FROM_BOTTOM) - size / 2));
  const r: Rect = { x, y, w: size, h: size };
  for (const [id, o] of Object.entries(layout.buttons) as [string, Rect | undefined][]) {
    if (id === 'context' || !o) continue;
    if (r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h) return home;
  }
  return r;
}

/** How far up from the bottom edge the context button's center sits, as a fraction of height. */
const CONTEXT_FROM_BOTTOM = 1 / 3;

/** Finds the button under a point. Later buttons win on overlap. A hidden button takes no touch. */
export function buttonAt(
  layout: ControlLayout,
  p: ScreenPoint,
  hidden: ReadonlySet<ButtonId> = NO_BUTTONS,
): ButtonId | null {
  let hit: ButtonId | null = null;
  for (const id of Object.keys(layout.buttons) as (keyof ControlLayout['buttons'])[]) {
    const r = layout.buttons[id];
    if (r && !hidden.has(id) && inRect(r, p)) hit = id;
  }
  return hit;
}

const NO_BUTTONS: ReadonlySet<ButtonId> = new Set();
