import { SLEEP_STRINGS as SL } from '../../content/strings/sleep';
import { el, put } from './parts/dom';

/** The card shown while the avatar sleeps by choice. DOM text only. Close it when the avatar wakes. */
export function showSleepCard(
  root: HTMLElement,
  wakeAt: string,
  onWake: () => void,
): { close: () => void } {
  const box = el('div', 'pow-panel pow-sheet pow-pause pow-sleep');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', SL.cardTitle);
  const go = el('button', 'pow-button', SL.wake);
  go.type = 'button';
  go.addEventListener('click', onWake);
  const at = el('p', 'pow-recover-body', SL.wakeAt.replace('{time}', wakeAt));
  put(box, el('h2', '', SL.cardTitle), at, go);
  root.appendChild(box);
  go.focus();
  return { close: () => box.remove() };
}
