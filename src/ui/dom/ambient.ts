import { UI_STRINGS } from '../../content/strings/ui';
import type { Rect } from '../../platform/input/layout';

/**
 * The pinned request (design/09): one request's own words, in clear text, under the bars and status
 * icons and clear of the chat (owner, 2026-12-23). It is cut to the lines that fit; the log has it
 * whole. A press shows it on the map, or opens its page (POW-M8-30). Set each frame with the line
 * from `sim/requestLog`, or null, and its lane.
 */
export class PinnedLine {
  private line: HTMLButtonElement | null = null;
  private words: HTMLElement | null = null;
  private id = '';
  private text = '';
  private ready = false;
  private at = '';

  constructor(
    private readonly root: HTMLElement,
    private readonly onOpen: (request: string) => void,
  ) {}

  set(pin: { id: string; text: string; ready: boolean } | null, rect: Rect): void {
    if (!pin) {
      this.line?.remove();
      this.line = null;
      this.text = '';
      this.at = '';
      return;
    }
    this.id = pin.id;
    const at = `${rect.x},${rect.y},${rect.w},${rect.h}`;
    if (this.line && pin.text === this.text && pin.ready === this.ready && at === this.at) return;
    this.at = at;
    this.text = pin.text;
    this.ready = pin.ready;
    if (!this.line) {
      this.line = document.createElement('button');
      this.line.type = 'button';
      this.line.className = 'pow-pin-line';
      this.line.dataset.key = 'pinned-request';
      this.words = document.createElement('span');
      this.words.className = 'pow-pin-words';
      this.line.appendChild(this.words);
      this.line.addEventListener('click', () => {
        // Without this a key pressed in play after the Menu closes would press the line again.
        this.line?.blur();
        this.onOpen(this.id);
      });
      this.root.appendChild(this.line);
    }
    this.line.classList.toggle('pow-pin-ready', pin.ready);
    this.line.style.left = `${rect.x}px`;
    this.line.style.top = `${rect.y}px`;
    this.line.style.maxWidth = `${rect.w}px`;
    this.words!.textContent = pin.text;
    this.line.setAttribute('aria-label', `${pin.text} ${UI_STRINGS.journal.showOnMap}.`);
    // Whole lines only, so large text is never cut through the middle.
    const lines = Math.max(
      1,
      Math.floor(rect.h / parseFloat(getComputedStyle(this.words!).lineHeight)),
    );
    this.words!.style.setProperty('-webkit-line-clamp', String(lines));
  }
}
