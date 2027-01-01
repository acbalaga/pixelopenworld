import { CARAVAN_STRINGS as S } from '../../content/strings/caravans';
import { fill } from '../../shared/text';
import type { Command } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import {
  caravansView,
  changeLoad,
  draftWhy,
  endChoices,
  loadChoices,
  roadNote,
  type CaravanDraft,
  type CaravanRow,
  type EndChoice,
} from '../menu/caravanModel';
import { endName } from '../menu/caravanWords';
import { el, emptyState, put } from './parts';

/** What the page needs of the Routines tab. */
export interface CaravanPageDeps {
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  redraw: (top?: boolean) => void;
}

/** The caravan being put together, or null while the page shows what is on the road. */
let draft: CaravanDraft | null = null;

export const caravanSignature = (state: SimState, who: number): unknown => [
  caravansView(state, who),
  draft,
  draft?.to ? loadChoices(state, who, draft) : null,
];

/** Leaves a half-made caravan: the tab was left. */
export const resetCaravan = (): void => {
  draft = null;
};

const button = (key: string, label: string, on: () => void, primary = false): HTMLButtonElement => {
  const b = el('button', primary ? 'pow-button pow-primary' : 'pow-button', label);
  b.type = 'button';
  b.dataset.key = key;
  b.addEventListener('click', on);
  return b;
};

/** The Caravans page (POW-M11-09): what is on the road, what the towns are short of, and sending one. */
export function caravanPage(d: CaravanPageDeps, body: HTMLElement): void {
  const { state, who } = d.read();
  const v = caravansView(state, who);
  if (draft && (v.why !== null || !v.hands.some((h) => h.id === draft?.worker || !draft?.worker)))
    draft = null;
  if (draft) {
    steps(d, body, v.hands);
    return;
  }
  put(body, el('p', 'pow-hint', S.intro));
  for (const r of v.rows) put(body, card(d, r));
  const go = button(
    'caravan-new',
    S.send,
    () => {
      draft = { load: [], ...(v.hands.length === 1 ? { worker: v.hands[0]!.id } : {}) };
      d.redraw(true);
    },
    true,
  );
  go.disabled = v.why !== null;
  put(body, go, v.why ? el('p', 'pow-hint', v.why) : null);
  put(body, el('h3', 'pow-group-title', S.shortHead), el('p', 'pow-hint', S.shortNote));
  for (const t of v.towns) {
    const box = el('section', 'pow-card');
    put(box, el('h4', 'pow-card-title', t.name));
    const ul = el('ul', 'pow-list');
    for (const line of t.lines) put(ul, el('li', '', line));
    put(body, put(box, t.why ? el('p', 'pow-bestiary-count', t.why) : ul));
  }
}

function card(d: CaravanPageDeps, r: CaravanRow): HTMLElement {
  return put(
    el('section', r.fix ? 'pow-card is-stuck' : 'pow-card'),
    el('h3', 'pow-card-title', `${r.who}. ${r.route}`),
    el('p', r.fix ? 'pow-stuck' : '', r.where),
    r.fix ? el('p', '', r.fix) : null,
    el('p', 'pow-bestiary-count', r.takes),
    el('p', 'pow-bestiary-count', r.cart),
    el('p', 'pow-bestiary-count', r.earned),
    button(`caravan-stop-${r.id}`, S.stop, () =>
      d.send({ type: 'work', op: 'unassign', routine: r.id }),
    ),
    el('p', 'pow-hint', S.stopNote),
  );
}

/** The steps of sending one: who goes, where it loads, where it goes, and what it takes. */
function steps(d: CaravanPageDeps, body: HTMLElement, hands: { id: number; name: string }[]): void {
  const { state, who } = d.read();
  const c = draft!;
  const set = (next: CaravanDraft | null, top = true): void => {
    draft = next;
    d.redraw(top);
  };
  const list = el('ul', 'pow-list pow-work-list');
  const back = (to: CaravanDraft | null): HTMLElement =>
    button('caravan-back', S.back1, () => set(to));
  if (c.worker === undefined) {
    put(body, el('h3', 'pow-group-title', S.who));
    for (const h of hands)
      put(
        list,
        put(
          el('li', ''),
          button(`caravan-hand-${h.id}`, h.name, () => set({ worker: h.id, load: [] })),
        ),
      );
    put(body, list, back(null));
    return;
  }
  const name = hands.find((h) => h.id === c.worker)?.name ?? '';
  const ends = (choices: EndChoice[], pick: (end: string) => void): void => {
    for (const e of choices) {
      const b = button(`caravan-end-${e.end}`, e.label, () => pick(e.end));
      b.disabled = e.why !== null;
      put(list, put(el('li', ''), b, e.why ? el('p', 'pow-bestiary-count', e.why) : null));
    }
  };
  if (!c.from) {
    put(body, el('h3', 'pow-group-title', S.from));
    ends(endChoices(state, who), (from) => set({ ...c, from }));
    put(body, list, back(null));
    return;
  }
  const { worker, from } = c;
  if (!c.to) {
    put(body, el('h3', 'pow-group-title', fill(S.to, { name })));
    ends(endChoices(state, who, from), (to) => set({ ...c, to }));
    put(body, list, back({ worker, load: [] }));
    return;
  }
  const { to } = c;
  put(
    body,
    el('h3', 'pow-group-title', fill(S.what, { to: endName(to) })),
    el('p', 'pow-hint', roadNote(c)),
  );
  const choices = loadChoices(state, who, c);
  for (const x of choices) {
    const li = el('li', x.most === 1 ? '' : 'pow-load');
    const change = (by: 1 | -1) => () => set({ ...c, load: changeLoad(c.load, x, by) }, false);
    if (x.most === 1) {
      const b = button(`caravan-load-${x.item}`, x.label, change(x.on ? -1 : 1));
      b.setAttribute('aria-pressed', String(x.on > 0));
      put(list, put(li, b));
      continue;
    }
    const more = button(`caravan-more-${x.item}`, S.more, change(1));
    const less = button(`caravan-less-${x.item}`, S.less, change(-1));
    more.setAttribute('aria-label', `${S.more}: ${x.label}`);
    less.setAttribute('aria-label', `${S.less}: ${x.label}`);
    more.disabled = x.on >= x.most;
    less.disabled = x.on === 0;
    put(list, put(li, el('span', 'pow-work-name', `${x.label}, ${x.on} of ${x.most}`), less, more));
  }
  const why = draftWhy(state, who, c);
  const go = button(
    'caravan-go',
    S.go,
    () => {
      d.send({ type: 'work', op: 'caravan', worker, from, to, load: c.load });
      set(null);
    },
    true,
  );
  go.disabled = why !== null;
  put(
    body,
    choices.length > 0 ? list : emptyState(S.none),
    why ? el('p', 'pow-hint', why) : null,
    put(el('div', 'pow-card-actions'), go, back({ worker, from, load: [] })),
  );
}
