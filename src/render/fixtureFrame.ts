import type { FixtureDef } from '../content/world/fixtures';

/**
 * The sprite frame a fixture shows, by its type and whether it is open (a plate pressed, a vent
 * bursting, a door open). The opening animation of doors, gates and chests is played over this by
 * the caller. Kept apart from the drawing so a test can hold every fixture to a frame that exists.
 */
export function fixtureFrame(type: FixtureDef['type'], open: boolean): string {
  if (
    type === 'plate' ||
    type === 'switch' ||
    type === 'vent' ||
    type === 'gust' ||
    type === 'lever' ||
    type === 'lens' ||
    type === 'raillever'
  )
    return open ? 'down' : 'up';
  // The reset post borrows the plate sprite and always shows it raised: it is never pressed down.
  if (type === 'resetpost') return 'up';
  if (type === 'element' || type === 'breakable' || type === 'slot')
    return open ? 'open' : 'closed';
  // The storage chest shares the chest sprite and stays shut: it is a counter, not a find.
  if (type === 'storage') return 'closed';
  if (type === 'door' || type === 'gate' || type === 'chest' || type === 'slide' || type === 'lift')
    return open ? 'open' : 'closed';
  // A Waystone that was broken: dark, or mended (POW-M11-06). The rest glow, and are drawn apart.
  if (type === 'waystone') return open ? 'open' : 'closed';
  if (type === 'torch') return open ? 'lit' : 'base';
  // A firedamp pocket shimmers while it is full and shows its scorch while burnt out.
  if (type === 'firedamp') return open ? 'spent' : 'base';
  // A molten flow runs bright, and shows its dark crust while quenched (POW-M8-08 part B2a).
  if (type === 'molten') return open ? 'crust' : 'base';
  return 'base';
}

/** How many frames a door, gate or chest has between shut and open. */
export const OPENING_FRAMES = { door: 4, gate: 3, chest: 1 } as const;

/**
 * The frame of a fixture `step` steps into opening, or null once it is open. A sprite drawn with no
 * opening frames of its own is open at once: asking the atlas for a frame that is not there throws,
 * and the game stops drawing.
 */
export function openingFrame(
  type: keyof typeof OPENING_FRAMES,
  step: number,
  has: (frame: string) => boolean,
): string | null {
  const frame = `opening_${step}`;
  return step < OPENING_FRAMES[type] && has(frame) ? frame : null;
}

/** The frame of something turned from one setting to the next, at its `n`th setting (POW-M9-08). */
export function dialFrame(def: FixtureDef, n: number): string {
  // The shoal's ripple keeps a setting and is no wheel: nobody touches it, so it never turns (POW-M9-09).
  if (def.type === 'decor') return fixtureFrame(def.type, false);
  if (def.callsBack) return n === 0 ? 'up' : 'theirs';
  // A board has a mark for each order. A wheel is only turned, and turned back.
  if (n === 2 && def.sprite?.startsWith('prop.eg_board')) return 'at_2';
  return n % 2 ? 'down' : 'up';
}
