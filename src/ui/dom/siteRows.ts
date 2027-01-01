import { HOMESTEAD_STRINGS as S } from '../../content/strings/homestead';
import type { HomesteadView } from '../menu/homesteadModel';
import type { MenuHost } from './menuHost';
import { el, put } from './parts';

/** What stands on a site, each with its upgrade, and then what can be built there (POW-M6-08, M11-06B). */
export function siteRows(h: MenuHost, v: HomesteadView): HTMLElement {
  const ul = el('ul', 'pow-companions');
  for (const r of v.built) {
    const li = el('li', 'pow-companion-row');
    put(
      li,
      el('span', 'pow-hearts-name', r.label),
      el('span', 'pow-hearts-count', S.tier.replace('{n}', String(r.tier))),
    );
    if (r.raiseCost) {
      put(li, el('span', 'pow-hearts-next', r.raiseCost));
      const b = el('button', 'pow-button', r.raiseLabel);
      b.type = 'button';
      b.dataset.key = `raise-${r.id}`;
      b.addEventListener('click', () =>
        h.deps.send({ type: 'homestead', op: 'upgrade', id: r.id }),
      );
      put(li, b);
    } else put(li, el('span', 'pow-hearts-next', r.raiseLabel));
    put(ul, li);
  }
  for (const o of v.options) {
    const li = el('li', 'pow-companion-row');
    put(
      li,
      el('span', 'pow-hearts-name', o.label),
      el('span', 'pow-hearts-count', o.have),
      el('span', 'pow-hearts-next', o.cost),
    );
    const b = el('button', 'pow-button', S.build);
    b.type = 'button';
    b.dataset.key = `build-${o.kind}${o.station ? `-${o.station}` : ''}`;
    b.title = o.why ? (S.denied[o.why] ?? '') : '';
    b.addEventListener('click', () => {
      if (v.ahead)
        h.deps.send({
          type: 'homestead',
          op: 'build',
          kind: o.kind,
          x: v.ahead.x,
          y: v.ahead.y,
          ...(o.station ? { station: o.station } : {}),
        });
    });
    put(li, b);
    put(ul, li);
  }
  return ul;
}
