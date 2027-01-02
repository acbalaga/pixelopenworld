import { FAR_PAGE_STRINGS as P, OUTPOST_STRINGS as O } from '../../content/strings/unwritten';
import { fill } from '../../shared/text';
import type { SimState } from '../../sim/state';
import { farPage as farView, type FarPage } from '../menu/farModel';
import { outpostsView, type OutpostRow, type OutpostsView } from '../menu/outpostModel';
import { landDesk, landSignature } from './landPage';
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
  if (v.lands) put(body, el('p', 'pow-hint', `${P.lands}: ${v.lands}`));
  outposts(h, body);
  foes(h, body, v.foes);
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

function foes(h: MenuHost, body: HTMLElement, rows: FarPage['foes']): void {
  const ul = el('ul', 'pow-chronicle');
  for (const f of rows)
    put(
      ul,
      put(
        el('li', 'pow-chronicle-line'),
        el('span', 'pow-hearts-name', f.name),
        el('span', 'pow-hearts-next', ` ${f.note}`),
      ),
    );
  const held = rows.length > 0 ? ul : emptyState(P.noFoes);
  put(body, h.sec('far-foes', P.foes, rows.length, held));
}

export function farSignature(state: SimState, who: number): unknown {
  const v = outpostsView(state, who);
  const here = v.rows.find((r) => r.site)?.site;
  return [
    v.held,
    v.offer,
    v.rows.map(({ site, ...r }) => [r, site?.id]),
    here && landSignature(state, who, here),
  ];
}

/** The outpost whose Give up button was tapped once and waits for the second tap. */
let armed = '';

const button = (key: string, label: string, on: () => void): HTMLButtonElement => {
  const b = el('button', 'pow-button', label);
  b.type = 'button';
  b.dataset.key = key;
  b.addEventListener('click', on);
  return b;
};

/** The outposts (POW-M11-06B): the one the player stands at first, then the rest that are held. */
function outposts(h: MenuHost, body: HTMLElement): void {
  const { state, who } = h.deps.read();
  const v = outpostsView(state, who);
  if (!v.rows.some((r) => r.here && r.id === armed)) armed = '';
  const cards = [v.offer && offer(h, v.offer), ...v.rows.map((r) => card(h, r))];
  put(
    body,
    h.sec(
      'far-outposts',
      O.title,
      v.rows.length,
      el('p', 'pow-hint', v.held),
      ...cards,
      v.rows.length === 0 && !v.offer ? emptyState(O.none) : null,
    ),
  );
}

function offer(h: MenuHost, o: NonNullable<OutpostsView['offer']>): HTMLElement {
  const box = el('section', 'pow-card');
  put(
    box,
    el('h3', 'pow-card-title', fill(O.here, { name: o.name })),
    el('p', '', O.offer),
    o.why ? el('p', 'pow-hint', o.why) : null,
  );
  if (!o.label) return box;
  const b = button('claim', o.label, () => h.deps.send({ type: 'homestead', op: 'claim' }));
  b.classList.add('pow-primary');
  b.disabled = o.why !== null;
  return put(box, b);
}

function card(h: MenuHost, r: OutpostRow): HTMLElement {
  const box = el('section', 'pow-card');
  put(
    box,
    el('h3', 'pow-card-title', r.here ? fill(O.here, { name: r.name }) : r.name),
    el('p', 'pow-bestiary-count', r.built),
    el('p', 'pow-hint', r.store),
  );
  if (!r.site || !r.leave) return put(box, el('p', 'pow-hint', O.away));
  landDesk(h, box, r.site);
  put(
    box,
    el('p', 'pow-hint', r.leave.warn),
    r.leave.why ? el('p', 'pow-stuck', r.leave.why) : null,
  );
  const b = button('give-up', armed === r.id ? O.sure : O.giveUp, () => {
    if (armed === r.id) {
      armed = '';
      h.deps.send({ type: 'homestead', op: 'giveUp' });
    } else {
      armed = r.id;
      h.redraw();
    }
  });
  b.disabled = r.leave.why !== null;
  return put(box, b);
}
