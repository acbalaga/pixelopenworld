import type { Projectile } from '../sim/state';

const DRAWN: ReadonlySet<string> = new Set(['archery', 'ember', 'gale', 'hexing', 'stone', 'tide']);

/** The picture of something in flight, `proj.<name>`: a shot that pins and one that wraps have their own. */
export function shotSprite(pr: Pick<Projectile, 'element' | 'plain' | 'inflict'>): string {
  if (pr.inflict?.[0]?.status === 'rooted') {
    if (pr.element === 'archery') return 'pinning';
    if (pr.element === 'tide') return 'bubble';
  }
  return DRAWN.has(pr.element) ? pr.element : pr.plain ? 'hexing' : 'none';
}
