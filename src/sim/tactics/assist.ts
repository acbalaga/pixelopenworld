/**
 * Tactics Assist (POW-M7-05): an accessibility setting, off by default. With it on and no player
 * input, the saved Tactics set fights through `decide`. Any input hands control back at once; the
 * set takes over again after `assistResumeTicks` with no input. Assist acts only while a hostile
 * creature stands near (`nearTiles`) or one is locked: it never walks the avatar off to a fight.
 * Pure: it reads the sim and keeps only its own memory, and its commands are a player's commands.
 */
import { AUTOMATION } from '../../content/balance/automation';
import { centerPx } from '../combat/fighter';
import type { Command } from '../kernel/commands';
import { query, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { decide, newTacticsMemory, type TacticsMemory } from './decide';

const T = AUTOMATION.tactics;
const TILE = 16;

/** True when a hostile creature is near the avatar, or the avatar has a living lock. */
export function inAFight(state: SimState, who: EntityId): boolean {
  const me = centerPx(state, who);
  if (!me) return false;
  const lock = state.entities.comps.fighter[who]?.lock ?? null;
  const near = T.nearTiles * TILE;
  return query(state.entities, 'fighter', 'pos', 'ai').some((id) => {
    const f = state.entities.comps.fighter[id];
    if (state.entities.alive[id] !== true || f?.team !== 1 || f.state === 'dead') return false;
    if (id === lock) return true;
    const c = centerPx(state, id);
    return !!c && Math.hypot(c.x - me.x, c.y - me.y) <= near;
  });
}

export class TacticsAssist {
  private quiet = 0;
  private active = false;
  private memory: TacticsMemory;

  constructor(seed: number) {
    this.memory = newTacticsMemory(seed);
  }

  /** True while the Tactics set is the one fighting. */
  get acting(): boolean {
    return this.active;
  }

  /**
   * One tick. `on` is the setting; `input` is whether the player gave any input this tick.
   * Returns the commands to send in place of the mapper's (none when the player has control).
   * When the set lets go of a move, the avatar is stopped, so nothing it began runs on.
   */
  step(state: SimState, who: EntityId, on: boolean, input: boolean): Command[] {
    if (input || !on) {
      this.quiet = 0;
      return this.release();
    }
    this.quiet++;
    if (this.quiet < T.assistResumeTicks || !inAFight(state, who)) return this.release();
    this.active = true;
    return decide(state, who, state.automation.tactics.rules, this.memory);
  }

  /** Hands control back. The player's own move, if any, follows in the same tick. */
  private release(): Command[] {
    if (!this.active) return [];
    this.active = false;
    return [{ type: 'move', dir: null }];
  }
}
