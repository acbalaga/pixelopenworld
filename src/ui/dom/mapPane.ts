/**
 * The Map tab (POW-M4-06). A canvas that shows the picture from `MapImage`, with pan (drag or
 * arrow keys), pinch zoom (two fingers, the wheel, the buttons or + and -), marks for the avatar,
 * landmarks, Waystones, rumors and notes, and their names wherever one fits (POW-M8-29). A tap on a
 * mark opens its card: what it is, how far off, the requests that name it, Travel, and pointing the
 * small map at it. A tap on open ground picks that spot for a tag. Icons over the picture switch
 * kinds of mark on and off. Under it, icon tabs turn between lists of everything marked, in clear
 * text, nearest first, which reads at any text scale (POW-M8-31).
 *
 * The pane lives as long as the Menu does. It is mounted when the tab shows and `update` redraws
 * it only when something it shows changed, so panning is never interrupted by a refresh.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { MAP_DARK, MAP_MARK, MAP_OWN, MAP_PAPER } from '../../content/world/mapStyle';
import { PALETTE } from '../../content/sprites/palette';
import { fill } from '../../content/strings/skills';
import type { MapImage } from '../../render/mapImage';
import type { Command } from '../../sim/kernel/commands';
import { cleanNoteText } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import type { Fog } from '../../sim/world/fog';
import { FAR_MAP_STRINGS } from '../../content/strings/unwritten';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { mapHere } from '../menu/darkModel';
import {
  highlightOf,
  type Highlight,
  type MapContext,
  type MapView,
  type PlaceView,
  type StoneView,
} from '../menu/mapModel';
import type { OwnGround } from '../menu/ownMarks';
import { MINE_STRINGS } from '../../content/strings/mines';
import type { MineSheet } from '../menu/mineSheet';
import { landEnd, mapMask } from '../menu/mapGround';
import type { Goal } from '../menu/questMarks';
import { el, put } from './parts/dom';
import { emptyState } from './parts/emptyState';
import { iconButton, withIcon } from './parts/icon';
import { iconTabs, iconToggles, type StripOption } from './parts/strip';
import type { IconId } from '../../content/ui/icons';
import { NOTE_TAGS, type TagGlyph } from '../../content/world/mapTags';
import type { SettingsStore } from '../../platform/settings';
import {
  TAG_KINDS,
  awayFrom,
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
import { setView, viewOf } from './views';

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
/** The whole map may go smaller, so the dungeon rows of a tall region fit too. */
const MIN_WHOLE = 0.5;
const MAX_SCALE = 10;
/** The dark map has no ground on it, only marks a long way apart (POW-M11-06). */
const MIN_DARK = 0.03;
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

/** The lists under the picture. */
type ListPage = 'ask' | 'places' | 'stones' | 'notes';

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
  private readonly tagging: HTMLElement;
  /** The icon tabs that turn from one list to another under the picture. */
  private readonly pages: HTMLElement;
  /** Everything marked, nearest first. */
  private tags: MapTag[] = [];
  /** What the card is about: a mark, by key, or a spot, in tiles, with a name if it has one. */
  private picked: { key: string } | { x: number; y: number; name?: string; r?: number } | null =
    null;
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
  /** The sheet on show: a mine level or a dungeon, or empty for the region. */
  private page = '';
  /**
   * What is on show (POW-M8-31). `here`: the open land, or the sheet of the place below it the
   * player is in. `land`: the open land though the player is below it, after a tap on a place up
   * there. `whole`: all of the region, dungeon areas with it, for reference.
   */
  private mode: 'here' | 'land' | 'whole' = 'here';
  private readonly wholeButton: HTMLButtonElement;
  private bitmapSig = '';
  /** The cells uncovered so far, edge to edge. */
  private known = { x0: 0, y0: 0, x1: 1, y1: 1 };
  private listSig = '';
  private pagesSig = '';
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

    // The map's own controls sit on its corners, as on any map (POW-M8-31). "Whole map" keeps its
    // words: no picture says that one by itself.
    const btn = (icon: IconId, label: string, key: string, onClick: () => void): HTMLElement =>
      iconButton({ icon, label, key, onClick, cls: 'pow-map-btn' });
    this.wholeButton = withIcon(
      button(S.whole, 'map-whole', () => this.toggleWhole(), 'pow-button pow-map-btn'),
      'whole',
    );
    this.wholeButton.setAttribute('aria-pressed', 'false');
    const frame = put(
      el('div', 'pow-map-frame'),
      this.canvas,
      put(el('div', 'pow-map-corner is-top'), this.wholeButton),
      put(
        el('div', 'pow-map-corner is-bottom'),
        btn('find', S.center, 'map-center', () => {
          if (this.mode === 'land') this.show('here');
          this.centerOn(this.standing(), true);
        }),
        btn('plus', S.zoomIn, 'map-in', () => this.zoom(1.5)),
        btn('minus', S.zoomOut, 'map-out', () => this.zoom(1 / 1.5)),
      ),
    );

    this.kinds = el('div', 'pow-map-kinds');
    this.card = el('div', 'pow-map-card');
    this.card.setAttribute('aria-live', 'polite');
    this.stones = el('div', 'pow-map-stones');
    this.places = el('div', 'pow-map-places');
    this.pages = el('div', 'pow-map-pages');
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
    this.add = withIcon(el('button', 'pow-button', S.noteAdd), 'note');
    this.add.type = 'submit';
    this.add.dataset.key = 'map-note-add';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.addNote(this.input.value)) this.input.value = '';
    });
    put(form, this.input, this.add);
    // Keys typed in the field never reach the game or the map's own shortcuts.
    this.input.addEventListener('keydown', (e) => e.stopPropagation());

    this.tagging = put(el('section', 'pow-map-tagging'), this.tagTitle, ready, form);
    put(
      this.root,
      this.status,
      this.kinds,
      frame,
      this.card,
      this.pages,
      this.tagging,
      this.asked,
      this.notes,
      this.stones,
      this.places,
    );
    this.wholeButton.hidden = this.dark();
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

  private least(): number {
    return this.dark() ? MIN_DARK : this.mode === 'whole' ? MIN_WHOLE : MIN_SCALE;
  }

  /** Zooms about a canvas point, keeping the ground under it where it is. */
  private zoomAt(f: number, x: number, y: number): void {
    const next = Math.min(MAX_SCALE, Math.max(this.least(), this.scale * f));
    const k = next / this.scale;
    this.ox = x - (x - this.ox) * k;
    this.oy = y - (y - this.oy) * k;
    this.scale = next;
    this.clamp();
  }

  /** Out in the Unwritten the map is black but for its marks, and it never ends (POW-M11-06). */
  private dark(): boolean {
    return this.deps.ctx.region === UNWRITTEN;
  }

  /** Keeps some of the map on screen. */
  private clamp(): void {
    if (this.dark()) return;
    const { w, h } = this.size();
    const mw = this.deps.image.cw * this.scale;
    const land = this.mode !== 'whole' && this.view && !this.sheetNow();
    const rows = land ? landEnd(this.view!.region) / CELL_TILES : Infinity;
    const mh = Math.min(this.deps.image.ch, rows) * this.scale;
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

  /** The sheet on show, if one is: below ground, unless the land or the whole map was asked for. */
  private sheetNow(): MineSheet | null {
    return this.mode === 'here' ? (this.view?.sheet ?? null) : null;
  }

  /** Where the player shows: at the door of the place they are in, on a map of the open land. */
  private standing(): { x: number; y: number } | null {
    const v = this.view;
    if (!v) return null;
    return this.mode === 'whole' || this.sheetNow() ? v.player : (v.outside ?? v.player);
  }

  /** Turns to the player's own surroundings, the open land, or the whole map. */
  private show(mode: MapPane['mode']): void {
    if (mode === this.mode) return;
    this.mode = mode;
    this.wholeButton.setAttribute('aria-pressed', String(mode === 'whole'));
    this.update();
  }

  /** Makes sure a tile is on show: from below ground, the land; for a dungeon's own, the whole map. */
  private turnTo(t: { x: number; y: number }): void {
    if (this.view && !this.inSheet(t))
      this.show(t.y < landEnd(this.view.region) ? 'land' : 'whole');
  }

  /** The Menu closed: the next look starts from the player, with the dungeon areas put away. */
  closed(): void {
    this.mode = 'here';
    this.wholeButton.setAttribute('aria-pressed', 'false');
  }

  /** Whole map on: all of the region at once, dungeon areas too. Off: back to the player. */
  private toggleWhole(): void {
    if (this.mode === 'whole') {
      this.show('here');
      return;
    }
    this.show('whole');
    // All the ground uncovered so far, with room round it for names. The rest is blank paper.
    const { w, h } = this.size();
    const b = this.known;
    const bw = b.x1 - b.x0 + 16;
    const bh = b.y1 - b.y0 + 16;
    this.scale = Math.min(MAX_SCALE, Math.max(MIN_WHOLE, Math.min(w / bw, h / bh)));
    this.ox = w / 2 - ((b.x0 + b.x1) / 2) * this.scale;
    this.oy = h / 2 - ((b.y0 + b.y1) / 2) * this.scale;
    this.clamp();
    this.draw();
  }

  // ---- Tapping ----

  /** True for a tile of what is on show: the sheet's rooms, the open land, or anywhere at all. */
  private readonly inSheet = (t: { x: number; y: number }): boolean => {
    const sheet = this.sheetNow();
    if (sheet)
      return sheet.rooms.some((r) => t.x >= r.x0 && t.x < r.x1 && t.y >= r.y0 && t.y < r.y1);
    return this.mode === 'whole' || !this.view || t.y < landEnd(this.view.region);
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
    // On a sheet only the marks are there to tap: a tag is left where one stands.
    else if (this.sheetNow() || this.dark()) this.pick(null);
    else {
      const tx = Math.floor(((x - this.ox) / this.scale) * CELL_TILES);
      const ty = Math.floor(((y - this.oy) / this.scale) * CELL_TILES);
      const { cw, ch } = this.deps.image;
      const inside =
        tx >= 0 &&
        ty >= 0 &&
        tx < cw * CELL_TILES &&
        ty < ch * CELL_TILES &&
        this.inSheet({ x: tx, y: ty });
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
    // A place on the land, asked for from below it, turns to the land. One out of sight there is
    // on the whole map.
    if (!this.inSheet(g))
      this.show(this.view && g.y < landEnd(this.view.region) ? 'land' : 'whole');
    const t = this.tags.find((x) => x.key.endsWith(`.${g.placeId}`) && x.kind !== 'stone');
    this.picked = null;
    if (t) this.pick({ key: t.key }, true);
    else {
      this.centerOn(g, false);
      this.pick({ x: g.x, y: g.y, name: g.name, ...(g.r ? { r: g.r } : {}) });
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
    this.fillPages();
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
    const close = iconButton({
      icon: 'close',
      label: S.close,
      key: 'map-card-close',
      onClick: () => this.pick(null),
      cls: 'pow-map-del',
    });
    put(
      box,
      put(
        el('div', 'pow-map-picked-head'),
        put(
          el('div', 'pow-map-picked-text'),
          el('h4', 'pow-map-highlight', name),
          spot?.name ? null : el('p', 'pow-hint', S.kindOne[tag?.kind ?? 'spot']),
          el('p', 'pow-hint', awayTo(awayFrom(v, at), at).text),
        ),
        close,
      ),
    );
    if (at.r) put(box, el('p', 'pow-hint', S.searchHint));
    if (tag && tag.requests.length > 0)
      put(box, el('p', '', fill(S.highlightFor, { titles: tag.requests.join(', ') })));
    const row = el('div', 'pow-card-actions');
    const here = track?.region === v.region && track.x === at.x && track.y === at.y;
    put(
      row,
      here
        ? withIcon(
            button(S.untrack, 'map-untrack', () => this.point(null)),
            'close',
          )
        : withIcon(
            button(S.track, 'map-track', () =>
              this.point(trackText({ region: v.region, x: at.x, y: at.y, name })),
            ),
            'find',
          ),
    );
    if (tag?.stone) put(row, this.travelButton(tag.stone, 'card-'));
    if (tag?.note !== null && tag?.note !== undefined) {
      const id = tag.note;
      const del = button(S.noteRemoveOne, `card-del-${id}`, () => {
        this.deps.send({ type: 'noteRemove', id });
        this.pick(null);
      });
      put(row, withIcon(del, 'trash'));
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
    const v = mapHere(state, who, this.deps.ctx);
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
    // Up from below: the land is where the player is again.
    if (this.mode === 'land' && !v.sheet) this.mode = 'here';
    const sheet = this.sheetNow();
    const page = sheet ? `${sheet.mine}.${sheet.level}` : this.mode === 'whole' ? 'whole' : '';
    const sig = `${page}|${v.revealed}|${missing.length}`;
    const dirty = sig !== this.bitmapSig && !this.dark();
    if (dirty) this.paintBitmap(fog, sig, v);
    // A ladder or a lift turns to another sheet: the view starts over on it.
    if (!this.placed || page !== this.page) {
      this.placed = true;
      this.page = page;
      this.picked = null;
      this.pickedPlace = null;
      this.fit(sheet);
      this.centerOn(sheet ? middle(sheet) : this.standing(), false);
    }
    this.fillText(v);
    this.draw();
  }

  /** Sizes the canvas buffer to the screen and picks a first zoom. */
  private fit(sheet: MineSheet | null): void {
    const { w, h } = this.size();
    if (this.dark()) {
      // Wide enough for the player and the nearest thing there is to walk back to.
      const far = Math.max(48, this.tags[0]?.far ?? 0) / CELL_TILES;
      this.scale = Math.max(MIN_DARK, Math.min(MIN_SCALE * 2, Math.min(w, h) / (far * 2.6)));
      return;
    }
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
    image.paint(
      fog,
      0,
      0,
      image.cw,
      image.ch,
      data,
      mapMask(v.region, this.sheetNow(), this.mode === 'whole'),
    );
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
    ctx.fillStyle = color(this.dark() ? MAP_DARK : MAP_PAPER);
    ctx.fillRect(0, 0, w, h);
    if (!this.dark())
      ctx.drawImage(
        this.bitmap,
        this.ox,
        this.oy,
        this.deps.image.cw * this.scale,
        this.deps.image.ch * this.scale,
      );
    const sheet = this.sheetNow();
    if (!sheet) for (const g of v.own) this.ground(ctx, g);
    for (const run of sheet?.rails ?? []) this.rails(ctx, run);
    const drawn = this.drawn();
    for (const { tag } of drawn) if (tag.r) this.circle(ctx, tag, tag.r);
    for (const e of v.edges) if (this.inSheet(e)) this.edge(ctx, e);
    if (this.picked && !('key' in this.picked) && this.picked.r)
      this.circle(ctx, this.picked, this.picked.r);
    // The nearest are drawn last, over the rest.
    for (const { tag } of [...drawn].reverse()) this.tagMark(ctx, tag);
    for (const l of sheet?.lamps ?? []) this.lamp(ctx, l);
    for (const way of sheet?.ways ?? []) this.mark(ctx, way.kind, way.x, way.y);
    const track = readTrack(this.deps.settings.get().menuViews['mapTrack']);
    if (track && track.region === v.region && this.inSheet(track))
      this.ring(ctx, track.x + 0.5, track.y + 0.5);
    if (this.pickedPlace) this.outline(ctx, this.pickedPlace);
    const p = this.picked;
    const at = p && 'key' in p ? this.pickedTag() : p;
    if (at) this.crosshair(ctx, at.x + 0.5, at.y + 0.5);
    this.names(ctx, drawn, w, h);
    const me = this.standing();
    if (me) this.mark(ctx, 'player', me.x, me.y);
    this.canvas.setAttribute(
      'aria-label',
      sheet
        ? fill(MINE_STRINGS.canvasLabel, { level: sheet.label })
        : this.dark()
          ? FAR_MAP_STRINGS.canvas
          : fill(S.canvasLabel, { region: v.regionName }),
    );
  }

  /** A tag's mark, with a pennant beside it when a request under way names the place. */
  private tagMark(ctx: CanvasRenderingContext2D, t: MapTag): void {
    const x = t.x + 0.5;
    const y = t.y + 0.5;
    if (t.glyph) this.glyph(ctx, t.glyph, x, y);
    else if (t.kind === 'stone') this.mark(ctx, 'waystone', x, y);
    else if (t.kind === 'note' || t.kind === 'rumor' || t.kind === 'town' || t.kind === 'own')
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

  /** The ground to search for a thing nobody can place exactly: a dashed ring, lightly filled. */
  private circle(ctx: CanvasRenderingContext2D, t: { x: number; y: number }, r: number): void {
    const { x, y } = this.toScreen(t.x + 0.5, t.y + 0.5);
    ctx.beginPath();
    ctx.arc(x, y, (r / CELL_TILES) * this.scale, 0, Math.PI * 2);
    ctx.fillStyle = color(MAP_MARK.request);
    ctx.globalAlpha = 0.18;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2;
    ctx.strokeStyle = color(MAP_MARK.request);
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
  }

  /** The ground a building of the player's takes, or a broken line where the plan has one. */
  private ground(ctx: CanvasRenderingContext2D, g: OwnGround): void {
    const a = this.toScreen(g.x, g.y);
    const b = this.toScreen(g.x + g.w, g.y + g.h);
    const [w, h] = [b.x - a.x, b.y - a.y];
    ctx.strokeStyle = color(MAP_MARK.ink);
    if (g.planned) ctx.setLineDash([3, 2]);
    else {
      ctx.fillStyle = color(
        g.kind === 'plot' ? MAP_OWN.plot : g.kind === 'pen' ? MAP_OWN.pen : MAP_OWN.house,
      );
      ctx.fillRect(a.x, a.y, w, h);
    }
    ctx.strokeRect(a.x, a.y, w, h);
    ctx.setLineDash([]);
  }

  /** The edge of a place not found yet (The Lie of It): a faint broken line, with nothing in it. */
  private edge(ctx: CanvasRenderingContext2D, e: { x: number; y: number; r: number }): void {
    const { x, y } = this.toScreen(e.x + 0.5, e.y + 0.5);
    ctx.beginPath();
    ctx.arc(x, y, (e.r / CELL_TILES) * this.scale, 0, Math.PI * 2);
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = color(MAP_MARK.name);
    ctx.setLineDash([3, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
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

  /** A lamp of the Undercroft: a full dot where it burns, a hollow one where it doesn't yet. */
  private lamp(ctx: CanvasRenderingContext2D, l: { x: number; y: number; lit: boolean }): void {
    const { x, y } = this.toScreen(l.x + 0.5, l.y + 0.5);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.5, this.markSize() * 0.6), 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.fillStyle = color(l.lit ? MAP_MARK.rumor : MAP_PAPER);
    ctx.fill();
    ctx.strokeStyle = color(l.lit ? MAP_MARK.ink : MAP_MARK.rumor);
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
    } else if (kind === 'own') {
      // A peg with a flat head: a claim staked, a building's corner.
      ctx.fillStyle = color(MAP_MARK.own);
      const [w, n] = [r * 0.75, r * 0.35];
      ctx.moveTo(x - w, y - r);
      ctx.lineTo(x + w, y - r);
      ctx.lineTo(x + w, y - r * 0.3);
      ctx.lineTo(x + n, y - r * 0.3);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - n, y - r * 0.3);
      ctx.lineTo(x - w, y - r * 0.3);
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
    const sheet = this.sheetNow();
    this.status.textContent = this.dark()
      ? v.outside
        ? FAR_MAP_STRINGS.below
        : FAR_MAP_STRINGS.status
      : sheet
        ? sheet.label
        : fill(S.regionLine, { region: v.regionName, pct: v.percent }) +
          (this.mode === 'whole' && landEnd(v.region) < Infinity ? `. ${S.wholeHint}` : '') +
          (v.tides ? ` ${v.tides}` : '');
    const off = this.off();
    const sig = JSON.stringify([
      sheet?.label,
      sheet?.ways,
      sheet?.lamps,
      this.tags,
      v.stones,
      [...off],
    ]);
    if (sig === this.listSig) return;
    this.listSig = sig;
    this.fillKinds(off);
    this.fillCard();

    const named = this.tags.filter((t) => t.requests.length > 0);
    this.list(this.asked, named, (t) => this.line(t, `asked-${t.key}`, t.requests.join(', ')));

    this.stones.textContent = '';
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

    if (sheet) {
      // On a sheet the list is the level's ways, not the places above ground.
      this.places.textContent = '';
      const ul = el('ul', 'pow-map-list');
      for (const way of sheet.ways) {
        const b = button('', `way-${way.x}-${way.y}`, () => this.centerOn(way, true));
        b.className = 'pow-map-place';
        put(b, el('span', 'pow-map-place-name', way.text));
        ul.appendChild(put(el('li'), b));
      }
      put(this.places, ul);
    } else {
      const places = this.tags.filter((t) => t.kind !== 'note' && t.kind !== 'ask');
      this.list(this.places, places, (t) => this.line(t, t.key));
      if (places.length === 0) put(this.places, emptyState(S.placesNone));
      if (places.some((t) => t.kind === 'rumor'))
        put(this.places, el('p', 'pow-part-hint', S.heardHint));
    }

    const notes = this.tags.filter((t) => t.note !== null);
    this.list(this.notes, notes, (t) => {
      const li = this.line(t, `note-${t.note}`);
      li.classList.add('pow-map-note');
      const del = iconButton({
        icon: 'trash',
        label: fill(S.noteRemove, { text: t.name }),
        key: `note-del-${t.note}`,
        onClick: () => this.deps.send({ type: 'noteRemove', id: t.note! }),
        cls: 'pow-map-del',
      });
      return put(li, del);
    });
  }

  /**
   * The lists under the picture, one at a time (POW-M8-31). A spot just tapped turns to the notes,
   * where it can be tagged; letting it go turns back.
   */
  private fillPages(): void {
    const sheet = this.sheetNow();
    const p = this.picked;
    const named = this.tags.filter((t) => t.requests.length > 0).length;
    const notes = this.tags.filter((t) => t.note !== null).length;
    const places = sheet
      ? sheet.ways.length
      : this.tags.filter((t) => t.kind !== 'note' && t.kind !== 'ask').length;
    const all: StripOption<ListPage>[] = [
      ...(named > 0
        ? [{ value: 'ask' as const, label: S.requestMarks, icon: 'ask' as const, count: named }]
        : []),
      {
        value: 'places',
        label: sheet && sheet.level > 0 ? MINE_STRINGS.ways : S.places,
        icon: sheet && sheet.level > 0 ? 'way' : 'place',
        count: places,
      },
      { value: 'stones', label: S.stones, icon: 'stone', count: this.view?.stones.length ?? 0 },
      // Nothing can be written on a map that isn't there.
      ...(this.dark()
        ? []
        : [{ value: 'notes' as const, label: S.kinds.note, icon: 'note' as const, count: notes }]),
    ];
    const spot = p !== null && !('key' in p) && p.name === undefined;
    const page: ListPage = spot
      ? 'notes'
      : viewOf<ListPage>(
          this.deps.settings,
          'mapPage',
          all.map((x) => x.value),
        );
    // Only a change redraws the tabs, so the one in use keeps its focus.
    const sig = JSON.stringify([page, all]);
    if (sig !== this.pagesSig) {
      this.pagesSig = sig;
      const at = document.activeElement;
      const had = at instanceof HTMLElement && this.pages.contains(at) ? at.dataset.key : undefined;
      this.pages.textContent = '';
      put(
        this.pages,
        iconTabs<ListPage>({
          label: S.lists,
          key: 'map-page',
          value: page,
          options: all,
          onPick: (x) => {
            setView(this.deps.settings, 'mapPage', x);
            // A list asked for by hand wins over the tapped spot.
            if (spot) this.pick(null);
            else this.fillPages();
          },
        }),
      );
      if (had) focusKey(this.pages, had);
    }
    this.asked.hidden = page !== 'ask';
    this.places.hidden = page !== 'places';
    this.stones.hidden = page !== 'stones';
    this.notes.hidden = page !== 'notes';
    this.tagging.hidden = page !== 'notes';
  }

  private list(box: HTMLElement, tags: readonly MapTag[], line: (t: MapTag) => HTMLElement): void {
    box.textContent = '';
    if (tags.length === 0) return;
    const ul = el('ul', 'pow-map-list');
    for (const t of tags) ul.appendChild(line(t));
    put(box, ul);
  }

  /** One marked thing: its name, what it is or `sub`, and how far. A tap shows it on the map. */
  private line(t: MapTag, key: string, sub?: string): HTMLElement {
    const b = button('', key.startsWith('note-') ? key : `list-${key}`, () => {
      this.turnTo(t);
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
    const at = document.activeElement;
    const had = at instanceof HTMLElement && this.kinds.contains(at) ? at.dataset.key : undefined;
    this.kinds.textContent = '';
    const have = (k: TagKind): number =>
      this.tags.filter((t) => t.kind === k || (k === 'ask' && t.requests.length > 0)).length;
    const kinds = TAG_KINDS.filter((k) => have(k) > 0);
    if (kinds.length === 0) return;
    put(
      this.kinds,
      iconToggles<TagKind>({
        label: S.kindsLabel,
        key: 'map-kind',
        on: (k) => !off.has(k),
        options: kinds.map((k) => ({
          value: k,
          label: S.kinds[k],
          icon: k,
          count: have(k),
        })),
        onFlip: (k) => {
          const next = new Set([...this.off()].filter((x) => x !== ''));
          if (next.has(k)) next.delete(k);
          else next.add(k);
          setView(this.deps.settings, 'mapOff', [...next].join(','));
          if (this.view) this.fillText(this.view);
          this.draw();
        },
      }),
    );
    if (had) focusKey(this.kinds, had);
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

/** Puts focus back on a control that was drawn again. */
function focusKey(box: HTMLElement, key: string): void {
  Array.from(box.querySelectorAll<HTMLElement>('[data-key]'))
    .find((n) => n.dataset.key === key)
    ?.focus({ preventScroll: true });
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
