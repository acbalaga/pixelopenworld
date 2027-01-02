import { MAP_STRINGS as S } from '../../content/strings/map';
import { el, put } from './parts/dom';

/**
 * The card shown while the world moves to another region (POW-M8-10 part A): the save is written
 * and the page starts again there. DOM text only; the reload takes it away.
 */
export function showTravelCard(root: HTMLElement, regionName: string): void {
  const box = el('div', 'pow-panel pow-sheet pow-pause pow-travel');
  box.setAttribute('role', 'status');
  box.setAttribute('aria-live', 'polite');
  put(box, el('h2', '', S.travelCard.replace('{name}', regionName)));
  root.appendChild(box);
}
