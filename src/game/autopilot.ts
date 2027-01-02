import { TACTICS_STRINGS } from '../content/strings/tactics';
import { anyInput, takesOver } from '../platform/input/actions';
import type { Command } from '../sim/kernel/commands';
import { PatrolDriver, takesControl } from '../sim/patrol/drive';
import { TacticsAssist } from '../sim/tactics/assist';
import { Notices } from '../ui/dom/notices';
import { MessageRouter } from '../ui/messages/router';

import type { InputRecord } from '../platform/input/actions';
import type { Scene } from './scene';

/** Patrol and Tactics Assist, which play while the player does not, and what the HUD says of them. */
export function createAutopilot(
  { state, who, settings }: Scene,
  router: MessageRouter,
  notices: Notices,
) {
  const assist = new TacticsAssist(state.seed);
  /** What the HUD last said of Tactics: that it has the fight, and why it stands down. */
  let assistOn = false;
  let assistRest: 'dungeon' | 'boss' | null = null;
  const patrol = new PatrolDriver(state.seed);
  /** Dev builds: the inputs that last stopped Patrol, so a test can show why. */
  let stoppedBy: string[] = [];
  /** The commands they add to a tick, given what the player did in it. */
  const step = (given: readonly Command[], rec: InputRecord): Command[] => {
    // Tactics Assist (POW-M7-05): with no input this tick, the saved set fights.
    const touched = takesControl(given) || anyInput(rec);
    // Patrol (POW-M7-06) walks and fights on its own; any input stops it first, but opening or
    // closing the Menu does not.
    const takeover = takesControl(given) || takesOver(rec);
    if (takeover && state.automation.patrol.zone !== null) {
      stoppedBy = [...given.map((c) => c.type), ...(takesOver(rec) ? ['keys'] : [])];
    }
    const patrolled = patrol.step(state, who, takeover);
    const assisted =
      state.automation.patrol.zone !== null && !touched
        ? []
        : assist.step(state, who, settings.get().tacticsAssist, touched);
    // The HUD says when the set takes over, what it does, and when it stands down (M8-29).
    if (assist.acting !== assistOn) {
      assistOn = assist.acting;
      if (assistOn) {
        router.post({ lane: 'floater', text: TACTICS_STRINGS.took, key: 'tactics' });
        assistRest = null;
      }
    }
    if (assist.did)
      router.post({
        lane: 'floater',
        text: TACTICS_STRINGS.did.replace(
          '{what}',
          TACTICS_STRINGS.actions[assist.did] ?? assist.did,
        ),
        key: `tactics.${assist.did}`,
      });
    if (assist.resting && assist.resting !== assistRest) {
      assistRest = assist.resting;
      notices.toast(TACTICS_STRINGS.rests[assistRest] ?? '', 'tactics.rest');
    }
    return [...patrolled, ...assisted];
  };
  return { step, stoppedBy: () => stoppedBy };
}
