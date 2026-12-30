import { FAR_PAGE_STRINGS as P } from '../../content/strings/unwritten';
import { farPage as farView } from '../menu/farModel';
import type { MenuHost } from './menuHost';
import { el, emptyState, put } from './parts';

/**
 * The Chronicle's page of the Unwritten (POW-M11-04): how far out the player has been, the clues of each trail
 * kept together and apart from the others', and the places found, each with how to walk back to it.
 */
export function farPage(h: MenuHost, body: HTMLElement): void {
  const v = farView(h.deps.read().state);
  if (!v) return;
  put(body, el('p', 'pow-hint', v.furthest));
  for (const [i, t] of v.trails.entries()) {
    const ol = el('ol', 'pow-chronicle');
    for (const c of t.clues) {
      const li = el('li', 'pow-chronicle-line', c.text);
      li.value = c.n;
      put(ol, li);
    }
    put(
      body,
      h.sec(`far-trail-${i}`, t.name, undefined, ol, t.end ? el('p', 'pow-hint', t.end) : null),
    );
  }
  const ul = el('ul', 'pow-chronicle');
  for (const p of v.places)
    put(
      ul,
      put(
        el('li', 'pow-chronicle-line'),
        el('span', 'pow-hearts-name', p.name),
        el('span', 'pow-hearts-next', ` ${p.from}`),
      ),
    );
  put(
    body,
    h.sec(
      'far-places',
      P.places,
      v.places.length,
      v.places.length > 0 ? ul : emptyState(P.noPlaces),
    ),
  );
}
