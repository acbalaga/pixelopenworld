import { INPUT_TUNABLES, type InputTunables } from '../../content/balance/input';
import { quantizeDir, type ButtonId, type ScreenPoint } from './actions';
import { buttonAt, inRect, type ControlLayout, type Rect } from './layout';
import type { Direction } from '../../sim/kernel/fixed';

/** Gesture outputs gathered between samples. */
export interface TouchOutput {
  move: { x: number; y: number };
  buttonsPressed: ButtonId[];
  buttonsHeld: ReadonlySet<ButtonId>;
  /** Buttons with a finger on them now, without the hold delay. Guard reads this. */
  buttonsDown: ReadonlySet<ButtonId>;
  dodge: { dir: Direction | null } | null;
  targetTap: ScreenPoint | null;
  longPress: ScreenPoint | null;
  /** The thumb is past the sprint radius: a deliberate push, not a walking drag. */
  far: boolean;
}

interface Pointer {
  id: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  t0: number;
  button: ButtonId | null;
  /** Owns the floating stick. */
  stick: boolean;
  moved: boolean;
  holdFired: boolean;
  /** The button fired as the finger landed: neither the hold nor the release fires it again. */
  fired: boolean;
}

/**
 * Pure touch gesture recognizer. Feed it pointer events with timestamps in ms, call `sample(now)`
 * once per tick. No DOM access, so it is unit tested with synthetic sequences.
 */
export class TouchController {
  private pointers = new Map<number, Pointer>();
  private stickPointer: number | null = null;
  private coastVec: { x: number; y: number } | null = null;
  private coastUntil = 0;
  private pressed: ButtonId[] = [];
  private dodge: { dir: Direction | null } | null = null;
  private tap: ScreenPoint | null = null;
  private long: ScreenPoint | null = null;
  private hidden: ReadonlySet<ButtonId> = new Set();
  private instant: ReadonlySet<ButtonId> = new Set();
  private placed = new Map<ButtonId, Rect>();

  constructor(
    private layout: ControlLayout,
    private readonly tun: InputTunables = INPUT_TUNABLES,
  ) {}

  /** Replace the layout after a resize or handedness change. */
  setLayout(layout: ControlLayout): void {
    this.layout = layout;
  }

  /**
   * Buttons not shown now, such as the context button with nothing to use. A touch there goes
   * to the stick or the world, as if the button were not there.
   */
  setHidden(ids: ReadonlySet<ButtonId>): void {
    this.hidden = ids;
  }

  /**
   * Buttons that fire as the finger lands: dodge, attack, and a technique with nothing to aim. The
   * others fire on release, because holding them means something else.
   */
  setInstant(ids: ReadonlySet<ButtonId>): void {
    this.instant = ids;
  }

  /**
   * Moves one button for now, over the layout's spot: the context button follows the avatar
   * (owner, 2026-12-13). `null` puts it back. Kept across `setLayout`.
   */
  place(id: ButtonId, rect: Rect | null): void {
    if (rect) this.placed.set(id, rect);
    else this.placed.delete(id);
  }

  /** The layout with any placed buttons over it. */
  private view(): ControlLayout {
    if (this.placed.size === 0) return this.layout;
    return {
      ...this.layout,
      buttons: { ...this.layout.buttons, ...Object.fromEntries(this.placed) },
    };
  }

  down(id: number, x: number, y: number, t: number): void {
    const p: Pointer = {
      id,
      startX: x,
      startY: y,
      x,
      y,
      t0: t,
      button: buttonAt(this.view(), { x, y }, this.hidden),
      stick: false,
      moved: false,
      holdFired: false,
      fired: false,
    };
    if (p.button && this.instant.has(p.button)) {
      p.fired = true;
      this.pressed.push(p.button);
    }
    if (!p.button && inRect(this.layout.stickZone, { x, y })) {
      // A new finger in the stick zone takes the stick over. A release that never arrived (a sheet
      // opened over the canvas, the capture was lost) would otherwise leave the old finger owning
      // it: the avatar keeps walking and no touch can steer it (G6a playtest).
      if (this.stickPointer !== null) this.pointers.delete(this.stickPointer);
      p.stick = true;
      this.stickPointer = id;
      this.coastVec = null;
    }
    this.pointers.set(id, p);
  }

  move(id: number, x: number, y: number): void {
    const p = this.pointers.get(id);
    if (!p) return;
    p.x = x;
    p.y = y;
    if (Math.hypot(x - p.startX, y - p.startY) > this.tun.tapMaxDistPx) p.moved = true;
  }

  up(id: number, x: number, y: number, t: number): void {
    const p = this.pointers.get(id);
    if (!p) return;
    this.move(id, x, y);
    this.pointers.delete(id);
    const dx = x - p.startX;
    const dy = y - p.startY;
    const dist = Math.hypot(dx, dy);
    const dur = t - p.t0;

    if (p.stick) {
      this.stickPointer = null;
      const v = this.stickVector(p);
      if (v.x !== 0 || v.y !== 0) {
        this.coastVec = v;
        this.coastUntil = t + this.tun.coastMs;
      }
    }

    if (p.button) {
      const stillOn = buttonAt(this.view(), { x, y }, this.hidden) === p.button;
      // Any release before the hold fires is a press. A slow thumb must not lose its button.
      if (stillOn && !p.holdFired && !p.fired) this.pressed.push(p.button);
      return;
    }

    if (
      this.tun.flickDodge &&
      dist >= this.tun.flickMinDistPx &&
      dist <= this.tun.flickMaxDistPx &&
      dur <= this.tun.flickMaxMs
    ) {
      this.dodge = { dir: quantizeDir(dx, dy, 1) };
      this.coastVec = null;
      return;
    }
    if (!p.moved && dur <= this.tun.tapMaxMs && !p.holdFired) {
      this.tap = { x, y };
    }
  }

  /**
   * Lets go of every finger at once: the stick, any held button, a coast and the edge events
   * waiting. A sheet that opens over the canvas swallows the finger-up, so without this the stick
   * and a held button stay down behind it and the avatar keeps pushing (POW-M5-23).
   */
  releaseAll(): void {
    this.pointers.clear();
    this.stickPointer = null;
    this.coastVec = null;
    this.pressed = [];
    this.dodge = null;
    this.tap = null;
    this.long = null;
  }

  cancel(id: number): void {
    const p = this.pointers.get(id);
    if (p?.stick) {
      this.stickPointer = null;
      this.coastVec = null;
    }
    this.pointers.delete(id);
  }

  private stickVector(p: Pointer): { x: number; y: number } {
    const dx = p.x - p.startX;
    const dy = p.y - p.startY;
    const len = Math.hypot(dx, dy);
    if (len <= this.tun.stickDeadZonePx) return { x: 0, y: 0 };
    const mag = Math.min(
      1,
      (len - this.tun.stickDeadZonePx) / (this.tun.stickMaxRadiusPx - this.tun.stickDeadZonePx),
    );
    return { x: (dx / len) * mag, y: (dy / len) * mag };
  }

  /** Where the floating stick base is drawn, or null when no stick is active. */
  stickBase(): { origin: ScreenPoint; thumb: ScreenPoint } | null {
    if (this.stickPointer === null) return null;
    const p = this.pointers.get(this.stickPointer);
    return p ? { origin: { x: p.startX, y: p.startY }, thumb: { x: p.x, y: p.y } } : null;
  }

  /** Reads and clears edge events. Holds are evaluated against `now`. */
  sample(now: number): TouchOutput {
    const held = new Set<ButtonId>();
    const down = new Set<ButtonId>();
    for (const p of this.pointers.values()) {
      if (p.button) down.add(p.button);
      if (!p.moved && !p.holdFired && now - p.t0 >= this.tun.holdMs) {
        p.holdFired = true;
        if (!p.button) this.long = { x: p.x, y: p.y };
      }
      if (p.button && p.holdFired && !p.fired) held.add(p.button);
    }

    let move = { x: 0, y: 0 };
    let far = false;
    if (this.stickPointer !== null) {
      const p = this.pointers.get(this.stickPointer);
      if (p) {
        move = this.stickVector(p);
        far = Math.hypot(p.x - p.startX, p.y - p.startY) >= this.tun.stickSprintRadiusPx;
      }
    } else if (this.coastVec && now < this.coastUntil) {
      move = this.coastVec;
    } else {
      this.coastVec = null;
    }

    const out: TouchOutput = {
      move,
      far,
      buttonsPressed: this.pressed,
      buttonsHeld: held,
      buttonsDown: down,
      dodge: this.dodge,
      targetTap: this.tap,
      longPress: this.long,
    };
    this.pressed = [];
    this.dodge = null;
    this.tap = null;
    this.long = null;
    return out;
  }
}
