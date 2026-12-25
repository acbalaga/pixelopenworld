import { bossTable } from '../../content/registry';
import { TECHNIQUES } from '../../content/combat/techniques';
import { CALLOUT_STRINGS } from '../../content/strings/callouts';
import { TECHNIQUE_STRINGS } from '../../content/strings/techniques';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';

/** The callouts of the boss a creature kind fights as, from the loaded packs. */
const calloutsOf = (creature: string): Readonly<Record<string, string>> | undefined =>
  Object.values(bossTable()).find((b) => b.creature === creature && b.callouts)?.callouts;

/**
 * What to shout over someone's head for one sim event (G4 playtest), or null: the avatar's own
 * technique names, and a boss's signature moves. Read-only, so it can sit on the render side.
 */
export function calloutFor(
  state: SimState,
  avatar: number,
  e: SimEvent,
): { id: number; text: string; boss: boolean } | null {
  if (e.type === 'techniqueUsed') {
    if (e.who !== avatar) return null;
    const t = TECHNIQUES[e.technique];
    const text = t ? TECHNIQUE_STRINGS[t.nameKey] : undefined;
    return text ? { id: e.who, text, boss: false } : null;
  }
  // Second Breath says so when it catches you (POW-M9-10B).
  if (e.type === 'secondBreath') {
    const text = TECHNIQUE_STRINGS['technique.mending_second_breath.name'];
    return e.who === avatar && text ? { id: e.who, text, boss: false } : null;
  }
  if (e.type === 'attackStarted') {
    const kind = state.entities.comps.combatant[e.id]?.kind;
    const key = kind ? calloutsOf(kind)?.[e.attack] : undefined;
    const text = key ? CALLOUT_STRINGS[key] : undefined;
    return text ? { id: e.id, text, boss: true } : null;
  }
  return null;
}
