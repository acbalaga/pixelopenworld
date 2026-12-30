/**
 * The minimap (POW-M4-06): a small window of the map around the avatar, top right. It is a
 * button, so a tap opens the Map tab, and it can be reached with a keyboard. It is DOM so it
 * is part of the focus order, and it follows the control layout so it never sits under a button.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { MAP_DARK, MAP_MARK, MAP_PAPER } from '../../content/world/mapStyle';
import { PALETTE } from '../../content/sprites/palette';
import type { MapImage } from '../../render/mapImage';
import type { Fog } from '../../sim/world/fog';
import { el } from './parts/dom';

/** Cells across the minimap. */
const SPAN = MAP_BALANCE.mini.halfCells * 2;

export class Minimap {
  readonly button: HTMLButtonElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly data = new Uint8ClampedArray(SPAN * SPAN * 4);
  private sig = '';

  constructor(
    host: HTMLElement,
    private readonly image: MapImage,
    onOpen: () => void,
  ) {
    this.button = el('button', 'pow-minimap');
    this.button.type = 'button';
    this.button.setAttribute('aria-label', S.minimap);
    // Hidden until the game places it beside the Bag button.
    this.button.hidden = true;
    this.canvas = el('canvas', 'pow-minimap-canvas');
    this.canvas.width = SPAN;
    this.canvas.height = SPAN;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.button.appendChild(this.canvas);
    this.button.addEventListener('click', onOpen);
    host.appendChild(this.button);
  }

  set hidden(v: boolean) {
    this.button.hidden = v;
  }

  /** Places the button at a css px position from the page's top left. */
  place(left: number, top: number): void {
    this.button.style.setProperty('--mm-left', `${Math.round(left)}px`);
    this.button.style.setProperty('--mm-top', `${Math.round(top)}px`);
  }

  /** Redraws around tile (tx, ty). `revealed` lets it skip a frame when nothing changed. */
  update(
    fog: Fog,
    tx: number,
    ty: number,
    revealed: number,
    marks: readonly { x: number; y: number }[] = [],
    /** Which cells may show (the mine sheet's), and its name, so a new sheet redraws. */
    mask?: (x: number, y: number) => boolean,
    sheet = '',
    /** The place the player asked to be pointed to, in tiles (POW-M8-29). */
    track: { x: number; y: number } | null = null,
  ): void {
    const cx = Math.floor(tx / MAP_BALANCE.cellTiles);
    const cy = Math.floor(ty / MAP_BALANCE.cellTiles);
    const sig = `${sheet},${cx},${cy},${revealed},${this.image.cw},${marks.map((m) => `${m.x}:${m.y}`).join(';')},${track ? `${track.x}:${track.y}` : ''}`;
    if (sig === this.sig) return;
    this.sig = sig;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;
    const half = MAP_BALANCE.mini.halfCells;
    this.image.paint(fog, cx - half, cy - half, SPAN, SPAN, this.data, mask);
    // Where there is no picture at all the map is black (POW-M11-06).
    ctx.fillStyle = PALETTE[this.image.cw === 0 ? MAP_DARK : MAP_PAPER] as string;
    ctx.fillRect(0, 0, SPAN, SPAN);
    // Put the picture over the paper through a second canvas, so fog stays paper.
    const layer = this.layer();
    layer.putImageData(new ImageData(this.data, SPAN, SPAN), 0, 0);
    ctx.drawImage(layer.canvas, 0, 0);
    // Places a request under way names (POW-M6-28): a small flag where it falls inside the window.
    for (const m of marks) {
      const mx = Math.floor(m.x / MAP_BALANCE.cellTiles) - (cx - half);
      const my = Math.floor(m.y / MAP_BALANCE.cellTiles) - (cy - half);
      if (mx < 1 || my < 3 || mx >= SPAN - 1 || my >= SPAN - 1) continue;
      ctx.fillStyle = PALETTE[MAP_MARK.ink] as string;
      ctx.fillRect(mx - 1, my - 3, 4, 5);
      ctx.fillStyle = PALETTE[MAP_MARK.request] as string;
      ctx.fillRect(mx, my - 2, 2, 3);
    }
    if (track) {
      const p = trackPoint(track, { x: tx, y: ty });
      ctx.fillStyle = PALETTE[MAP_MARK.ink] as string;
      ctx.fillRect(p.x - 3, p.y - 3, 7, 7);
      ctx.fillStyle = PALETTE[MAP_MARK.request] as string;
      ctx.fillRect(p.x - 2, p.y - 2, 5, 5);
      // Inside the window it is a target with a dark middle; at the edge, a solid block.
      if (!p.edge) {
        ctx.fillStyle = PALETTE[MAP_MARK.ink] as string;
        ctx.fillRect(p.x, p.y, 1, 1);
      }
    }
    // The avatar: a ringed dot in the middle.
    ctx.fillStyle = PALETTE[MAP_MARK.ink] as string;
    ctx.fillRect(half - 2, half - 2, 5, 5);
    ctx.fillStyle = PALETTE[MAP_MARK.player] as string;
    ctx.fillRect(half - 1, half - 1, 3, 3);
  }

  private scratch: CanvasRenderingContext2D | null = null;
  private layer(): CanvasRenderingContext2D {
    if (!this.scratch) {
      const c = document.createElement('canvas');
      c.width = SPAN;
      c.height = SPAN;
      this.scratch = c.getContext('2d') as CanvasRenderingContext2D;
    }
    return this.scratch;
  }
}

/**
 * Where the pointed-to place shows on the small map, in its cells: on the spot itself when that is
 * in the window, or where the line to it leaves the window. Pure.
 */
export function trackPoint(
  to: { x: number; y: number },
  me: { x: number; y: number },
): { x: number; y: number; edge: boolean } {
  const half = MAP_BALANCE.mini.halfCells;
  const lim = half - 5;
  const dx = (to.x - me.x) / MAP_BALANCE.cellTiles;
  const dy = (to.y - me.y) / MAP_BALANCE.cellTiles;
  const far = Math.max(Math.abs(dx), Math.abs(dy));
  const k = far > lim ? lim / far : 1;
  return { x: Math.round(half + dx * k), y: Math.round(half + dy * k), edge: k < 1 };
}
