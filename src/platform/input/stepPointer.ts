import type { ButtonId } from './actions';

/** Buttons that keep their own job while a minigame owns the screen. */
const OWN: ReadonlySet<ButtonId> = new Set(['menu', 'bag']);

/**
 * The fingers on the game surface, for the minigames (POW-M12-15): a craft's step, a gather, a bite, a
 * held out hand and a song are all played by a press anywhere. Downs, ups and travel gather between
 * ticks, so a quick tap is never lost. A finger on the Menu or the Bag is not a press. Pure.
 */
export class StepPointer {
  private readonly on = new Map<number, { x: number; y: number }>();
  /** The finger that steers: the last one to land. */
  private lead = -1;
  /** Fingers that landed, lifted, and landed on no button, since the last `clear`. */
  downs = 0;
  ups = 0;
  free = 0;
  /** How far the steering finger went since the last `clear`. */
  dx = 0;
  dy = 0;
  /** The steering finger landed on the step's own panel. */
  onPanel = false;

  /** A finger is down. */
  get down(): boolean {
    return this.on.size > 0;
  }

  /** A finger lands. `button` is the button shown under it, if any. */
  land(id: number, x: number, y: number, button: ButtonId | null, onPanel: boolean): void {
    if (button && OWN.has(button)) return;
    this.on.set(id, { x, y });
    this.lead = id;
    this.downs++;
    if (!button) this.free++;
    this.onPanel = onPanel;
  }

  move(id: number, x: number, y: number): void {
    const p = this.on.get(id);
    if (!p) return;
    if (id === this.lead) {
      this.dx += x - p.x;
      this.dy += y - p.y;
    }
    p.x = x;
    p.y = y;
  }

  lift(id: number): void {
    if (this.on.delete(id)) this.ups++;
  }

  /** Lets go of every finger: the page lost them. */
  drop(): void {
    this.on.clear();
  }

  /** Forgets what gathered since the last tick. Fingers that are down stay down. */
  clear(): void {
    this.downs = this.ups = this.free = this.dx = this.dy = 0;
  }
}
