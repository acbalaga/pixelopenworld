import type { Rect } from '../../platform/input/layout';

/**
 * The pinned request (design/09): one request's own words, in clear text, under the bars and status
 * icons and clear of the chat (owner, 2026-12-23). It is cut to the lines that fit; the log has it
 * whole. It is not a tracker. No place, no arrow. Set each frame with the line from
 * `sim/requestLog`, or null, and its lane.
 */
export class PinnedLine {
  private line: HTMLElement | null = null;
  private text = '';
  private ready = false;
  private at = '';

  constructor(private readonly root: HTMLElement) {}

  set(pin: { text: string; ready: boolean } | null, rect: Rect): void {
    if (!pin) {
      this.line?.remove();
      this.line = null;
      this.text = '';
      this.at = '';
      return;
    }
    const at = `${rect.x},${rect.y},${rect.w},${rect.h}`;
    if (this.line && pin.text === this.text && pin.ready === this.ready && at === this.at) return;
    this.at = at;
    this.text = pin.text;
    this.ready = pin.ready;
    if (!this.line) {
      this.line = document.createElement('p');
      this.line.className = 'pow-pin-line';
      this.line.dataset.key = 'pinned-request';
      this.root.appendChild(this.line);
    }
    this.line.classList.toggle('pow-pin-ready', pin.ready);
    this.line.style.left = `${rect.x}px`;
    this.line.style.top = `${rect.y}px`;
    this.line.style.maxWidth = `${rect.w}px`;
    this.line.textContent = pin.text;
    // Whole lines only, so large text is never cut through the middle.
    const css = getComputedStyle(this.line);
    const room = rect.h - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const lines = Math.max(1, Math.floor(room / parseFloat(css.lineHeight)));
    this.line.style.setProperty('-webkit-line-clamp', String(lines));
  }
}
