/**
 * The Map tab (POW-M4-06). A canvas that shows the picture from `MapImage`, with pan (drag or
 * arrow keys), pinch zoom (two fingers, the wheel, the buttons or + and -), marks for the avatar,
 * landmarks, Waystones, rumors and notes, and their names wherever one fits (POW-M8-29). A tap on a
 * mark opens its card: what it is, how far off, the requests that name it, Travel, and pointing the
 * small map at it. A tap on open ground picks that spot for a tag. Buttons switch kinds of mark on
 * and off. Under it all, everything marked is listed in clear text, nearest first, which reads at
 * any text scale.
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
  type StoneView,
} from '../menu/mapModel';
import { MINE_STRINGS } from '../../content/strings/mines';
import { mapMask, type MineSheet } from '../menu/mineSheet';
import type { Goal } from '../menu/questMarks';
import { el, put } from './parts/dom';
import { emptyState } from './parts/emptyState';
import { NOTE_TAGS, type TagGlyph } from '../../content/world/mapTags';
import type { SettingsStore } from '../../platform/settings';
import {
  TAG_KINDS,
  awayTo,
  placeNames,
  readTrack,
  tagAt,
  tagShown,
  tagsOf,
  trackText,
  type MapTag,
  type TagKind,
} from '../menu/mapTags';
import { button } from './menuHost';
import { setView } from './views';

export interface MapPaneDeps {
  ctx: MapContext;
  image: MapImage;
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  settings: SettingsStore;
  /** Reads the cells of chunks the picture lacks (from the chunk cache). Resolves when they are in. */
  fill: (chunks: { cx: number; cy: number }[]) => Promise<void>;
  /** Travels to an attuned Waystone: the game closes the Menu, loads the ground and sends the command. */
  /** A trip to an attuned stone; `region` names another region's stone (POW-M8-10 part A). */
  travel: (stone: string, region?: string) => void;
}

const CELL_TILES = MAP_BALANCE.cellTiles;
const MIN_SCALE = 1;
const MAX_SCALE = 10;
/** A press that moves less than this many px and lets go is a tap, not a drag. */
const TAP_PX = 8;
/** The size of a name drawn on the picture, in css px, before the player's text scale. */
const NAME_PX = 12;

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
  private readonly kinds: HTMLElement;
  private readonly card: HTMLElement;
  private readonly stones: HTMLElement;
  private readonly places: HTMLElement;
  private readonly asked: HTMLElement;
  private readonly notes: HTMLElement;
  private readonly tagTitle: HTMLElement;
  /** Everything marked, nearest first. */
  private tags: MapTag[] = [];
  /** What the card is about: a mark, by key, or a spot, in tiles, with a name if it has one. */
  private picked: { key: string } | { x: number; y: number; name?: string } | null = null;
  private pickedPlace: Highlight | null = null;
  private pressed: { x: number; y: number; moved: boolean } | null = null;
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
  /** The cells uncovered so far, edge to edge. */
  private known = { x0: 0, y0: 0, x1: 1, y1: 1 };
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

    put(
      bar,
      btn(S.whole, 'map-whole', () => this.showWhole()),
    );

    this.kinds = el('div', 'pow-map-kinds');
    this.card = el('div', 'pow-map-card');
    this.card.setAttribute('aria-live', 'polite');
    this.stones = el('div', 'pow-map-stones');
    this.places = el('div', 'pow-map-places');
    this.asked = el('div', 'pow-map-asked');
    this.notes = el('div', 'pow-map-notes');
    // Tagging: one tap for a ready-made tag, or words of the player's own.
    this.tagTitle = el('h4', 'pow-part-section-title', S.tagHere);
    const ready = el('div', 'pow-chipbar pow-map-tags');
    ready.setAttribute('role', 'group');
    ready.setAttribute('aria-label', S.noteLabel);
    for (const n of NOTE_TAGS) {
      const b = button('', `map-tag-${n.id}`, () => this.addNote(S.tags[n.id]), 'pow-chipbtn');
      put(b, glyphIcon(n.glyph), el('span', '', S.tags[n.id]));
      ready.appendChild(b);
    }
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
      if (this.addNote(this.input.value)) this.input.value = '';
    });
    put(form, this.input, this.add);
    // Keys typed in the field never reach the game or the map's own shortcuts.
    this.input.addEventListener('keydown', (e) => e.stopPropagation());

    put(
      this.root,
      this.status,
      this.kinds,
      this.canvas,
      this.card,
      bar,
      put(el('section', 'pow-map-tagging'), this.tagTitle, ready, form),
      this.asked,
      this.notes,
      this.stones,
      this.places,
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
      // A second finger makes it a pinch: neither finger's lift is then a tap.
      this.pressed = this.pointers.size === 1 ? { x: e.clientX, y: e.clientY, moved: false } : null;
    });
    c.addEventListener('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      const at = this.pressed;
      if (at && !at.moved) {
        if (Math.hypot(e.clientX - at.x, e.clientY - at.y) < TAP_PX) return;
        at.moved = true;
      }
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
    c.addEventListener('pointerup', (e) => {
      const tap = this.pressed && !this.pressed.moved;
      up(e);
      this.pressed = null;
      if (!tap) return;
      const r = c.getBoundingClientRect();
      this.tapAt(e.clientX - r.left, e.clientY - r.top);
    });
    c.addEventListener('pointercancel', (e) => {
      this.pressed = null;
      up(e);
    });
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

  /** The whole region (or the whole mine level) on the canvas at once. */
  private showWhole(): void {
    const v = this.view;
    if (!v) return;
    if (v.sheet) {
      this.fit(v.sheet);
      this.centerOn(middle(v.sheet), true);
      return;
    }
    // All the ground uncovered so far, with room round it for names. The rest is blank paper.
    const { w, h } = this.size();
    const b = this.known;
    const bw = b.x1 - b.x0 + 16;
    const bh = b.y1 - b.y0 + 16;
    this.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(w / bw, h / bh)));
    this.ox = w / 2 - ((b.x0 + b.x1) / 2) * this.scale;
    this.oy = h / 2 - ((b.y0 + b.y1) / 2) * this.scale;
    this.clamp();
    this.draw();
  }

  // ---- Tapping ----

  private readonly inSheet = (t: { x: number; y: number }): boolean => {
    const sheet = this.view?.sheet;
    return (
      !sheet || sheet.rooms.some((r) => t.x >= r.x0 && t.x < r.x1 && t.y >= r.y0 && t.y < r.y1)
    );
  };

  /** The kinds of mark switched off. */
  private off(): ReadonlySet<string> {
    return new Set((this.deps.settings.get().menuViews['mapOff'] ?? '').split(','));
  }

  /** The tags on the picture now, with where each one is on it. */
  private drawn(): { tag: MapTag; x: number; y: number }[] {
    const off = this.off();
    return this.tags
      .filter((t) => tagShown(t, off) && this.inSheet(t))
      .map((tag) => ({ tag, ...this.toScreen(tag.x + 0.5, tag.y + 0.5) }));
  }

  private tapAt(x: number, y: number): void {
    const hit = tagAt(this.drawn(), x, y);
    if (hit) this.pick({ key: hit.tag.key });
    // On a mine's sheet only the marks are there to tap: a tag is left where one stands.
    else if (this.view?.sheet) this.pick(null);
    else {
      const tx = Math.floor(((x - this.ox) / this.scale) * CELL_TILES);
      const ty = Math.floor(((y - this.oy) / this.scale) * CELL_TILES);
      const { cw, ch } = this.deps.image;
      const inside = tx >= 0 && ty >= 0 && tx < cw * CELL_TILES && ty < ch * CELL_TILES;
      this.pick(inside ? { x: tx, y: ty } : null);
    }
  }

  /** Opens the card for a mark or a spot. The same mark again shuts it. */
  private pick(p: MapPane['picked'], center = false): void {
    const same =
      p && this.picked && 'key' in p && 'key' in this.picked && p.key === this.picked.key;
    this.picked = same ? null : p;
    this.pickedPlace =
      this.picked && 'key' in this.picked && this.view
        ? highlightOf(this.view, this.deps.ctx, this.picked.key)
        : null;
    const t = this.pickedTag();
    if (center && t) this.centerOn(t, false);
    this.fillCard();
    this.draw();
  }

  /** Centers on a place and opens its card: its mark if it has one, or the bare spot by name. */
  showPlace(g: Goal): void {
    this.update();
    const t = this.tags.find((x) => x.key.endsWith(`.${g.placeId}`) && x.kind !== 'stone');
    this.picked = null;
    if (t) this.pick({ key: t.key }, true);
    else {
      this.centerOn(g, false);
      this.pick({ x: g.x, y: g.y, name: g.name });
    }
  }

  private pickedTag(): MapTag | null {
    const p = this.picked;
    return p && 'key' in p ? (this.tags.find((t) => t.key === p.key) ?? null) : null;
  }

  /** The card under the picture: the picked mark or spot, and what can be done there. */
  private fillCard(): void {
    const v = this.view;
    this.card.textContent = '';
    const p = this.picked;
    const spot = p && !('key' in p) ? p : null;
    this.tagTitle.textContent = spot ? S.tagSpot : S.tagHere;
    const tag = this.pickedTag();
    const track = readTrack(this.deps.settings.get().menuViews['mapTrack']);
    if (!v || (!tag && !spot)) {
      if (p && !spot) this.picked = null;
      put(
        this.card,
        el(
          'p',
          'pow-hint',
          track && track.region === v?.region ? fill(S.tracking, { name: track.name }) : S.tapHint,
        ),
      );
      if (track)
        put(
          this.card,
          button(S.untrack, 'map-untrack', () => this.point(null)),
        );
      return;
    }
    const at = tag ?? spot!;
    const name = tag?.name ?? spot?.name ?? S.spot;
    const box = el('section', 'pow-map-picked');
    const close = button('x', 'map-card-close', () => this.pick(null), 'pow-button pow-map-del');
    close.setAttribute('aria-label', S.close);
    put(
      box,
      put(
        el('div', 'pow-map-picked-head'),
        put(
          el('div', 'pow-map-picked-text'),
          el('h4', 'pow-map-highlight', name),
          spot?.name ? null : el('p', 'pow-hint', S.kindOne[tag?.kind ?? 'spot']),
          el('p', 'pow-hint', awayTo(v.player, at).text),
        ),
        close,
      ),
    );
    if (tag && tag.requests.length > 0)
      put(box, el('p', '', fill(S.highlightFor, { titles: tag.requests.join(', ') })));
    const row = el('div', 'pow-card-actions');
    const here = track?.region === v.region && track.x === at.x && track.y === at.y;
    put(
      row,
      here
        ? button(S.untrack, 'map-untrack', () => this.point(null))
        : button(S.track, 'map-track', () =>
            this.point(trackText({ region: v.region, x: at.x, y: at.y, name })),
          ),
    );
    if (tag?.stone) put(row, this.travelButton(tag.stone, 'card-'));
    if (tag?.note !== null && tag?.note !== undefined) {
      const id = tag.note;
      const del = button(S.noteRemoveOne, `card-del-${id}`, () => {
        this.deps.send({ type: 'noteRemove', id });
        this.pick(null);
      });
      put(row, del);
    }
    put(box, row);
    if (tag?.stone?.block) put(box, el('p', 'pow-hint', S.blocked[tag.stone.block]));
    put(this.card, box);
  }

  /** Points the small map at a place, or stops. */
  private point(track: string | null): void {
    setView(this.deps.settings, 'mapTrack', track ?? '');
    this.fillCard();
    this.draw();
  }

  private travelButton(st: StoneView, pre = ''): HTMLButtonElement {
    const go = button(
      st.block ? S.travel : fill(S.travelCost, { n: st.cost }),
      `${pre}travel-${st.region ? `${st.region}-` : ''}${st.id}`,
      () => this.deps.travel(st.id, st.region),
      st.block ? 'pow-button pow-map-travel' : 'pow-button pow-primary pow-map-travel',
    );
    go.disabled = st.block !== null;
    go.setAttribute('aria-label', fill(S.travelTo, { name: st.name }));
    return go;
  }

  // ---- Drawing ----

  /** Called when the tab shows and on the Menu's refresh. Redraws only if something changed. */
  update(): void {
    const { state, who } = this.deps.read();
    const v = mapView(state, who, this.deps.ctx);
    this.view = v;
    this.tags = tagsOf(v);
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
      this.picked = null;
      this.pickedPlace = null;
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
    const k = { x0: image.cw, y0: image.ch, x1: 0, y1: 0 };
    for (let y = 0; y < image.ch; y++)
      for (let x = 0; x < image.cw; x++) {
        if (data[(y * image.cw + x) * 4 + 3] === 0) continue;
        k.x0 = Math.min(k.x0, x);
        k.y0 = Math.min(k.y0, y);
        k.x1 = Math.max(k.x1, x + 1);
        k.y1 = Math.max(k.y1, y + 1);
      }
    this.known = k.x1 > k.x0 ? k : { x0: 0, y0: 0, x1: image.cw, y1: image.ch };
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
    for (const run of sheet?.rails ?? []) this.rails(ctx, run);
    const drawn = this.drawn();
    // The nearest are drawn last, over the rest.
    for (const { tag } of [...drawn].reverse()) this.tagMark(ctx, tag);
    for (const way of sheet?.ways ?? []) this.mark(ctx, way.kind, way.x, way.y);
    const track = readTrack(this.deps.settings.get().menuViews['mapTrack']);
    if (track && track.region === v.region && this.inSheet(track))
      this.ring(ctx, track.x + 0.5, track.y + 0.5);
    if (this.pickedPlace) this.outline(ctx, this.pickedPlace);
    const p = this.picked;
    const at = p && 'key' in p ? this.pickedTag() : p;
    if (at) this.crosshair(ctx, at.x + 0.5, at.y + 0.5);
    this.names(ctx, drawn, w, h);
    if (v.player) this.mark(ctx, 'player', v.player.x, v.player.y);
    this.canvas.setAttribute(
      'aria-label',
      sheet
        ? fill(MINE_STRINGS.canvasLabel, { level: sheet.label })
        : fill(S.canvasLabel, { region: v.regionName }),
    );
  }

  /** A tag's mark, with a pennant beside it when a request under way names the place. */
  private tagMark(ctx: CanvasRenderingContext2D, t: MapTag): void {
    const x = t.x + 0.5;
    const y = t.y + 0.5;
    if (t.glyph) this.glyph(ctx, t.glyph, x, y);
    else if (t.kind === 'stone') this.mark(ctx, 'waystone', x, y);
    else if (t.kind === 'note' || t.kind === 'rumor' || t.kind === 'town')
      this.mark(ctx, t.kind, x, y);
    else if (t.kind === 'place') this.mark(ctx, 'landmark', x, y);
    if (t.requests.length > 0) this.mark(ctx, 'request', x, y);
  }

  private markSize(): number {
    return Math.max(4, Math.min(9, Math.round(this.scale * 1.4)));
  }

  /** A ready-made tag: its little picture on a paper square. */
  private glyph(ctx: CanvasRenderingContext2D, g: TagGlyph, tx: number, ty: number): void {
    const { x, y } = this.toScreen(tx, ty);
    const k = 2;
    const s = g.length * k;
    const left = Math.round(x - s / 2);
    const top = Math.round(y - s / 2);
    ctx.fillStyle = color(MAP_MARK.name);
    ctx.fillRect(left - 3, top - 3, s + 6, s + 6);
    ctx.strokeStyle = color(MAP_MARK.ink);
    ctx.lineWidth = 1;
    ctx.strokeRect(left - 2.5, top - 2.5, s + 5, s + 5);
    ctx.fillStyle = color(MAP_MARK.ink);
    g.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] === '#') ctx.fillRect(left + i * k, top + j * k, k, k);
    });
  }

  /** The place the small map points to: a ring round its mark. */
  private ring(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
    const { x, y } = this.toScreen(tx, ty);
    ctx.lineWidth = 2;
    ctx.strokeStyle = color(MAP_MARK.request);
    ctx.beginPath();
    ctx.arc(x, y, this.markSize() + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  /** Four ticks round the picked mark or spot, so it is clear what the card is about. */
  private crosshair(ctx: CanvasRenderingContext2D, tx: number, ty: number): void {
    const { x, y } = this.toScreen(tx, ty);
    const r = this.markSize() + 3;
    for (const [style, width] of [
      [color(MAP_MARK.ink), 4],
      [color(MAP_MARK.name), 2],
    ] as const) {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const) {
        ctx.moveTo(x + dx * r, y + dy * r);
        ctx.lineTo(x + dx * (r + 6), y + dy * (r + 6));
      }
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }

  /** The names that fit, in dark ink with a paper edge so they read on any ground. */
  private names(
    ctx: CanvasRenderingContext2D,
    drawn: readonly { tag: MapTag; x: number; y: number }[],
    w: number,
    h: number,
  ): void {
    const px = Math.round(NAME_PX * this.deps.settings.get().textScale);
    ctx.font = `600 ${px}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    const seen = drawn.filter((d) => d.x >= 0 && d.y >= 0 && d.x <= w && d.y <= h);
    for (const n of placeNames(seen, {
      w,
      h,
      r: this.markSize() + 1,
      line: px + 4,
      measure: (s) => ctx.measureText(s).width,
    })) {
      const x = n.box.x + n.box.w / 2;
      const y = n.box.y + n.box.h / 2;
      ctx.strokeStyle = color(MAP_MARK.name);
      ctx.strokeText(n.text, x, y);
      ctx.fillStyle = color(MAP_MARK.ink);
      ctx.fillText(n.text, x, y);
    }
    ctx.lineWidth = 1;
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
    kind: PlaceView['kind'] | 'town' | 'player' | 'note' | 'request' | 'ladder' | 'lift',
    tx: number,
    ty: number,
  ): void {
    const { x, y } = this.toScreen(tx, ty);
    const r = this.markSize();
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
    } else if (kind === 'town') {
      // A house: walls and a roof.
      ctx.fillStyle = color(MAP_MARK.landmark);
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x + r * 0.7, y);
      ctx.lineTo(x + r * 0.7, y + r);
      ctx.lineTo(x - r * 0.7, y + r);
      ctx.lineTo(x - r * 0.7, y);
      ctx.lineTo(x - r, y);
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

  // ---- Text ----

  private fillText(v: MapView): void {
    this.status.textContent = v.sheet
      ? v.sheet.label
      : fill(S.regionLine, { region: v.regionName, pct: v.percent }) +
        (v.tides ? ` ${v.tides}` : '');
    const off = this.off();
    const sig = JSON.stringify([v.sheet?.label, v.sheet?.ways, this.tags, v.stones, [...off]]);
    if (sig === this.listSig) return;
    this.listSig = sig;
    this.fillKinds(off);
    this.fillCard();

    const named = this.tags.filter((t) => t.requests.length > 0);
    this.list(this.asked, S.requestMarks, named, (t) =>
      this.line(t, `asked-${t.key}`, t.requests.join(', ')),
    );

    this.stones.textContent = '';
    put(this.stones, el('h4', 'pow-part-section-title', S.stones));
    if (v.stones.length === 0) put(this.stones, emptyState(S.stonesNone));
    else {
      const ul = el('ul', 'pow-map-list');
      for (const st of v.stones) {
        const info = put(
          el('div', 'pow-map-place pow-map-stone'),
          el('span', 'pow-map-place-name', st.name),
          el(
            'span',
            'pow-map-place-tag',
            st.block ? S.blocked[st.block] : (st.regionName ?? S.attuned),
          ),
        );
        ul.appendChild(put(el('li', 'pow-map-row'), info, this.travelButton(st)));
      }
      put(this.stones, ul);
    }

    if (v.sheet) {
      // On a mine sheet the list is the level's ways, not the places above ground.
      this.places.textContent = '';
      put(this.places, el('h4', 'pow-part-section-title', MINE_STRINGS.ways));
      const ul = el('ul', 'pow-map-list');
      for (const way of v.sheet.ways) {
        const b = button('', `way-${way.x}-${way.y}`, () => this.centerOn(way, true));
        b.className = 'pow-map-place';
        put(b, el('span', 'pow-map-place-name', way.text));
        ul.appendChild(put(el('li'), b));
      }
      put(this.places, ul);
    } else {
      const places = this.tags.filter((t) => t.kind !== 'note' && t.kind !== 'ask');
      this.list(this.places, S.places, places, (t) => this.line(t, t.key));
      if (places.length === 0) put(this.places, emptyState(S.placesNone));
      if (places.some((t) => t.kind === 'rumor'))
        put(this.places, el('p', 'pow-part-hint', S.heardHint));
    }

    const notes = this.tags.filter((t) => t.note !== null);
    this.list(this.notes, S.notes, notes, (t) => {
      const li = this.line(t, `note-${t.note}`);
      li.classList.add('pow-map-note');
      const del = button(
        'x',
        `note-del-${t.note}`,
        () => this.deps.send({ type: 'noteRemove', id: t.note! }),
        'pow-button pow-map-del',
      );
      del.setAttribute('aria-label', fill(S.noteRemove, { text: t.name }));
      return put(li, del);
    });
  }

  /** A titled list, or nothing at all when it would be empty. */
  private list(
    box: HTMLElement,
    title: string,
    tags: readonly MapTag[],
    line: (t: MapTag) => HTMLElement,
  ): void {
    box.textContent = '';
    if (tags.length === 0) return;
    const ul = el('ul', 'pow-map-list');
    for (const t of tags) ul.appendChild(line(t));
    put(box, el('h4', 'pow-part-section-title', title), ul);
  }

  /** One marked thing: its name, what it is or `sub`, and how far. A tap shows it on the map. */
  private line(t: MapTag, key: string, sub?: string): HTMLElement {
    const b = button('', key.startsWith('note-') ? key : `list-${key}`, () => {
      this.picked = null;
      this.pick({ key: t.key }, true);
      this.canvas.scrollIntoView?.({ block: 'nearest' });
    });
    b.className = 'pow-map-place';
    put(
      b,
      t.glyph ? glyphIcon(t.glyph) : null,
      put(
        el('span', 'pow-map-line'),
        el('span', 'pow-map-place-name', t.name),
        el('span', 'pow-map-place-tag', sub ?? S.kindOne[t.kind]),
      ),
      el('span', 'pow-map-place-tag pow-map-far', t.away),
    );
    return put(el('li', 'pow-map-row'), b);
  }

  /** The buttons that switch kinds of mark on and off, for the kinds there are. */
  private fillKinds(off: ReadonlySet<string>): void {
    this.kinds.textContent = '';
    const have = (k: TagKind): number =>
      this.tags.filter((t) => t.kind === k || (k === 'ask' && t.requests.length > 0)).length;
    const row = el('div', 'pow-chipbar');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', S.kindsLabel);
    for (const k of TAG_KINDS) {
      const n = have(k);
      if (n === 0) continue;
      const b = button(
        `${S.kinds[k]} ${n}`,
        `map-kind-${k}`,
        () => {
          const next = new Set([...this.off()].filter((x) => x !== ''));
          if (next.has(k)) next.delete(k);
          else next.add(k);
          setView(this.deps.settings, 'mapOff', [...next].join(','));
          if (this.view) this.fillText(this.view);
          this.draw();
        },
        'pow-chipbtn',
      );
      b.setAttribute('aria-pressed', String(!off.has(k)));
      row.appendChild(b);
    }
    if (row.childElementCount > 0) put(this.kinds, row);
  }

  /** Leaves a tag on the picked spot, or where the player stands. Returns false if it cannot. */
  private addNote(raw: string): boolean {
    const v = this.view;
    const text = cleanNoteText(raw);
    if (!v?.player || text === null) return false;
    const { state } = this.deps.read();
    if (state.map.notes.length >= MAP_BALANCE.notes.max) {
      this.status.textContent = S.noteFull;
      return false;
    }
    const p = this.picked;
    const at = p && !('key' in p) ? p : v.player;
    this.deps.send({ type: 'noteAdd', x: at.x, y: at.y, text });
    this.picked = null;
    this.fillCard();
    this.draw();
    return true;
  }
}

/** A ready-made tag's picture for the page, in the text color. Decorative. */
function glyphIcon(g: TagGlyph): HTMLElement {
  const c = el('canvas', 'pow-map-glyph');
  c.width = g.length;
  c.height = g.length;
  c.setAttribute('aria-hidden', 'true');
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = color(MAP_MARK.ink);
    g.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === '#') ctx.fillRect(x, y, 1, 1);
    });
  }
  return c;
}
