import { findCreature } from '../../content/registry';
import { AUTOMATION } from '../../content/balance/automation';
import { PATROL_STRINGS as PS } from '../../content/strings/patrol';
import type { SimEvent } from '../../sim/kernel/events';
import { handKills, patrolChecks, zoneHere } from '../../sim/patrol/requirements';
import type { SimState } from '../../sim/state';

const fill = (t: string, v: Record<string, string | number>): string =>
  t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

/** A zone's name in words. */
export const zoneName = (zone: string): string => PS.zones[zone] ?? zone;
const creatureName = (id: string): string => findCreature(id)?.name ?? id;

/** The Routines tab's Patrol card (POW-M7-06). */
export interface PatrolView {
  title: string;
  note: string;
  running: boolean;
  /** Each requirement in words, met or not. Empty while it runs. */
  needs: { text: string; ok: boolean; mark: string }[];
  /** True when the button may be pressed: it runs, or every requirement is met. */
  canPress: boolean;
  button: string;
}

/**
 * The Patrol card: shown while the avatar stands in a Patrol zone or Patrol runs. Null otherwise.
 * Pure.
 */
export function patrolView(state: SimState, who: number): PatrolView | null {
  const p = state.automation.patrol;
  const zone = p.zone ?? zoneHere(state, who);
  if (!zone) return null;
  const name = zoneName(zone);
  if (p.zone !== null)
    return {
      title: fill(PS.title, { zone: name }),
      note: fill(PS.running, { zone: name }),
      running: true,
      needs: [],
      canPress: true,
      button: PS.stop,
    };
  const want = AUTOMATION.patrol.handKills;
  const needs = patrolChecks(state, who, zone).map((c) => {
    const text =
      c.need === 'bestiary' && c.creature
        ? fill(PS.needs.bestiaryShort, {
            want,
            creature: creatureName(c.creature),
            have: handKills(state, c.creature),
          })
        : fill(PS.needs[c.need], { want });
    return { text, ok: c.ok, mark: c.ok ? PS.met : PS.unmet };
  });
  return {
    title: fill(PS.title, { zone: name }),
    note: fill(PS.note, { zone: name }),
    running: false,
    needs,
    canPress: needs.every((n) => n.ok) && !state.automation.sleep,
    button: PS.start,
  };
}

/** The HUD line for a Patrol event, or null for any other event. */
export function patrolNotice(state: SimState, e: SimEvent): string | null {
  if (e.type === 'patrolStarted') return fill(PS.started, { zone: zoneName(e.zone) });
  if (e.type === 'patrolStopped') return PS.stopped[e.why] ?? null;
  if (e.type === 'patrolRefused') {
    const t = PS.refused[e.why];
    if (!t) return null;
    const want = AUTOMATION.patrol.handKills;
    return e.creature
      ? fill(t, { want, creature: creatureName(e.creature), have: handKills(state, e.creature) })
      : fill(t, { want });
  }
  return null;
}
