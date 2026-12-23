import { el, put } from './dom';

/** A labelled drop-down, 48 px tall. The device's own picker opens, so a long list fits any screen. */
export function pickOne<T extends string>(o: {
  label: string;
  key: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}): HTMLElement {
  const wrap = el('label', 'pow-part-select');
  put(wrap, el('span', 'pow-part-select-label', o.label));
  const sel = el('select', 'pow-select');
  sel.dataset.key = o.key;
  for (const { value, label } of o.options) {
    const opt = el('option', undefined, label);
    opt.value = value;
    sel.appendChild(opt);
  }
  sel.value = o.value;
  sel.addEventListener('change', () => o.onChange(sel.value as T));
  wrap.appendChild(sel);
  return wrap;
}
