import { WORKERS_STRINGS as S } from '../../content/strings/workers';
import { guideView, type GuideView, type PlaceRow } from '../menu/workersModel';
import { button } from './menuHost';
import { el, put, withIcon } from './parts';
import type { RoutinesTabDeps } from './routinesTab';

/**
 * How workers work, on the Workers page (POW-M12-35). Until somebody is at work the steps stand first, with
 * how far along each is; after that they go, and who can work, how many and where stay to look up.
 */
export function workersPage(d: RoutinesTabDeps, body: HTMLElement): void {
  const { state, who } = d.read();
  const v = guideView(state, who);
  if (!v.ready) put(body, guide(v));
  const mine = v.places.filter((p) => p.mine).length;
  put(
    body,
    d.sec('workers-places', S.placesHead, v.places.length, ...places(d, v)),
    d.sec('workers-kinds', S.kindsHead, undefined, ...v.kinds.map((k) => kind(k))),
    d.sec('workers-limit', S.limitHead, undefined, ...limits(v)),
    mine > 0 ? el('p', 'pow-hint', S.placesNote) : null,
  );
}

function guide(v: GuideView): HTMLElement {
  const ol = el('ol', 'pow-steps');
  for (const s of v.steps)
    put(
      ol,
      put(
        el('li', s.done ? 'pow-step is-done' : 'pow-step'),
        el('span', 'pow-hearts-name', s.name),
        el('span', 'pow-hearts-count', s.done ? S.done : S.toDo),
        el('span', 'pow-hearts-next', s.text),
      ),
    );
  return put(
    el('section', 'pow-card pow-workers-guide'),
    el('h3', 'pow-card-title', S.head),
    el('p', '', S.lead),
    ol,
  );
}

const kind = (k: GuideView['kinds'][number]): HTMLElement =>
  put(
    el('section', 'pow-card'),
    el('h4', 'pow-card-title', k.name),
    el('p', '', k.does),
    el('p', 'pow-hint', k.get),
  );

function limits(v: GuideView): HTMLElement[] {
  const ul = el('ul', 'pow-list');
  for (const l of v.limit.lines)
    put(ul, el('li', l.met ? 'pow-patrol-met' : 'pow-patrol-unmet', l.text));
  return [el('p', '', v.limit.now), ul, el('p', 'pow-hint', v.limit.away)];
}

function places(d: RoutinesTabDeps, v: GuideView): HTMLElement[] {
  const home = put(
    el('section', 'pow-card'),
    el('h4', 'pow-card-title', S.home.name),
    el('p', '', v.home.text),
    v.home.open
      ? button(S.home.open, 'workers-home', () => d.goTo('chronicle', 'chronicle', 'home'))
      : null,
  );
  return [...v.places.map((p) => place(d, p)), home];
}

function place(d: RoutinesTabDeps, p: PlaceRow): HTMLElement {
  const { goal } = p;
  return put(
    el('section', 'pow-card'),
    el('h4', 'pow-card-title', p.name),
    ...p.lines.map((t) => el('p', '', t)),
    goal
      ? withIcon(
          button(S.showOnMap, `workers-map-${p.key}`, () => d.showOnMap(goal)),
          'find',
        )
      : null,
  );
}
