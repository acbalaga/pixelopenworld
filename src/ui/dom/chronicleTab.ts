import { FESTIVAL_STRINGS as FAIR_S } from '../../content/strings/festivals';
import { FISH_STRINGS } from '../../content/strings/fishing';
import { HEART_STRINGS } from '../../content/strings/hearts';
import { HOMESTEAD_STRINGS as HOME_S } from '../../content/strings/homestead';
import { REQUEST_STRINGS as RS } from '../../content/strings/requests';
import { fill } from '../../content/strings/skills';
import { TAMING_STRINGS } from '../../content/strings/taming';
import { LATE } from '../../content/strings/late';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { TAMING } from '../../content/balance/taming';
import type { RequestView } from '../../sim/requestLog';
import { validCompanionName } from '../../sim/tamingState';
import { bestiaryView, type BestiaryRowView } from '../menu/bestiaryModel';
import { companionsView } from '../menu/companionsModel';
import { fairView, songsView } from '../menu/fairModel';
import { fishView } from '../menu/fishModel';
import { heartsView } from '../menu/heartsModel';
import { peopleView, personSheetView } from '../menu/peopleModel';
import { personGoal, requestGoal, trialGoal } from '../menu/questMarks';
import { homesteadView } from '../menu/homesteadModel';
import {
  finished,
  knownRecipes,
  nextStep,
  recipeSheetView,
  underWay,
  type RecipeRow,
} from '../menu/journalModel';
import { dateLine, type TrialLogRow } from '../menu/model';
import { chronicleLines } from '../menu/singularModel';
import { writingPage } from './writingPage';
import { loreOf } from '../../sim/lore';
import { LATE_PAGES } from './latePages';
import { button, pageTabs, whereParts, type MenuHost, type SheetSpec } from './menuHost';
import {
  el,
  emptyState,
  header,
  pickOne,
  put,
  row,
  section,
  uiIcon,
  withIcon,
  type SheetAction,
} from './parts';

const J = S.journal;
const P = S.people;

type Page = keyof typeof J.pages;
const PAGES = Object.keys(J.pages) as Page[];
/** Pages whose number would say nothing. */
const UNCOUNTED: readonly Page[] = ['home', 'fair'];

/**
 * The Chronicle (POW-M4-22B, POW-M8-29): the journal on pages, each with a count. Requests come
 * first, the ones ready to hand in at the top, one short row each; a tap opens the whole of one.
 * Then recipes by craft, creatures and fish, people and companions, the homestead, the fair, and
 * the player's own story. A page with nothing on it yet is not offered.
 */
export class ChronicleTab {
  /** The craft whose recipes show, or all of them. */
  private craft = 'all';
  /** The request whose Give up button was tapped once and waits for the second tap. */
  private armed = '';

  constructor(private readonly h: MenuHost) {}

  private counts(): Record<Exclude<Page, 'tally'>, number> {
    const { state, who } = this.h.deps.read();
    const now = underWay(state, who);
    const done = finished(state, who);
    return {
      requests:
        now.requests.length + now.trials.length || done.requests.length + done.trials.length,
      recipes: knownRecipes(state, who).reduce((n, g) => n + g.rows.length, 0),
      creatures: bestiaryView(state, who).rows.length + fishView(state).rows.length,
      people:
        peopleView(state, who).reduce((n, g) => n + g.rows.length, 0) +
        companionsView(state).rows.length,
      home: homesteadView(state, who).show ? homesteadView(state, who).built.length || 1 : 0,
      fair:
        Number(fairView(state, who).show) +
        (songsView(state, who).show ? songsView(state, who).rows.length : 0),
      story: chronicleLines(state, who).length,
      writing: loreOf(state).found.length,
      far: LATE_PAGES.far && LATE.far && state.far ? state.far.seen.length || 1 : 0,
    };
  }

  signature(): string {
    const { state, who } = this.h.deps.read();
    const open = this.h.sheet();
    return JSON.stringify([
      underWay(state, who),
      finished(state, who),
      knownRecipes(state, who),
      chronicleLines(state, who),
      bestiaryView(state, who),
      fishView(state),
      peopleView(state, who),
      heartsView(state).basket,
      heartsView(state).partner,
      companionsView(state),
      homesteadView(state, who),
      fairView(state, who),
      songsView(state, who),
      state.lore,
      state.far && [state.far.furthest, state.far.seen, state.far.read, state.map.waystones],
      this.h.deps.settings.get().closedSections,
      this.h.deps.settings.get().menuViews,
      open ? open.id : '',
    ]);
  }

  render(body: HTMLElement): void {
    const h = this.h;
    const { state } = h.deps.read();
    if (!h.sheet()) this.armed = '';
    put(body, el('p', 'pow-cal-date', dateLine(state.worldTick)));
    const n = this.counts();
    const have = PAGES.filter((p) => p !== 'tally' && n[p] > 0);
    // The tally comes last, and only beside something to count.
    if (have.length > 0 && LATE_PAGES.tally && LATE.tallies) have.push('tally');
    if (have.length === 0) {
      put(body, emptyState(S.chronicleEmpty));
      return;
    }
    const page = pageTabs<Page>(
      { settings: h.deps.settings, redraw: h.redraw },
      body,
      'chronicle',
      S.pages.label,
      have.map((value) => ({
        value,
        label: J.pages[value],
        icon: value,
        ...(value === 'tally' || UNCOUNTED.includes(value) ? {} : { count: n[value] }),
      })),
    );
    this[page](body);
  }

  private tally(body: HTMLElement): void {
    LATE_PAGES.tally?.page(this.h, body);
  }

  private far(body: HTMLElement): void {
    LATE_PAGES.far?.(this.h, body);
  }

  private writing(body: HTMLElement): void {
    writingPage(this.h, body);
  }

  // ---- Requests ----

  private requests(body: HTMLElement): void {
    const h = this.h;
    const { state, who } = h.deps.read();
    const now = underWay(state, who);
    const ready = now.requests.filter((r) => r.state === 'ready');
    const going = now.requests.filter((r) => r.state !== 'ready');
    if (now.requests.length + now.trials.length > 0) {
      const box = el('section', 'pow-requests');
      box.dataset.key = 'requests';
      if (ready.length > 0)
        put(box, el('h3', 'pow-group-title', J.ready), ...ready.map((r) => this.requestRow(r)));
      if (going.length > 0)
        put(box, el('h3', 'pow-group-title', J.underWay), ...going.map((r) => this.requestRow(r)));
      if (now.trials.length > 0) {
        const ul = el('ul', 'pow-skills');
        for (const t of now.trials) {
          const w = whereParts(
            h,
            h.where((at) => trialGoal(state, who, t.id, at)),
            `where-${t.id}`,
          );
          const li = trialRow(t);
          for (const a of w.action)
            put(li, withIcon(button(a.label, a.key, a.onClick!), a.icon ?? 'find'));
          if (w.line) put(li, el('p', 'pow-hint', w.line));
          ul.appendChild(li);
        }
        put(box, el('h3', 'pow-group-title', J.trials), ul);
      }
      put(body, box);
    } else put(body, emptyState(S.parts.requestsEmpty));
    const done = finished(state, who);
    const rows = [...done.requests, ...done.trials].map((f) =>
      row({
        key: `done-${f.kind}-${f.key}`,
        name: f.title,
        state: f.state,
        onOpen: () => h.openSheet(f.kind, f.key, `done-${f.kind}-${f.key}`),
      }),
    );
    if (rows.length === 0) return;
    const st = h.deps.settings;
    // Starts folded: `open:` in the list of folded sections marks it as unfolded.
    const mark = 'open:journal-done';
    const sec = section(
      {
        id: 'journal-done',
        title: J.finished,
        count: rows.length,
        open: st.get().closedSections.includes(mark),
        onToggle: (open) => {
          const rest = st.get().closedSections.filter((x) => x !== mark);
          st.set({ closedSections: open ? [...rest, mark] : rest });
        },
      },
      ...rows,
    );
    sec.classList.add('pow-finished');
    put(body, sec);
  }

  /** One request in a line: what to do next, how far along, and who asked. */
  private requestRow(r: RequestView): HTMLElement {
    const next = nextStep(r);
    const b = row({
      key: `ask-${r.id}`,
      name: r.title,
      sub: r.state === 'ready' ? fill(J.handTo, { who: r.giver }) : next.text,
      state: r.state === 'ready' ? (RS['request.log.ready'] as string) : next.status,
      badge: r.state === 'ready',
      onOpen: () => this.h.openSheet('ask', r.id, `ask-${r.id}`),
    });
    b.classList.add('pow-request', `pow-request-${r.state}`);
    b.dataset.request = r.id;
    if (r.pinned) {
      b.classList.add('is-pinned');
      const mark = put(
        el('span', 'pow-request-pinned'),
        uiIcon('pin'),
        el('span', 'pow-sr', J.pinned),
      );
      b.insertBefore(mark, b.firstChild);
    }
    return b;
  }

  /** The whole of one request: the asker's words, each way with its steps, and the reward. */
  askSheet(id: string): SheetSpec | null {
    const h = this.h;
    const { state, who } = h.deps.read();
    const r = underWay(state, who).requests.find((x) => x.id === id);
    if (!r) return null;
    const extra: (HTMLElement | null)[] = [];
    if (r.thread) extra.push(el('p', 'pow-hint pow-request-thread', r.thread));
    extra.push(el('p', 'pow-request-ask', r.ask));
    if (r.ways.length > 1) extra.push(el('p', 'pow-hint', RS['request.log.any'] as string));
    for (const w of r.ways) {
      const way = el('ul', 'pow-request-way');
      way.setAttribute('aria-label', w.label);
      for (const st of w.steps) {
        const isDone = st.status === RS['request.step.done'];
        const li = el('li', isDone ? 'pow-step pow-step-done' : 'pow-step');
        li.textContent = st.status ? `${st.text} (${st.status})` : st.text;
        way.appendChild(li);
      }
      extra.push(way);
    }
    if (r.state === 'ready')
      extra.push(el('p', 'pow-piece-versus', fill(J.handTo, { who: r.giver })));
    extra.push(el('p', 'pow-hint', r.reward));
    if (r.after) extra.push(el('p', 'pow-hint', r.after));
    if (r.drop !== 'no' && r.drop !== 'yes') extra.push(el('p', 'pow-hint', r.drop));
    const rec = state.entities.comps.journal[who]?.requests[id];
    const w = whereParts(
      h,
      rec ? h.where((at) => requestGoal(state, who, id, rec, at)) : null,
      `where-${id}`,
    );
    if (w.line) extra.push(el('p', 'pow-hint', w.line));
    const actions: SheetAction[] = [];
    const armed = this.armed === r.id;
    if (r.drop === 'yes')
      actions.push({
        label: RS[armed ? 'request.log.dropSure' : 'request.log.drop'] as string,
        key: `drop-${r.id}`,
        icon: 'trash',
        onClick: () => {
          this.armed = armed ? '' : r.id;
          if (armed) h.deps.send({ type: 'dropRequest', id: r.id });
          h.redraw();
        },
      });
    actions.push(...w.action);
    actions.push({
      label: (r.pinned ? RS['request.log.unpin'] : RS['request.log.pin']) as string,
      key: `pin-${r.id}`,
      icon: r.pinned ? 'unpin' : 'pin',
      primary: true,
      onClick: () => h.deps.send({ type: 'pinRequest', id: r.pinned ? null : r.id }),
    });
    return {
      sig: JSON.stringify([r, armed, w]),
      parts: { title: r.title, lines: [r.giver], extra, actions },
    };
  }

  // ---- Recipes ----

  private recipes(body: HTMLElement): void {
    const h = this.h;
    const { state, who } = h.deps.read();
    const groups = knownRecipes(state, who);
    if (!groups.some((g) => g.craft === this.craft)) this.craft = 'all';
    if (groups.length > 1)
      put(
        body,
        pickOne({
          label: J.craftsLabel,
          key: 'craft',
          value: this.craft,
          options: [
            { value: 'all', label: S.bagFilters.all },
            ...groups.map((g) => ({ value: g.craft, label: `${g.label} (${g.rows.length})` })),
          ],
          onChange: (c) => {
            this.craft = c;
            h.redraw();
          },
        }),
      );
    const line = (r: RecipeRow): HTMLElement =>
      row({
        key: `recipe-${r.id}`,
        name: r.name,
        sub: r.ingredients,
        ...(r.can ? { state: J.canMake } : {}),
        icon: r.icon ? h.icon(r.icon) : null,
        onOpen: () => h.openSheet('recipe', r.id, `recipe-${r.id}`),
      });
    const shown = groups.filter((g) => this.craft === 'all' || g.craft === this.craft);
    const can = shown.flatMap((g) => g.rows).filter((r) => r.can);
    if (can.length > 0)
      put(body, el('h3', 'pow-group-title', J.canMakeHead), ...can.map((r) => line(r)));
    for (const g of shown) {
      const rest = g.rows.filter((r) => !r.can);
      const unknown = (g.tiers ?? []).filter((t) => t.unknown > 0);
      if (rest.length + unknown.length === 0) continue;
      put(body, el('h3', 'pow-group-title pow-recipe-craft', g.label));
      if (!g.tiers) {
        put(body, ...rest.map((r) => line(r)));
        continue;
      }
      // Cooking (M6-04): by tier, each with a row of silhouettes for the dishes still to find.
      for (const t of g.tiers) {
        const rows = t.rows.filter((r) => !r.can);
        if (rows.length + t.unknown === 0) continue;
        put(body, el('h4', 'pow-recipe-tier', t.label), ...rows.map((r) => line(r)));
        if (t.unknown === 0) continue;
        const p = el('p', 'pow-recipe-unknown');
        const say = J.cookUnknown.replace('{n}', String(t.unknown));
        p.setAttribute('aria-label', say);
        put(
          p,
          el('span', 'pow-recipe-silhouettes', '\u25A0'.repeat(t.unknown)),
          el('span', 'pow-recipe-unknown-n', say),
        );
        put(body, p);
      }
    }
  }

  // ---- Creatures and fish ----

  private bestiaryList(rows: readonly BestiaryRowView[]): HTMLElement {
    const h = this.h;
    const ul = el('ul', 'pow-bestiary');
    for (const r of rows) {
      const li = el('li', 'pow-bestiary-row');
      const pic = el('canvas', 'pow-bestiary-pic');
      pic.setAttribute('aria-hidden', 'true');
      h.deps.drawCreature?.(pic, r.sprite);
      // Whole-pixel scale, like every other sprite in the Menu.
      pic.style.width = `calc(var(--px) * ${pic.width})`;
      pic.style.height = `calc(var(--px) * ${pic.height})`;
      const text = el('div', 'pow-bestiary-text');
      put(
        text,
        el('span', 'pow-bestiary-name', r.name),
        el('span', 'pow-bestiary-line', r.kills),
        ...(r.befriended ? [el('span', 'pow-bestiary-line', S.bestiary.befriended)] : []),
        el('span', 'pow-bestiary-line', r.temperament),
      );
      put(li, h.deps.drawCreature ? pic : null, text);
      put(ul, li);
    }
    return ul;
  }

  private creatures(body: HTMLElement): void {
    const h = this.h;
    const { state, who } = h.deps.read();
    const bestiary = bestiaryView(state, who);
    const fishes = fishView(state);
    if (bestiary.rows.length > 0) {
      put(body, header(S.bestiary.title), el('p', 'pow-bestiary-count', bestiary.count));
      put(body, this.bestiaryList(bestiary.rows));
    }
    if (bestiary.beyond.length > 0)
      put(body, header(S.bestiary.beyond), this.bestiaryList(bestiary.beyond));
    if (fishes.rows.length > 0) {
      put(body, header(FISH_STRINGS.title), el('p', 'pow-bestiary-count', fishes.count));
      const ul = el('ul', 'pow-fish-records');
      for (const r of fishes.rows) {
        const li = el('li', 'pow-fish-row');
        put(
          li,
          h.icon(r.icon),
          el('span', 'pow-fish-name', r.name),
          el('span', 'pow-fish-line', r.line),
        );
        put(ul, li);
      }
      put(body, ul);
    }
  }

  // ---- People and companions ----

  /** A person's head and shoulders, or null where the game gives no picture. */
  private portrait(npc: string, big = false): HTMLElement | null {
    const draw = this.h.deps.drawPortrait;
    if (!draw) return null;
    const c = el('canvas', big ? 'pow-face pow-face-big' : 'pow-face');
    c.width = 16;
    c.height = 16;
    c.setAttribute('aria-hidden', 'true');
    draw(c, npc);
    return c;
  }

  /** One person met: who they are, where they are now, what they do for the player, and the way there. */
  personSheet(npc: string): SheetSpec | null {
    const h = this.h;
    const { state, who } = h.deps.read();
    const v = personSheetView(state, who, npc);
    if (!v) return null;
    const w = whereParts(
      h,
      h.where((at) => personGoal(state, npc, at.region)),
      `where-${npc}`,
    );
    return {
      sig: JSON.stringify([v, w]),
      parts: {
        title: v.name,
        icon: this.portrait(npc, true),
        desc: v.role,
        lines: v.lines,
        extra: [
          v.requests.length > 0
            ? el('p', 'pow-piece-versus', fill(P.asked, { list: v.requests.join(', ') }))
            : null,
          v.next ? el('p', 'pow-hint', v.next) : null,
          w.line ? el('p', 'pow-hint', w.line) : null,
        ],
        actions: w.action,
      },
    };
  }

  private people(body: HTMLElement): void {
    const h = this.h;
    const { state, who } = h.deps.read();
    const hv = heartsView(state);
    const groups = peopleView(state, who);
    const met = groups.reduce((n, g) => n + g.rows.length, 0);
    if (met > 0) {
      put(
        body,
        header(P.title),
        el(
          'p',
          'pow-bestiary-count',
          `${fill(P.count, { n: met })}. ${hv.partner ? HEART_STRINGS.partner.replace('{name}', hv.partner) : HEART_STRINGS.noPartner}`,
        ),
      );
      if (hv.basket > 0 && hv.partner)
        put(
          body,
          el(
            'p',
            'pow-bestiary-count',
            HEART_STRINGS.basket.replace('{name}', hv.partner).replace('{n}', String(hv.basket)),
          ),
          button(HEART_STRINGS.collect, 'basket', () =>
            h.deps.send({ type: 'heart', op: 'basket' }),
          ),
        );
      for (const g of groups) {
        if (groups.length > 1) put(body, el('h3', 'pow-group-title', g.label));
        for (const r of g.rows)
          put(
            body,
            row({
              key: `person-${r.npc}`,
              name: r.name,
              ...(r.role ? { sub: r.role } : {}),
              state: r.state,
              badge: r.badge,
              icon: this.portrait(r.npc),
              onOpen: () => h.openSheet('person', r.npc, `person-${r.npc}`),
            }),
          );
      }
    }
    const cv = companionsView(state);
    if (cv.rows.length > 0) {
      const ul = el('ul', 'pow-companions');
      for (const r of cv.rows) {
        const li = el('li', 'pow-companion-row');
        const btn = (
          label: string,
          key: string,
          msg: Parameters<typeof h.deps.send>[0],
        ): HTMLElement => {
          const b = el('button', 'pow-button', label);
          (b as HTMLButtonElement).type = 'button';
          b.dataset.key = `${key}-${r.id}`;
          b.addEventListener('click', () => h.deps.send(msg));
          return b;
        };
        put(
          li,
          el('span', 'pow-hearts-name', `${r.name} (${r.species})`),
          el(
            'span',
            'pow-hearts-count',
            `${r.label}. ${r.out ? TAMING_STRINGS.out : r.second ? TAMING_STRINGS.second : TAMING_STRINGS.stable}`,
          ),
          el('span', 'pow-hearts-next', r.roleLine),
        );
        const row = el('div', 'pow-companion-buttons');
        put(
          row,
          r.out
            ? btn(TAMING_STRINGS.away, 'away', { type: 'companion', op: 'away' })
            : btn(TAMING_STRINGS.bring, 'out', { type: 'companion', op: 'out', id: r.id }),
        );
        if (r.second || r.canSecond)
          put(
            row,
            btn(r.second ? TAMING_STRINGS.away : TAMING_STRINGS.bringSecond, 'second', {
              type: 'companion',
              op: 'second',
              id: r.id,
            }),
          );
        if (r.canRide)
          put(
            row,
            r.mounted
              ? btn(TAMING_STRINGS.dismount, 'dismount', { type: 'companion', op: 'dismount' })
              : btn(TAMING_STRINGS.mount, 'mount', { type: 'companion', op: 'mount' }),
          );
        if (r.roles.length > 1)
          for (const ro of r.roles)
            if (!ro.on)
              put(
                row,
                btn(ro.label, `role-${ro.role}`, {
                  type: 'companion',
                  op: 'role',
                  id: r.id,
                  role: ro.role,
                }),
              );
        const rn = el('button', 'pow-button', TAMING_STRINGS.rename);
        rn.type = 'button';
        rn.dataset.key = `rename-${r.id}`;
        rn.addEventListener('click', () => {
          li.replaceChildren();
          const form = el('form', 'pow-map-form');
          const input = el('input', 'pow-map-input');
          input.type = 'text';
          input.maxLength = TAMING.nameMax;
          input.value = r.name;
          input.autocomplete = 'off';
          input.setAttribute('aria-label', TAMING_STRINGS.nameHint);
          // Keys typed here never reach the game.
          input.addEventListener('keydown', (e) => e.stopPropagation());
          const ok = el('button', 'pow-button', TAMING_STRINGS.rename);
          ok.type = 'submit';
          ok.dataset.key = `rename-ok-${r.id}`;
          form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = input.value.trim();
            if (!validCompanionName(name)) return;
            h.deps.send({ type: 'companion', op: 'name', id: r.id, name });
          });
          put(form, input, ok);
          li.appendChild(form);
          input.focus();
        });
        put(row, rn);
        put(li, row);
        put(ul, li);
      }
      put(body, header(TAMING_STRINGS.title), ul);
    }
  }

  // ---- The homestead ----

  private home(body: HTMLElement): void {
    const h = this.h;
    const { state, who } = h.deps.read();
    const hsv = homesteadView(state, who);
    if (hsv.show) {
      const wrap = el('div', 'pow-homestead');
      put(wrap, el('p', 'pow-bestiary-count', HOME_S.intro));
      put(
        wrap,
        el(
          'p',
          'pow-hearts-next',
          hsv.onLand && hsv.ahead
            ? HOME_S.here.replace('{x}', String(hsv.ahead.x)).replace('{y}', String(hsv.ahead.y))
            : HOME_S.offLand,
        ),
      );
      const ul = el('ul', 'pow-companions');
      for (const r of hsv.built) {
        const li = el('li', 'pow-companion-row');
        put(
          li,
          el('span', 'pow-hearts-name', r.label),
          el('span', 'pow-hearts-count', HOME_S.tier.replace('{n}', String(r.tier))),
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
      for (const o of hsv.options) {
        const li = el('li', 'pow-companion-row');
        put(
          li,
          el('span', 'pow-hearts-name', o.label),
          el('span', 'pow-hearts-count', o.have),
          el('span', 'pow-hearts-next', o.cost),
        );
        const b = el('button', 'pow-button', HOME_S.build);
        b.type = 'button';
        b.dataset.key = `build-${o.kind}${o.station ? `-${o.station}` : ''}`;
        b.title = o.why ? (HOME_S.denied[o.why] ?? '') : '';
        b.addEventListener('click', () => {
          if (hsv.ahead)
            h.deps.send({
              type: 'homestead',
              op: 'build',
              kind: o.kind,
              x: hsv.ahead.x,
              y: hsv.ahead.y,
              ...(o.station ? { station: o.station } : {}),
            });
        });
        put(li, b);
        put(ul, li);
      }
      put(body, header(HOME_S.title), wrap, ul);
    }
  }

  // ---- The fair and songs ----

  private fair(body: HTMLElement): void {
    const h = this.h;
    const { state, who } = h.deps.read();
    const fv = fairView(state, who);
    if (fv.show) {
      const wrap = el('div', 'pow-fair');
      put(
        wrap,
        el('p', 'pow-bestiary-count', FAIR_S.tabs.tokens.replace('{n}', String(fv.tokens))),
      );
      if (fv.ribbons.length > 0)
        put(wrap, el('p', 'pow-hearts-next', `${FAIR_S.ribbonsHeading}: ${fv.ribbons.join(', ')}`));
      const ul = el('ul', 'pow-companions');
      for (const r of fv.contests) {
        const li = el('li', 'pow-companion-row');
        put(
          li,
          el('span', 'pow-hearts-name', r.name),
          el('span', 'pow-hearts-count', r.status),
          el('span', 'pow-hearts-next', r.desc),
        );
        for (const o of r.options) {
          const b = el('button', 'pow-button', o.label);
          b.type = 'button';
          b.dataset.key = `enter-${r.contest}`;
          b.addEventListener('click', () => h.deps.send(o.command));
          put(li, b);
        }
        put(ul, li);
      }
      const stall = el('ul', 'pow-companions');
      for (const g of fv.goods) {
        const li = el('li', 'pow-companion-row');
        put(
          li,
          el('span', 'pow-hearts-name', g.name),
          el('span', 'pow-hearts-count', g.cost),
          el('span', 'pow-hearts-next', g.left),
        );
        const b = el('button', 'pow-button', FAIR_S.stall.buy);
        b.type = 'button';
        b.dataset.key = `buy-${g.id}`;
        b.title = g.why ? (FAIR_S.denied[g.why] ?? '') : '';
        b.addEventListener('click', () => h.deps.send({ type: 'fair', op: 'buy', good: g.id }));
        put(li, b);
        put(stall, li);
      }
      put(body, header(FAIR_S.title), wrap, ul, header(FAIR_S.stall.heading), stall);
    }
    const sv = songsView(state, who);
    if (sv.show) {
      const ul = el('ul', 'pow-companions');
      for (const r of sv.rows) {
        const li = el('li', 'pow-companion-row');
        put(
          li,
          el('span', 'pow-hearts-name', r.name),
          el('span', 'pow-hearts-count', r.played),
          el('span', 'pow-hearts-next', `${r.desc} ${r.need}`),
        );
        const b = el('button', 'pow-button', FAIR_S.perform.play);
        b.type = 'button';
        b.dataset.key = `play-${r.id}`;
        b.title = r.why ? (FAIR_S.denied[r.why] ?? '') : '';
        b.addEventListener('click', () =>
          h.deps.send({ type: 'perform', op: 'start', song: r.id }),
        );
        put(li, b);
        put(ul, li);
      }
      put(body, header(FAIR_S.perform.heading), ul);
    }
  }

  private story(body: HTMLElement): void {
    const { state, who } = this.h.deps.read();
    const ul = el('ul', 'pow-chronicle');
    for (const t of chronicleLines(state, who)) put(ul, el('li', 'pow-chronicle-line', t));
    put(body, ul);
  }
}

/** The Trial under way, as a journal row. */
function trialRow(r: TrialLogRow): HTMLElement {
  const li = el('li', 'pow-journal-row pow-skill');
  li.setAttribute('aria-label', r.label);
  return put(
    li,
    el('span', 'pow-skill-name', `${r.skill}, ${r.giver}`),
    el('span', 'pow-skill-rank', fill(S.trialProgress, { n: r.n, count: r.count })),
    el('p', 'pow-hint', r.intro),
  );
}

/** The sheet for a finished request or a passed Trial: the asker's words, and the reward. */
export function journalSheet(h: MenuHost, kind: 'request' | 'trial', id: string): SheetSpec | null {
  const { state, who } = h.deps.read();
  const v = finished(state, who);
  const f = (kind === 'request' ? v.requests : v.trials).find((x) => x.key === id);
  if (!f) return null;
  return {
    sig: JSON.stringify(f),
    parts: {
      title: f.title,
      desc: f.desc,
      lines: f.state ? [f.state] : [],
      extra: f.reward ? [el('p', 'pow-hint', f.reward)] : [],
    },
  };
}

/** One recipe: what it makes, where, and each thing it takes with how many are in the Bag. */
export function recipeSheet(h: MenuHost, id: string): SheetSpec | null {
  const { state, who } = h.deps.read();
  const v = recipeSheetView(state, who, id);
  if (!v) return null;
  const ul = el('ul', 'pow-pieces');
  for (const i of v.needs)
    put(
      ul,
      put(
        el('li', 'pow-piece'),
        h.icon(i.icon),
        el('span', 'pow-piece-text', i.name),
        el('span', i.have >= i.need ? 'pow-need is-met' : 'pow-need', i.text),
      ),
    );
  return {
    sig: JSON.stringify(v),
    parts: {
      title: v.name,
      icon: v.icon ? h.icon(v.icon, 'pow-icon pow-icon-big') : null,
      desc: v.desc,
      lines: [v.where, ...(v.can ? [J.canMake] : [])],
      extra: [ul],
    },
  };
}
