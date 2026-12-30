/** Short words shown over a fighter for what just happened in a fight. Drawn in pixel text. */
export const BATTLE_STRINGS = {
  perfect: 'PERFECT',
  block: 'BLOCK',
  parry: 'PARRY',
  guardBroken: 'GUARD BROKEN',
  stagger: 'STAGGERED',
  absorbed: 'ABSORBED',
  caught: 'CAUGHT',
  /** For a screen reader, when the creature locked on to has the mark by its name. */
  outmatched: (name: string) => `${name}: far above your weapon.`,
} as const;
