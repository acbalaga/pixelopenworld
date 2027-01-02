import { bringHomeWorks } from '../sim/homeHook';
import { LATE_PAGES } from '../ui/dom/latePages';

/** How long to wait before asking again, ms. */
const RETRY_MS = 15_000;

/**
 * Fetches the late text and puts it in place (`content/late`). It is precached for offline play like
 * every other chunk; if it cannot be had, it is asked for again until it comes.
 */
export async function loadLateText(): Promise<void> {
  try {
    const [text, tally, home, works, guide, crew, far, road, roads] = await Promise.all([
      import('../content/late'),
      import('../ui/dom/tallyPage'),
      import('../ui/dom/landPage'),
      import('../sim/homeWorks'),
      import('../ui/dom/workersPage'),
      import('../ui/menu/workersModel'),
      import('../ui/dom/farPage'),
      import('../ui/dom/caravanPage'),
      import('../ui/menu/caravanModel'),
    ]);
    text.bringLateText();
    LATE_PAGES.tally = { page: tally.tallyPage, sheet: tally.tallySheet };
    bringHomeWorks(works.homeCommand);
    LATE_PAGES.home = { page: home.landPage, signature: home.landSignature, reset: home.resetLand };
    LATE_PAGES.workers = {
      page: guide.workersPage,
      signature: crew.guideView,
      stopped: crew.stoppedText,
      hired: crew.hiredText,
    };
    LATE_PAGES.far = { page: far.farPage, signature: far.farSignature };
    LATE_PAGES.caravans = {
      page: road.caravanPage,
      signature: road.caravanSignature,
      shown: roads.caravansShown,
      reset: road.resetCaravan,
    };
  } catch {
    setTimeout(() => void loadLateText(), RETRY_MS);
  }
}
