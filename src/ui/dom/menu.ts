import { EVENT_STRINGS } from '../../content/strings/events';
import { calendarOf } from '../../sim/worldEvents';
import { tierInUse } from '../../sim/quiver';
import { PIT_STRINGS } from '../../content/strings/pit';
import type { Trust } from '../../save/integrity/reasons';
import { togglePin } from '../hud/quickSlot';
import { createBackupSection, type BackupDeps } from './backup';
import { createDeviceSection } from './device';
import { createSeal } from './seal';
import { detailSheet, emptyState, gridCell, header, row, section, type SheetAction } from './parts';
import { CLOSE_GLYPH, TAB_ICONS } from '../../content/ui/tabIcons';
import { UI_BALANCE } from '../../content/balance/ui';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import {
  HUD_OPACITY_RANGE,
  HUD_SCALE_RANGE,
  BUTTON_SCALE_RANGE,
  TEXT_SCALE_RANGE,
} from '../../platform/settings';
import type { SettingsStore } from '../../platform/settings';
import type { Command } from '../../sim/kernel/commands';
import { ITEMS } from '../../content/items';
import type { RequestView } from '../../sim/requestLog';
import type { SimState } from '../../sim/state';
import { REQUEST_STRINGS as RS } from '../../content/strings/requests';
import {
  bagView,
  calendarView,
  dateLine,
  canRestOutdoors,
  characterView,
  itemDetail,
  skillsView,
  techniquesView,
  type PathRowView,
  type TrialLogRow,
  type SkillRowView,
  type BagFilterId,
  type BagSortId,
} from '../menu/model';
import { MAP_STRINGS } from '../../content/strings/map';
import { MapPane, type MapPaneDeps } from './mapPane';
import { bestiaryView } from '../menu/bestiaryModel';
import { fishView } from '../menu/fishModel';
import { FISH_STRINGS } from '../../content/strings/fishing';
import { chronicleLines } from '../menu/singularModel';
import { finished, knownRecipes, underWay } from '../menu/journalModel';
import { mapPercentOf } from '../menu/mapModel';
import { factsOf } from '../../sim/rankings/system';
import { FriendsPanel } from './friendsPanel';
import { HEART_STRINGS } from '../../content/strings/hearts';
import { heartsView } from '../menu/heartsModel';
import { companionsView } from '../menu/companionsModel';
import { homesteadView } from '../menu/homesteadModel';
import { fairView, songsView } from '../menu/fairModel';
import { FESTIVAL_STRINGS as FAIR_S } from '../../content/strings/festivals';
import { HOMESTEAD_STRINGS as HOME_S } from '../../content/strings/homestead';
import { TAMING } from '../../content/balance/taming';
import { validCompanionName } from '../../sim/tamingState';
import { TAMING_STRINGS } from '../../content/strings/taming';
import { RoomPanel } from './roomPanel';
import { homeView } from '../menu/homeModel';
import { RankingsPanel } from './rankingsPanel';
import { ROUTINES_STRINGS as RT } from '../../content/strings/routines';
import { claimAt } from '../../sim/automation/crate';
import { choicesFor, golemOf, routinesView } from '../menu/routinesModel';
import { patrolView } from '../menu/patrolModel';
import { tacticsShown } from '../menu/tacticsModel';
import { TacticsPanel } from './tacticsPanel';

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
 * weapon or magic skill awake, for the Tactics editor (M7-05), or a Patrol zone underfoot (M7-06).
 */
const hasRoutines = ({ state, who }: { state: SimState; who: number }): boolean =>
  state.automation.workers.length > 0 ||
  tacticsShown(state, who) ||
  golemOf(state, who) !== null ||
  claimAt(state, who) !== null ||
  patrolView(state, who) !== null;

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The 16 x 16 tab icon, drawn from `TAB_ICONS` in the text color. Decorative. */
function tabIcon(tab: string): SVGElement {
  return pixelSvg(TAB_ICONS[tab] ?? [], 'pow-tab-icon');
}

/** A pixel glyph from `#` rows as crisp SVG rects in the text color. Decorative. */
function pixelSvg(rows: readonly string[], cls: string): SVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${rows[0]?.length ?? 16} ${rows.length || 16}`);
  svg.setAttribute('class', cls);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  rows.forEach((rowStr, y) => {
    for (let x = 0; x < rowStr.length; x++) {
      if (rowStr[x] !== '#') continue;
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(x));
      r.setAttribute('y', String(y));
      r.setAttribute('width', '1');
      r.setAttribute('height', '1');
      svg.appendChild(r);
    }
  });
  return svg;
}

/** Adds children in order. (`Element.append` is typed for the Worker's HTMLRewriter here.) */
function put<T extends HTMLElement>(parent: T, ...kids: (HTMLElement | null)[]): T {
  for (const k of kids) if (k) parent.appendChild(k);
  return parent;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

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
  private timer: number | null = null;
  private returnFocus: HTMLElement | null = null;
  private readonly head: HTMLElement;
  private bar!: HTMLElement;
  /** The one detail sheet that may be open (never a sheet over a sheet), and what opened it. */
  private detail: {
    kind: 'skill' | 'item' | 'request' | 'trial';
    id: string;
    opener: string;
  } | null = null;
  /** The request whose Give up button was tapped once and waits for the second tap. */
  private dropArmed = '';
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
    this.sheet = el('section', 'pow-panel pow-menu');
    this.sheet.setAttribute('role', 'dialog');
    this.sheet.setAttribute('aria-modal', 'true');
    this.sheet.setAttribute('aria-labelledby', `${id}-title`);
    this.sheet.hidden = true;

    const head = el('header', 'pow-menu-head');
    this.head = head;
    const grip = el('div', 'pow-menu-grip');
    grip.setAttribute('aria-hidden', 'true');
    // The tab's own header names what is open, so the word "Menu" is for screen readers (D35).
    const title = el('h2', 'pow-menu-title pow-sr', S.menuTitle);
    title.id = `${id}-title`;
    const close = el('button', 'pow-button pow-close pow-icon-button');
    close.type = 'button';
    close.setAttribute('aria-label', S.close);
    close.title = S.close;
    close.appendChild(pixelSvg(CLOSE_GLYPH, 'pow-close-glyph') as unknown as HTMLElement);
    close.addEventListener('click', () => this.close());
    put(head, grip, title, close);

    this.body = el('div', 'pow-menu-body');
    this.body.id = `${id}-panel`;
    this.body.setAttribute('role', 'tabpanel');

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
      put(b, tabIcon(t) as unknown as HTMLElement, el('span', 'pow-tab-label', S.tabs[t]));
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

  close(fromPop = false): void {
    if (!this.opened) return;
    this.deps.settings.set({ menuTab: this.tab, menuScroll: Math.round(this.body.scrollTop) });
    this.removeSheet();
    this.detail = null;
    this.opened = false;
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

  /** Switches tab. `scroll` is where to leave the body. */
  show(tab: TabId, scroll = 0): void {
    if (!ENABLED_TABS.includes(tab)) return;
    if (tab !== this.tab) this.closeSheet(false, false);
    this.tab = tab;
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
    if (this.tab === 'system') return;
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
        return JSON.stringify([characterView(state, who), closed, canRestOutdoors(state, who)]);
      case 'skills':
        return JSON.stringify([skillsView(state, who), closed]);
      case 'chronicle':
        return JSON.stringify([
          underWay(state, who),
          finished(state, who),
          knownRecipes(state, who),
          chronicleLines(state, who),
          bestiaryView(state, who),
          heartsView(state),
          companionsView(state),
          homesteadView(state, who),
          fairView(state, who),
          songsView(state, who),
          closed,
          this.detail?.kind === 'request' || this.detail?.kind === 'trial' ? this.detail.id : '',
        ]);
      case 'bag':
        return JSON.stringify([
          bagView(state, who, { filter: this.bagFilter, sort: this.bagSort }),
          homeView(state, who),
          this.detail?.kind === 'item' ? this.detail.id : '',
        ]);
      case 'social':
        return JSON.stringify([
          factsOf(state, who, this.mapPercent()),
          closed,
          calendarOf(state).map((c) => [c.kind, c.inMin, c.on]),
          fairView(state, who).next,
        ]);
      case 'routines':
        // Redraws once a crate, golem or assign command has applied (POW-M7-20).
        return JSON.stringify([
          routinesView(state, who, this.deps.lastAwayMs?.() ?? null),
          this.draft ? choicesFor(state, who, this.draft.worker) : null,
          this.draft,
          this.tactics?.signature() ?? null,
          patrolView(state, who),
        ]);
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
        this.renderSkills();
        break;
      case 'bag':
        this.renderBag();
        break;
      case 'map':
        this.renderMap();
        break;
      case 'chronicle':
        this.renderChronicle();
        break;
      case 'social':
        this.renderSocial();
        break;
      case 'routines':
        this.renderRoutines();
        break;
      case 'system':
        this.renderSystem();
        break;
      default:
    }
    if (!force) this.body.scrollTop = scroll;
    if (focusKey && !force) {
      const again = Array.from(this.body.querySelectorAll<HTMLElement>('[data-key]')).find(
        (n) => n.dataset.key === focusKey,
      );
      again?.focus();
    }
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
  /** The assign flow: a worker, then the work chosen, then the place. */
  private draft: { worker: number; activity?: string } | null = null;
  /** The Tactics editor (POW-M7-05): kept so its draft lasts between redraws. */
  private tactics: TacticsPanel | null = null;

  /** The Tactics editor, once a weapon or magic skill has woken. */
  private tacticsCard(): HTMLElement | null {
    const { state, who } = this.deps.read();
    if (!tacticsShown(state, who)) return null;
    this.tactics ??= new TacticsPanel({
      read: () => this.deps.read(),
      send: (c) => this.deps.send(c),
      settings: this.deps.settings,
    });
    this.tactics.render();
    return this.tactics.root;
  }

  private renderRoutines(): void {
    const { state, who } = this.deps.read();
    const view = routinesView(state, who, this.deps.lastAwayMs?.() ?? null);
    put(this.body, header(RT.title));
    const button = (label: string, key: string, on: () => void): HTMLButtonElement => {
      const b = el('button', 'pow-button', label);
      b.type = 'button';
      b.dataset.key = key;
      b.addEventListener('click', on);
      return b;
    };
    // Joining a golem (POW-M7-20): the parts are tinker bench recipes; the join is the `golem` command.
    const golem = (): HTMLElement | null => {
      if (!view.golem) return null;
      const box = el('section', 'pow-card pow-golem');
      const b = button(RT.golem, 'golem', () => {
        this.deps.send({ type: 'work', op: 'golem' });
        this.render(true);
      });
      b.disabled = view.golem.why !== null;
      put(box, b);
      if (view.golem.why) put(box, el('p', 'pow-bestiary-count', view.golem.why));
      return box;
    };
    // Patrol (POW-M7-06): standing in a zone, its requirements and the button; while it runs, Stop.
    const pv = patrolView(state, who);
    if (pv) {
      const box = el('section', 'pow-card pow-patrol');
      put(box, el('h3', '', pv.title), el('p', 'pow-bestiary-count', pv.note));
      if (pv.needs.length > 0) {
        const list = el('ul', 'pow-list');
        for (const n of pv.needs)
          put(list, el('li', n.ok ? 'pow-patrol-met' : 'pow-patrol-unmet', `${n.mark}: ${n.text}`));
        put(box, list);
      }
      const b = button(pv.button, 'patrol', () => {
        this.deps.send({ type: 'patrol', on: !pv.running });
        this.render(true);
      });
      b.disabled = !pv.canPress;
      put(box, b);
      put(this.body, box);
    }
    // A claim's crate (POW-M7-20): while standing inside the claim, stacks move whole both ways.
    if (view.crate) {
      const cr = view.crate;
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
          const b = button(verb, `crate-${dir}-${it.slot}`, () => {
            this.deps.send({ type: 'work', op: 'crate', place: cr.place, dir, slot: it.slot });
            this.render(true);
          });
          b.setAttribute('aria-label', `${verb}: ${it.label}`);
          put(list, put(el('li', 'pow-crate-row'), el('span', '', it.label), b));
        }
        return [el('h3', 'pow-crate-head', head), list];
      };
      put(
        box,
        el('h3', '', cr.title),
        el('p', 'pow-bestiary-count', RT.crateNote),
        ...rows(RT.crateStored, cr.stored, RT.crateOut, 'out'),
        ...rows(RT.crateBag, cr.bag, RT.crateIn, 'in'),
      );
      put(this.body, box);
    }
    if (view.cards.length === 0) {
      put(this.body, emptyState(RT.empty));
      const g = golem();
      if (g) put(this.body, g);
      put(this.body, this.tacticsCard());
      return;
    }
    const bar = el('div', 'pow-meter pow-meter-cap');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', view.capBar.label);
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', String(view.capBar.pct));
    const fill = el('div', 'pow-meter-fill');
    fill.style.setProperty('--fill', `${view.capBar.pct}%`);
    bar.appendChild(fill);
    put(
      this.body,
      el('p', 'pow-bestiary-count', view.slots),
      el('p', 'pow-bestiary-count', view.cap),
      bar,
    );
    if (view.capBar.text) put(this.body, el('p', 'pow-bestiary-count', view.capBar.text));
    if (this.draft) {
      const draft = this.draft;
      const card = view.cards.find((c) => c.id === draft.worker);
      const choices = choicesFor(state, who, draft.worker);
      const list = el('ul', 'pow-list');
      const sel = draft.activity ? choices.find((c) => c.activity === draft.activity) : undefined;
      put(
        this.body,
        el(
          'p',
          'pow-bestiary-count',
          `${card?.name ?? ''}: ${sel ? RT.choosePlace : RT.chooseWork}`,
        ),
      );
      if (sel) {
        for (const p of sel.places)
          put(
            list,
            put(
              el('li', ''),
              button(p.label, `place-${p.place}`, () => {
                this.deps.send({
                  type: 'work',
                  op: 'assign',
                  worker: draft.worker,
                  activity: sel.activity,
                  place: p.place,
                });
                this.draft = null;
                this.render(true);
              }),
            ),
          );
      } else {
        for (const c of choices) {
          const li = el('li', '');
          if (c.missing === null) {
            put(
              li,
              button(c.label, `act-${c.activity}`, () => {
                this.draft = { worker: draft.worker, activity: c.activity };
                this.render(true);
              }),
            );
          } else {
            const b = el('button', 'pow-button', c.label);
            b.type = 'button';
            b.disabled = true;
            put(li, b, el('span', 'pow-bestiary-count', ` ${c.missing}`));
          }
          list.appendChild(li);
        }
      }
      put(
        this.body,
        list,
        button(RT.back, 'back', () => {
          this.draft = sel ? { worker: draft.worker } : null;
          this.render(true);
        }),
      );
      return;
    }
    for (const c of view.cards) {
      const box = el('section', 'pow-card');
      put(box, el('h3', 'pow-card-title', `${c.name}, ${c.kind}. ${c.level}`));
      if (c.clerk) put(box, el('p', 'pow-bestiary-count', RT.clerk));
      else if (c.routine)
        put(
          box,
          el('p', '', `${c.routine.what} at ${c.routine.where}.`),
          el('p', 'pow-bestiary-count', c.routine.perHour),
          el('p', 'pow-bestiary-count', c.routine.status),
        );
      else put(box, el('p', 'pow-bestiary-count', RT.idle));
      if (c.paid) put(box, el('p', 'pow-bestiary-count', c.paid));
      if (!c.clerk) {
        if (c.routine) {
          const rid = c.routine.id;
          put(
            box,
            button(RT.unassign, `stop-${c.id}`, () =>
              this.deps.send({ type: 'work', op: 'unassign', routine: rid }),
            ),
          );
        } else
          put(
            box,
            button(RT.assign, `assign-${c.id}`, () => {
              this.draft = { worker: c.id };
              this.render(true);
            }),
          );
        if (c.canPay)
          put(
            box,
            button(RT.pay, `pay-${c.id}`, () =>
              this.deps.send({ type: 'work', op: 'pay', worker: c.id, days: 7 }),
            ),
          );
        if (c.upgrade)
          put(
            box,
            button(`${RT.upgrade}: ${c.upgrade}`, `up-${c.id}`, () =>
              this.deps.send({ type: 'work', op: 'upgrade', worker: c.id }),
            ),
          );
      }
      put(this.body, box);
    }
    const g = golem();
    if (g) put(this.body, g);
    put(this.body, this.tacticsCard());
  }

  // ---- Chronicle ----

  /**
   * The journal (POW-M4-22B): what is under way, what is finished, the recipes known, the
   * Bestiary, and the Singular lines. Nothing here names a place.
   */
  /** The Social tab: the friend list (M5-06), then the rankings (M5-09). */
  private renderSocial(): void {
    put(this.body, header(S.tabs.social));
    // The calendar of world events, with countdowns (M5-11).
    const { state } = this.deps.read();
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
    this.friends ??= new FriendsPanel({
      read: () => this.deps.read(),
      send: (c) => this.deps.send(c),
      openCard: (slot) => this.deps.openTraveler?.(slot),
    });
    this.friends.render();
    this.body.appendChild(this.friends.root);
    this.rankings ??= new RankingsPanel({
      read: () => this.deps.read(),
      mapPercent: () => this.mapPercent(),
    });
    this.rankings.render();
    this.body.appendChild(this.rankings.root);
  }

  private renderChronicle(): void {
    const { state, who } = this.deps.read();
    const now = underWay(state, who);
    const done = finished(state, who);
    const recipes = knownRecipes(state, who);
    const lines = chronicleLines(state, who);
    const bestiary = bestiaryView(state, who);
    const fishes = fishView(state);
    put(this.body, header(S.tabs.chronicle), el('p', 'pow-cal-date', dateLine(state.worldTick)));
    const nUnder = now.requests.length + now.trials.length;
    const nDone = done.requests.length + done.trials.length;
    if (
      nUnder +
        nDone +
        recipes.length +
        lines.length +
        bestiary.rows.length +
        fishes.rows.length +
        heartsView(state).rows.length +
        companionsView(state).rows.length +
        Number(homesteadView(state, who).show) +
        Number(fairView(state, who).show) +
        Number(songsView(state, who).show) ===
      0
    ) {
      put(this.body, emptyState(S.chronicleEmpty));
      return;
    }
    if (nUnder > 0) {
      const ul = el('ul', 'pow-skills');
      for (const r of now.requests) ul.appendChild(this.requestRow(r));
      for (const t of now.trials) ul.appendChild(this.trialRow(t));
      const sec = this.sec('journal-under', S.journal.underWay, nUnder, ul);
      sec.dataset.key = 'requests';
      sec.classList.add('pow-requests');
      this.body.appendChild(sec);
    }
    if (nDone > 0) {
      const rows = [...done.requests, ...done.trials].map((f) =>
        row({
          key: `done-${f.kind}-${f.key}`,
          name: f.title,
          state: f.state,
          onOpen: () => this.openSheet(f.kind, f.key, `done-${f.kind}-${f.key}`),
        }),
      );
      const sec = this.secWith('journal-done', S.journal.finished, nDone, false, ...rows);
      sec.classList.add('pow-finished');
      this.body.appendChild(sec);
    }
    if (recipes.length > 0) {
      const n = recipes.reduce((a, g) => a + g.rows.length, 0);
      const kids: HTMLElement[] = [];
      const recipeRow = (r: (typeof recipes)[number]['rows'][number]): HTMLElement =>
        row({
          key: `recipe-${r.id}`,
          name: r.name,
          state: r.ingredients,
          icon: r.icon ? this.icon(r.icon) : null,
          onOpen: () => undefined,
        });
      for (const g of recipes) {
        kids.push(el('h5', 'pow-recipe-craft', g.label));
        if (!g.tiers) {
          for (const r of g.rows) kids.push(recipeRow(r));
          continue;
        }
        // Cooking (M6-04): by tier, each with a row of silhouettes for the dishes still to find.
        for (const t of g.tiers) {
          kids.push(el('h6', 'pow-recipe-tier', t.label));
          for (const r of t.rows) kids.push(recipeRow(r));
          if (t.unknown > 0) {
            const p = el('p', 'pow-recipe-unknown');
            p.setAttribute('aria-label', S.journal.cookUnknown.replace('{n}', String(t.unknown)));
            put(
              p,
              el('span', 'pow-recipe-silhouettes', '\u25A0'.repeat(t.unknown)),
              el(
                'span',
                'pow-recipe-unknown-n',
                S.journal.cookUnknown.replace('{n}', String(t.unknown)),
              ),
            );
            kids.push(p);
          }
        }
      }
      this.body.appendChild(this.secWith('journal-recipes', S.journal.recipes, n, false, ...kids));
    }
    if (bestiary.rows.length > 0) {
      put(this.body, header(S.bestiary.title), el('p', 'pow-bestiary-count', bestiary.count));
      const ul = el('ul', 'pow-bestiary');
      for (const r of bestiary.rows) {
        const li = el('li', 'pow-bestiary-row');
        const pic = el('canvas', 'pow-bestiary-pic');
        pic.setAttribute('aria-hidden', 'true');
        this.deps.drawCreature?.(pic, r.sprite);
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
        put(li, this.deps.drawCreature ? pic : null, text);
        put(ul, li);
      }
      put(this.body, ul);
    }
    if (fishes.rows.length > 0) {
      put(this.body, header(FISH_STRINGS.title), el('p', 'pow-bestiary-count', fishes.count));
      const ul = el('ul', 'pow-fish-records');
      for (const r of fishes.rows) {
        const li = el('li', 'pow-fish-row');
        put(
          li,
          this.icon(r.icon),
          el('span', 'pow-fish-name', r.name),
          el('span', 'pow-fish-line', r.line),
        );
        put(ul, li);
      }
      put(this.body, ul);
    }
    const hv = heartsView(state);
    if (hv.rows.length > 0) {
      const ul = el('ul', 'pow-hearts');
      for (const r of hv.rows) {
        const li = el('li', 'pow-hearts-row');
        put(
          li,
          el('span', 'pow-hearts-name', r.name),
          el(
            'span',
            'pow-hearts-count',
            r.helpReady ? `${r.label}. ${HEART_STRINGS.helpReady}` : r.label,
          ),
          el('span', 'pow-hearts-next', r.next),
        );
        put(ul, li);
      }
      const info = el(
        'p',
        'pow-bestiary-count',
        hv.partner ? HEART_STRINGS.partner.replace('{name}', hv.partner) : HEART_STRINGS.noPartner,
      );
      put(this.body, header(HEART_STRINGS.title), info, ul);
      if (hv.basket > 0 && hv.partner) {
        const b = el('button', 'pow-button', HEART_STRINGS.collect);
        b.type = 'button';
        b.addEventListener('click', () => this.deps.send({ type: 'heart', op: 'basket' }));
        put(
          this.body,
          el(
            'p',
            'pow-bestiary-count',
            HEART_STRINGS.basket.replace('{name}', hv.partner).replace('{n}', String(hv.basket)),
          ),
          b,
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
          msg: Parameters<typeof this.deps.send>[0],
        ): HTMLElement => {
          const b = el('button', 'pow-button', label);
          (b as HTMLButtonElement).type = 'button';
          b.dataset.key = `${key}-${r.id}`;
          b.addEventListener('click', () => this.deps.send(msg));
          return b;
        };
        put(
          li,
          el('span', 'pow-hearts-name', `${r.name} (${r.species})`),
          el(
            'span',
            'pow-hearts-count',
            `${r.label}. ${r.out ? TAMING_STRINGS.out : TAMING_STRINGS.stable}`,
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
            this.deps.send({ type: 'companion', op: 'name', id: r.id, name });
          });
          put(form, input, ok);
          li.appendChild(form);
          input.focus();
        });
        put(row, rn);
        put(li, row);
        put(ul, li);
      }
      put(this.body, header(TAMING_STRINGS.title), ul);
    }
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
            this.deps.send({ type: 'homestead', op: 'upgrade', id: r.id }),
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
            this.deps.send({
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
      put(this.body, header(HOME_S.title), wrap, ul);
    }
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
          b.addEventListener('click', () => this.deps.send(o.command));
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
        b.addEventListener('click', () => this.deps.send({ type: 'fair', op: 'buy', good: g.id }));
        put(li, b);
        put(stall, li);
      }
      put(this.body, header(FAIR_S.title), wrap, ul, header(FAIR_S.stall.heading), stall);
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
          this.deps.send({ type: 'perform', op: 'start', song: r.id }),
        );
        put(li, b);
        put(ul, li);
      }
      put(this.body, header(FAIR_S.perform.heading), ul);
    }
    if (lines.length > 0) {
      const ul = el('ul', 'pow-chronicle');
      for (const t of lines) put(ul, el('li', 'pow-chronicle-line', t));
      put(this.body, header(S.journal.story), ul);
    }
  }

  // ---- Map ----

  private renderMap(): void {
    const m = this.deps.map;
    if (!m) {
      put(this.body, header(S.tabs.map), emptyState(MAP_STRINGS.placesNone));
      return;
    }
    this.mapPane ??= new MapPane({
      ...m,
      read: this.deps.read,
      send: this.deps.send,
    });
    this.body.appendChild(this.mapPane.root);
    this.mapPane.update();
  }

  // ---- Character ----

  private renderCharacter(): void {
    const { state, who } = this.deps.read();
    const v = characterView(state, who);
    const rest = canRestOutdoors(state, who);
    put(
      this.body,
      header(
        S.tabs.character,
        rest
          ? [
              {
                kind: 'button',
                label: S.sleepHere,
                key: 'sleep-here',
                onClick: () => this.deps.send({ type: 'sleep' }),
              },
            ]
          : [],
      ),
    );

    // The doll at 2x in the center with its gear slots around it: armor to the left, hands and
    // accessory to the right. Tapping a worn piece takes it off, and the doll changes at once.
    const doll = el('div', 'pow-doll');
    const av = el('canvas', 'pow-avatar');
    av.width = 24;
    av.height = 32;
    av.setAttribute('role', 'img');
    av.setAttribute('aria-label', S.avatarAlt);
    this.deps.drawAvatar(av);
    const left = el('ul', 'pow-doll-col');
    left.setAttribute('aria-label', S.gear);
    const right = el('ul', 'pow-doll-col');
    for (const g of v.gear) {
      const li = el('li', 'pow-gear-slot');
      if (g.item) {
        const b = el('button', 'pow-gear-btn');
        b.type = 'button';
        b.dataset.key = `gear-${g.slot}`;
        b.setAttribute('aria-label', `${g.label}: ${g.itemName}. ${S.unequipHint}`);
        put(
          b,
          this.icon(g.icon),
          el('span', 'pow-gear-label', g.label),
          el('span', 'pow-gear-item', g.itemName ?? ''),
        );
        b.addEventListener('click', () => this.deps.send({ type: 'unequip', slot: g.slot }));
        li.appendChild(b);
      } else {
        li.classList.add('pow-empty');
        put(li, el('span', 'pow-gear-label', g.label), el('span', 'pow-gear-item', S.slotEmpty));
      }
      (['head', 'body', 'legs'].includes(g.slot) ? left : right).appendChild(li);
    }
    put(doll, left, av, right);
    this.body.appendChild(doll);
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
    put(this.body, pools, el('p', 'pow-coin', `${S.coin}: ${v.coin}`));

    // Worn Paths as chips, then the two loadouts side by side.
    const worn = v.paths.filter((p) => p.worn);
    if (worn.length > 0) {
      const chips = el('ul', 'pow-chips');
      chips.setAttribute('aria-label', S.pathsTitle);
      for (const p of worn) put(chips, el('li', 'pow-chip', p.name));
      this.body.appendChild(chips);
    }
    if (v.loadouts.length > 0) {
      const wrap = el('div', 'pow-loadouts');
      for (const l of v.loadouts) {
        const card = el('section', l.active ? 'pow-loadout is-active' : 'pow-loadout');
        card.setAttribute('aria-label', fill(S.parts.loadout, { n: l.n }));
        put(
          card,
          el('h4', 'pow-part-section-title', fill(S.parts.loadout, { n: l.n })),
          l.active ? el('span', 'pow-part-tag', S.parts.loadoutActive) : null,
        );
        const ul = el('ul', 'pow-loadout-slots');
        l.slots.forEach((name, i) =>
          put(ul, el('li', undefined, `${i + 2}: ${name ?? S.parts.loadoutEmpty}`)),
        );
        card.appendChild(ul);
        wrap.appendChild(card);
      }
      this.body.appendChild(wrap);
    }
    this.body.appendChild(
      this.sec(
        'paths',
        S.pathsTitle,
        v.paths.length,
        v.paths.length === 0 ? emptyState(S.parts.pathsEmpty) : this.pathsList(v.paths),
      ),
    );
  }

  /**
   * One request under way, in the asker's words, with per way which steps are done. It never
   * shows a place. A request with one way of one step that only repeats its title draws no step
   * line: its count sits at the right of the title (POW-M4-22B, G10).
   */
  private requestRow(r: RequestView): HTMLElement {
    const li = el('li', `pow-journal-row pow-request pow-request-${r.state}`);
    li.dataset.request = r.id;
    const only = r.ways.length === 1 && r.ways[0]?.steps.length === 1 ? r.ways[0].steps[0] : null;
    const merged = only !== null && only !== undefined && only.text === r.title;
    const head = el('div', 'pow-tech-head');
    put(head, el('span', 'pow-skill-name', r.title));
    const tag =
      r.state === 'ready' ? (RS['request.log.ready'] as string) : merged ? only.status : '';
    if (tag) head.appendChild(el('span', 'pow-skill-rank', tag));
    const pin = el(
      'button',
      'pow-button pow-pin-small',
      r.pinned ? (RS['request.log.unpin'] as string) : (RS['request.log.pin'] as string),
    );
    pin.type = 'button';
    pin.dataset.key = `pin-${r.id}`;
    pin.setAttribute('aria-pressed', String(r.pinned));
    pin.addEventListener('click', () =>
      this.deps.send({ type: 'pinRequest', id: r.pinned ? null : r.id }),
    );
    head.appendChild(pin);
    li.appendChild(head);
    if (r.thread) li.appendChild(el('p', 'pow-hint pow-request-thread', r.thread));
    li.appendChild(el('p', 'pow-request-ask', r.ask));
    if (r.ways.length > 1) li.appendChild(el('p', 'pow-hint', RS['request.log.any'] as string));
    if (!merged)
      for (const w of r.ways) {
        const way = el('ul', 'pow-request-way');
        way.setAttribute('aria-label', w.label);
        for (const st of w.steps) {
          const stepRow = el(
            'li',
            st.status === RS['request.step.done'] ? 'pow-step pow-step-done' : 'pow-step',
          );
          stepRow.textContent = st.status ? `${st.text} (${st.status})` : st.text;
          way.appendChild(stepRow);
        }
        li.appendChild(way);
      }
    li.appendChild(el('p', 'pow-hint', r.reward));
    if (r.drop !== 'no') li.appendChild(this.dropControl(r));
    return li;
  }

  /**
   * Giving a request up: a first tap asks, a second does it. When what was handed over is not in
   * the bag, the line says so in place of the button.
   */
  private dropControl(r: RequestView): HTMLElement {
    if (r.drop !== 'yes') return el('p', 'pow-hint', r.drop);
    const armed = this.dropArmed === r.id;
    const b = el(
      'button',
      'pow-button pow-drop-request',
      RS[armed ? 'request.log.dropSure' : 'request.log.drop'] as string,
    );
    b.type = 'button';
    b.dataset.key = `drop-${r.id}`;
    b.addEventListener('click', () => {
      this.dropArmed = armed ? '' : r.id;
      if (armed) this.deps.send({ type: 'dropRequest', id: r.id });
      this.render(true);
    });
    return b;
  }

  /** The Trial under way, as a journal row. */
  private trialRow(r: TrialLogRow): HTMLElement {
    const li = el('li', 'pow-journal-row pow-skill');
    li.setAttribute('aria-label', r.label);
    put(
      li,
      el('span', 'pow-skill-name', `${r.skill}, ${r.giver}`),
      el('span', 'pow-skill-rank', fill(S.trialProgress, { n: r.n, count: r.count })),
      el('p', 'pow-hint', r.intro),
    );
    return li;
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

  // ---- Skills ----

  private renderSkills(): void {
    const { state, who } = this.deps.read();
    const fams = skillsView(state, who);
    put(this.body, header(S.tabs.skills));
    if (fams.length === 0) {
      this.body.appendChild(emptyState(S.skillsEmpty));
      return;
    }
    for (const fam of fams) {
      const rows = fam.rows.map((r) =>
        row({
          key: `skill-${r.id}`,
          name: r.name,
          state: `${r.mastery} ${r.points}`,
          label: r.label,
          progress: r.progressPct,
          badge: r.trial !== null,
          onOpen: () => this.openSheet('skill', r.id, `skill-${r.id}`),
        }),
      );
      this.body.appendChild(this.sec(`family-${fam.family}`, fam.label, rows.length, ...rows));
    }
  }

  // ---- The detail sheet: one level below a tab, never a sheet over a sheet ----

  private openSheet(
    kind: 'skill' | 'item' | 'request' | 'trial',
    id: string,
    opener: string,
  ): void {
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

  /** Builds the sheet from the view models. Rebuilds only when what it shows has changed. */
  private mountSheet(first: boolean): void {
    if (!this.detail) return;
    const { state, who } = this.deps.read();
    const { kind, id } = this.detail;
    const spec =
      kind === 'skill'
        ? this.skillSheet(state, who, id)
        : kind === 'item'
          ? this.itemSheet(state, who, Number(id))
          : this.journalSheet(state, who, kind, id);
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
    this.removeSheet();
    this.detailSig = spec.sig;
    const ds = detailSheet({ ...spec.parts, onClose: () => this.closeSheet() });
    this.detailEl = ds.el;
    // Over the tab, above the tab bar, so the other tabs stay one tap away.
    ds.el.style.bottom = `${Math.max(0, Math.round(this.sheet.getBoundingClientRect().bottom - this.bar.getBoundingClientRect().top))}px`;
    this.sheet.appendChild(ds.el);
    this.swipeToClose(ds.el);
    const again = focusKey
      ? Array.from(ds.el.querySelectorAll<HTMLElement>('[data-key]')).find(
          (n) => n.dataset.key === focusKey,
        )
      : undefined;
    (again ?? ds.title).focus();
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

  private skillSheet(
    state: SimState,
    who: number,
    id: string,
  ): { sig: string; parts: Omit<Parameters<typeof detailSheet>[0], 'onClose'> } | null {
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
        put(head, this.icon(t.icon), el('span', 'pow-skill-name', t.name));
        li.appendChild(head);
        // Where it comes from: "Known", "Insight 18 of 30", "Someone in Hearthford teaches this".
        li.appendChild(el('p', 'pow-hint', t.known ? t.desc : (t.need ?? '')));
        if (t.known && t.kind === 'passive') li.appendChild(el('p', 'pow-hint', S.techPassive));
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
              this.deps.send({ type: 'assign', slot: n - 1, technique: here ? null : t.id }),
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
      sig: JSON.stringify([r, techs]),
      parts: { title: r.name, lines: [`${r.mastery} ${r.points}`], extra },
    };
  }

  /** The sheet for a finished request or a passed Trial: the asker's words, and the reward. */
  private journalSheet(
    state: SimState,
    who: number,
    kind: 'request' | 'trial',
    id: string,
  ): { sig: string; parts: Omit<Parameters<typeof detailSheet>[0], 'onClose'> } | null {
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

  private itemSheet(
    state: SimState,
    who: number,
    slot: number,
  ): { sig: string; parts: Omit<Parameters<typeof detailSheet>[0], 'onClose'> } | null {
    const d = itemDetail(state, who, slot);
    if (!d) return null;
    const inv = state.entities.comps.inventory[who]?.slots[slot];
    const icon = inv ? this.icon(ITEMS[inv.item]?.icon ?? null, 'pow-icon pow-icon-big') : null;
    const pinned = !!inv && this.deps.settings.get().quickItems.includes(inv.item);
    const actions: SheetAction[] = d.actions.map((a) =>
      a === 'quick'
        ? {
            label: pinned ? S.quickUnpin : S.actions.quick,
            key: `act-${a}`,
            onClick: () => {
              if (!inv) return;
              const st = this.deps.settings.get();
              this.deps.settings.set(togglePin(st, inv.item));
              this.closeSheet();
            },
          }
        : a === 'drop' || a === 'trash'
          ? {
              label: S.actions[a],
              key: `act-${a}`,
              onHold: () => {
                this.deps.send({ type: a, slot });
                this.closeSheet();
              },
            }
          : {
              label: a === 'use' ? d.useLabel : S.actions[a],
              key: `act-${a}`,
              primary: true,
              onClick: () =>
                this.deps.send(
                  a === 'tame' ? { type: 'tame', op: 'begin', slot } : { type: a, slot },
                ),
            },
    );
    // The primary action sits last, on the thumb side.
    actions.sort((x, y) => Number(x.primary === true) - Number(y.primary === true));
    return {
      sig: JSON.stringify([d, pinned]),
      parts: {
        title: d.name,
        icon,
        desc: d.description,
        lines: [d.category, d.value, d.qty, ...d.lines],
        actions,
      },
    };
  }

  // ---- Bag ----

  private renderBag(): void {
    const { state, who } = this.deps.read();
    const v = bagView(state, who, { filter: this.bagFilter, sort: this.bagSort });
    put(
      this.body,
      header(S.tabs.bag, [
        {
          kind: 'select',
          label: S.bagFiltersLabel,
          key: 'bag-filter',
          value: this.bagFilter,
          options: (Object.keys(S.bagFilters) as BagFilterId[]).map((id) => ({
            value: id,
            label: S.bagFilters[id],
          })),
          onChange: (value) => {
            this.bagFilter = value as BagFilterId;
            this.render(true);
            this.body.querySelector<HTMLElement>('[data-key="bag-filter"]')?.focus();
          },
        },
        {
          kind: 'select',
          label: S.bagSortLabel,
          key: 'bag-sort',
          value: this.bagSort ?? '',
          options: [
            { value: '', label: S.bagSlotOrder },
            ...(Object.keys(S.bagSorts) as BagSortId[]).map((id) => ({
              value: id,
              label: S.bagSorts[id],
            })),
          ],
          onChange: (value) => {
            this.bagSort = (value || null) as BagSortId | null;
            this.render(true);
            this.body.querySelector<HTMLElement>('[data-key="bag-sort"]')?.focus();
          },
        },
      ]),
    );
    // Inside one of the player's rooms, the room comes first (POW-M6-07).
    this.roomPanel ??= new RoomPanel({
      read: () => this.deps.read(),
      send: (c) => this.deps.send(c),
      drawIcon: (c, id) => this.deps.drawIcon(c, id),
    });
    if (this.roomPanel.render()) this.body.appendChild(this.roomPanel.root);
    const quiver = this.quiverBox(state, who);
    if (quiver) this.body.appendChild(quiver);
    this.body.appendChild(
      el(
        'p',
        'pow-bag-count',
        `${fill(S.bagCount, { used: v.used, total: v.total })}. ${S.coin}: ${v.coin}`,
      ),
    );
    if (v.used === 0) {
      this.body.appendChild(emptyState(S.bagEmpty));
      return;
    }
    const grid = el('ul', 'pow-bag-grid');
    grid.setAttribute('aria-label', S.bagTitle);
    for (const s of v.slots) {
      const li = el('li', 'pow-bag-cell');
      if (s.item) {
        const open = this.detail?.kind === 'item' && this.detail.id === String(s.index);
        li.appendChild(
          gridCell({
            key: `slot-${s.index}`,
            label: s.label,
            icon: this.icon(s.icon, 'pow-icon pow-icon-big'),
            qty: s.qty,
            glyph: s.glyph,
            broken: s.broken,
            pressed: open,
            onOpen: () => this.openSheet('item', String(s.index), `slot-${s.index}`),
          }),
        );
      } else {
        li.classList.add('pow-empty');
        li.setAttribute('aria-hidden', 'true');
      }
      grid.appendChild(li);
    }
    this.body.appendChild(grid);
    if (v.slots.every((s) => !s.item)) this.body.appendChild(emptyState(S.bagNothingHere));
  }

  /** The quiver: arrows per tier and which tier the bow shoots (POW-M6-32). Null with no arrows and no bow. */
  private quiverBox(state: SimState, who: number): HTMLElement | null {
    const q = state.entities.comps.avatar[who]?.quiver;
    const bow = state.entities.comps.combatant[who]?.weapon === 'bow';
    if (!q && !bow) return null;
    const n = q?.n ?? [0, 0, 0];
    if (!bow && n[0] + n[1] + n[2] === 0) return null;
    const Q = S.quiver;
    const box = el('div', 'pow-quiver');
    box.dataset.key = 'quiver';
    put(box, el('h4', 'pow-h', Q.title));
    const use = q ? tierInUse(q) : -1;
    for (let t = 0; t < 3; t++)
      put(box, el('p', 'pow-hint', `${Q.tiers[t]}: ${n[t]}${use === t ? ' *' : ''}`));
    const pin = q?.pin ?? -1;
    const choices: [number, string][] = [
      [-1, Q.auto],
      [0, Q.tiers[0] as string],
      [1, Q.tiers[1] as string],
      [2, Q.tiers[2] as string],
    ];
    for (const [t, label] of choices) {
      const b = el('button', 'pow-button', label);
      b.type = 'button';
      b.dataset.key = `quiver-pin-${t}`;
      b.setAttribute('aria-pressed', String(pin === t));
      b.addEventListener('click', () => {
        this.deps.send({ type: 'quiverPin', tier: t });
        this.render(true);
      });
      put(box, b);
    }
    return box;
  }

  private roomPanel: RoomPanel | null = null;
  private bagFilter: BagFilterId = 'all';
  private bagSort: BagSortId | null = null;

  // ---- System ----

  private renderSystem(): void {
    const st = this.deps.settings;
    const sys = S.system;
    put(this.body, header(S.tabs.system));
    const box = el('div', 'pow-settings');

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
      sys.buttonScale,
      BUTTON_SCALE_RANGE,
      () => st.get().buttonScale,
      (v) => st.set({ buttonScale: v }),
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
    toggle(
      sys.handedness,
      () => st.get().handedness === 'left',
      (v) => st.set({ handedness: v ? 'left' : 'right' }),
    );
    toggle(
      sys.reducedMotion,
      () => st.get().reducedMotion,
      (v) => st.set({ reducedMotion: v }),
    );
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
      sys.tacticsAssist,
      () => st.get().tacticsAssist,
      (v) => st.set({ tacticsAssist: v }),
    );
    toggle(
      sys.haptics,
      () => st.get().haptics,
      (v) => st.set({ haptics: v }),
    );
    toggle(
      sys.guardToggle,
      () => st.get().guardToggle,
      (v) => st.set({ guardToggle: v }),
    );
    toggle(
      sys.mute,
      () => st.get().muted,
      (v) => st.set({ muted: v }),
    );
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
    this.body.appendChild(this.sec('sys-calendar', S.calendar.heading, undefined, calBox));
    // Each group folds, and the fold is remembered.
    this.body.appendChild(this.sec('sys-settings', sys.settings, undefined, box));
    this.body.appendChild(
      this.sec('sys-save', S.title.sealLabel, undefined, createSeal(this.deps.trust())),
    );
    this.body.appendChild(
      this.sec(
        'sys-device',
        S.device.heading,
        undefined,
        createDeviceSection({ beforeUpdate: this.deps.beforeUpdate }),
      ),
    );
    this.body.appendChild(
      this.sec(
        'sys-backup',
        S.backup.heading,
        undefined,
        createBackupSection(this.root, this.deps.backup),
      ),
    );
    this.body.appendChild(this.sec('sys-help', S.help.heading, undefined, privacy));

    const out = el('div', 'pow-logout');
    const btn = el('button', 'pow-button pow-danger', sys.logOut);
    btn.type = 'button';
    btn.addEventListener('click', () => this.deps.onLogOut());
    put(out, btn, el('p', 'pow-hint', sys.logOutNote));
    const del = el('button', 'pow-button pow-danger', S.retire.button);
    del.type = 'button';
    del.dataset.key = 'delete-character';
    del.addEventListener('click', () => this.deps.onDeleteCharacter());
    put(out, del, el('p', 'pow-hint', S.retire.note));
    this.body.appendChild(this.sec('sys-account', sys.account, undefined, out));
  }
}
