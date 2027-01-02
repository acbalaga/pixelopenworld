import { FORM_S } from '../../content/strings/forms';
import { EVENT_STRINGS } from '../../content/strings/events';
import { calendarOf } from '../../sim/worldEvents';
import { PIT_STRINGS } from '../../content/strings/pit';
import type { Trust } from '../../save/integrity/reasons';
import { createBackupSection, type BackupDeps } from './backup';
import { createDeviceSection } from './device';
import { createSeal } from './seal';
import {
  coinLine,
  detailSheet,
  el,
  emptyState,
  pixelSvg,
  put,
  section,
  withIcon,
  type StripOption,
} from './parts';
import { ICONS } from '../../content/ui/icons';
import { TAB_ICONS } from '../../content/ui/tabIcons';
import { UI_BALANCE } from '../../content/balance/ui';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import {
  HUD_OPACITY_RANGE,
  HUD_SCALE_RANGE,
  VOLUME_RANGE,
  BUTTON_SCALE_RANGE,
  TEXT_SCALE_RANGE,
} from '../../platform/settings';
import type { SettingsStore } from '../../platform/settings';
import type { Command } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import {
  bagView,
  calendarView,
  canRestOutdoors,
  characterView,
  type ShapeView,
  skillsView,
  type PathRowView,
} from '../menu/model';
import { MAP_STRINGS } from '../../content/strings/map';
import { MapPane, type MapPaneDeps } from './mapPane';
import { mapPercentOf } from '../menu/mapModel';
import { requestGoal } from '../menu/questMarks';
import { factsOf } from '../../sim/rankings/system';
import { requestRows } from '../menu/friendsModel';
import { FriendsPanel } from './friendsPanel';
import { fairView } from '../menu/fairModel';
import { FESTIVAL_STRINGS as FAIR_S } from '../../content/strings/festivals';
import { RankingsPanel } from './rankingsPanel';
import { claimAt } from '../../sim/automation/crate';
import { canHire } from '../../sim/automation/hands';
import { golemOf, idleCompanions } from '../menu/routinesModel';
import { patrolView } from '../menu/patrolModel';
import { tacticsShown } from '../menu/tacticsModel';
import { RoutinesTab } from './routinesTab';
import { gearPane, gearSheet, gearSignature } from './gearPane';
import { buttonSheet, renderSkills, skillSheet, skillsSignature } from './skillsTab';
import { BagTab, itemSheet } from './bagTab';
import { ChronicleTab, journalSheet, recipeSheet } from './chronicleTab';
import { setView } from './views';
import { LATE_PAGES } from './latePages';
import { markSheet, pileSheet, writingSheet } from './writingPage';
import { button, pageTabs, type MenuHost, type SheetKind, type SheetSpec } from './menuHost';

export const TAB_IDS = [
  'character',
  'skills',
  'bag',
  'map',
  'chronicle',
  'social',
  'routines',
  'system',
] as const;
export type TabId = (typeof TAB_IDS)[number];

/** Tabs that work. The others are hidden until their systems exist (design/09). */
export const ENABLED_TABS: readonly TabId[] = [
  'character',
  'skills',
  'bag',
  'map',
  'chronicle',
  'social',
  'routines',
  'system',
];

/** What the Menu needs from the game. It never touches the sim except through `send`. */
export interface MenuDeps {
  /** The current sim state and avatar id, read when the Menu draws. */
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  settings: SettingsStore;
  /** Paints an item or status icon (12 x 12) into a canvas. */
  drawIcon: (canvas: HTMLCanvasElement, iconId: string) => void;
  /** Paints a creature's picture (its idle frame, facing the viewer) into a canvas, sizing it to the frame. Optional. */
  drawCreature?: (canvas: HTMLCanvasElement, spriteId: string) => void;
  /** Paints a person's head and shoulders (16 x 16) into a canvas. Optional. */
  drawPortrait?: (canvas: HTMLCanvasElement, npcId: string) => void;
  /** Paints the avatar preview into a canvas. */
  drawAvatar: (canvas: HTMLCanvasElement) => void;
  onLogOut: () => void;
  /** Asks to delete the character and start a new one. The game confirms and does it. */
  onDeleteCharacter: () => void;
  /** The save's trust state, read when System draws. */
  trust: () => Trust;
  /** Export and import, shown under Backup in System. */
  backup: BackupDeps;
  /** Writes the game before an update restarts it. */
  beforeUpdate?: () => Promise<void>;
  onOpenChange?: (open: boolean) => void;
  /** Opens a Traveler's profile card (the friend list uses it). */
  openTraveler?: (slot: number) => void;
  /** The region being played, so System can offer to keep it for offline play. */
  region?: string;
  /** What the Map tab draws from (M4-06). Without it the tab says there is no map. */
  map?: Pick<MapPaneDeps, 'ctx' | 'image' | 'fill' | 'travel'>;
  /** The last time away this session in ms, for the Routines cap bar (POW-M7-20). */
  lastAwayMs?: () => number | null;
}

let uid = 0;

/**
 * The Routines tab shows once there is a worker (POW-M7-09), a golem part to join (M7-20), a
 * weapon or magic skill awake, for the Tactics editor (M7-05), a Patrol zone underfoot (M7-06), or a name
 * that somebody would work for (POW-M12-35).
 */
const hasRoutines = ({ state, who }: { state: SimState; who: number }): boolean =>
  state.automation.workers.length > 0 ||
  canHire(state, who) ||
  tacticsShown(state, who) ||
  golemOf(state, who) !== null ||
  claimAt(state, who) !== null ||
  idleCompanions(state).length > 0 ||
  patrolView(state, who) !== null;

/** The 16 x 16 tab icon, drawn from `TAB_ICONS` in the text color. Decorative. */
const tabIcon = (tab: string): HTMLElement => pixelSvg(TAB_ICONS[tab] ?? [], 'pow-tab-icon');

/**
 * The Menu sheet (design/09): a full-height sheet in portrait with a tab bar at the bottom, a
 * centered panel in landscape. All DOM, clear text, pixel frames. Text is set with `textContent`
 * only. The game keeps running under it.
 */
export class MenuSheet {
  readonly root: HTMLElement;
  private sheet: HTMLElement;
  private scrim: HTMLElement;
  private body: HTMLElement;
  private tabs = new Map<TabId, HTMLButtonElement>();
  private tab: TabId = 'character';
  private opened = false;
  private sig = '';
  /** A drop-down in the body has been opened and nothing picked from it yet. */
  private picking = false;
  private timer: number | null = null;
  private returnFocus: HTMLElement | null = null;
  private readonly head: HTMLElement;
  private readonly title: HTMLElement;
  private bar!: HTMLElement;
  /** The one detail sheet that may be open (never a sheet over a sheet), and what opened it. */
  private detail: {
    kind: SheetKind;
    id: string;
    opener: string;
  } | null = null;
  private detailEl: HTMLElement | null = null;
  private detailSig = '';
  /** History entries this Menu has pushed (the Menu, then a sheet), so Back unwinds them in order. */
  private pushDepth = 0;
  private ignorePops = 0;
  /** What each tab showed when it was last looked at, for the badge dot. */
  private seen = new Map<TabId, string>();
  private baselined = false;
  /** The Map tab's pane. It outlives the tab's redraws so pan and zoom are kept. */
  private mapPane: MapPane | null = null;
  private rankings: RankingsPanel | null = null;
  private friends: FriendsPanel | null = null;

  constructor(
    host: HTMLElement,
    private readonly deps: MenuDeps,
  ) {
    const id = `pow-menu-${uid++}`;
    this.root = host;
    this.host = {
      deps,
      icon: (i, cls) => this.icon(i, cls),
      sec: (...a) => this.sec(...a),
      redraw: (top) => {
        this.render(true);
        if (this.detail) this.mountSheet(false);
        if (top) this.body.scrollTop = 0;
      },
      openSheet: (k, i, o) => this.openSheet(k, i, o),
      closeSheet: () => this.closeSheet(),
      sheet: () => this.detail,
      where: (find) => (deps.map ? find(deps.map.ctx) : null),
      showOnMap: (goal) => {
        this.show('map');
        this.mapPane?.showPlace(goal);
      },
    };
    this.sheet = el('section', 'pow-panel pow-menu');
    this.sheet.setAttribute('role', 'dialog');
    this.sheet.setAttribute('aria-modal', 'true');
    this.sheet.setAttribute('aria-label', S.menuTitle);
    this.sheet.hidden = true;

    const head = el('header', 'pow-menu-head');
    this.head = head;
    const grip = el('div', 'pow-menu-grip');
    grip.setAttribute('aria-hidden', 'true');
    // The row the grip and the close button need anyway names the open tab, so the page under it
    // starts with what is on it (POW-M8-29).
    const title = el('h2', 'pow-menu-title', S.menuTitle);
    this.title = title;
    const close = el('button', 'pow-button pow-close pow-icon-button');
    close.type = 'button';
    close.setAttribute('aria-label', S.close);
    close.title = S.close;
    close.appendChild(pixelSvg(ICONS.close, 'pow-close-glyph'));
    close.addEventListener('click', () => this.close());
    put(head, grip, title, close);

    this.body = el('div', 'pow-menu-body');
    this.body.id = `${id}-panel`;
    this.body.setAttribute('role', 'tabpanel');
    this.sheet.addEventListener('pointerdown', (e) => {
      this.picking = e.target instanceof HTMLSelectElement;
    });
    this.sheet.addEventListener('change', () => (this.picking = false), true);
    this.sheet.addEventListener('focusout', (e) => {
      if (e.target instanceof HTMLSelectElement && !(e.relatedTarget instanceof HTMLSelectElement))
        this.picking = false;
    });

    const bar = el('div', 'pow-tabs');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', S.menuTitle);
    // Tabs for systems that are not built yet are not drawn at all.
    for (const t of TAB_IDS.filter((x) => ENABLED_TABS.includes(x))) {
      const b = el('button', 'pow-tab');
      b.type = 'button';
      b.id = `${id}-tab-${t}`;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', this.body.id);
      b.dataset.tab = t;
      put(b, tabIcon(t), el('span', 'pow-tab-label', S.tabs[t]));
      const dot = el('span', 'pow-part-dot pow-tab-dot');
      dot.hidden = true;
      dot.setAttribute('aria-hidden', 'true');
      b.appendChild(dot);
      b.addEventListener('click', () => this.show(t));
      b.addEventListener('keydown', (e) => this.tabKey(e, t));
      bar.appendChild(b);
      this.tabs.set(t, b);
    }
    this.bar = bar;
    put(this.sheet, head, this.body, bar);
    // On desktops and sideways tablets the sheet is a card over a dimmed world; a click on the dim
    // closes it, as Escape does (D35). Phones and upright tablets never show it: the sheet covers
    // the screen.
    this.scrim = el('div', 'pow-menu-scrim');
    this.scrim.hidden = true;
    this.scrim.setAttribute('aria-hidden', 'true');
    this.scrim.addEventListener('click', () => this.close());
    host.appendChild(this.scrim);
    host.appendChild(this.sheet);
    window.addEventListener('popstate', () => {
      if (this.ignorePops > 0) {
        this.ignorePops--;
        return;
      }
      if (!this.opened) {
        this.pushDepth = 0;
        return;
      }
      this.pushDepth = Math.max(0, this.pushDepth - 1);
      // Back closes the sheet first, then the Menu.
      if (this.detail) this.closeSheet(true);
      else this.close(true);
    });
    // Escape closes an open sheet before it can close the Menu.
    window.addEventListener(
      'keydown',
      (e) => {
        if (this.opened && this.detail && e.code === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.closeSheet();
        }
      },
      true,
    );
  }

  get isOpen(): boolean {
    return this.opened;
  }

  /** True if `target` is in the header, where a swipe down closes the sheet. */
  isGrip(target: EventTarget | null): boolean {
    return target instanceof Node && this.head.contains(target);
  }

  open(tab?: TabId): void {
    if (this.opened) {
      if (tab) this.show(tab);
      return;
    }
    const last = this.deps.settings.get().menuTab as TabId;
    const want = tab ?? (ENABLED_TABS.includes(last) ? last : this.tab);
    this.opened = true;
    this.returnFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.sheet.hidden = false;
    this.scrim.hidden = false;
    this.pushHistory();
    if (!this.baselined) {
      this.baselined = true;
      for (const t of ENABLED_TABS) this.seen.set(t, this.tabSig(t));
    }
    // Reopens where it was left, unless a button asked for a tab.
    const restore = tab === undefined || tab === last ? this.deps.settings.get().menuScroll : 0;
    this.show(want, restore);
    this.timer = window.setInterval(() => this.refresh(), UI_BALANCE.menu.refreshMs);
    this.tabs.get(this.tab)?.focus();
    this.deps.onOpenChange?.(true);
  }

  /**
   * From the pinned request on the screen (POW-M8-30): the map where it goes next, or its page in
   * the Chronicle when it has no place on this map.
   */
  openRequest(id: string): void {
    const { state, who } = this.deps.read();
    const rec = state.entities.comps.journal[who]?.requests[id];
    const found = rec ? this.host.where((at) => requestGoal(state, who, id, rec, at)) : null;
    const goal = found && 'goals' in found ? found.goals[0] : undefined;
    if (goal) {
      this.open('map');
      this.host.showOnMap(goal);
      return;
    }
    setView(this.deps.settings, 'chronicle', 'requests');
    this.open('chronicle');
    if (rec) this.openSheet('ask', id, `ask-${id}`);
  }

  close(fromPop = false): void {
    if (!this.opened) return;
    this.deps.settings.set({ menuTab: this.tab, menuScroll: Math.round(this.body.scrollTop) });
    this.removeSheet();
    this.detail = null;
    this.opened = false;
    this.mapPane?.closed();
    this.sheet.hidden = true;
    this.scrim.hidden = true;
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    if (!fromPop && this.pushDepth > 0) {
      this.ignorePops++;
      history.go(-this.pushDepth);
    }
    this.pushDepth = 0;
    this.returnFocus?.focus();
    this.deps.onOpenChange?.(false);
  }

  toggle(tab?: TabId): void {
    if (this.opened && (tab === undefined || tab === this.tab)) this.close();
    else this.open(tab);
  }

  /** Opens the Menu on a page of a tab, as a thing in the world that stands for it does. */
  goTo(tab: TabId, view: string, page: string): void {
    setView(this.deps.settings, view, page);
    if (this.opened) this.show(tab);
    else this.open(tab);
  }

  /** Switches tab. `scroll` is where to leave the body. */
  show(tab: TabId, scroll = 0): void {
    if (!ENABLED_TABS.includes(tab)) return;
    if (tab !== this.tab) {
      this.closeSheet(false, false);
      this.routines?.reset();
      LATE_PAGES.home?.reset();
    }
    this.picking = false;
    this.tab = tab;
    this.title.textContent = S.tabs[tab];
    for (const [id, b] of this.tabs) {
      const on = id === tab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on) this.body.setAttribute('aria-labelledby', b.id);
    }
    this.sig = '';
    this.render(true);
    this.body.scrollTop = scroll;
    this.seen.set(tab, this.tabSig(tab));
    this.paintBadges();
    this.revealTab();
  }

  /**
   * Brings the open tab fully into view. On a narrow phone the eight tabs do not fit at 44 px and
   * the bar scrolls sideways, so a tab picked by a button or reopened from settings may sit past
   * the edge. Scrolls the bar only, never the sheet.
   */
  private revealTab(): void {
    const b = this.tabs.get(this.tab);
    if (!b || this.bar.scrollWidth <= this.bar.clientWidth + 1) return;
    const br = this.bar.getBoundingClientRect();
    const r = b.getBoundingClientRect();
    if (r.left < br.left) this.bar.scrollLeft -= br.left - r.left;
    else if (r.right > br.right) this.bar.scrollLeft += r.right - br.right;
  }

  private tabKey(e: KeyboardEvent, t: TabId): void {
    const live = TAB_IDS.filter((x) => ENABLED_TABS.includes(x) && !this.tabs.get(x)?.hidden);
    const i = live.indexOf(t);
    let next: TabId | undefined;
    if (e.key === 'ArrowRight') next = live[(i + 1) % live.length];
    else if (e.key === 'ArrowLeft') next = live[(i - 1 + live.length) % live.length];
    else if (e.key === 'Home') next = live[0];
    else if (e.key === 'End') next = live[live.length - 1];
    if (next) {
      e.preventDefault();
      this.show(next);
      this.tabs.get(next)?.focus();
    }
  }

  private pushHistory(): void {
    history.pushState({ powMenu: this.pushDepth + 1 }, '');
    this.pushDepth++;
  }

  /** What a tab shows that counts as news: a new point or Trial, or a new kind of item. */
  private tabSig(tab: TabId): string {
    const { state, who } = this.deps.read();
    if (tab === 'skills')
      return JSON.stringify(
        skillsView(state, who).map((f) => f.rows.map((r) => [r.id, r.points, r.trial])),
      );
    if (tab === 'bag')
      return JSON.stringify(
        bagView(state, who)
          .slots.filter((s) => s.item)
          .map((s) => s.item)
          .sort(),
      );
    return '';
  }

  private paintBadges(): void {
    for (const [t, b] of this.tabs) {
      const dot = b.querySelector<HTMLElement>('.pow-tab-dot');
      if (dot) dot.hidden = t === this.tab || this.tabSig(t) === (this.seen.get(t) ?? '');
    }
    // The Routines tab shows once there is a worker (POW-M7-09).
    const rb = this.tabs.get('routines');
    if (rb) rb.hidden = this.tab !== 'routines' && !hasRoutines(this.deps.read());
  }

  /** Redraws the open tab if what it shows has changed. The System tab is left alone. */
  refresh(): void {
    if (!this.opened) return;
    this.paintBadges();
    // The device's own picker belongs to the select that opened it: redrawing would shut it.
    if (this.picking || this.tab === 'system') return;
    if (this.tab === 'map') {
      this.mapPane?.update();
      return;
    }
    this.render(false);
    if (this.detail) this.mountSheet(false);
  }

  private signature(): string {
    const { state, who } = this.deps.read();
    const closed = this.deps.settings.get().closedSections.join(',');
    switch (this.tab) {
      case 'character':
        return JSON.stringify([
          characterView(state, who),
          closed,
          canRestOutdoors(state, who),
          gearSignature(this.host),
        ]);
      case 'skills':
        return skillsSignature(this.host);
      case 'chronicle':
        return this.chronicle().signature();
      case 'bag':
        return this.bag().signature();
      case 'social':
        return JSON.stringify([
          factsOf(state, who, this.mapPercent()),
          closed,
          calendarOf(state).map((c) => [c.kind, c.inMin, c.on]),
          fairView(state, who).next,
          requestRows(state).length,
        ]);
      case 'routines':
        // Redraws once a crate, golem or assign command has applied (POW-M7-20).
        return this.routinesTab().signature();
      default:
        return '';
    }
  }

  /** The percent of the region uncovered, for the Rankings. Zero when there is no map to read. */
  private mapPercent(): number {
    const ctx = this.deps.map?.ctx;
    return ctx ? mapPercentOf(this.deps.read().state, ctx) : 0;
  }

  private render(force: boolean): void {
    const sig = this.signature();
    if (!force && sig === this.sig) return;
    this.sig = sig;
    const active = document.activeElement;
    const focusKey =
      active instanceof HTMLElement && this.body.contains(active) ? active.dataset.key : undefined;
    const scroll = this.body.scrollTop;
    this.body.textContent = '';
    switch (this.tab) {
      case 'character':
        this.renderCharacter();
        break;
      case 'skills':
        renderSkills(this.host, this.body);
        break;
      case 'bag':
        this.bag().render(this.body);
        break;
      case 'map':
        this.renderMap();
        break;
      case 'chronicle':
        this.chronicle().render(this.body);
        break;
      case 'social':
        this.renderSocial();
        break;
      case 'routines':
        this.routinesTab().render(this.body);
        break;
      case 'system':
        this.renderSystem();
        break;
      default:
    }
    // `show` and a step of a flow move to the top themselves; any other redraw stays where it was.
    this.body.scrollTop = scroll;
    if (focusKey) {
      const again = Array.from(this.body.querySelectorAll<HTMLElement>('[data-key]')).find(
        (n) => n.dataset.key === focusKey,
      );
      again?.focus({ preventScroll: true });
    }
  }

  /** What the tabs with a module of their own may ask of this Menu. */
  private readonly host: MenuHost;

  private chronicleTab: ChronicleTab | null = null;
  private chronicle(): ChronicleTab {
    return (this.chronicleTab ??= new ChronicleTab(this.host));
  }

  private bagTab: BagTab | null = null;
  private bag(): BagTab {
    return (this.bagTab ??= new BagTab(this.host));
  }

  private icon(id: string | null, cls = 'pow-icon'): HTMLElement {
    const c = el('canvas', cls);
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    if (id) this.deps.drawIcon(c, id);
    return c;
  }

  /** A collapsible section whose open state is remembered per player (UI settings). */
  private sec(
    id: string,
    title: string,
    count: number | undefined,
    ...kids: (HTMLElement | null)[]
  ): HTMLElement {
    return this.secWith(id, title, count, true, ...kids);
  }

  /**
   * Like `sec`, with the starting state. A section that starts closed is remembered as
   * `open:<id>` in the same list, so the setting needs no new field.
   */
  private secWith(
    id: string,
    title: string,
    count: number | undefined,
    openByDefault: boolean,
    ...kids: (HTMLElement | null)[]
  ): HTMLElement {
    const st = this.deps.settings;
    const mark = openByDefault ? id : `open:${id}`;
    return section(
      {
        id,
        title,
        ...(count !== undefined ? { count } : {}),
        open: openByDefault
          ? !st.get().closedSections.includes(id)
          : st.get().closedSections.includes(mark),
        onToggle: (open) => {
          const rest = st.get().closedSections.filter((x) => x !== mark);
          const keep = openByDefault ? !open : open;
          st.set({ closedSections: keep ? [...rest, mark] : rest });
        },
      },
      ...kids,
    );
  }

  // ---- Routines (POW-M7-09) ----
  private routines: RoutinesTab | null = null;

  private routinesTab(): RoutinesTab {
    return (this.routines ??= new RoutinesTab({
      read: () => this.deps.read(),
      send: (c) => this.deps.send(c),
      settings: this.deps.settings,
      lastAwayMs: this.deps.lastAwayMs,
      redraw: this.host.redraw,
      sec: this.host.sec,
      showOnMap: this.host.showOnMap,
      goTo: (tab, view, page) => this.goTo(tab, view, page),
    }));
  }

  /** The open page of the tab on show, with the icon tabs that turn to the others (POW-M8-31). */
  private page<T extends string>(view: string, pages: readonly StripOption<T>[]): T {
    const h = { settings: this.deps.settings, redraw: this.host.redraw };
    return pageTabs(h, this.body, view, S.pages.label, pages);
  }

  // ---- Chronicle ----

  /**
   * The journal (POW-M4-22B): what is under way, what is finished, the recipes known, the
   * Bestiary, and the Singular lines. Nothing here names a place.
   */
  /** The Social tab: the friend list (M5-06), what is coming up, and the rankings (M5-09). */
  private renderSocial(): void {
    const { state } = this.deps.read();
    const asks = requestRows(state).length;
    const page = this.page('socialPage', [
      {
        value: 'friends',
        label: S.pages.social.friends,
        icon: 'friends',
        ...(asks > 0 ? { dot: S.pages.waiting } : {}),
      },
      { value: 'events', label: S.pages.social.events, icon: 'events' },
      { value: 'rankings', label: S.pages.social.rankings, icon: 'rankings' },
    ]);
    if (page === 'friends') {
      this.friends ??= new FriendsPanel({
        read: () => this.deps.read(),
        send: (c) => this.deps.send(c),
        openCard: (slot) => this.deps.openTraveler?.(slot),
      });
      this.friends.render();
      this.body.appendChild(this.friends.root);
      return;
    }
    if (page === 'rankings') {
      this.rankings ??= new RankingsPanel({
        read: () => this.deps.read(),
        mapPercent: () => this.mapPercent(),
      });
      this.rankings.render();
      this.body.appendChild(this.rankings.root);
      return;
    }
    // The calendar of world events, with countdowns (M5-11).
    const cal = calendarOf(state);
    if (cal.length > 0) {
      const ul = el('ul', 'pow-calendar');
      for (const c of cal) {
        const when = c.on
          ? EVENT_STRINGS.now
          : c.inMin < 60
            ? EVENT_STRINGS.inMin.replace('{m}', String(c.inMin))
            : c.inMin < 1440
              ? EVENT_STRINGS.inHours
                  .replace('{h}', String(Math.floor(c.inMin / 60)))
                  .replace('{m}', String(c.inMin % 60))
              : EVENT_STRINGS.inDays.replace('{d}', String(Math.round(c.inMin / 1440)));
        const li = el('li', 'pow-calendar-row');
        put(
          li,
          el('span', 'pow-calendar-name', EVENT_STRINGS.names[c.kind] ?? c.kind),
          el('span', 'pow-calendar-when', when),
        );
        ul.appendChild(li);
      }
      this.body.appendChild(this.sec('calendar', EVENT_STRINGS.calendar, undefined, ul));
    }
    // The festivals, on the world clock: the next of each and when (POW-M6-10).
    const fest = el('ul', 'pow-festival-list');
    for (const n of fairView(state, this.deps.read().who).next) {
      const li = el('li', 'pow-calendar-row');
      put(li, el('span', 'pow-calendar-name', n.name), el('span', 'pow-calendar-when', n.when));
      fest.appendChild(li);
    }
    this.body.appendChild(this.sec('festivals', FAIR_S.calendarHeading, undefined, fest));
  }

  // ---- Map ----

  private renderMap(): void {
    const m = this.deps.map;
    if (!m) {
      put(this.body, emptyState(MAP_STRINGS.placesNone));
      return;
    }
    this.mapPane ??= new MapPane({
      ...m,
      read: this.deps.read,
      send: this.deps.send,
      settings: this.deps.settings,
    });
    this.body.appendChild(this.mapPane.root);
    this.mapPane.update();
  }

  // ---- Character ----

  private renderCharacter(): void {
    const { state, who } = this.deps.read();
    const v = characterView(state, who);
    const page = this.page('characterPage', [
      { value: 'gear', label: S.pages.character.gear, icon: 'gear' },
      { value: 'paths', label: S.pages.character.paths, icon: 'paths', count: v.paths.length },
    ]);
    if (page === 'paths') {
      this.renderShapes(v.shapes);
      this.renderPaths(v.paths);
      return;
    }
    if (canRestOutdoors(state, who))
      put(
        this.body,
        button(S.sleepHere, 'sleep-here', () => this.deps.send({ type: 'sleep' })),
      );
    for (const n of gearPane(this.host)) this.body.appendChild(n);
    if (v.honor)
      this.body.appendChild(
        el('p', 'pow-char-honor', PIT_STRINGS.honorLine.replace('{honor}', v.honor)),
      );

    const pools = el('ul', 'pow-pools');
    for (const p of v.pools) {
      const li = el('li', 'pow-pool');
      put(
        li,
        el('span', 'pow-pool-name', p.label),
        el('span', 'pow-pool-val', `${p.curText} / ${p.maxText}`),
      );
      const bar = el('div', `pow-meter pow-meter-${p.key}`);
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', p.label);
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', p.maxText);
      bar.setAttribute('aria-valuenow', p.curText);
      const fillEl = el('div', 'pow-meter-fill');
      fillEl.style.setProperty('--fill', `${p.max === 0 ? 0 : Math.round((p.cur * 100) / p.max)}%`);
      bar.appendChild(fillEl);
      li.appendChild(bar);
      pools.appendChild(li);
    }
    put(this.body, pools, coinLine(v.coin));
  }

  /** The shapes that are known, over the Paths, each with a press to put it on or off (POW-M10-09). */
  private renderShapes(shapes: readonly ShapeView[]): void {
    if (shapes.length === 0) return;
    const ul = el('ul', 'pow-skills');
    for (const f of shapes) {
      const li = el('li', 'pow-path');
      const head = el('div', 'pow-tech-head');
      put(
        head,
        el('span', 'pow-skill-name', f.name),
        f.on ? el('span', 'pow-skill-rank', FORM_S.now) : null,
      );
      const b = button(f.on ? FORM_S.takeOff : FORM_S.putOn, `form-${f.id}`, () =>
        this.deps.send({ type: 'form', form: f.on ? null : f.id }),
      );
      b.setAttribute('aria-label', `${f.name}: ${f.on ? FORM_S.takeOff : FORM_S.putOn}`);
      put(li, head, el('p', 'pow-hint', f.gives), el('p', 'pow-hint', f.takes), b);
      put(ul, li);
    }
    put(
      this.body,
      el('h3', 'pow-group-title', FORM_S.title),
      el('p', 'pow-hint', FORM_S.hint),
      ul,
      el('h3', 'pow-group-title', S.pathsTitle),
    );
  }

  /** The Paths: the ones worn as chips, then every one with its gift or its hint. */
  private renderPaths(paths: readonly PathRowView[]): void {
    const worn = paths.filter((p) => p.worn);
    if (worn.length > 0) {
      const list = el('ul', 'pow-chips');
      list.setAttribute('aria-label', S.pathsTitle);
      for (const p of worn) put(list, el('li', 'pow-chip', p.name));
      this.body.appendChild(list);
    }
    put(this.body, paths.length === 0 ? emptyState(S.parts.pathsEmpty) : this.pathsList(paths));
  }

  /** The Paths list. Hidden Paths are not in the model until earned. */
  private pathsList(paths: readonly PathRowView[]): HTMLElement {
    const ul = el('ul', 'pow-skills');
    for (const r of paths) {
      const li = el('li', 'pow-path');
      const head = el('div', 'pow-tech-head');
      put(head, el('span', 'pow-skill-name', r.name));
      if (r.worn)
        head.appendChild(
          el('span', 'pow-skill-rank', r.shown ? `${S.pathsWorn}, ${S.pathsShown}` : S.pathsWorn),
        );
      li.appendChild(head);
      li.appendChild(el('p', 'pow-hint', r.earned ? r.gift : `${S.pathsHintLabel} ${r.hint}`));
      ul.appendChild(li);
    }
    return ul;
  }

  // ---- The detail sheet: one level below a tab, never a sheet over a sheet ----

  private openSheet(kind: SheetKind, id: string, opener: string): void {
    if (this.detail) return;
    this.detail = { kind, id, opener };
    this.pushHistory();
    this.mountSheet(true);
    // The item grid marks the open cell.
    if (kind === 'item') this.render(true);
  }

  /** Closes the sheet and puts focus back on the row that opened it. */
  closeSheet(fromPop = false, refocus = true): void {
    if (!this.detail) return;
    const { opener, kind } = this.detail;
    this.removeSheet();
    this.detail = null;
    if (!fromPop && this.pushDepth > 1) {
      this.ignorePops++;
      this.pushDepth--;
      history.back();
    }
    if (kind === 'item' && refocus) this.render(true);
    if (refocus) this.body.querySelector<HTMLElement>(`[data-key="${opener}"]`)?.focus();
  }

  private removeSheet(): void {
    this.detailEl?.remove();
    this.detailEl = null;
    this.detailSig = '';
  }

  private sheetSpec(kind: SheetKind, id: string): SheetSpec | null {
    switch (kind) {
      case 'skill':
        return skillSheet(this.host, id);
      case 'button':
        return buttonSheet(this.host, id);
      case 'gear':
        return gearSheet(this.host, id);
      case 'item':
        return itemSheet(this.host, Number(id));
      case 'ask':
        return this.chronicle().askSheet(id);
      case 'recipe':
        return recipeSheet(this.host, id);
      case 'person':
        return this.chronicle().personSheet(id);
      case 'writing':
        return writingSheet(this.host, id);
      case 'pile':
        return pileSheet(this.host, Number(id));
      case 'tally':
        return LATE_PAGES.tally?.sheet(this.host, id) ?? null;
      case 'mark':
        return markSheet(this.host, Number(id));
      default:
        return journalSheet(this.host, kind, id);
    }
  }

  /** Builds the sheet from the view models. Rebuilds only when what it shows has changed. */
  private mountSheet(first: boolean): void {
    if (!this.detail) return;
    const { kind, id } = this.detail;
    const spec = this.sheetSpec(kind, id);
    if (!spec) {
      this.closeSheet();
      return;
    }
    if (!first && spec.sig === this.detailSig) return;
    const active = document.activeElement;
    const focusKey =
      active instanceof HTMLElement && this.detailEl?.contains(active)
        ? active.dataset.key
        : undefined;
    const top = this.detailEl?.querySelector('.pow-part-sheet-body')?.scrollTop ?? 0;
    const again = this.detailEl !== null;
    this.removeSheet();
    this.detailSig = spec.sig;
    const ds = detailSheet({ ...spec.parts, onClose: () => this.closeSheet() });
    // A sheet drawn afresh stays put: it does not slide up again, nor lose its place.
    if (again) ds.el.classList.add('pow-still');
    this.detailEl = ds.el;
    // Over the tab, above the tab bar, so the other tabs stay one tap away.
    ds.el.style.bottom = `${Math.max(0, Math.round(this.sheet.getBoundingClientRect().bottom - this.bar.getBoundingClientRect().top))}px`;
    this.sheet.appendChild(ds.el);
    const inner = ds.el.querySelector('.pow-part-sheet-body');
    if (inner) inner.scrollTop = top;
    this.swipeToClose(ds.el);
    const back = focusKey
      ? Array.from(ds.el.querySelectorAll<HTMLElement>('[data-key]')).find(
          (n) => n.dataset.key === focusKey,
        )
      : undefined;
    (back ?? ds.title).focus({ preventScroll: true });
  }

  /** A swipe down on the sheet's grip or header closes it (Back and Escape do too). */
  private swipeToClose(sheet: HTMLElement): void {
    const handle = sheet.querySelector<HTMLElement>('.pow-part-grip');
    const head = sheet.querySelector<HTMLElement>('.pow-part-sheet-head');
    let y0: number | null = null;
    const down = (e: PointerEvent): void => {
      if ((e.target as HTMLElement).closest('button')) return;
      y0 = e.clientY;
    };
    const move = (e: PointerEvent): void => {
      if (y0 !== null && e.clientY - y0 > UI_BALANCE.menu.swipeMinPx * 0.75) {
        y0 = null;
        this.closeSheet();
      }
    };
    const up = (): void => {
      y0 = null;
    };
    for (const t of [handle, head]) {
      if (!t) continue;
      t.addEventListener('pointerdown', down);
      t.addEventListener('pointermove', move);
      t.addEventListener('pointerup', up);
      t.addEventListener('pointercancel', up);
    }
  }

  // ---- System ----

  private renderSystem(): void {
    const st = this.deps.settings;
    const sys = S.system;
    // Short pages, each under its icon, in place of one long list (POW-M8-31).
    const controls = el('div', 'pow-settings');
    const screen = el('div', 'pow-settings');
    const sound = el('div', 'pow-settings');
    const offline = el('div', 'pow-settings');
    /** The group the next setting goes in. */
    let box = controls;

    const scheme = el('div', 'pow-seg');
    scheme.setAttribute('role', 'radiogroup');
    scheme.setAttribute('aria-label', sys.scheme);
    const mk = (id: 'flow' | 'classic', label: string): HTMLButtonElement => {
      const b = el('button', 'pow-seg-btn', label);
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.dataset.key = `scheme-${id}`;
      const sync = (): void => {
        const on = st.get().controlScheme === id;
        b.setAttribute('aria-checked', String(on));
        b.classList.toggle('on', on);
      };
      sync();
      b.addEventListener('click', () => {
        st.set({ controlScheme: id });
        for (const sib of scheme.querySelectorAll<HTMLButtonElement>('button')) {
          const on = sib.dataset.key === `scheme-${st.get().controlScheme}`;
          sib.setAttribute('aria-checked', String(on));
          sib.classList.toggle('on', on);
        }
      });
      return b;
    };
    put(scheme, mk('flow', sys.flow), mk('classic', sys.classic));
    const sRow = el('div', 'pow-setting');
    const sLabel = el('span', 'pow-setting-name', sys.scheme);
    put(sRow, sLabel, scheme);
    box.appendChild(sRow);

    const slider = (
      label: string,
      range: readonly [number, number],
      get: () => number,
      set: (v: number) => void,
      step: number,
    ): void => {
      const row = el('div', 'pow-setting pow-slider');
      const id = `pow-s-${uid++}`;
      const name = el('label', 'pow-setting-name', label);
      name.htmlFor = id;
      const input = el('input', 'pow-range');
      input.id = id;
      input.type = 'range';
      input.min = String(range[0]);
      input.max = String(range[1]);
      input.step = String(step);
      input.value = String(get());
      input.dataset.key = id;
      const val = el('span', 'pow-setting-val', fill(sys.percent, { n: Math.round(get() * 100) }));
      input.addEventListener('input', () => {
        set(Number(input.value));
        val.textContent = fill(sys.percent, { n: Math.round(get() * 100) });
      });
      put(row, name, val, input);
      box.appendChild(row);
    };
    slider(
      sys.buttonScale,
      BUTTON_SCALE_RANGE,
      () => st.get().buttonScale,
      (v) => st.set({ buttonScale: v }),
      0.1,
    );
    box = screen;
    slider(
      sys.textScale,
      TEXT_SCALE_RANGE,
      () => st.get().textScale,
      (v) => st.set({ textScale: v }),
      0.1,
    );
    slider(
      sys.hudScale,
      HUD_SCALE_RANGE,
      () => st.get().hudScale,
      (v) => st.set({ hudScale: v }),
      0.1,
    );
    slider(
      sys.hudOpacity,
      HUD_OPACITY_RANGE,
      () => st.get().hudOpacity,
      (v) => st.set({ hudOpacity: v }),
      0.05,
    );

    const toggle = (label: string, get: () => boolean, set: (v: boolean) => void): void => {
      const b = el('button', 'pow-toggle');
      b.type = 'button';
      b.setAttribute('role', 'switch');
      b.dataset.key = `toggle-${uid++}`;
      const name = el('span', 'pow-setting-name', label);
      const val = el('span', 'pow-setting-val');
      const sync = (): void => {
        b.setAttribute('aria-checked', String(get()));
        val.textContent = get() ? sys.on : sys.off;
      };
      sync();
      put(b, name, val);
      b.addEventListener('click', () => {
        set(!get());
        sync();
      });
      box.appendChild(b);
    };
    box = controls;
    toggle(
      sys.handedness,
      () => st.get().handedness === 'left',
      (v) => st.set({ handedness: v ? 'left' : 'right' }),
    );
    toggle(
      sys.guardToggle,
      () => st.get().guardToggle,
      (v) => st.set({ guardToggle: v }),
    );
    toggle(
      sys.tacticsAssist,
      () => st.get().tacticsAssist,
      (v) => st.set({ tacticsAssist: v }),
    );
    toggle(
      sys.gentleCold,
      () => st.get().gentleCold,
      (v) => st.set({ gentleCold: v }),
    );
    toggle(
      sys.longSounds,
      () => st.get().longSounds,
      (v) => st.set({ longSounds: v }),
    );
    toggle(
      sys.oddHint,
      () => st.get().oddHint,
      (v) => st.set({ oddHint: v }),
    );
    box = screen;
    toggle(
      sys.minimap,
      () => st.get().minimap,
      (v) => st.set({ minimap: v }),
    );
    toggle(
      sys.giverMarks,
      () => st.get().showGiverMarks,
      (v) => st.set({ showGiverMarks: v }),
    );
    toggle(
      sys.showNames,
      () => st.get().showNames,
      (v) => st.set({ showNames: v }),
    );
    toggle(
      sys.reducedMotion,
      () => st.get().reducedMotion,
      (v) => st.set({ reducedMotion: v }),
    );
    box = sound;
    toggle(
      sys.mute,
      () => st.get().muted,
      (v) => st.set({ muted: v }),
    );
    for (const key of ['musicVolume', 'effectsVolume', 'uiVolume'] as const)
      slider(
        sys[key],
        VOLUME_RANGE,
        () => st.get()[key],
        (v) => st.set({ [key]: v }),
        0.05,
      );
    toggle(
      sys.haptics,
      () => st.get().haptics,
      (v) => st.set({ haptics: v }),
    );
    box = offline;
    toggle(
      sys.prefetchRegions,
      () => st.get().prefetchRegions,
      (v) => st.set({ prefetchRegions: v }),
    );
    const region = this.deps.region;
    if (region)
      toggle(
        sys.pinRegion,
        () => st.get().pinnedRegions.includes(region),
        (v) =>
          st.set({
            pinnedRegions: v
              ? [...st.get().pinnedRegions, region]
              : st.get().pinnedRegions.filter((r) => r !== region),
          }),
      );

    const privacy = el('div', 'pow-help');
    privacy.dataset.key = 'privacy-note';
    put(privacy, el('h4', 'pow-h', S.help.privacyHeading));
    for (const line of S.help.privacy) put(privacy, el('p', 'pow-hint', line));
    // The calendar (M4-09): the date, the hour, today's weather and the days ahead.
    const cal = calendarView(this.deps.read().state);
    const calBox = el('div', 'pow-calendar');
    calBox.dataset.key = 'calendar';
    put(
      calBox,
      el('p', 'pow-cal-date', cal.date),
      el('p', 'pow-cal-time', cal.time),
      el('p', 'pow-cal-today', cal.today),
      el('h4', 'pow-h', S.calendar.ahead),
      ...cal.ahead.map((l) => el('p', 'pow-hint pow-cal-ahead', l)),
    );
    const P = S.pages.system;
    const page = this.page('systemPage', [
      { value: 'screen', label: P.screen, icon: 'screen' },
      { value: 'controls', label: P.controls, icon: 'controls' },
      { value: 'sound', label: P.sound, icon: 'sound' },
      { value: 'calendar', label: P.calendar, icon: 'events' },
      { value: 'save', label: P.save, icon: 'save' },
      { value: 'account', label: P.account, icon: 'account' },
    ]);
    if (page === 'screen') put(this.body, screen);
    else if (page === 'controls') put(this.body, controls);
    else if (page === 'sound') put(this.body, sound);
    else if (page === 'calendar') put(this.body, calBox);
    else if (page === 'save')
      // Each group folds, and the fold is remembered.
      put(
        this.body,
        this.sec('sys-save', S.title.sealLabel, undefined, createSeal(this.deps.trust())),
        this.sec(
          'sys-backup',
          S.backup.heading,
          undefined,
          createBackupSection(this.root, this.deps.backup),
        ),
        this.sec(
          'sys-device',
          S.device.heading,
          undefined,
          createDeviceSection({ beforeUpdate: this.deps.beforeUpdate }),
        ),
        this.sec('sys-offline', sys.offline, undefined, offline),
      );
    else {
      const out = el('div', 'pow-logout');
      const btn = el('button', 'pow-button pow-danger', sys.logOut);
      btn.type = 'button';
      btn.addEventListener('click', () => this.deps.onLogOut());
      const del = withIcon(el('button', 'pow-button pow-danger', S.retire.button), 'trash');
      del.type = 'button';
      del.dataset.key = 'delete-character';
      del.addEventListener('click', () => this.deps.onDeleteCharacter());
      put(out, btn, el('p', 'pow-hint', sys.logOutNote), del, el('p', 'pow-hint', S.retire.note));
      put(this.body, out, this.sec('sys-help', S.help.heading, undefined, privacy));
    }
  }
}
