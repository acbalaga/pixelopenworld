import { isAimed, TECHNIQUES } from '../../content/combat/techniques';
import type { ButtonId } from '../../platform/input/actions';

const TECH: readonly ButtonId[] = ['tech1', 'tech2', 'tech3', 'tech4'];
/** One set per combination of the four technique buttons, so a frame allocates nothing. */
const SETS: readonly ReadonlySet<ButtonId>[] = Array.from(
  { length: 1 << TECH.length },
  (_, mask) => new Set<ButtonId>(['dodge', 'attack', ...TECH.filter((_, i) => mask & (1 << i))]),
);

/**
 * The buttons that fire as the finger lands, for these technique slots: dodge, attack, and every
 * technique with nothing to aim. One that is aimed still fires on release, since holding it aims.
 */
export function instantButtons(slots: readonly (string | null)[]): ReadonlySet<ButtonId> {
  let mask = 0;
  for (let i = 0; i < TECH.length; i++) {
    const t = TECHNIQUES[slots[i] ?? ''];
    if (t && !isAimed(t)) mask |= 1 << i;
  }
  return SETS[mask] as ReadonlySet<ButtonId>;
}
