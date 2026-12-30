import { BATTLE_STRINGS } from '../../content/strings/battle';
import { outmatched } from '../../sim/combat/outmatched';
import type { SimState } from '../../sim/state';

/**
 * Says what the mark by a name shows (POW-M11-03, `hud/combatHud`): the lock frame is drawn, so a screen
 * reader can't read it. It speaks once for each creature locked on to.
 */
export class LockNote {
  private readonly el = document.createElement('p');
  private last: number | null = null;

  constructor(root: HTMLElement) {
    this.el.className = 'pow-sr';
    this.el.setAttribute('role', 'status');
    root.appendChild(this.el);
  }

  update(state: SimState, who: number): void {
    const lock = state.entities.comps.fighter[who]?.lock ?? null;
    if (lock === this.last) return;
    this.last = lock;
    const c = lock === null ? undefined : state.entities.comps.combatant[lock];
    this.el.textContent =
      c && lock !== null && outmatched(state, who, lock) ? BATTLE_STRINGS.outmatched(c.name) : '';
  }
}
