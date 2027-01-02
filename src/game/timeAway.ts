import { AUTOMATION as A } from '../content/balance/automation';
import { packsFor } from '../content/regionIndex';
import { WELCOME_STRINGS } from '../content/strings/welcome';
import { TrustedClock, mergeClockMemory, readDeviceClock } from '../platform/clock';
import { packs, settleWhenPacksLoad } from '../platform/world/packs';
import { reportBoot } from '../shared/boot';
import { wake as wakeNow } from '../sim/automation/sleep';
import type { Command } from '../sim/kernel/commands';
import { capTicks, settle as settleGap } from '../sim/settle';
import { collectAll } from '../sim/settle/collect';
import { type SimState } from '../sim/state';
import { showSleepCard } from '../ui/dom/sleepCard';
import { showWelcomeBack } from '../ui/dom/welcomeBack';
import { clockView } from '../ui/menu/model';
import { MessageRouter } from '../ui/messages/router';

import type { ClockMemory } from '../platform/clock';
import type { EntityId } from '../sim/kernel/entities';

export interface TimeAwayDeps {
  state: SimState;
  who: EntityId;
  root: HTMLElement;
  clock: TrustedClock;
  send: (c: Command) => void;
}

/** What happened while nobody played: the card shown in sleep, and the gap since the last session. */
export function createTimeAway({ state, who, root, clock, send }: TimeAwayDeps) {
  // The sleep card (POW-M7-14): up while the avatar sleeps by choice, with one Wake button.
  let sleepCard: { close: () => void } | null = null;
  const closeSleepCard = (): void => {
    sleepCard?.close();
    sleepCard = null;
  };
  const openSleepCard = (): void => {
    closeSleepCard();
    const until = state.automation.sleep?.until ?? clock.trustedNow();
    const left = Math.max(0, until - clock.trustedNow());
    const at = clockView(state.worldTick + Math.round((left * 30) / 1000)).hhmm;
    sleepCard = showSleepCard(root, at, () => send({ type: 'wake' }));
  };
  /**
   * Time away (POW-M7-07): the Routines work the gap at the offline efficiency, then one panel. Resolves
   * with how long it was, ms, or null when nobody was at work.
   */
  const settle = async (
    memory: ClockMemory | null,
    router: MessageRouter,
    regionId: string,
  ): Promise<number | null> => {
    const lastSession = mergeClockMemory(memory, readDeviceClock());
    if (!lastSession) return null;
    // Settlement reads the crowd's home and this region (POW-M8-00). Boot has already loaded both
    // packs; if one were missing, time away would not be counted this session, nothing would be
    // guessed, and the System channel would say so.
    const away = await settleWhenPacksLoad(
      packs,
      packsFor(regionId),
      () => {
        const granted = clock.claimOffline((capTicks(state) / 30) * 1000);
        // A sleep that was running when the game closed settles from where it began (M7-14).
        const from = state.automation.sleep?.from ?? lastSession.lastTrustedNow;
        return settleGap(state, from, lastSession.lastTrustedNow + granted);
      },
      () => router.post({ lane: 'chat', channel: 'system', text: WELCOME_STRINGS.deferred }),
    );
    const worked = away !== null && (away.workers.length > 0 || away.patrol !== undefined);
    // Nobody on a Routine or on Patrol means nothing to report: the game just opens.
    if (away && worked && away.awayMs >= A.welcome.minMinutes * 60_000) {
      reportBoot('title');
      await showWelcomeBack(root, away, capTicks(state) / A.hourTicks);
    }
    if (away) {
      collectAll(state, who);
      // Still asleep: wake in the bed once the time is up, else show the card again.
      const sl = state.automation.sleep;
      if (sl && clock.trustedNow() >= sl.until) wakeNow(state, who);
    }
    return away && worked ? away.awayMs : null;
  };
  return { openSleepCard, closeSleepCard, settle };
}
