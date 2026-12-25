import { UI_STRINGS as S } from '../../content/strings/ui';
import { fill } from '../../content/strings/skills';
import { ITEM_STRINGS } from '../../content/strings/items';
import { ITEMS } from '../../content/items';
import { DRAUGHTS, dishesKnown } from '../../sim/masteryPick';
import { skillsView, techniquesView, type SkillRowView } from '../menu/model';
import {
  SKILL_SORTS,
  barView,
  picksView,
  sortedSkills,
  trialsWaiting,
  type SkillSort,
} from '../menu/skillsModel';
import { button, pageTabs, type MenuHost, type SheetSpec } from './menuHost';
import { el, emptyState, pickOne, put, row, withIcon } from './parts';
import type { SkillFamily } from '../../content/skills/types';
import { setView, viewOf } from './views';

const T = S.skillsTab;

export function skillsSignature(h: MenuHost): string {
  const { state, who } = h.deps.read();
  const st = h.deps.settings;
  return JSON.stringify([
    skillsView(state, who),
    barView(state, who),
    viewOf(st, 'skillSort', SKILL_SORTS),
    st.get().menuViews['skillsPage'] ?? '',
    st.get().closedSections,
  ]);
}

/**
 * The Skills tab (POW-M8-29). The four action buttons come first, as they are on the HUD: a tap
 * on one chooses what it does. Then the skills waiting on a Trial, then a page for all of them and
 * one for each family (POW-M8-31). The first can be put in order of rank or of the next point.
 */
export function renderSkills(h: MenuHost, body: HTMLElement): void {
  const { state, who } = h.deps.read();
  const st = h.deps.settings;
  const fams = skillsView(state, who);
  if (fams.length === 0) {
    put(body, emptyState(S.skillsEmpty));
    return;
  }
  put(body, bar(h));
  const line = (r: SkillRowView, key = `skill-${r.id}`): HTMLElement =>
    row({
      key,
      name: r.name,
      state: `${r.mastery} ${r.points}`,
      label: r.label,
      progress: r.progressPct,
      badge: r.trial !== null,
      onOpen: () => h.openSheet('skill', r.id, key),
    });
  const waiting = trialsWaiting(state, who);
  if (waiting.length > 0) {
    const box = put(el('section', 'pow-needs'), el('h3', 'pow-group-title', T.trials));
    for (const r of waiting) {
      put(box, line(r, `trial-${r.id}`));
      const say = r.trial === 'offered' ? S.trialOffered : (r.trialHint ?? S.trialReady);
      put(box, el('p', 'pow-hint', say));
    }
    put(body, box);
  }
  const page = pageTabs<'all' | SkillFamily>(
    { settings: st, redraw: h.redraw },
    body,
    'skillsPage',
    S.pages.label,
    fams.length < 2
      ? [{ value: 'all', label: T.all, icon: 'all' }]
      : [
          { value: 'all', label: T.all, icon: 'all' },
          ...fams.map((f) => ({
            value: f.family,
            label: f.label,
            icon: f.family,
            count: f.rows.length,
          })),
        ],
  );
  const one = fams.find((f) => f.family === page);
  if (one) {
    put(body, ...one.rows.map((r) => line(r)));
    return;
  }
  const sort = viewOf<SkillSort>(st, 'skillSort', SKILL_SORTS);
  put(
    body,
    pickOne<SkillSort>({
      label: T.sort,
      key: 'sort-skills',
      icon: 'sort',
      value: sort,
      options: SKILL_SORTS.map((value) => ({ value, label: T.sorts[value] })),
      onChange: (v) => {
        setView(st, 'skillSort', v);
        h.redraw();
      },
    }),
  );
  if (sort === 'family')
    for (const fam of fams)
      put(
        body,
        h.sec(`family-${fam.family}`, fam.label, fam.rows.length, ...fam.rows.map((r) => line(r))),
      );
  else for (const r of sortedSkills(state, who, sort)) put(body, line(r));
}

/** The four buttons of the loadout in use, and the way to the other one. */
function bar(h: MenuHost): HTMLElement {
  const { state, who } = h.deps.read();
  const v = barView(state, who);
  const box = el('section', 'pow-bar');
  const other = v.loadout === 1 ? 2 : 1;
  const swap = withIcon(
    button(fill(T.swap, { n: other }), 'bar-swap', () => h.deps.send({ type: 'loadout' })),
    'swap',
  );
  swap.title = T.swapNote;
  put(
    box,
    put(
      el('div', 'pow-bar-head'),
      put(
        el('div', ''),
        el('h3', 'pow-group-title', T.bar),
        el('p', 'pow-hint', fill(S.techniquesLoadout, { n: v.loadout })),
      ),
      swap,
    ),
  );
  const list = el('ul', 'pow-bar-buttons');
  for (const b of v.buttons) {
    const cell = button('', `bar-${b.n}`, () => h.openSheet('button', String(b.n), `bar-${b.n}`));
    cell.className = b.name ? 'pow-bar-btn' : 'pow-bar-btn pow-empty';
    cell.setAttribute('aria-haspopup', 'dialog');
    cell.setAttribute(
      'aria-label',
      `${fill(T.buttonHolds, { n: b.n, name: b.name ?? T.empty })}${b.note ? `. ${b.note}` : ''}`,
    );
    put(
      cell,
      el('span', 'pow-bar-n', String(b.n)),
      b.icon ? h.icon(b.icon, 'pow-icon pow-icon-big') : el('span', 'pow-bar-none', '+'),
      el('span', 'pow-bar-name', b.name ?? T.empty),
    );
    put(list, put(el('li', b.note && b.name ? 'is-idle' : ''), cell));
  }
  return put(box, list, el('p', 'pow-hint', T.barHint));
}

/** The sheet of one action button: what is on it, and what could be, usable ones first. */
export function buttonSheet(h: MenuHost, id: string): SheetSpec | null {
  const n = Number(id);
  const { state, who } = h.deps.read();
  const b = barView(state, who).buttons[n - 1];
  if (!b) return null;
  const title = fill(T.button, { n });
  const desc = b.name ? `${b.name}.${b.note ? ` ${b.note}.` : ''}` : `${T.empty}.`;
  if (n === 1)
    return {
      sig: JSON.stringify(b),
      parts: {
        title,
        icon: b.icon ? h.icon(b.icon, 'pow-icon pow-icon-big') : null,
        desc,
        extra: b.name ? [el('p', 'pow-hint', `${T.follows}.`)] : [],
      },
    };
  const picks = picksView(state, who);
  const list = el('ul', 'pow-picks');
  for (const p of picks) {
    const here = p.on === n;
    const go = button(
      here ? T.here : T.put,
      `pick-${p.id}`,
      () => {
        h.deps.send({ type: 'assign', slot: n - 1, technique: p.id });
        h.closeSheet();
      },
      here ? 'pow-button' : 'pow-button pow-primary',
    );
    go.disabled = here;
    go.setAttribute('aria-label', fill(S.techPut, { name: p.name, n }));
    const tail = [p.skill, p.on > 0 && !here ? fill(T.elsewhere, { n: p.on }) : '', p.note];
    put(
      list,
      put(
        el('li', 'pow-piece'),
        h.icon(p.icon),
        put(
          el('div', 'pow-piece-text'),
          el('span', 'pow-piece-name', p.name),
          el('span', 'pow-piece-stats', tail.filter((x) => x !== '').join('. ')),
          el('span', 'pow-piece-stats', p.desc),
        ),
        go,
      ),
    );
  }
  return {
    sig: JSON.stringify([b, picks]),
    parts: {
      title,
      icon: b.icon ? h.icon(b.icon, 'pow-icon pow-icon-big') : null,
      desc,
      extra: [el('h4', 'pow-h', T.choose), picks.length > 0 ? list : emptyState(T.none)],
      actions: b.name
        ? [
            {
              label: T.clear,
              icon: 'close',
              key: 'bar-clear',
              onClick: () => {
                h.deps.send({ type: 'assign', slot: n - 1, technique: null });
                h.closeSheet();
              },
            },
          ]
        : [],
    },
  };
}

/** One skill: how far, its Trials, and every technique it gives, each with the button it is on. */
/** The choice House Dish and Two in One ask for, under the technique itself (POW-M9-10B). */
function masteryPick(h: MenuHost, id: string): HTMLElement | null {
  const { state, who } = h.deps.read();
  const j = state.entities.comps.journal[who];
  const what =
    id === 'technique.cooking_house_dish'
      ? 'houseDish'
      : id === 'technique.alchemy_two_in_one'
        ? 'twoInOne'
        : null;
  if (!what) return null;
  const options =
    what === 'houseDish'
      ? dishesKnown(state, who).map((d) => ({
          value: d,
          label: ITEM_STRINGS[ITEMS[d]?.nameKey ?? ''] ?? d,
        }))
      : DRAUGHTS.map((d) => ({ value: d as string, label: S.masteryPick.draughts[d] }));
  return pickOne<string>({
    label: S.masteryPick[what],
    key: `mastery-${what}`,
    value: j?.[what] ?? '',
    options: [{ value: '', label: S.masteryPick.none }, ...options],
    onChange: (pick) => h.deps.send({ type: 'mastery', what, pick }),
  });
}

export function skillSheet(h: MenuHost, id: string): SheetSpec | null {
  const { state, who } = h.deps.read();
  const r: SkillRowView | undefined = skillsView(state, who)
    .flatMap((f) => f.rows)
    .find((x) => x.id === id);
  if (!r) return null;
  const techs = techniquesView(state, who).groups.find((g) => g.skill === id);
  const extra: (HTMLElement | null)[] = [];
  const bar = el('div', 'pow-meter pow-meter-skill');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', `${r.name}: ${S.nextPoint}`);
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.setAttribute('aria-valuenow', String(r.progressPct));
  const f = el('div', 'pow-meter-fill');
  f.style.setProperty('--fill', `${r.progressPct}%`);
  bar.appendChild(f);
  extra.push(bar);
  extra.push(
    el(
      'p',
      'pow-part-sheet-desc',
      r.xp ? fill(S.parts.xpToNext, { have: r.xp.have, cost: r.xp.cost }) : S.parts.topRank,
    ),
  );
  if (r.trial)
    extra.push(el('p', 'pow-hint', r.trial === 'offered' ? S.trialOffered : S.trialReady));
  if (r.trialHint) extra.push(el('p', 'pow-hint', r.trialHint));
  if (r.sealed.length > 0) {
    const seals = el('p', 'pow-seals');
    for (const th of r.sealed) {
      const s = el('span', 'pow-seal', S.trialSeal);
      s.title = `${S.trialPassed}: ${th}`;
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', `${S.trialPassed}: ${th}`);
      seals.appendChild(s);
    }
    extra.push(seals);
  }
  if (techs) {
    const ul = el('ul', 'pow-skills');
    for (const t of techs.rows) {
      const li = el('li', 'pow-tech');
      const head = el('div', 'pow-tech-head');
      put(head, h.icon(t.icon), el('span', 'pow-skill-name', t.name));
      li.appendChild(head);
      // Where it comes from: "Known", "Insight 18 of 30", "Someone in Hearthford teaches this".
      li.appendChild(el('p', 'pow-hint', t.known ? t.desc : (t.need ?? '')));
      if (t.known && t.kind === 'passive') li.appendChild(el('p', 'pow-hint', S.techPassive));
      if (t.known) put(li, masteryPick(h, t.id));
      if (t.known && t.kind === 'active') {
        const slots = el('div', 'pow-tech-slots');
        for (const n of [2, 3, 4]) {
          const here = t.slot === n - 1;
          const b = el(
            'button',
            here ? 'pow-button pow-tech-slot is-on' : 'pow-button pow-tech-slot',
            String(n),
          );
          b.type = 'button';
          b.dataset.key = `tech-${t.id}-${n}`;
          b.setAttribute('aria-pressed', String(here));
          b.setAttribute(
            'aria-label',
            here ? fill(S.techClear, { name: t.name, n }) : fill(S.techPut, { name: t.name, n }),
          );
          b.addEventListener('click', () =>
            h.deps.send({ type: 'assign', slot: n - 1, technique: here ? null : t.id }),
          );
          slots.appendChild(b);
        }
        li.appendChild(slots);
      }
      ul.appendChild(li);
    }
    extra.push(
      el(
        'h4',
        'pow-h',
        `${S.parts.techniques}: ${fill(S.techniquesLoadout, { n: techs ? techniquesView(state, who).active : 1 })}`,
      ),
    );
    extra.push(el('p', 'pow-hint', S.techniquesHint));
    extra.push(ul);
  }
  return {
    sig: JSON.stringify([
      r,
      techs,
      state.entities.comps.journal[who]?.houseDish ?? '',
      state.entities.comps.journal[who]?.twoInOne ?? '',
    ]),
    parts: { title: r.name, lines: [`${r.mastery} ${r.points}`], extra },
  };
}
