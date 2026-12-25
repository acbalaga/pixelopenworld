import type { SimEvent } from '../sim/kernel/events';
import { Layer, type Renderer } from './renderer';

/** How long the ring of an Orb or a Siphon takes to reach its edge, ms. */
const RING_MS = 220;
const DOTS = 20;

interface Ring {
  x: number;
  y: number;
  radius: number;
  color: string;
  born: number;
}

/** The ring a magic weapon's signature leaves where it goes off (POW-M9-19). Drawn from sim events. */
export class BurstFx {
  private rings: Ring[] = [];

  constructor(private readonly colorOf: (school: string) => string) {}

  onEvents(events: readonly SimEvent[], now: number): void {
    for (const e of events)
      if (e.type === 'magicBurst')
        this.rings.push({
          x: e.x,
          y: e.y,
          radius: e.radius,
          color: this.colorOf(e.school),
          born: now,
        });
  }

  /** `still` (reduced motion) shows the full ring fading, without the sweep outward. */
  draw(renderer: Pick<Renderer, 'drawRect'>, now: number, still: boolean): void {
    this.rings = this.rings.filter((r) => now - r.born < RING_MS);
    for (const r of this.rings) {
      const t = (now - r.born) / RING_MS;
      const reach = r.radius * (still ? 1 : 0.35 + 0.65 * t);
      for (let i = 0; i < DOTS; i++) {
        const a = (i * 2 * Math.PI) / DOTS;
        renderer.drawRect(
          Layer.Objects,
          Math.round(r.x + Math.cos(a) * reach) - 1,
          Math.round(r.y + Math.sin(a) * reach) - 1,
          3,
          3,
          r.color,
          1 - t,
        );
      }
    }
  }
}
