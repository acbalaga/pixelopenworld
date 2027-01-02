import { indexed } from '../content/regionIndex';
import { PACK_REGIONS, packs } from '../platform/world/packs';
import { markCrossing, setRegionHint } from '../platform/world/regionHint';
import { ART_LATER } from '../render/artGroups';
import { SaveManager } from '../save';
import { arriveAt as startDoorstep } from '../sim/doorstep';
import { crossRegion } from '../sim/regionCross';
import { demoteAll } from '../sim/travelers/entities';
import { showTravelCard } from '../ui/dom/travelCard';

import type { Saving } from './saving';
import type { Scene } from './scene';

export interface CrossOutDeps {
  root: HTMLElement;
  saves: SaveManager | null;
  saving: Saving;
  bring: (groups: readonly string[]) => Promise<void>;
  /** The page was asked for a land by name (`?region=`), so the next one is too. */
  byName: boolean;
}

export type CrossOut = ReturnType<typeof createCrossOut>;

/**
 * Crossing into another region (POW-M8-10 part A): the world moves in the sim, the save is
 * written, and the page starts again in the region entered, the same way any start does. A
 * travel card covers the gap. Without saving (`?nosave=1`, free flight) the start is told where.
 */
export function createCrossOut({ state, who }: Scene, deps: CrossOutDeps) {
  const { root, saves, saving, bring, byName } = deps;
  let busy = false;
  const go = async (
    to: string,
    at: { x: number; y: number },
    boat?: Parameters<typeof crossRegion>[3],
  ): Promise<void> => {
    if (busy) return;
    busy = true;
    showTravelCard(root, indexed('region', to)?.name ?? to);
    // Every region's content is registered before the world moves: the region entered reads its
    // own pack at once (its rooms, its people), and the save written next carries goods and
    // requests from wherever the player has been, as a start with `visited` loads them all.
    const missing = await packs.loadAll(PACK_REGIONS);
    // Its art too: the next page starts with it, and could not start without (POW-M12-11).
    if (missing.length === 0) await bring(ART_LATER).catch(() => missing.push('art'));
    if (missing.length > 0) {
      // Not loaded (no network and nothing cached): the player stays where they are.
      console.error(`region content did not load: ${missing.join(', ')}`);
      root.querySelector('.pow-travel')?.remove();
      busy = false;
      // The way is there to try again, once they have stepped off it (POW-M8-32).
      state.crossing = undefined;
      startDoorstep(state, who);
      return;
    }
    demoteAll(state);
    crossRegion(state, to, at, boat);
    setRegionHint(to);
    markCrossing(to);
    await saving.now();
    const url = new URL(location.href);
    if (byName || !saves) url.searchParams.set('region', to);
    url.searchParams.delete('at');
    // A dev boarding would board again at the far side and sail straight back.
    url.searchParams.delete('aboard');
    if (!saves) url.searchParams.set('at', `${at.x},${at.y}`);
    location.replace(url.toString());
  };
  return { go, busy: () => busy };
}
