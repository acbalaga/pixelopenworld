import { MAP_STRINGS as S } from '../../content/strings/map';

/**
 * The card shown while the world moves to another region (POW-M8-10 part A): the save is written
 * and the page starts again there. DOM text only; the reload takes it away.
 */
export function showTravelCard(root: HTMLElement, regionName: string): void {
  const box = document.createElement('div');
  box.className = 'pow-sheet pow-travel';
  box.setAttribute('role', 'status');
  box.setAttribute('aria-live', 'polite');
  const h = document.createElement('h2');
  h.className = 'pow-sheet-title';
  h.textContent = S.travelCard.replace('{name}', regionName);
  box.appendChild(h);
  root.appendChild(box);
}
