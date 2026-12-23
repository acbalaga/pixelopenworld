/**
 * The Map tab (POW-M4-06). A canvas that shows the picture from `MapImage`, with pan (drag or
 * arrow keys), pinch zoom (two fingers, the wheel, the buttons or + and -), marks for the avatar,
 * landmarks, Waystones, rumors and notes, and under it a list of what is marked in clear text.
 * Names are never drawn on the canvas: they are in the list, which reads at any text scale.
 *
 * The pane lives as long as the Menu does. It is mounted when the tab shows and `update` redraws
 * it only when something it shows changed, so panning is never interrupted by a refresh.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { MAP_MARK, MAP_PAPER } from '../../content/world/mapStyle';
import { PALETTE } from '../../content/sprites/palette';
import { fill } from '../../content/strings/skills';
import type { MapImage } from '../../render/mapImage';
import type { Command } from '../../sim/kernel/commands';
import { cleanNoteText } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import type { Fog } from '../../sim/world/fog';
import {
  highlightOf,
  mapView,
  type Highlight,
  type MapContext,
  type MapView,
  type PlaceView,
} from '../menu/mapModel';
import { MINE_STRINGS } from '../../content/strings/mines';
import { mapMask, type MineSheet } from '../menu/mineSheet';
import { el, put } from './parts/dom';
import { emptyState } from './parts/emptyState';
import { header } from './parts/header';

export interface MapPaneDeps {
  ctx: MapContext;
  image: MapImage;
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  /** Reads the cells of chunks the picture lacks (from the chunk cache). Resolves when they are in. */
  fill: (chunks: { cx: number; cy: number }[]) => Promise<void>;
  /** Travels to an attuned Waystone: the game closes the Menu, loads the ground and sends the command. */
  /** A trip to an attuned stone; `region` names another region's stone (POW-M8-10 part A). */
  travel: (stone: string, region?: string) => void;
}

const CELL_TILES = MAP_BALANCE.cellTiles;
const MIN_SCALE = 1;
const MAX_SCALE = 10;
/** How long a tapped place stays outlined, in ms. A second tap clears it sooner. */
const HIGHLIGHT_MS = 6000;

const color = (i: number): string => PALETTE[i] as string;

/** The tiles a mine sheet covers. */
function bounds(s: MineSheet): { x0: number; y0: number; x1: number; y1: number } {
  return {
    x0: Math.min(...s.rooms.map((r) => r.x0)),
    y0: Math.min(...s.rooms.map((r) => r.y0)),
    x1: Math.max(...s.rooms.map((r) => r.x1)),
    y1: Math.max(...s.rooms.map((r) => r.y1)),
  };
}
const middle = (s: MineSheet): { x: number; y: number } => {
  const b = bounds(s);
  return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
};

export class MapPane {
  readonly root: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly bitmap: HTMLCanvasElement;
  private readonly status: HTMLElement;
  private readonly stones: HTMLElement;
  private readonly places: HTMLElement;
  private readonly sheet: HTMLElement;
  private readonly asked: HTMLElement;
  private highlight: Highlight | null = null;
  private highlightTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly notes: HTMLElement;
  private readonly input: HTMLInputElement;
  private readonly add: HTMLButtonElement;
  private view: MapView | null = null;
  /** Screen px per map cell, and where cell (0, 0) sits on the canvas, in css px. */
  private scale = 3;
  private ox = 0;
  private oy = 0;
  private placed = false;
  /** The sheet on show: a mine level, or empty for the region. */
  private page = '';
  private bitmapSig = '';
  private listSig = '';
  private filling = false;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private pinch = 0;

  constructor(private readonly deps: MapPaneDeps) {
    this.root = el('div', 'pow-map');
    this.canvas = el('canvas', 'pow-map-canvas');
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute('role', 'img');
    this.bitmap = document.createElement('canvas');
    this.bitmap.width = deps.image.cw;
    this.bitmap.height = deps.image.ch;
    this.status = el('p', 'pow-map-status');
    this.status.setAttribute('aria-live', 'polite');

    const bar = el('div', 'pow-map-bar');
    const btn = (label: string, key: string, on: () => void): HTMLButtonElement => {
      const b = el('button', 'pow-button pow-map-btn', label);
      b.type = 'button';
      b.dataset.key = key;
      b.addEventListener('click', on);
      return b;
    };
    put(
      bar,
      btn('+', 'map-in', () => this.zoom(1.5)),
      btn('-', 'map-out', () => this.zoom(1 / 1.5)),
      btn(S.center, 'map-center', () => this.centerOn(this.view?.player ?? null, true)),
    );
    bar.children[0]?.setAttribute('aria-label', S.zoomIn);
    bar.children[1]?.setAttribute('aria-label', S.zoomOut);

    this.stones = el('div', 'pow-map-stones');
    this.places = el('div', 'pow-map-places');
    this.sheet = el('div', 'pow-map-sheet');
    this.sheet.setAttribute('aria-live', 'polite');
    this.asked = el('div', 'pow-map-asked');
    this.notes = el('div', 'pow-map-notes');
    const form = el('form', 'pow-map-form');
    this.input = el('input', 'pow-map-input');
    this.input.type = 'text';
    this.input.maxLength = MAP_BALANCE.notes.maxLength;
    this.input.placeholder = S.notePlaceholder;
    this.input.setAttribute('aria-label', S.noteLabel);
    this.input.autocomplete = 'off';
    this.add = el('button', 'pow-button', S.noteAdd);
    this.add.type = 'submit';
    this.add.dataset.key = 'map-note-add';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addNote();
    });
    put(form, this.input, this.add);
    // Keys typed in the field never reach the game or the map's own shortcuts.
    this.input.addEventListener('keydown', (e) => e.stopPropagation());

    put(
      this.root,
      header(S.title),
      this.status,
      this.canvas,
      this.sheet,
      bar,
      this.asked,
      this.stones,
      this.places,
      form,
      this.notes,
    );
    this.wire();
  }

  // ---- Input ----

  private wire(): void {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      c.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.pinch = this.spread();
    });
    c.addEventListener('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (this.pointers.size === 1) {
        this.ox += dx;
        this.oy += dy;
      } else if (this.pointers.size === 2) {
        const now = this.spread();
        const mid = this.midpoint();
        if (this.pinch > 0 && now > 0) this.zoomAt(now / this.pinch, mid.x, mid.y);
        this.pinch = now;
        this.ox += dx / 2;
        this.oy += dy / 2;
      }
      this.clamp();
      this.draw();
    });
    const up = (e: PointerEvent): void => {
      this.pointers.delete(e.pointerId);
      this.pinch = this.spread();
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const r = c.getBoundingClientRect();
        this.zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top);
        this.draw();
      },
      { passive: false },
    );
    c.addEventListener('keydown', (e) => {
      const step = 32;
      const move: Record<string, [number, number]> = {
        ArrowLeft: [step, 0],
        ArrowRight: [-step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      const m = move[e.key];
      if (m) {
        this.ox += m[0];
        this.oy += m[1];
        this.clamp();
        this.draw();
      } else if (e.key === '+' || e.key === '=') this.zoom(1.5);
      else if (e.key === '-' || e.key === '_') this.zoom(1 / 1.5);
      else return;
      e.preventDefault();
    });
  }

  private spread(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private midpoint(): { x: number; y: number } {
    const [a, b] = [...this.pointers.values()];
    const r = this.canvas.getBoundingClientRect();
    return a && b ? { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top } : { x: 0, y: 0 };
  }

  // ---- View ----

  private size(): { w: number; h: number } {
    const r = this.canvas.getBoundingClientRect();
    return { w: Math.max(1, Math.round(r.width)), h: Math.max(1, Math.round(r.height)) };
  }

  /** Zooms about the middle of the canvas. */
  private zoom(f: number): void {
    const { w, h } = this.size();
    this.zoomAt(f, w / 2, h / 2);
    this.draw();
  }

  /** Zooms about a canvas point, keeping the ground under it where it is. */
  private zoomAt(f: number, x: number, y: number): void {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, this.scale * f));
    const k = next / this.scale;
    this.ox = x - (x - this.ox) * k;
    this.oy = y - (y - this.oy) * k;
    this.scale = next;
    this.clamp();
  }

  /** Keeps some of the map on screen. */
  private clamp(): void {
    const { w, h } = this.size();
    const mw = this.deps.image.cw * this.scale;
    const mh = this.deps.image.ch * this.scale;
    const keep = 24;
    this.ox = Math.min(w - keep, Math.max(keep - mw, this.ox));
    this.oy = Math.min(h - keep, Math.max(keep - mh, this.oy));
  }

  /** Puts a tile at the middle of the canvas. */
  private centerOn(t: { x: number; y: number } | null, redraw: boolean): void {
    if (!t) return;
    const { w, h } = this.size();
    this.ox = w / 2 - (t.x / CELL_TILES) * this.scale;
    this.oy = h / 2 - (t.y / CELL_TILES) * this.scale;
    this.clamp();
    if (redraw) this.draw();
  }

  private toScreen(tx: number, ty: number): { x: number; y: number } {
    return {
      x: this.ox + (tx / CELL_TILES) * this.scale,
      y: this.oy + (ty / CELL_TILES) * this.scale,
    };
  }

  // ---- Drawing ----

  /** Called when the tab shows and on the Menu's refresh. Redraws only if something changed. */
  update(): void {
    const { state, who } = this.deps.read();
    const v = mapView(state, who, this.deps.ctx);
    this.view = v;
    const fog = state.map.fog[v.region] ?? {};
    const missing = this.deps.image.missing(fog);
    if (missing.length > 0 && !this.filling) {
      this.filling = true;
      void this.deps
        .fill(missing)
        .catch(() => {})
        .finally(() => {
          this.filling = false;
          this.bitmapSig = '';
          if (this.root.isConnected) this.update();
        });
    }
    const page = v.sheet ? `${v.sheet.mine}.${v.sheet.level}` : '';
    const sig = `${page}|${v.revealed}|${missing.length}`;
    const dirty = sig !== this.bitmapSig;
    if (dirty) this.paintBitmap(fog, sig, v);
    // A ladder or a lift turns to another sheet: the view starts over on it.
    if (!this.placed || page !== this.page) {
      this.placed = true;
      this.page = page;
      this.clearHighlight();
      this.fit(v.sheet);
      if (v.sheet) this.centerOn(middle(v.sheet), false);
      else this.centerOn(v.player, false);
    }
    this.fillText(v);
    this.draw();
  }

  /** Sizes the canvas buffer to the screen and picks a first zoom. */
  private fit(sheet: MineSheet | null): void {
    const { w, h } = this.size();
    if (sheet) {
      const b = bounds(sheet);
      const across = (b.x1 - b.x0) / CELL_TILES + 4;
      const down = (b.y1 - b.y0) / CELL_TILES + 4;
      this.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(w / across, h / down)));
      return;
    }
    this.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((w / 64) * 2) / 2));
  }

  private paintBitmap(fog: Fog, sig: string, v: MapView): void {
    const { image } = this.deps;
    const data = new Uint8ClampedArray(image.cw * image.ch * 4);
    image.paint(fog, 0, 0, image.cw, image.ch, data, mapMask(v.region, v.sheet));
    const ctx = this.bitmap.getContext('2d');
    if (!ctx) return;
    ctx.putImageData(new ImageData(data, image.cw, image.ch), 0, 0);
    this.bitmapSig = sig;
  }

  private draw(): void {
    const ctx = this.canvas.getContext('2d');
    const v = this.view;
    if (!ctx || !v) return;
    const { w, h } = this.size();
    const dpr = window.devicePixelRatio || 1;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // The ground not yet uncovered is dark paper. The picture sits on it.
    ctx.fillStyle = color(MAP_PAPER);
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(
      this.bitmap,
      this.ox,
      this.oy,
      this.deps.image.cw * this.scale,
      this.deps.image.ch * this.scale,
    );
    const { sheet } = v;
    const shown = (t: { x: number; y: number }): boolean =>
      !sheet || sheet.rooms.some((r) => t.x >= r.x0 && t.x < r.x1 && t.y >= r.y0 && t.y < r.y1);
    for (const run of sheet?.rails ?? []) this.rails(ctx, run);
    for (const n of v.notes) if (shown(n)) this.mark(ctx, 'note', n.x, n.y);
    for (const p of v.places) if (shown(p)) this.mark(ctx, p.kind, p.x, p.y);
    for (const m of v.marks) if (shown(m)) this.mark(ctx, 'request', m.x, m.y);
    for (const way of sheet?.ways ?? []) this.mark(ctx, way.kind, way.x, way.y);
    if (this.highlight) this.outline(ctx, this.highlight);
    if (v.player) this.mark(ctx, 'player', v.player.x, v.player.y);
    this.canvas.setAttribute(
      'aria-label',
      sheet
        ? fill(MINE_STRINGS.canvasLabel, { level: sheet.label })
        : fill(S.canvasLabel, { region: v.regionName }),
    );
  }

  /** Cart track on a mine's sheet: a line crossed by sleepers. */
  private rails(ctx: CanvasRenderingContext2D, run: readonly { x: number; y: number }[]): void {
    const tie = Math.max(2, this.scale * 0.6);
    ctx.strokeStyle = color(MAP_MARK.ink);
    ctx.lineWidth = Math.max(1, this.scale * 0.2);
    ctx.beginPath();
    run.forEach((t, i) => {
      const p = this.toScreen(t.x + 0.5, t.y + 0.5);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    run.forEach((t, i) => {
      const q = run[i + 1] ?? run[i - 1];
      if (!q || i % 2 === 1) return;
      const p = this.toScreen(t.x + 0.5, t.y + 0.5);
      const across = q.y === t.y;
      ctx.moveTo(p.x - (across ? 0 : tie), p.y - (across ? tie : 0));
      ctx.lineTo(p.x + (across ? 0 : tie), p.y + (across ? tie : 0));
    });
    ctx.stroke();
  }

  /** Draws one mark. Each kind has its own shape, so none depends on color alone. */
  private mark(
    ctx: CanvasRenderingContext2D,
    kind: PlaceView['kind'] | 'player' | 'note' | 'request' | 'ladder' | 'lift',
    tx: number,
    ty: number,
  ): void {
    const { x, y } = this.toScreen(tx, ty);
    const r = Math.max(4, Math.round(this.scale * 1.4));
    const ink = color(MAP_MARK.ink);
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink;
    if (kind === 'ladder' || kind === 'lift') {
      // A ladder is two rails and rungs. A lift is a cage: a box with a bar across it.
      const box = kind === 'lift';
      ctx.fillStyle = color(box ? MAP_MARK.landmark : MAP_PAPER);
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.strokeRect(x - r, y - r, r * 2, r * 2);
      ctx.beginPath();
      for (const k of box ? [0] : [-0.5, 0, 0.5]) {
        ctx.moveTo(x - r, y + k * r);
        ctx.lineTo(x + r, y + k * r);
      }
      ctx.stroke();
      return;
    }
    ctx.beginPath();
    if (kind === 'player') {
      ctx.fillStyle = color(MAP_MARK.player);
      ctx.moveTo(x, y - r - 1);
      ctx.lineTo(x + r, y + r);
      ctx.lineTo(x, y + r / 2);
      ctx.lineTo(x - r, y + r);
    } else if (kind === 'landmark') {
      ctx.fillStyle = color(MAP_MARK.landmark);
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y + r);
      ctx.lineTo(x - r, y + r);
    } else if (kind === 'waystone') {
      ctx.fillStyle = color(MAP_MARK.waystone);
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
    } else if (kind === 'request') {
      // A pennant on a pole: a request names this place. Its own shape, never color alone.
      ctx.fillStyle = color(MAP_MARK.request);
      ctx.moveTo(x, y - r * 2);
      ctx.lineTo(x + r, y - r * 1.5);
      ctx.lineTo(x, y - r);
      ctx.lineTo(x, y + r / 2);
      ctx.lineTo(x - 1, y + r / 2);
      ctx.lineTo(x - 1, y - r * 2);
    } else if (kind === 'note') {
      ctx.fillStyle = color(MAP_MARK.note);
      ctx.rect(x - r / 2, y - r, r, r);
    } else {
      // A rumor is a dashed ring with a question mark: it says where someone thinks the place is.
      ctx.fillStyle = color(MAP_MARK.rumor);
      ctx.setLineDash([2, 2]);
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color(3);
      ctx.font = `bold ${Math.round(r * 1.5)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', x, y + 1);
      return;
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (kind === 'note') {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + r / 2);
      ctx.stroke();
    }
  }

  /** A dashed outline round a tapped place. It is the place's own tiles, nothing more. */
  private outline(ctx: CanvasRenderingContext2D, h: Highlight): void {
    const a = this.toScreen(h.x0, h.y0);
    const b = this.toScreen(h.x1, h.y1);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color(MAP_MARK.request);
    ctx.setLineDash([5, 3]);
    ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
  }

  /** Taps a place label: centers on it and outlines it for a few seconds. A second tap clears it. */
  private tapPlace(p: PlaceView): void {
    const v = this.view;
    if (!v) return;
    if (this.highlight?.key === p.key) {
      this.clearHighlight();
      return;
    }
    const h = highlightOf(v, this.deps.ctx, p.key);
    if (!h) {
      this.centerOn(p, true);
      return;
    }
    this.highlight = h;
    if (this.highlightTimer) clearTimeout(this.highlightTimer);
    this.highlightTimer = setTimeout(() => this.clearHighlight(), HIGHLIGHT_MS);
    this.centerOn(p, false);
    this.fillSheet();
    this.draw();
  }

  private clearHighlight(): void {
    this.highlight = null;
    if (this.highlightTimer) clearTimeout(this.highlightTimer);
    this.highlightTimer = null;
    this.fillSheet();
    if (this.root.isConnected) this.draw();
  }

  /** The line under the map for the tapped place, with the requests under way there. */
  private fillSheet(): void {
    this.sheet.textContent = '';
    const h = this.highlight;
    if (!h) return;
    put(this.sheet, el('p', 'pow-map-highlight', fill(S.highlight, { place: h.name })));
    if (h.requests.length > 0)
      put(
        this.sheet,
        el('p', 'pow-part-hint', fill(S.highlightFor, { titles: h.requests.join(', ') })),
      );
  }

  // ---- Text ----

  private fillText(v: MapView): void {
    this.status.textContent = v.sheet
      ? v.sheet.label
      : fill(S.regionLine, { region: v.regionName, pct: v.percent }) +
        (v.tides ? ` ${v.tides}` : '');
    const sig = JSON.stringify([
      v.sheet?.label,
      v.sheet?.ways,
      v.places,
      v.marks,
      v.stones,
      v.notes,
      v.player && 1,
    ]);
    if (sig === this.listSig) return;
    this.listSig = sig;

    this.asked.textContent = '';
    if (v.marks.length > 0) {
      put(this.asked, el('h4', 'pow-part-section-title', S.requestMarks));
      const ul = el('ul', 'pow-map-list');
      for (const m of v.marks) {
        const li = el('li', 'pow-map-note');
        li.dataset.key = `asked-${m.placeId}`;
        li.textContent = fill(S.requestMarkLine, { place: m.name, titles: m.requests.join(', ') });
        ul.appendChild(li);
      }
      put(this.asked, ul);
    }

    this.stones.textContent = '';
    put(this.stones, el('h4', 'pow-part-section-title', S.stones));
    if (v.stones.length === 0) put(this.stones, emptyState(S.stonesNone));
    else {
      const ul = el('ul', 'pow-map-list');
      for (const st of v.stones) {
        const li = el('li', 'pow-map-note');
        const info = el('div', 'pow-map-place pow-map-stone');
        put(
          info,
          el('span', 'pow-map-place-name', st.name),
          el(
            'span',
            'pow-map-place-tag',
            st.block ? S.blocked[st.block] : fill(S.attunedCost, { n: String(st.cost) }),
          ),
          ...(st.regionName ? [el('span', 'pow-map-place-tag', st.regionName)] : []),
        );
        const go = el('button', 'pow-button pow-map-travel', S.travel);
        go.type = 'button';
        go.dataset.key = st.region ? `travel-${st.region}-${st.id}` : `travel-${st.id}`;
        go.disabled = st.block !== null;
        go.setAttribute('aria-label', fill(S.travelTo, { name: st.name }));
        go.addEventListener('click', () => this.deps.travel(st.id, st.region));
        put(li, info, go);
        ul.appendChild(li);
      }
      put(this.stones, ul);
    }

    this.places.textContent = '';
    if (v.sheet) {
      // On a mine sheet the list is the level's ways, not the places above ground.
      put(this.places, el('h4', 'pow-part-section-title', MINE_STRINGS.ways));
      const ul = el('ul', 'pow-map-list');
      for (const way of v.sheet.ways) {
        const li = el('li');
        const b = el('button', 'pow-map-place');
        b.type = 'button';
        b.dataset.key = `way-${way.x}-${way.y}`;
        put(b, el('span', 'pow-map-place-name', way.text));
        b.addEventListener('click', () => this.centerOn(way, true));
        li.appendChild(b);
        ul.appendChild(li);
      }
      put(this.places, ul);
    } else put(this.places, el('h4', 'pow-part-section-title', S.places));
    if (v.sheet) {
      // Nothing more: the ways are listed above.
    } else if (v.places.length === 0) put(this.places, emptyState(S.placesNone));
    else {
      const ul = el('ul', 'pow-map-list');
      for (const p of v.places) {
        const li = el('li');
        const b = el('button', 'pow-map-place');
        b.type = 'button';
        b.dataset.key = `place-${p.key}`;
        put(
          b,
          el('span', 'pow-map-place-name', p.name),
          el('span', 'pow-map-place-tag', p.kind === 'rumor' ? S.heard : S.seen),
        );
        b.addEventListener('click', () => (p.placeId ? this.tapPlace(p) : this.centerOn(p, true)));
        li.appendChild(b);
        ul.appendChild(li);
      }
      put(this.places, ul);
      if (v.places.some((p) => p.kind === 'rumor'))
        put(this.places, el('p', 'pow-part-hint', S.heardHint));
    }

    this.notes.textContent = '';
    put(this.notes, el('h4', 'pow-part-section-title', S.notes));
    if (v.notes.length === 0) put(this.notes, emptyState(S.notesNone));
    else {
      const ul = el('ul', 'pow-map-list');
      for (const n of v.notes) {
        const li = el('li', 'pow-map-note');
        const go = el('button', 'pow-map-place');
        go.type = 'button';
        go.dataset.key = `note-${n.id}`;
        put(
          go,
          el('span', 'pow-map-place-name', n.text),
          el('span', 'pow-map-place-tag', fill(S.noteAt, { x: n.x, y: n.y })),
        );
        go.addEventListener('click', () => this.centerOn(n, true));
        const del = el('button', 'pow-button pow-map-del', 'x');
        del.type = 'button';
        del.dataset.key = `note-del-${n.id}`;
        del.setAttribute('aria-label', fill(S.noteRemove, { text: n.text }));
        del.addEventListener('click', () => this.deps.send({ type: 'noteRemove', id: n.id }));
        put(li, go, del);
        ul.appendChild(li);
      }
      put(this.notes, ul);
    }
  }

  private addNote(): void {
    const v = this.view;
    const text = cleanNoteText(this.input.value);
    if (!v?.player || text === null) return;
    if (v.notes.length >= MAP_BALANCE.notes.max) {
      this.status.textContent = S.noteFull;
      return;
    }
    this.deps.send({ type: 'noteAdd', x: v.player.x, y: v.player.y, text });
    this.input.value = '';
  }
}
