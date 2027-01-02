import type { LogicalRect } from './viewport';

/**
 * Which names show over heads (POW-M12-31). In a busy square every Traveler's name drew over the next
 * one, and none could be read. The nearest people are named first, and a name that would cover
 * another, or run under a button, waits until there is room.
 */
export interface NameTag {
  slot: number;
  /** Middle of the head on screen, and the lowest row of the label. */
  x: number;
  y: number;
  /** Widths of the name and of the title under it, 0 for no title. */
  name: number;
  title: number;
}

/** Where a tag goes, or that it only shows its name. */
export interface PlacedTag {
  x: number;
  title: boolean;
}

/** Height of a line of a label with the gap above it. */
export const TAG_LINE = 9;
/** A title is small talk: it shows on people this near, px. */
const TITLE_PX = 56;
/** A name already on show keeps its place against one that is this much nearer, px. */
const HOLD_PX = 20;
/** Room left between two names. */
const GAP = 2;
/** Where buttons lie, in CSS px from the top right: the row at the top, and the one under it. */
const BUTTONS: readonly (readonly [number, number])[] = [
  [116, 54],
  [60, 132],
];
/** The bars at the top left, in logical px. */
const VITALS: readonly [number, number] = [78, 26];

const overlap = (a: LogicalRect, b: LogicalRect): boolean =>
  a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h && b.y < a.y + a.h;

/** The parts of the screen a name keeps out of. `perCss` is logical px to a CSS px. */
export function keepOut(safe: LogicalRect, perCss: number): LogicalRect[] {
  const right = safe.x + safe.w;
  return [
    { x: safe.x, y: 0, w: VITALS[0], h: safe.y + VITALS[1] },
    ...BUTTONS.map(([w, h]) => ({
      x: right - w * perCss,
      y: 0,
      w: w * perCss,
      h: safe.y + h * perCss,
    })),
  ];
}

export class NameTags {
  private shown = new Map<number, PlacedTag>();

  /** Picks this frame's names. `you` is where the player is on screen, `view` the whole canvas. */
  place(
    tags: readonly NameTag[],
    you: { x: number; y: number },
    view: { w: number; h: number },
    taken: readonly LogicalRect[],
  ): ReadonlyMap<number, PlacedTag> {
    const from = (t: NameTag): number => Math.hypot(t.x - you.x, t.y - you.y);
    const order = tags
      .map((t) => ({ t, d: from(t) - (this.shown.has(t.slot) ? HOLD_PX : 0) }))
      .sort((a, b) => a.d - b.d || a.t.slot - b.t.slot);
    const boxes: LogicalRect[] = [...taken];
    const next = new Map<number, PlacedTag>();
    for (const { t } of order) {
      if (t.x < 0 || t.x >= view.w || t.y < 0 || t.y >= view.h) continue;
      const fit = (title: boolean): { box: LogicalRect; x: number } => {
        const w = Math.max(t.name, title ? t.title : 0);
        const h = title ? TAG_LINE * 2 : TAG_LINE;
        // A head by the edge keeps its name whole: the label moves in, not the person.
        const left = Math.max(1, Math.min(view.w - 1 - w, t.x - (w >> 1)));
        return { box: { x: left, y: t.y - h, w, h }, x: left + (w >> 1) };
      };
      const near = t.title > 0 && from(t) < TITLE_PX;
      for (const title of near ? [true, false] : [false]) {
        const { box, x } = fit(title);
        if (boxes.some((b) => overlap(box, b))) continue;
        boxes.push(box);
        next.set(t.slot, { x, title });
        break;
      }
    }
    this.shown = next;
    return next;
  }
}
