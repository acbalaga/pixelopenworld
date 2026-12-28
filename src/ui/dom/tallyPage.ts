import { WHOLE_FLAG } from '../../content/completion/types';
import { INDEX_REGIONS } from '../../content/regionIndex';
import { LATE } from '../../content/strings/late';
import { TALLY_S as S } from '../../content/strings/tally';
import {
  BEYOND,
  beyond,
  CATEGORIES,
  pctOf,
  tally,
  wholePct,
  type Category,
  type CategoryId,
  type Count,
} from '../../sim/completion';
import type { MenuHost, SheetSpec } from './menuHost';
import { el, put, row } from './parts';

/*
 * The Chronicle's tally (POW-M10-10): how much of the world is done, by kind and by land. What is not done
 * is a number short, never a name.
 */

const of = (c: Count): string =>
  S.of.replace('{have}', String(c.have)).replace('{total}', String(c.total));

const landName = (id: string): string => INDEX_REGIONS.find((r) => r.id === id)?.name ?? id;

/** The ten counts, or null until the lists have come in. */
function counts(h: MenuHost): Category[] | null {
  const { state, who } = h.deps.read();
  return LATE.tallies ? tally(state, who, LATE.tallies) : null;
}

export function tallyPage(h: MenuHost, body: HTMLElement): void {
  const { state, who } = h.deps.read();
  const cs = counts(h);
  if (!cs) return;
  const pct = wholePct(cs);
  if (pct === 100 && !state.entities.comps.journal[who]?.flags.includes(WHOLE_FLAG))
    h.deps.send({ type: 'wholeTally' });
  put(
    body,
    el('h3', 'pow-group-title', S.whole.replace('{n}', String(pct))),
    el('p', 'pow-hint', pct === 100 ? S.full : S.hint),
  );
  for (const c of cs)
    put(
      body,
      row({
        key: `tally-${c.id}`,
        name: S.names[c.id],
        state: of(c),
        progress: pctOf(c),
        onOpen: () => h.openSheet('tally', c.id, `tally-${c.id}`),
      }),
    );
  const more = beyond(state, who);
  const have = BEYOND.filter((b) => more[b] > 0);
  if (have.length === 0) return;
  const list = el('ul', 'pow-lines');
  for (const b of have)
    put(list, el('li', '', `${S.star.replace('{n}', String(more[b]))} ${S.beyondNames[b]}`));
  put(body, h.sec('tally-beyond', S.beyond, undefined, el('p', 'pow-hint', S.beyondHint), list));
}

/** One kind, land by land. A land the player has not been in is not named. */
export function tallySheet(h: MenuHost, id: string): SheetSpec | null {
  const c = CATEGORIES.includes(id as CategoryId) ? counts(h)?.find((x) => x.id === id) : undefined;
  if (!c) return null;
  const { state } = h.deps.read();
  const line = (name: string, n: Count, bare = false): HTMLElement => {
    const p = el('div', 'pow-part-row pow-tally-land');
    const main = el('span', 'pow-part-row-main');
    put(main, el('span', 'pow-part-row-name', name));
    put(p, main, el('span', 'pow-part-row-state', bare ? S.nothingYet : of(n)));
    if (bare) return p;
    const bar = el('span', 'pow-part-row-bar');
    bar.setAttribute('aria-hidden', 'true');
    const fill = el('span', 'pow-part-row-fill');
    fill.style.setProperty('--fill', `${pctOf(n)}%`);
    put(bar, fill);
    put(p, bar);
    return p;
  };
  const inLands = c.lands.reduce((n, l) => ({ have: n.have + l.have, total: n.total + l.total }), {
    have: 0,
    total: 0,
  });
  const rest = { have: c.have - inLands.have, total: c.total - inLands.total };
  return {
    sig: JSON.stringify(c),
    parts: {
      title: S.names[c.id],
      lines: [S.what[c.id], of(c)],
      extra: [
        ...c.lands.map((l) =>
          line(state.map.fog[l.region] ? landName(l.region) : S.unknownLand, l),
        ),
        ...(c.lands.length > 0 && rest.total > 0 ? [line(S.elsewhere, rest, rest.have === 0)] : []),
      ],
    },
  };
}
