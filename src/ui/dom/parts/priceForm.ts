import { UI_STRINGS as S } from '../../../content/strings/ui';
import { el, put } from './dom';
import { stepper } from './stepper';

/** How many, for how much each, what that comes to, and one button. */
export function priceForm(o: {
  /** What is traded, for screen readers. */
  name: string;
  /** Without `max` the count is settled, and only the price is asked. */
  qty: { value: number; max?: () => number };
  price: { value: number; min: number; max: number };
  /** The lines under the steppers: fees, what comes back. */
  say: (qty: number, price: number) => readonly string[];
  go: (qty: number, price: number) => string;
  /** Why the button is off, or null when it is on. */
  stop?: (qty: number, price: number) => string | null;
  onChange?: (qty: number, price: number) => void;
  onGo: (qty: number, price: number) => void;
}): { body: HTMLElement; foot: HTMLElement } {
  let { value: qty } = o.qty;
  let { value: price } = o.price;
  const body = el('div', 'pow-trade-form');
  const lines = el('div', 'pow-trade-lines');
  const foot = el('div', 'pow-trade-foot');
  const why = el('p', 'pow-shop-msg pow-trade-say');
  why.setAttribute('role', 'status');
  const go = el('button', 'pow-button pow-primary pow-trade-go');
  go.type = 'button';
  go.dataset.key = 'trade-go';
  go.addEventListener('click', () => {
    // Once: the caller redraws when the answer is in, and a double tap is not a second deal.
    go.disabled = true;
    o.onGo(qty, price);
  });
  const sync = (): void => {
    lines.textContent = '';
    for (const t of o.say(qty, price)) lines.appendChild(el('p', 'pow-market-meta', t));
    const stop = o.stop?.(qty, price) ?? null;
    why.textContent = stop ?? '';
    go.disabled = stop !== null;
    go.textContent = o.go(qty, price);
  };
  const row = (label: string, step: HTMLElement): HTMLElement =>
    put(el('div', 'pow-market-price'), el('span', 'pow-market-name', label), step);
  const { max } = o.qty;
  put(
    body,
    max
      ? row(
          S.trade.howMany,
          stepper({
            label: `${o.name}, ${S.trade.howMany}`,
            value: qty,
            max,
            onChange: (v) => ((qty = v), o.onChange?.(qty, price), sync()),
          }).el,
        )
      : null,
    row(
      S.trade.priceEach,
      stepper({
        label: `${o.name}, ${S.trade.priceEach}`,
        value: price,
        min: o.price.min,
        max: () => o.price.max,
        noMax: true,
        onChange: (v) => ((price = v), o.onChange?.(qty, price), sync()),
      }).el,
    ),
    lines,
  );
  put(foot, why, put(el('div', 'pow-trade-buttons'), go));
  sync();
  return { body, foot };
}
