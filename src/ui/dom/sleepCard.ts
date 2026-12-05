import { SLEEP_STRINGS as SL } from '../../content/strings/sleep';

/** The card shown while the avatar sleeps by choice. DOM text only. Close it when the avatar wakes. */
export function showSleepCard(
  root: HTMLElement,
  wakeAt: string,
  onWake: () => void,
): { close: () => void } {
  const box = document.createElement('div');
  box.className = 'pow-sheet pow-sleep';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', SL.cardTitle);
  const h = document.createElement('h2');
  h.className = 'pow-sheet-title';
  h.textContent = SL.cardTitle;
  const p = document.createElement('p');
  p.className = 'pow-recover-body';
  p.textContent = SL.wakeAt.replace('{time}', wakeAt);
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'pow-button';
  go.textContent = SL.wake;
  go.addEventListener('click', onWake);
  box.appendChild(h);
  box.appendChild(p);
  box.appendChild(go);
  root.appendChild(box);
  go.focus();
  return { close: () => box.remove() };
}
