import { UI_BALANCE } from '../../../content/balance/ui';
import { UI_STRINGS as S } from '../../../content/strings/ui';
import { el, put } from './dom';

export interface Stepper {
  el: HTMLElement;
  /** Shows a value and turns off the buttons that would leave the range. Does not call `onChange`. */
  set: (value: number) => void;
}

/**
 * Runs `step` on a tap, and again and again while the press is held: slowly at first, then
 * `fastStep` at a time. `step` says false when it can go no further.
 */
export function repeatWhileHeld(b: HTMLButtonElement, step: (n: number) => boolean): void {
  const T = UI_BALANCE.trade;
  let timer: number | null = null;
  let runs = 0;
  const stop = (): void => {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  };
  const again = (): void => {
    runs++;
    const on = step(runs > T.fastAfter ? T.fastStep : 1);
    timer = on ? window.setTimeout(again, T.repeatMs) : null;
  };
  b.addEventListener('pointerdown', () => {
    stop();
    runs = 0;
    timer = window.setTimeout(again, T.holdMs);
  });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel', 'blur'] as const)
    b.addEventListener(ev, stop);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('click', () => {
    // The click that ends a hold is not one more step.
    if (runs === 0) step(1);
    runs = 0;
  });
}

/**
 * A number with Fewer and More beside it, and Max when `max` is worth a jump. The range is asked
 * for on every press, so it may move while the stepper is on screen.
 */
export function stepper(o: {
  /** What is counted, for screen readers. */
  label: string;
  value: number;
  /** Less than this is not offered. A trade list uses 0, which puts the row back. */
  min?: number;
  max: () => number;
  /** Shown before the number, for a price. */
  text?: (value: number) => string;
  /** Leave out the Max button. */
  noMax?: boolean;
  onChange: (value: number) => void;
}): Stepper {
  const min = o.min ?? 1;
  let now = o.value;
  const box = el('div', 'pow-stepper');
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', o.label);
  const button = (text: string, label: string, key: string): HTMLButtonElement => {
    const b = el('button', 'pow-button pow-step-btn', text);
    b.type = 'button';
    b.dataset.key = key;
    b.title = label;
    b.setAttribute('aria-label', `${label}, ${o.label}`);
    return b;
  };
  const less = button('\u2212', S.trade.fewer, 'less');
  const more = button('+', S.trade.more, 'more');
  const most = button(S.trade.max, S.trade.max, 'max');
  const out = el('output', 'pow-step-n');
  const set = (value: number): void => {
    now = value;
    const max = o.max();
    out.textContent = o.text ? o.text(value) : String(value);
    less.disabled = value <= min;
    more.disabled = value >= max;
    most.disabled = value >= max;
  };
  const go = (to: number): boolean => {
    const next = Math.min(o.max(), Math.max(min, to));
    if (next === now) return false;
    set(next);
    o.onChange(next);
    // `onChange` may take the stepper off the page (a trade row put back).
    return box.isConnected && next !== min && next !== o.max();
  };
  repeatWhileHeld(less, (n) => go(now - n));
  repeatWhileHeld(more, (n) => go(now + n));
  most.addEventListener('click', () => go(o.max()));
  put(box, less, out, more, o.noMax ? null : most);
  set(now);
  return { el: box, set };
}
