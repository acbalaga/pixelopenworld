import { ITEMS } from '../../content/items';
import { el, emptyState, iconButton, put, uiIcon } from './parts';
import { REQUEST_STRINGS as T } from '../../content/strings/requests';
import { fill } from '../../shared/text';
import {
  boardFullLine,
  boardHead,
  boardPosted,
  boardReady,
  jobItem,
  requestLog,
  type PostedView,
} from '../../sim/requestLog';
import type { Command } from '../../sim/kernel/commands';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';
import { RANKING_STRINGS as RK } from '../../content/strings/rankings';
import { factsOf } from '../../sim/rankings/system';
import { RankingsPanel } from './rankingsPanel';

/** What the board panel needs from the game. It reads words from `sim/requestLog` and sends commands. */
export interface BoardDeps {
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  /** Paints an item icon (12 x 12) into a canvas. */
  drawIcon?: (canvas: HTMLCanvasElement, iconId: string) => void;
  /** The percent of the region uncovered, for the rankings on the board's wall (M5-09). */
  mapPercent?: () => number;
  /** Called with true when the panel opens and false when it closes, so play can pause its keys. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * The request board (M3-11): a sheet of clear text listing what is posted, with a button to take
 * each, and the requests this board gave that are ready to hand in. It shows no place and no
 * direction. It redraws when the sim reports a request taken or finished.
 */
export class BoardSheet {
  private sheet: HTMLElement | null = null;
  private board = '';
  private sig = '';
  private showRankings = false;
  /** Which page the last drawing showed, or null before the first. */
  private shown: boolean | null = null;
  private rankings: RankingsPanel | null = null;
  private readonly onKey = (e: KeyboardEvent): void => {
    if (e.code !== 'Escape') return;
    e.stopPropagation();
    this.close();
  };

  constructor(
    private readonly root: HTMLElement,
    private readonly deps: BoardDeps,
  ) {}

  get isOpen(): boolean {
    return this.sheet !== null;
  }

  onEvent(e: SimEvent): void {
    if (e.type === 'boardOpened') this.open(e.board);
    else if (this.sheet && (e.type === 'requestStarted' || e.type === 'requestCompleted'))
      this.render(true);
  }

  /** Called each frame while open: redraws only when what it shows has changed. */
  update(): void {
    if (this.sheet) this.render(false);
  }

  open(board: string): void {
    this.close();
    this.board = board;
    this.showRankings = false;
    this.shown = null;
    const sheet = el('section', 'pow-panel pow-sheet pow-board');
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', T['request.board.title'] as string);
    this.root.appendChild(sheet);
    this.sheet = sheet;
    window.addEventListener('keydown', this.onKey, true);
    this.deps.onOpenChange?.(true);
    this.render(true);
  }

  close(): void {
    if (!this.sheet) return;
    window.removeEventListener('keydown', this.onKey, true);
    this.sheet.remove();
    this.sheet = null;
    this.deps.onOpenChange?.(false);
  }

  private signature(): string {
    const { state, who } = this.deps.read();
    return JSON.stringify([
      this.showRankings ? factsOf(state, who, this.deps.mapPercent?.() ?? 0) : null,
      this.showRankings,
      boardPosted(state, who, this.board),
      boardHead(state, who),
      boardReady(state, who, this.board),
      boardFullLine(state, who),
      requestLog(state, who).filter((r) => r.board === this.board),
    ]);
  }

  private render(force: boolean): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const sig = this.signature();
    if (!force && sig === this.sig) return;
    this.sig = sig;
    const { state, who } = this.deps.read();
    // The same page stays where it was scrolled, with the focus on the same button.
    const top = this.shown === this.showRankings ? sheet.scrollTop : 0;
    const at = (document.activeElement as HTMLElement | null)?.dataset.key;
    this.shown = this.showRankings;
    sheet.textContent = '';
    const bar = el('div', 'pow-board-top');
    put(
      bar,
      el('h2', 'pow-sheet-title', T[`${this.board}.name`] ?? T['request.board.title']),
      iconButton({
        icon: 'close',
        label: T['request.board.close'] as string,
        key: 'board-close',
        onClick: () => this.close(),
      }),
    );
    put(sheet, bar);

    // The board's wall also holds the rankings (M5-09): a tab pair, requests and rankings.
    const tabs = el('div', 'pow-board-tabs');
    for (const [key, label, on] of [
      ['requests', RK.back, !this.showRankings],
      ['rankings', RK.open, this.showRankings],
    ] as const) {
      const b = el('button', on ? 'pow-button pow-on' : 'pow-button', label);
      b.type = 'button';
      b.dataset.key = `board-tab-${key}`;
      b.setAttribute('aria-pressed', String(on));
      b.addEventListener('click', () => {
        this.showRankings = key === 'rankings';
        this.render(true);
      });
      tabs.appendChild(b);
    }
    sheet.appendChild(tabs);
    if (this.showRankings) {
      this.rankings ??= new RankingsPanel({
        read: () => this.deps.read(),
        mapPercent: () => this.deps.mapPercent?.() ?? 0,
      });
      this.rankings.render();
      sheet.appendChild(this.rankings.root);
      return;
    }

    put(sheet, el('p', 'pow-hint pow-board-head', boardHead(state, who)));
    this.mine(sheet, state, who);
    this.posted(sheet, state, who);
    sheet.scrollTop = top;
    const same = at ? sheet.querySelector<HTMLElement>(`[data-key="${CSS.escape(at)}"]`) : null;
    if (same) same.focus({ preventScroll: true });
    else if (force) sheet.querySelector('button')?.focus({ preventScroll: true });
  }

  /** The item a job asks for, or the quest mark when it is a hunt. */
  private picture(item: string): HTMLElement {
    const icon = ITEMS[item]?.icon;
    if (!icon) return uiIcon(item ? 'requests' : 'creatures');
    const c = el('canvas', 'pow-icon');
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    this.deps.drawIcon?.(c, icon);
    return c;
  }

  private button(label: string, key: string, on: () => void): HTMLButtonElement {
    const b = el('button', 'pow-button', label);
    b.type = 'button';
    b.dataset.key = key;
    b.addEventListener('click', on);
    return b;
  }

  /**
   * Jobs this board gave: the ones that can be handed in now get the button, the ones still short
   * show how much of it the bag holds instead (POW-M4-22A). Two or more go in with one tap.
   */
  private mine(sheet: HTMLElement, state: SimState, who: number): void {
    const ready = boardReady(state, who, this.board);
    const mine = requestLog(state, who).filter((r) => r.board === this.board && r.state !== 'done');
    if (mine.length === 0) return;
    put(sheet, el('h3', 'pow-h', T['request.board.yours']));
    if (ready.length > 1)
      put(
        sheet,
        this.button(
          fill(T['request.board.turnInAll'] as string, { n: ready.length }),
          'turnin-all',
          () => {
            for (const id of ready) this.deps.send({ type: 'turnInRequest', id });
          },
        ),
      );
    for (const r of mine) {
      const row = el('div', 'pow-board-mine pow-part-listrow');
      const main = put(el('div', 'pow-board-main'), el('strong', undefined, r.title));
      if (ready.includes(r.id)) {
        put(
          main,
          el('p', 'pow-hint', r.reward),
          this.button(T['request.board.turnIn'] as string, `turnin-${r.id}`, () =>
            this.deps.send({ type: 'turnInRequest', id: r.id }),
          ),
        );
      } else {
        const status = r.ways.map((w) => w.steps.find((st) => st.status)?.status).find(Boolean);
        row.dataset.waiting = r.id;
        put(main, el('p', 'pow-hint', status ?? r.ways[0]?.steps[0]?.text ?? ''));
      }
      put(row, this.picture(jobItem(state, who, r.id)), main);
      sheet.appendChild(row);
    }
  }

  /** What is posted today. A job the bag can already fill is taken and handed in with one tap. */
  private posted(sheet: HTMLElement, state: SimState, who: number): void {
    const posted: PostedView[] = boardPosted(state, who, this.board);
    put(sheet, el('h3', 'pow-h', T['request.board.new']));
    if (posted.length === 0) put(sheet, emptyState(T['request.board.empty'] as string));
    const full = boardFullLine(state, who);
    if (full && posted.length > 0) {
      const why = el('p', 'pow-hint', full);
      why.id = 'pow-board-full';
      put(sheet, why);
    }
    for (const p of posted) {
      const row = el('div', 'pow-board-row pow-part-listrow');
      row.dataset.request = p.id;
      const main = put(
        el('div', 'pow-board-main'),
        el('strong', undefined, p.title),
        el('p', 'pow-request-ask', p.ask),
      );
      for (const w of p.ways) {
        const way = el('ul', 'pow-request-way');
        way.setAttribute('aria-label', w.label);
        for (const st of w.steps) way.appendChild(el('li', 'pow-step', st.text));
        main.appendChild(way);
      }
      if (p.have) put(main, el('p', 'pow-board-have', p.have));
      put(main, el('p', 'pow-board-reward', p.reward));
      const take = this.button(
        T[p.ready ? 'request.board.takeDone' : 'request.board.take'] as string,
        `take-${p.id}`,
        () => {
          this.deps.send({ type: 'takeRequest', board: this.board, id: p.id });
          if (p.ready) this.deps.send({ type: 'turnInRequest', id: p.id });
        },
      );
      take.disabled = full !== '';
      if (full) take.setAttribute('aria-describedby', 'pow-board-full');
      put(row, this.picture(p.item), put(main, take));
      sheet.appendChild(row);
    }
  }
}
