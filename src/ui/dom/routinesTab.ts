import { ROUTINES_STRINGS as RT } from '../../content/strings/routines';
import { PATROL_STRINGS as PS } from '../../content/strings/patrol';
import { fill } from '../../shared/text';
import type { SettingsStore } from '../../platform/settings';
import { canHire } from '../../sim/automation/hands';
import type { Command } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import { patrolView } from '../menu/patrolModel';
import {
  choicesFor,
  rankGaps,
  routinesView,
  type RoutinesView,
  type WorkerCard,
} from '../menu/routinesModel';
import { tacticsShown } from '../menu/tacticsModel';
import { UI_STRINGS } from '../../content/strings/ui';
import type { IconId } from '../../content/ui/icons';
import { LATE_PAGES } from './latePages';
import type { TabId } from './menu';
import { pageTabs, type MenuHost } from './menuHost';
import { el, emptyState, put, withIcon, type StripOption } from './parts';
import { TacticsPanel } from './tacticsPanel';

export interface RoutinesTabDeps {
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  settings: SettingsStore;
  lastAwayMs?: (() => number | null) | undefined;
  /** Draws the tab again now. `top` starts it from the top, for a step in the assign flow. */
  redraw: (top?: boolean) => void;
  sec: MenuHost['sec'];
  showOnMap: MenuHost['showOnMap'];
  /** Opens a page of another tab. */
  goTo: (tab: TabId, view: string, page: string) => void;
}

/**
 * The Routines tab (POW-M7-09, POW-M8-29): the workers, Tactics and Patrol, each on a page of its
 * own (POW-M8-31). A worker who stands still for something the player can fix comes first, says what
 * and where, and puts a dot on the page's tab. Giving work lists what is ready before what is not,
 * with what each job still needs.
 */
type Page = keyof typeof UI_STRINGS.pages.routines;

export class RoutinesTab {
  /** The assign flow: a worker, then the work chosen, then the place when there are two. */
  private draft: { worker: number; activity?: string } | null = null;
  /** The Tactics editor (POW-M7-05): kept so its draft lasts between redraws. */
  private tactics: TacticsPanel | null = null;

  /** The hand whose Let go was tapped once. */
  private sure: number | null = null;

  constructor(private readonly deps: RoutinesTabDeps) {}

  /** What the tab shows, for the menu's redraw check. */
  signature(): string {
    const { state, who } = this.deps.read();
    return JSON.stringify([
      this.view(),
      this.draft ? choicesFor(state, who, this.draft.worker) : null,
      this.draft,
      this.tactics?.signature() ?? null,
      patrolView(state, who),
      LATE_PAGES.caravans?.signature(state, who),
      LATE_PAGES.workers?.signature(state, who),
      this.sure,
      this.deps.settings.get().menuViews['routinesPage'] ?? '',
    ]);
  }

  private view(): RoutinesView {
    const { state, who } = this.deps.read();
    return routinesView(state, who, this.deps.lastAwayMs?.() ?? null);
  }

  /** Leaves a half-made assignment. The Menu calls it when the tab is left. */
  reset(): void {
    this.draft = null;
    this.sure = null;
    LATE_PAGES.caravans?.reset();
  }

  render(body: HTMLElement): void {
    const view = this.view();
    if (this.draft && view.cards.some((c) => c.id === this.draft?.worker)) {
      this.assign(body, view);
      return;
    }
    this.draft = null;
    const stuck = view.cards.filter((c) => c.stuck);
    const page = this.page(body, view, stuck.length > 0);
    if (page === 'tactics') {
      put(body, this.tacticsCard());
      return;
    }
    if (page === 'caravans') {
      LATE_PAGES.caravans?.page(this.deps, body);
      return;
    }
    if (page === 'patrol') {
      put(body, this.patrol());
      return;
    }
    if (stuck.length > 0) {
      put(body, el('h3', 'pow-group-title', RT.needsYou));
      for (const c of stuck) put(body, this.card(c));
    }
    put(body, this.crate(view));
    const crew = view.cards.filter((c) => !c.stuck);
    if (view.cards.length > 0) put(body, el('h3', 'pow-group-title', RT.crew));
    if (view.cards.length === 0) {
      // The guide says how to get someone. Until it is in, one line does.
      if (!LATE_PAGES.workers) put(body, emptyState(RT.empty));
    } else {
      const bar = el('div', 'pow-meter pow-meter-cap');
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', view.capBar.label);
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.setAttribute('aria-valuenow', String(view.capBar.pct));
      const part = el('div', 'pow-meter-fill');
      part.style.setProperty('--fill', `${view.capBar.pct}%`);
      bar.appendChild(part);
      put(
        body,
        el('p', 'pow-bestiary-count', view.slots),
        el('p', 'pow-bestiary-count', view.cap),
        bar,
        view.capBar.text ? el('p', 'pow-bestiary-count', view.capBar.text) : null,
        view.payAll
          ? this.button(
              view.payAll,
              'pay-all',
              () => this.deps.send({ type: 'work', op: 'payAll' }),
              false,
              'coin',
            )
          : null,
      );
      for (const c of crew) put(body, this.card(c));
    }
    if (view.idle.length > 0) {
      put(body, el('h3', 'pow-group-title', RT.enlistHead));
      for (const c of view.idle)
        put(
          body,
          put(
            el('section', 'pow-card'),
            el('h3', 'pow-card-title', c.name),
            el('p', 'pow-bestiary-count', c.note),
            this.button(RT.enlist, `enlist-${c.id}`, () =>
              this.deps.send({ type: 'work', op: 'enlist', companion: c.id }),
            ),
          ),
        );
    }
    put(body, this.golem(view));
    LATE_PAGES.workers?.page(this.deps, body);
  }

  /** The pages there are now. The workers' page is last until somebody works here, or would if asked. */
  private page(body: HTMLElement, view: RoutinesView, stuck: boolean): Page {
    const { state, who } = this.deps.read();
    const P = UI_STRINGS.pages;
    const at = (value: Page): StripOption<Page> => ({
      value,
      label: P.routines[value],
      icon: value,
    });
    const crew: StripOption<Page> = {
      ...at('workers'),
      ...(view.cards.length > 0 ? { count: view.cards.length } : {}),
      ...(stuck ? { dot: P.waiting } : {}),
    };
    const rest = [
      ...(tacticsShown(state, who) ? [at('tactics')] : []),
      ...(LATE_PAGES.caravans?.shown(state) ? [at('caravans')] : []),
      ...(this.patrol() ? [at('patrol')] : []),
    ];
    const soon = view.idle.length > 0 || view.crate || view.golem || canHire(state, who);
    const none = view.cards.length === 0 && !soon;
    return pageTabs<Page>(
      this.deps,
      body,
      'routinesPage',
      P.label,
      none ? [...rest, crew] : [crew, ...rest],
    );
  }

  private button(
    label: string,
    key: string,
    on: () => void,
    primary = false,
    icon?: IconId,
  ): HTMLButtonElement {
    const b = el('button', primary ? 'pow-button pow-primary' : 'pow-button', label);
    b.type = 'button';
    b.dataset.key = key;
    if (icon) withIcon(b, icon);
    b.addEventListener('click', on);
    return b;
  }

  /** The Tactics editor, once a weapon or magic skill has woken. */
  private tacticsCard(): HTMLElement | null {
    const { state, who } = this.deps.read();
    if (!tacticsShown(state, who)) return null;
    this.tactics ??= new TacticsPanel(this.deps);
    this.tactics.render();
    return this.tactics.root;
  }

  /** One worker: what it does and where, what is wrong and how to fix it, and what it can be told. */
  private card(c: WorkerCard): HTMLElement {
    const box = el('section', c.stuck ? 'pow-card is-stuck' : 'pow-card');
    const send = this.deps.send;
    put(box, el('h3', 'pow-card-title', `${c.name}, ${c.kind}. ${c.level}`));
    if (c.clerk) return put(box, el('p', 'pow-bestiary-count', RT.clerk));
    if (c.routine)
      put(
        box,
        el('p', '', c.routine.road ?? `${c.routine.what} at ${c.routine.where}.`),
        el('p', c.stuck ? 'pow-stuck' : 'pow-bestiary-count', c.routine.status),
        c.routine.fix
          ? el('p', '', c.routine.fix)
          : el('p', 'pow-bestiary-count', c.routine.perHour),
        c.routine.holds ? el('p', 'pow-bestiary-count', c.routine.holds) : null,
      );
    else put(box, el('p', 'pow-bestiary-count', RT.idle));
    if (c.paid) put(box, el('p', 'pow-bestiary-count', c.paid));
    const row = el('div', 'pow-card-actions');
    if (c.routine) {
      const rid = c.routine.id;
      const s = c.routine.supply;
      if (s)
        put(
          row,
          this.button(
            s.label,
            `supply-${c.id}`,
            () => send({ type: 'work', op: 'crate', place: s.place, dir: 'in', slot: s.slot }),
            true,
          ),
        );
      put(
        row,
        this.button(
          RT.unassign,
          `stop-${c.id}`,
          () => send({ type: 'work', op: 'unassign', routine: rid }),
          false,
          'stop',
        ),
      );
    } else
      put(
        row,
        this.button(
          RT.assign,
          `assign-${c.id}`,
          () => {
            this.draft = { worker: c.id };
            this.deps.redraw(true);
          },
          true,
          'tools',
        ),
      );
    if (c.pay) {
      const pay = c.pay;
      const b = this.button(
        pay.label,
        `pay-${c.id}`,
        () => send({ type: 'work', op: 'pay', worker: c.id, days: pay.days }),
        false,
        'coin',
      );
      b.disabled = pay.why !== null;
      put(row, b);
    }
    if (c.upgrade) {
      const b = this.button(
        fill(RT.upgrade, { cost: c.upgrade.cost }),
        `up-${c.id}`,
        () => send({ type: 'work', op: 'upgrade', worker: c.id }),
        false,
        'up',
      );
      b.disabled = !c.upgrade.can;
      put(row, b);
    }
    if (c.leave) {
      // A hand let go takes the training with them, so that is asked twice.
      const asks = c.leave === RT.letHandGo;
      const sure = this.sure === c.id;
      put(
        row,
        this.button(
          asks && sure ? fill(RT.letHandSure, { name: c.name }) : c.leave,
          `leave-${c.id}`,
          () => {
            if (!asks || sure) send({ type: 'work', op: 'dismiss', worker: c.id });
            this.sure = asks && !sure ? c.id : null;
            this.deps.redraw();
          },
          false,
          'home',
        ),
      );
    }
    put(box, row);
    if (c.pay?.why) put(box, el('p', 'pow-bestiary-count', c.pay.why));
    if (c.upgrade) put(box, el('p', 'pow-bestiary-count', RT.upgradeNote));
    return box;
  }

  /** The assign flow, a page of its own: the work, then the place when more than one fits. */
  private assign(body: HTMLElement, view: RoutinesView): void {
    const { state, who } = this.deps.read();
    const draft = this.draft!;
    const name = view.cards.find((c) => c.id === draft.worker)?.name ?? '';
    const choices = choicesFor(state, who, draft.worker);
    const sel = draft.activity ? choices.find((c) => c.activity === draft.activity) : undefined;
    const start = (activity: string, place: string): void => {
      this.deps.send({ type: 'work', op: 'assign', worker: draft.worker, activity, place });
      this.draft = null;
      this.deps.redraw(true);
    };
    const back = this.button(
      RT.back,
      'back',
      () => {
        this.draft = sel ? { worker: draft.worker } : null;
        this.deps.redraw(true);
      },
      false,
      'back',
    );
    put(body, el('h3', 'pow-group-title', fill(sel ? RT.choosePlace : RT.chooseWork, { name })));
    const list = el('ul', 'pow-list pow-work-list');
    if (sel) {
      for (const p of sel.places)
        put(
          list,
          put(
            el('li', ''),
            this.button(p.label, `place-${p.place}`, () => start(sel.activity, p.place)),
          ),
        );
      put(body, list, back);
      return;
    }
    const ready = choices.filter((c) => c.missing === null);
    const later = choices.filter((c) => c.missing !== null);
    const gaps = rankGaps(state, who, draft.worker);
    if (ready.length === 0)
      put(body, emptyState(later.length + gaps.length > 0 ? RT.noneReady : RT.noneAtAll));
    for (const c of ready) {
      const one = c.places.length === 1 ? c.places[0]! : null;
      put(
        list,
        put(
          el('li', ''),
          this.button(one ? `${c.label}, ${one.label}` : c.label, `act-${c.activity}`, () => {
            if (one) {
              start(c.activity, one.place);
              return;
            }
            this.draft = { worker: draft.worker, activity: c.activity };
            this.deps.redraw(true);
          }),
        ),
      );
    }
    if (ready.length > 0) put(body, el('h4', 'pow-group-title', RT.ready), list);
    if (later.length + gaps.length > 0) {
      const wait = el('ul', 'pow-list pow-work-later');
      for (const c of later)
        put(
          wait,
          put(
            el('li', ''),
            el('span', 'pow-work-name', c.label),
            el('span', 'pow-bestiary-count', c.missing ?? ''),
          ),
        );
      for (const g of gaps) put(wait, el('li', 'pow-bestiary-count', g));
      put(body, el('h4', 'pow-group-title', RT.notYet), wait);
    }
    put(body, back);
  }

  /**
   * Patrol (POW-M7-06): standing in a zone, its requirements and the button; while it runs, Stop.
   * Anywhere else it says where Patrol works, once there is a Tactics set to fight by.
   */
  private patrol(): HTMLElement | null {
    const { state, who } = this.deps.read();
    const pv = patrolView(state, who);
    const box = el('section', 'pow-card pow-patrol');
    if (!pv) {
      if (state.automation.tactics.rules.length === 0) return null;
      return put(
        box,
        el('h3', '', PS.welcome.head),
        el('p', 'pow-bestiary-count', PS.away),
        el(
          'p',
          'pow-bestiary-count',
          PS.awayZones.replace('{list}', Object.values(PS.zones).join(', ')),
        ),
      );
    }
    put(box, el('h3', '', pv.title), el('p', 'pow-bestiary-count', pv.note));
    if (pv.needs.length > 0) {
      const list = el('ul', 'pow-list');
      for (const n of pv.needs)
        put(list, el('li', n.ok ? 'pow-patrol-met' : 'pow-patrol-unmet', `${n.mark}: ${n.text}`));
      put(box, list);
    }
    const b = this.button(
      pv.button,
      'patrol',
      () => {
        this.deps.send({ type: 'patrol', on: !pv.running });
        this.deps.redraw();
      },
      true,
    );
    b.disabled = !pv.canPress;
    return put(box, b);
  }

  /** A claim's crate (POW-M7-20): while standing inside the claim, stacks move whole both ways. */
  private crate(view: RoutinesView): HTMLElement | null {
    const cr = view.crate;
    if (!cr) return null;
    const box = el('section', 'pow-card pow-crate');
    const rows = (
      head: string,
      items: { slot: number; label: string }[],
      verb: string,
      dir: 'in' | 'out',
    ): HTMLElement[] => {
      const list = el('ul', 'pow-list');
      if (items.length === 0) put(list, el('li', 'pow-bestiary-count', RT.crateEmpty));
      for (const it of items) {
        const b = this.button(verb, `crate-${dir}-${it.slot}`, () =>
          this.deps.send({ type: 'work', op: 'crate', place: cr.place, dir, slot: it.slot }),
        );
        b.setAttribute('aria-label', `${verb}: ${it.label}`);
        put(list, put(el('li', 'pow-crate-row'), el('span', '', it.label), b));
      }
      return [el('h3', 'pow-crate-head', head), list];
    };
    return put(
      box,
      el('h3', '', cr.title),
      el('p', 'pow-bestiary-count', RT.crateNote),
      cr.spare
        ? this.button(RT.takeAll, 'crate-empty', () =>
            this.deps.send({ type: 'work', op: 'emptyCrate', place: cr.place }),
          )
        : null,
      ...rows(RT.crateStored, cr.stored, RT.crateOut, 'out'),
      ...rows(RT.crateBag, cr.bag, RT.crateIn, 'in'),
    );
  }

  /** Joining a golem (POW-M7-20): the parts are tinker bench recipes, the join a command. */
  private golem(view: RoutinesView): HTMLElement | null {
    if (!view.golem) return null;
    const b = this.button(RT.golem, 'golem', () => this.deps.send({ type: 'work', op: 'golem' }));
    b.disabled = view.golem.why !== null;
    return put(
      el('section', 'pow-card pow-golem'),
      b,
      view.golem.why ? el('p', 'pow-bestiary-count', view.golem.why) : null,
    );
  }
}
