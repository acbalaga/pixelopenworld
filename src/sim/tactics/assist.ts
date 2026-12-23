/**
 * Tactics Assist (POW-M7-05): an accessibility setting, off by default. With it on and no player
 * input, the saved Tactics set fights through `decide`. Any input hands control back at once; the
 * set takes over again after `assistResumeTicks` with no input. Assist acts only while a hostile
 * creature stands near (`nearTiles`) or one is locked: it never walks the avatar off to a fight.
 * Pure: it reads the sim and keeps only its own memory, and its commands are a player's commands.
 */
import { AUTOMATION } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import { centerPx } from '../combat/fighter';
import type { Command } from '../kernel/commands';
import { query, type EntityId } from '../kernel/entities';
import type { SimState } from '../state';
import { decide, newTacticsMemory, tacticsRefused, type TacticsMemory } from './decide';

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

/** The action a tick's commands begin, by its Tactics id, or null for an attack or a step. */
function began(
  state: SimState,
  who: EntityId,
  cmds: readonly Command[],
  backed: boolean,
): string | null {
  if (backed) return 'backOff';
  for (const c of cmds) {
    if (c.type === 'dodge') return 'dodgeAway';
    if (c.type === 'technique') return 'technique';
    if (c.type === 'use') {
      const item = state.entities.comps.inventory[who]?.slots[c.slot]?.item ?? '';
      const food = ITEMS[item]?.food;
      return food && food.hp > 0 ? 'eat' : 'drink';
    }
  }
  return null;
}

export class TacticsAssist {
  private quiet = 0;
  private active = false;
  private memory: TacticsMemory;
  private rest: 'dungeon' | 'boss' | null = null;
  private last: string | null = null;

  constructor(seed: number) {
    this.memory = newTacticsMemory(seed);
  }

  /** True while the Tactics set is the one fighting. */
  get acting(): boolean {
    return this.active;
  }

  /** Why the set stands down in the fight at hand (a dungeon room, a boss near), or null. */
  get resting(): 'dungeon' | 'boss' | null {
    return this.rest;
  }

  /**
   * The action other than a plain attack that began this tick, or null: what the HUD says, so a
   * player can see their rules at work (POW-M8-29).
   */
  get did(): string | null {
    return this.last;
  }

  /**
   * One tick. `on` is the setting; `input` is whether the player gave any input this tick.
   * Returns the commands to send in place of the mapper's (none when the player has control).
   * When the set lets go of a move, the avatar is stopped, so nothing it began runs on.
   */
  step(state: SimState, who: EntityId, on: boolean, input: boolean): Command[] {
    this.last = null;
    this.rest = null;
    if (input || !on) {
      this.quiet = 0;
      return this.release();
    }
    this.quiet++;
    if (this.quiet < T.assistResumeTicks || !inAFight(state, who)) return this.release();
    this.rest = tacticsRefused(state, who);
    if (this.rest) return this.release();
    this.active = true;
    const backing = this.memory.backUntil;
    const out = decide(state, who, state.automation.tactics.rules, this.memory);
    this.last = began(state, who, out, this.memory.backUntil !== backing);
    return out;
  }

  /** Hands control back. The player's own move, if any, follows in the same tick. */
  private release(): Command[] {
    if (!this.active) return [];
    this.active = false;
    return [{ type: 'move', dir: null }];
  }
}
