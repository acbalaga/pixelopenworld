import { UI_STRINGS as S } from '../../content/strings/ui';
import type { MessageRouter } from '../messages/router';

const SVG = 'http://www.w3.org/2000/svg';

/** Short clear-text messages and the carved tablet. DOM only, built with createElement. */
export class Notices {
  private tabletEl: HTMLElement | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly router: MessageRouter,
  ) {
    window.addEventListener('keydown', (e) => {
      if (this.tabletEl && (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.closeTablet();
      }
    });
  }

  get tabletOpen(): boolean {
    return this.tabletEl !== null;
  }

  /** A short system message, sent to the notice lane. The router places and times it. */
  toast(text: string, key?: string): void {
    this.router.post({ lane: 'notice', text, ...(key ? { key } : {}) });
  }

  /**
   * Opens the tablet. With `order`, it shows that many marks, each a stroke at the left, middle or
   * right of its cell (1, 2 or 3): a sequence read from the stone. With `line`, it shows that and
   * nothing else. Any tap or Escape closes it.
   */
  openTablet(show: { order: readonly number[] } | { line: HTMLElement; say: string }): void {
    if (this.tabletEl) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pow-tablet';
    b.setAttribute(
      'aria-label',
      'say' in show ? `${S.world.tabletLabel}. ${show.say}` : S.world.tabletLabel,
    );
    b.appendChild('order' in show ? this.sequence(show.order) : show.line);
    b.addEventListener('click', () => this.closeTablet());
    this.root.appendChild(b);
    this.tabletEl = b;
    b.focus();
  }

  private sequence(order: readonly number[]): SVGSVGElement {
    const svg = document.createElementNS(SVG, 'svg');
    const cell = 8;
    svg.setAttribute('viewBox', `-2 -2 ${order.length * cell + 2} 11`);
    svg.setAttribute('class', 'pow-glyphs');
    svg.setAttribute('aria-hidden', 'true');
    order.forEach((n, i) => {
      const left = i * cell;
      const x = left + (n - 1) * 2;
      for (const points of [`${x},1 ${x},6`, `${left},7 ${left + 4},7`]) {
        const path = document.createElementNS(SVG, 'polyline');
        path.setAttribute('points', points);
        svg.appendChild(path);
      }
    });
    return svg;
  }

  closeTablet(): void {
    this.tabletEl?.remove();
    this.tabletEl = null;
  }
}
