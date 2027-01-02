// The game on the page: it starts the world, runs the loop, and joins the sim to the canvas, the sheets,
// the input, the sound and the saves.
//
// Options on the page address, in dev and e2e builds only (`shared/build`):
//   ?region=    start in another baked region (`slice` is the test map; dev regions start with `dev_`)
//   ?at=x,y     start at a world tile
//   ?nosave=1   neither load nor save
//   ?foes=0     no creatures
//   ?skip=1     go past the title
//   ?fly=1      no collision, fast, no creatures, no saving
//   ?auto=1     fly a fixed loop without input (for the frame-rate check)
import { followVolumes } from '../platform/audio/volumes';
import { cloudDabs, flameDabs, markDabs } from '../render/cloudArt';
import { findCreature, findNpc, npcTable, hasPack } from '../content/registry';
import { fixtureFrame, openingFrame } from '../render/fixtureFrame';
import coreUrl from '../../baked/atlas-core.png?url';
// Whisperwood's creatures (POW-M8-03) have their own atlas, so the core one keeps its room.
import region2Url from '../../baked/atlas-region-2.png?url';
import region3Url from '../../baked/atlas-region-3.png?url';
import region4Url from '../../baked/atlas-region-4.png?url';
import region5Url from '../../baked/atlas-region-5.png?url';
import region6Url from '../../baked/atlas-region-6.png?url';
import region7Url from '../../baked/atlas-region-7.png?url';
import region8Url from '../../baked/atlas-region-8.png?url';
import region9Url from '../../baked/atlas-region-9.png?url';
import region10Url from '../../baked/atlas-region-10.png?url';
import dungeonUrl from '../../baked/atlas-dungeon.png?url';
import uiUrl from '../../baked/atlas-ui.png?url';
import frameImg from '../../baked/ui-frame-base.png?url';
import panelBase from '../../baked/ui-panel-base.png?url';
import panelPressed from '../../baked/ui-panel-pressed.png?url';
import { randomDoll, type DollSpec } from '../content/dolls/parts';
import { FONTS } from '../content/fonts';
import { arrowFrame } from '../content/sprites/gen/projectiles';
import { PALETTE } from '../content/sprites/palette';
import { TRAVELER_SHIMMER } from '../content/sprites/travelerShimmer';
import { identitiesOf } from '../sim/travelers/generate';
import { visitorSpot } from '../sim/visits';
import { demoteAll, profileOf, travelerViews } from '../sim/travelers/entities';
import { FORM_IDS, formFlag } from '../content/forms';
import { FORM_S } from '../content/strings/forms';
import { formOf } from '../sim/forms';
import { paleness, scents } from '../render/formView';
import { pillarFrame } from '../ui/menu/roomsModel';
import { PILLAR } from '../content/world/shutRooms';
import { scriptEl, scriptSay } from '../ui/dom/script';
import { marksMet } from '../ui/menu/loreModel';
import { feetTile, entityFlooded, nextTurns } from '../sim/tide';
import { PLAIN_TABLETS } from '../content/strings/lorePage';
import { RAIL_STRINGS } from '../content/strings/rails';
import { railFacing, railNet } from '../sim/railRide';
import { leftCartNear } from '../sim/systems/rails';
import { BOAT_STRINGS } from '../content/strings/boats';
import { ANIMAL_NAMES, PEN_STRINGS } from '../content/strings/husbandry';
import { COOK_STRINGS, FARM_STRINGS } from '../content/strings/farming';
import { isDish } from '../sim/cooking';
import { MARKET_STRINGS } from '../content/strings/market';
import { EVENT_STRINGS } from '../content/strings/events';
import { PLACE_NAMES } from '../content/chat/names';
import { playerFighting } from '../sim/chat/common';
import { openOffer } from '../sim/chat/social';
import { hailable } from '../sim/chat/talk';
import { PIT_HONOR_NAMES, PIT_STRINGS } from '../content/strings/pit';
import { GUILD_STRINGS } from '../content/strings/guild';
import { GUILDS } from '../content/travelers/guilds';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { farLandNow, farSim } from '../sim/far/hook';
import { stoneIn, stoneName } from '../sim/waystoneAt';
import { farNotice } from '../ui/messages/farNotice';
import { farView } from '../render/farHook';
import { drawFarLight } from '../render/farSights';
import { LockNote } from '../ui/dom/lockNote';
import { PartyFrames } from '../ui/dom/partyFrames';
import { BUTTON_ICONS } from '../content/ui/buttonIcons';
import { SIGN_STRINGS } from '../content/strings/signs';
import { LATE } from '../content/strings/late';
import { loadLateText } from '../platform/lateText';
import { LateCode } from '../platform/lateCode';
import { ART_FAR, ART_FIRST, ART_LATER, artFor } from '../render/artGroups';
import { BELL_ORDER } from '../content/world/dungeons/west';
import { TECHNIQUES } from '../content/combat/techniques';
import { BUILD_LABEL, BUILD_ID } from '../shared/version';
import { attachInput } from '../platform/input/dom';
import { sfxFor, hapticFor, vibrate } from '../platform/combatFx';
import { CommandMapper } from '../platform/input/sampler';
import { buttonAt, computeLayout, contextNear, inRect, type Rect } from '../platform/input/layout';
import { StepPointer } from '../platform/input/stepPointer';
import { type ButtonId, emptyRecord, anyInput, takesOver } from '../platform/input/actions';
import { startBrowserLoop } from '../platform/loop';
import {
  PERSIST_AFTER_SECONDS,
  captureInstallPrompt,
  fillOffline,
  persistenceAsked,
  registerServiceWorker,
  requestPersistence,
  takeUpdateNote,
} from '../platform/pwa';
import { itemName, shownTitle, clockView } from '../ui/menu/model';
import {
  TrustedClock,
  deviceTzOffsetMin,
  browserClockEnv,
  dateAt,
  mergeClockMemory,
  readDeviceClock,
  writeDeviceClock,
} from '../platform/clock';
import { worldTickAt, currentWeather } from '../sim/time';
import { bitingAt, gatherSweep } from '../sim/gathering';
import { FARMING } from '../content/balance/farming';
import { TAMING } from '../content/balance/taming';
import { FAIR, PERFORM, SCORING, SUMMER, WINTER } from '../content/balance/festivals';
import { fairOnAt, summerOnAt, winterOnAt } from '../sim/fairDay';
import { companionDrawList, sweepAt } from '../sim/taming';
import { mastered } from '../sim/combat/knowledge';
import { glints } from '../sim/glint';
import { tamingToast } from '../ui/menu/tamingToast';
import { caravanToast } from '../ui/menu/caravanWords';
import { homesteadToast, penName } from '../ui/menu/homesteadModel';
import { fairToast } from '../ui/menu/fairToast';
import { FISHING as FISH_BAL } from '../content/balance/fishing';
import { FISH_STRINGS } from '../content/strings/fishing';
import { FURNITURE_STRINGS } from '../content/strings/furniture';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import {
  drawGatherMeter,
  drawSongMeter,
  drawReelMeter,
  faded,
  meterRect,
  moveNeedle,
  type Draws,
} from '../render/actionMeter';
import { UI_BALANCE } from '../content/balance/ui';
import { FRIEND_STRINGS } from '../content/strings/friends';
import { MAIL_STRINGS } from '../content/strings/mail';
import { STATIONS } from '../content/items/stations';
import { activeStep, craftMeter } from '../sim/crafting';
import { NEEDLE_STEPS, PRESS_STEPS, TAP_STEPS, needleStart, stepWaits } from '../sim/craftSteps';
import { pressPlays } from '../sim/pressPlays';
import type { SaveTime } from '../save/types';
import { attachAudioLifecycle, createGameAudio } from '../platform/audio';
import { Listener } from '../platform/audio/scene';
import { browserSettingsEnv, MAX_KEPT, MAX_WATCHED, SettingsStore } from '../platform/settings';
import {
  createSettingsBackend,
  persistSettings,
  restoreSettings,
} from '../platform/settingsStorage';
import { atlasLoader, type Manifest } from '../render/atlas';
import { loadBakedManifest } from '../render/bakedManifest';
import { Camera } from '../render/camera';
import { Notices } from '../ui/dom/notices';
import { FIXTURES } from '../content/world/fixtures';
import { CROPS, CROP_NAMES } from '../content/farming/crops';
import { SQUARES, isWet, stageOf } from '../sim/farming';
import { HANGING_LANTERN, MOTH_LANTERN, lanternAhead, liveLanterns } from '../sim/lanterns';
import { modPct, pathMods } from '../sim/mods';
import { PEN_H, PEN_W } from '../sim/husbandry';
import { litFor } from '../sim/systems/dungeon';
import { rideProgress } from '../sim/systems/lift';
import { MINE_STRINGS } from '../content/strings/mines';
import { groundSheet, landEnd, mapMask } from '../ui/menu/mapGround';
import { roomAt as regionRoomAt, OUTDOORS } from '../content/world/rooms';
import { UI_STRINGS } from '../content/strings/ui';
import { PATHS } from '../content/paths';
import { PATH_STRINGS } from '../content/strings/paths';
import { chooseTextRenderer } from '../ui/text/rule';
import { fill } from '../content/strings/skills';
import { pinnedLine, requestNotice, waitText } from '../sim/requestLog';
import type { TradePrefs } from '../ui/dom/shopPanel';
import { PinnedLine } from '../ui/dom/ambient';
import { drawFloaters } from '../ui/messages/floaters';
import { quickCount, quickItem, quickNext, quickSecond, quickSlotOf } from '../ui/hud/quickSlot';
import { quiverOf, tierInUse } from '../sim/quiver';
import { calloutFor } from '../ui/combat/callout';
import { lanesFor, minimapRect } from '../ui/messages/layout';
import { MessageRouter } from '../ui/messages/router';
import { MessageView } from '../ui/messages/view';
import { confirmRetire } from '../ui/dom/retire';
import { runFrontEnd, type FrontEndResult } from '../ui/dom/frontEnd';
import { atlasArt } from '../ui/dom/sceneArt';
import { lastPlace } from '../ui/menu/lastPlace';
import { installUprightCard } from '../ui/dom/upright';
import { reportBoot } from '../shared/boot';
import {
  AutoSaver,
  checkSaveSupport,
  createStorage,
  IdbKeyStore,
  loadDeviceKey,
  newSaveId,
  SaveManager,
  SecureCodec,
  type SaveReason,
  type SavePlain,
} from '../save';
import { showRecover, showUnsupported } from '../ui/dom/saveNotices';
import { showWelcomeBack } from '../ui/dom/welcomeBack';
import { patrolNotice } from '../ui/menu/patrolModel';
import { capTicks, settle, type SettleReport } from '../sim/settle';
import { PACK_REGIONS, packs, settleWhenPacksLoad } from '../platform/world/packs';
import { WELCOME_STRINGS } from '../content/strings/welcome';
import { indexed, packsFor } from '../content/regionIndex';
import { showSleepCard } from '../ui/dom/sleepCard';
import { wake as wakeNow } from '../sim/automation/sleep';
import { collectAll } from '../sim/settle/collect';
import { AUTOMATION as A } from '../content/balance/automation';
import { validateSave, intact } from '../save/integrity';
import { exportBytes, exportFileName, planImport, type ImportPlan } from '../save/exportImport';
import { needsEveryRegion } from '../save/regions';
import { warmSealMaterial } from '../save/seal/source';
import {
  browserReminderStore,
  loadReminder,
  reminderDue,
  saveReminder,
} from '../platform/exportReminder';
import { download, showReminder } from '../ui/dom/backup';
import { TEST_BUILD, testParams } from '../shared/build';
import { findAvatar } from '../shared/summary';
import { CombatFeedback } from '../render/feedback';
import type { SkillFx } from '../render/skillFx';
import { NameTags, TAG_LINE, keepOut, type NameTag } from '../render/nameTags';
import { shotSprite } from '../render/shots';
import { PanelCache } from '../ui/panel';
import { drawCanvasButton, type ButtonKit } from '../ui/hud/canvasButton';
import { drawFoeBars, drawLockFrame } from '../ui/hud/combatHud';
import { instantButtons } from '../ui/hud/instantButtons';
import { Hud, POOLS_HEIGHT, STATUS_HEIGHT } from '../ui/hud/hud';
import { Minimap } from '../ui/dom/minimap';
import { singularBanner } from '../ui/menu/singularModel';
import { MAP_STRINGS } from '../content/strings/map';
import { acrossBlock, travelBlock } from '../sim/systems/waystones';
import { HUB_STONES, WAYSTONES } from '../content/world/waystones';
import { arriveAt as startDoorstep } from '../sim/doorstep';
import { crossRegion, placeOf } from '../sim/regionCross';
import {
  clearRegionRetry,
  markCrossing,
  mayRetryRegion,
  regionHint,
  setRegionHint,
  takeCrossing,
} from '../platform/world/regionHint';
import { showTravelCard } from '../ui/dom/travelCard';
import { MapImage } from '../render/mapImage';
import { countRevealed } from '../sim/world/fog';
import { mapPercentOf } from '../ui/menu/mapModel';
import { requestMarks } from '../ui/menu/questMarks';
import {
  applyPaletteVars,
  applyPanelImages,
  applyPixelScale,
  applySettings,
  createOverlay,
} from '../ui/dom/overlay';
import { attachSwipe } from '../platform/input/swipe';
import { SkillFeed } from '../ui/hud/skillFeed';
import { PixelFont } from '../ui/text/pixelFont';
import { drawTelegraphs, drawTells } from '../render/telegraph';
import { drawCommitMarks, drawWarnings } from '../render/warning';
import { ChunkRenderer, TILE_PX } from '../render/chunks';
import { DropIcons } from '../render/dropIcons';
import { lightLevel, skyOverlays } from '../render/grade';
import { LightIndex } from '../render/lights';
import { CROWN_JUMP, UNDERCROFT } from '../content/world/undercroftStairs';
import { PIECE_LINES } from '../content/strings/itemsUndercroft';
import { drawHeed, isUnder, jarLight, underView } from '../render/under/hook';
import { WeatherFx } from '../render/weatherFx';
import { INDOOR_LIGHT, LIGHTS, type LightDef } from '../content/world/atmosphere';
import type { FxFixture, FxPen } from '../render/dungeonFx';
import { traceBeams } from '../sim/systems/beams';
import { BEACON_LIT_FLAG, LANDMARK_BALANCE } from '../content/balance/landmarks';
import { TIME, type Weather, WEATHER } from '../content/balance/time';
import { isSwimming } from '../sim/swim';
import { inPieces } from '../sim/bossFires';
import { handLight } from '../sim/undercroft';
import { thawedAt } from '../sim/slide';
import { badWaterAt, clearedAt, inWater, wadingAt } from '../sim/mireWater';
import { divePoint, isDiving } from '../sim/dive';
import { onStilts } from '../sim/stilts';
import { MIRE_STRINGS } from '../content/strings/mire';
import { CROWN_STRINGS } from '../content/strings/crown';
import { DESERT_STRINGS } from '../content/strings/desert';
import { FROST_STRINGS } from '../content/strings/frost';
import type { CampId } from '../content/world/camps';
import { isHot } from '../sim/desert';
import { partNow } from '../sim/evening';
import { FROST } from '../content/balance/frost';
import { SLED_RUNS } from '../content/world/sledRuns';
import { exposureOf } from '../sim/cold';
import { isClimbing } from '../sim/climb';
import { isSledding } from '../sim/sled';
import { Terrain } from '../content/world/tileset';
import { berthTile } from '../sim/boats';
import { HAZARDS, hazardBlocks } from '../content/sea';
import { newBoat } from '../sim/boatState';
import { BOAT_TIERS, WAKE_ASTERN } from '../content/balance/boats';
import { DOCK_BY_ID } from '../content/boats';
import { SWIM } from '../content/balance/swim';
import { TIDE_STRINGS } from '../content/strings/tide';
import { DollFactory } from '../render/dollSprite';
import type { DevOverlay } from '../dev/overlay';
import { Canvas2DRenderer, Layer } from '../render/renderer';
import { edgeMarker, type PlaceBox } from '../render/edgeMarker';
import { isJump } from '../render/interp';
import { FOG_RING_BOX, fogRingStones } from '../content/sprites/gen/landmarks';
import { readSafeInsets, watchViewport } from '../render/viewport';
import { createAvatar } from '../sim/avatar';
import { isPresent } from '../sim/fixturePresent';
import { giverMarks, type GiverMark } from '../sim/giverMarks';
import { SKILLS } from '../content/skills';
import { TECHNIQUE_STRINGS } from '../content/strings/techniques';
import { chooseWake } from '../sim/world/wake';
import { ORIGINS, wakesFor } from '../content/world/origins';
import { WAKE_TABLES } from '../content/world/wake';
import { ORIGIN_STRINGS } from '../content/strings/origins';
import { MirrorPanel } from '../ui/dom/mirror';
import { ITEMS_BALANCE } from '../content/balance/items';
import { ITEMS } from '../content/items';
import { ITEM_STRINGS } from '../content/strings/items';
import { NODES } from '../content/items/recipes';
import { dollWithGear, wornIn, type Worn } from '../render/gearDoll';
import { madeItems } from '../sim/ledger';
import { addItem, mealWait, newInventory } from '../sim/items';
import type { Command } from '../sim/kernel/commands';
import { cardinalOf } from '../sim/combat/fighter';
import { hasShield } from '../sim/combat/guard';
import { px } from '../sim/kernel/fixed';
import { createDemoState, deserializeState, hashState, type SimState } from '../sim/state';
import { stepWorld } from '../sim/step';
import { TACTICS_STRINGS } from '../content/strings/tactics';
import { TRACK_DONE_TILES, readTrack, whereAbouts } from '../ui/menu/mapTags';
import { TacticsAssist } from '../sim/tactics/assist';
import { PatrolDriver, takesControl } from '../sim/patrol/drive';
import { contextTarget } from '../sim/systems/interact';
import { TileWorld } from '../sim/world/world';
import { browserLoader, type ChunkLoader } from '../platform/world/loader';
import { ChunkStreamer } from '../platform/world/streamer';
import { fitDungeons } from '../sim/world/dungeonRepair';
import { fitLand } from '../sim/world/landRepair';
import { newStream } from '../sim/world/stream';
import { chunkOfPx } from '../sim/world/window';
import { CHUNK_TILES } from '../sim/world/chunk';

/** Buttons the touch layer skips: none, or the context button when there is nothing to use. */
const NO_HIDDEN: ReadonlySet<ButtonId> = new Set();
const CONTEXT_HIDDEN: ReadonlySet<ButtonId> = new Set<ButtonId>(['context']);

/** The tail behind the player's bolts, by school. Arrows fly clean. */
const BOLT_TAIL: Readonly<Record<string, string>> = {
  ember: PALETTE[22] as string,
  tide: PALETTE[14] as string,
  gale: PALETTE[15] as string,
  stone: PALETTE[18] as string,
  hexing: PALETTE[26] as string,
};
/** The tail of a wand's or staff's bolt with no school behind it. */
const BOLT_PLAIN = PALETTE[27] as string;

/** Auto flight: a loop through the nine chunks, in world px, one waypoint per entry. */
const LOOP: readonly [number, number][] = [
  [200, 200],
  [768, 200],
  [1340, 200],
  [1340, 768],
  [1340, 1340],
  [768, 1340],
  [200, 1340],
  [200, 768],
  [768, 768],
];

/** Button labels: dark brown on the parchment buttons (D38). */
const LABEL = PALETTE[50] as string;
const INK = PALETTE[3] as string;
const DARK = PALETTE[0] as string;
const GOLD = PALETTE[47] as string;
const HURT = PALETTE[22] as string;
const GREY = PALETTE[2] as string;
const LABELS: Record<string, string> = {
  // Technique buttons show what they do: Lunge, Fire (Ember bolt).
  tech1: 'L',
  tech2: 'F',
  tech3: '3',
  tech4: '4',
  dodge: 'D',
  guard: 'G',
  context: 'E',
  menu: 'M',
  bag: 'B',
  swap: 'S',
  attack: 'A',
};
// Anim sets are indexed up, down, right, left; the sim facing is N, E, S, W (0, 2, 4, 6).
const FACE_NAME = { 0: 'up', 2: 'right', 4: 'down', 6: 'left' } as const;

/** The avatar component of a state, or null. */
function state0Avatar(st: SimState): { handle: string } | null {
  const id = findAvatar(st);
  return id === null ? null : (st.entities.comps.avatar[id] ?? null);
}

/** How long the start waits for the sheets' code, for art before it says so, and between tries. ms. */
const LATE_SHEETS_MS = 8_000;
const ART_CARD_MS = 400;
const ART_RETRY_MS = 3_000;

export async function startGame(canvas: HTMLCanvasElement): Promise<void> {
  const params = testParams();
  // What the browser tests read off the canvas. A player's build writes none of it.
  const marks: DOMStringMap = TEST_BUILD ? canvas.dataset : {};
  // Installable and offline (M2-05). The note says a new build took over since the last launch.
  captureInstallPrompt();
  const updated = takeUpdateNote(BUILD_ID);
  const auto = params.get('auto') === '1';
  const fly = auto || params.get('fly') === '1';
  // Saves: `?nosave=1` turns loading and saving off (for screenshots and tools). Free flight never saves.
  const savesWanted = !(fly || params.get('nosave') === '1');
  // Startup reads the art, the region index and the saves at once, not one after another
  // (POW-M7-12). The shell already asked the browser to preload the art. Each finished part
  // fills the splash bar.
  // The region to start in (POW-M8-10 part A): `?region=` for tools and tests, else the one played
  // last. The save has the last word below: a save in another region reloads into it once.
  const regionParam = /^[a-z][a-z0-9_]*$/.test(params.get('region') ?? '')
    ? (params.get('region') as string)
    : null;
  // A land this build does not have (a hand-made save named one) would fail every start from here on.
  const hint = regionHint();
  const hinted = hint && (packs.has(hint) || (TEST_BUILD && packs.ready(hint))) ? hint : null;
  const regionId = regionParam ?? hinted ?? 'dawnmeadow';
  // A crossing reloaded the page into this region: go straight back in under a travel card.
  const crossedInto = takeCrossing();
  const artP = loadBakedManifest<
    Manifest & {
      fonts: typeof FONTS;
      tiles: Record<string, { sprite: string; frame: string; offset?: [number, number] }>;
    }
  >().then(async (m) => {
    // Only the art the title and every land share (POW-M12-11). What else the start needs is known
    // once the save is read, and the rest comes in behind.
    const { atlas, bring } = atlasLoader(m, {
      core: coreUrl,
      ui: uiUrl,
      'region-2': region2Url,
      'region-3': region3Url,
      'region-4': region4Url,
      'region-5': region5Url,
      'region-6': region6Url,
      'region-7': region7Url,
      'region-8': region8Url,
      'region-9': region9Url,
      'region-10': region10Url,
      dungeon: dungeonUrl,
    });
    await bring(ART_FIRST);
    return { m, atlas, bring };
  });
  // Region content loads with its region (POW-M8-00): the packs for this region, for the crowd's
  // home (Dawnmeadow) and for any region whose creatures visit it (`packsFor`) are fetched now,
  // beside the art and the saves, and registered before anything reads them. Offline they come from
  // the service worker's precache.
  const packsP = packs.loadAll(packsFor(regionId)).then((missing) => {
    if (missing.length > 0) throw new Error(`region content did not load: ${missing.join(', ')}`);
  });
  const regionP = browserLoader().then(async (loader) => ({
    loader,
    regionManifest: await loader.manifest(regionId),
  }));
  // Neither is awaited on the unsupported-browser path below; keep a failure there quiet.
  artP.catch(() => undefined);
  regionP.catch(() => undefined);
  packsP.catch(() => undefined);
  // The worker's own downloads wait until the page has what the title needs, on a first visit.
  registerServiceWorker(Promise.allSettled([artP, packsP]));
  // The Menu and the sheets come in behind the title (POW-M12-11).
  const sheets = new LateCode(() => import('../ui/dom/lateSheets'));
  if (savesWanted) {
    // A browser that cannot keep a safe save says so. It never stores one in the clear.
    const support = await checkSaveSupport();
    if (!support.ok) {
      applyPaletteVars(document.documentElement);
      showUnsupported(support.missing);
      reportBoot('title');
      return;
    }
  }
  // Trusted time (tech/02): the boot sync starts now and settles before the world starts, so the
  // game never waits on the network for more than its timeout and plays fine with none.
  const clock = new TrustedClock(browserClockEnv());
  const bootSync = clock.sync();
  const deviceKey = savesWanted ? loadDeviceKey(new IdbKeyStore()) : null;
  // A player who has been in another region may carry its requests, Threads and goods: every region's
  // content is registered before their save is checked or played, so nothing they hold is looked up in
  // a pack not loaded, and nothing honest is flagged (POW-M9-20).
  let contentMissing: Error | null = null;
  const everyRegion = async (): Promise<void> => {
    const missing = await packs.loadAll(PACK_REGIONS);
    if (missing.length === 0) return;
    contentMissing = new Error(`region content did not load: ${missing.join(', ')}`);
    throw contentMissing;
  };
  const contentFor = async (raw: SavePlain): Promise<void> => {
    if (needsEveryRegion(raw)) await everyRegion();
  };
  /** A backup file, checked before anything is replaced. */
  const openBackup = (bytes: Uint8Array): Promise<ImportPlan> =>
    planImport(
      bytes,
      undefined,
      () => clock.trustedNow(),
      contentFor,
      (r) => packs.has(r),
    );
  const saves = savesWanted
    ? new SaveManager({
        codec: new SecureCodec(() => deviceKey as Promise<CryptoKey>, true),
        storage: createStorage(),
        now: () => clock.trustedNow(),
        newId: newSaveId,
        ready: contentFor,
        // Dev builds check every save as it is written and warn, so a legitimate change that
        // would trip a rule is found by the developer, not by a player.
        ...(import.meta.env.DEV
          ? {
              audit: (plain: SavePlain): void => {
                const found = validateSave(plain);
                if (!found.ok)
                  console.warn(
                    `[integrity] this save would be flagged: ${found.reasons.map((r) => `${r.code} (${r.detail})`).join('; ')}`,
                  );
              },
            }
          : {}),
      })
    : null;
  // Fetch the seal material now, while online, so an import at the title works with no network.
  if (savesWanted) void warmSealMaterial();
  await packsP;
  let loaded = null as Awaited<ReturnType<SaveManager['load']>>;
  let loadFailed = false;
  if (saves) {
    try {
      loaded = await saves.load();
    } catch {
      // Not the save's fault: the start fails, as it does when the region itself cannot be fetched.
      if (contentMissing) throw contentMissing;
      loadFailed = true;
    }
  }
  let restored: SimState | null = null;
  if (loaded) {
    try {
      restored = deserializeState(loaded.plain.sim);
      if (findAvatar(restored) === null) restored = null;
    } catch {
      restored = null;
    }
  }
  // The save stands in another region than the page started in (a lost hint, an older tab): reload
  // into the save's region once. A dev start with `?region=` crosses the save there instead.
  if (restored && placeOf(restored) !== regionId) {
    const savedIn = placeOf(restored);
    if (!regionParam && mayRetryRegion()) {
      setRegionHint(savedIn);
      if (crossedInto) markCrossing(savedIn);
      location.reload();
      return;
    }
    restored.region = savedIn;
    const hub = WAYSTONES[regionId]?.find((w) => w.id === (HUB_STONES[regionId] ?? ''));
    crossRegion(restored, regionId, hub ? { x: hub.x, y: hub.y + 2 } : { x: 8, y: 8 });
  }
  clearRegionRetry();
  setRegionHint(regionId);
  // A save that a dev start crossed into another region just now has been somewhere too.
  if (restored?.visited !== undefined) await everyRegion();
  reportBoot('saves');
  const { m, atlas, bring } = await artP;
  reportBoot('art');
  void sheets.load();
  // A game that has only ever been at home needs only the home's art to start; anyone who has been
  // further may carry anything from anywhere (the rule their content follows, `needsEveryRegion`).
  // Asked for now, so it is nearly always in by the time the title is left.
  const neededArt = (): readonly string[] => artFor(regionId, restored?.visited !== undefined);
  const artComing = bring(neededArt()).catch(() => undefined);
  // The world streams in around the avatar (M4-03). `?region=` picks another baked region, for
  // tools and tests (dev regions are served by the dev server and the preview only).
  const { loader, regionManifest } = (await regionP) as {
    loader: ChunkLoader;
    regionManifest: Awaited<ReturnType<ChunkLoader['manifest']>>;
  };
  reportBoot('region');
  // The world loads after the title, so a first launch starts the region download now, while the
  // player is at the title screen. Without it a first start that goes offline before login has no
  // chunks. Later launches find the region cached and this returns at once.
  const homeIn = loader
    .status(regionManifest)
    .then((st) => (st.complete ? undefined : loader.prefetch(regionManifest)))
    .catch(() => undefined);
  // Then the other lands, for play with no connection: the worker keeps them a file at a time, and
  // the page takes their art from there. Nothing here is waited for.
  void Promise.all([artComing, homeIn]).then(async () => {
    await fillOffline();
    // The Unwritten's creatures too, for the book of whoever has been out there.
    const rest = restored?.far ? [...ART_LATER, ...ART_FAR] : ART_LATER;
    for (const g of rest) await bring([g]).catch(() => undefined);
  });
  const world = new TileWorld();
  // No chunk is put in the world before its region's pack is registered (POW-M8-00). There are no
  // borders between baked regions yet, so dev builds can fake one for tests: `?packborder=
  // whisperwood@12` treats chunks from column 12 east as Whisperwood's.
  const border = import.meta.env.DEV
    ? /^([a-z][a-z0-9_]*)@(\d+)$/.exec(params.get('packborder') ?? '')
    : null;
  const streamer = new ChunkStreamer(loader, regionManifest, world, {
    packs,
    ...(border
      ? {
          regionOf: (cx: number): string =>
            cx >= Number(border[2]) ? (border[1] as string) : regionManifest.region,
        }
      : {}),
  });
  // Made land has no edge (POW-M11-02), so neither do its camera and its room.
  const extent = regionManifest.made ? { w: 2 ** 24, h: 2 ** 24 } : regionManifest.chunks;
  const from = regionManifest.made ? -(2 ** 24) * CHUNK_TILES : 0;
  const worldW = extent.w * CHUNK_TILES * TILE_PX;
  const worldH = extent.h * CHUNK_TILES * TILE_PX;

  const renderer = new Canvas2DRenderer(canvas);
  renderer.setAtlas(atlas);
  const camera = new Camera(worldW, worldH);
  const nameTags = new NameTags();
  const chunkRenderer = new ChunkRenderer(atlas, world, m.tiles);
  chunkRenderer.beyondEdge = streamer.beyondEdge;
  // Lights that map tiles make (torches, lit windows) are indexed as chunks arrive (M4-09).
  const lightIndex = new LightIndex();
  // The map picture reads each chunk as it arrives. Ground uncovered in an earlier session is read
  // from the chunk cache when the Map opens (M4-06).
  const mapImage = new MapImage(regionManifest.chunks.w, regionManifest.chunks.h);
  if (regionManifest.roadCells) mapImage.setAlwaysShown(regionManifest.roadCells);
  streamer.onChunk = (c) => {
    farSim(state)?.clears(state, c);
    lightIndex.add(c);
    mapImage.setChunk(c);
  };
  streamer.onDrop = (cx, cy) => {
    chunkRenderer.drop(cx, cy);
    lightIndex.remove(cx, cy);
  };
  const weatherFx = new WeatherFx(() => Math.random());

  const startGear0 = { ...newInventory().equipment };
  const rand = ((): (() => number) => {
    let s = (Math.random() * 1e9) >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();
  const dolls = new DollFactory(atlas, m);
  // Audio exists from the start so the first tap, on the title screen, can unlock it.
  const audio = createGameAudio();
  attachAudioLifecycle(audio);
  audio.setMusic('music.title', 0);
  const listener = new Listener(audio);
  // The DOM layer comes up first: the title and setup screens are DOM too.
  const root = createOverlay();
  // A phone held sideways is covered by the upright card, and the world holds behind it (D35).
  const upright = installUprightCard();
  applyPaletteVars(document.documentElement);
  applyPanelImages(document.documentElement, panelBase, panelPressed, frameImg);

  /** Part of a look's front view, for the small pictures in setup and at the mirror. */
  const paintCrop = (canvas: HTMLCanvasElement, look: DollSpec, x: number, y: number): void => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dolls.still(ctx, look, 'idle_down', -x, -y);
  };
  const sceneArt = atlasArt(atlas, m.fonts.large);

  /** Paints the setup preview (24 x 32) facing `dir` from the preview doll's idle frame. */
  const paintPreview = (canvas: HTMLCanvasElement, dir: 'down' | 'right' | 'up' | 'left'): void => {
    const a = atlas.anim('char.setup', `idle_${dir}`);
    const h = atlas.animFrame(a, 0);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    // The left view is the right one mirrored.
    if (atlas.animFlip(a)) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(
      atlas.image(h),
      atlas.srcX(h),
      atlas.srcY(h),
      atlas.width(h),
      atlas.height(h),
      0,
      0,
      atlas.width(h),
      atlas.height(h),
    );
    ctx.restore();
  };

  // The front end: title, then setup for a new character or a short connecting beat for a saved
  // one. Developer parameters (`?at=`, `?foes=`, `?nosave=`, `?fly=`, `?skip=1`) go straight in.
  const direct =
    fly || crossedInto !== null || ['at', 'foes', 'nosave', 'skip'].some((k) => params.has(k));
  let entry: Extract<FrontEndResult, { mode: 'new' }> | null = null;
  let previewDolls: ReturnType<typeof dolls.create> | null = null;
  /** The preview doll, made on first use (setup makes it; a loaded game makes it for the mirror). */
  const previewDolls0 = (): NonNullable<typeof previewDolls> =>
    (previewDolls ??= dolls.create('char.setup', randomDoll(rand)));
  if (!direct) {
    const savedAvatar = restored ? state0Avatar(restored) : null;
    previewDolls = dolls.create('char.setup', randomDoll(rand));
    const frontEnd = runFrontEnd({
      root,
      updated,
      importer: {
        planImport: openBackup,
        hasSave: () => loaded !== null,
        // At the title the import becomes the save to continue from, with no reload: the loaded
        // save and state are replaced here, and the title then steps into the world.
        applyImport: async (plan) => {
          if (!saves) throw new Error('saving is off');
          await saves.importSave(plan.plain);
          loaded = await saves.load();
          restored = loaded ? deserializeState(loaded.plain.sim) : null;
          if (restored && findAvatar(restored) === null) restored = null;
        },
      },
      exportSaved: async () => {
        if (!loaded) throw new Error('nothing to export');
        return {
          bytes: await exportBytes(loaded.plain),
          fileName: exportFileName(savedAvatar?.handle ?? 'save', dateAt(clock.trustedNow())),
        };
      },
      retire: async () => {
        if (!saves) throw new Error('saving is off');
        await saves.retire();
        loaded = null;
        restored = null;
      },
      save:
        restored && savedAvatar && loaded
          ? {
              handle: savedAvatar.handle,
              playSeconds: loaded.plain.playSeconds,
              look: loaded.plain.look,
              trust: loaded.plain.trust,
              place: lastPlace(restored, regionId, indexed('region', regionId)?.name ?? ''),
            }
          : null,
      drawPreview: (canvas, look, dir = 'down', saved = false) => {
        previewDolls0().draw(dollWithGear(look, wornIn(saved ? restored : null, startGear0)));
        paintPreview(canvas, dir);
      },
      drawCrop: paintCrop,
      art: sceneArt,
      rand,
    });
    // The title is drawn: the splash fades out over it.
    reportBoot('title');
    const result = await frontEnd;
    if (result.mode === 'new') {
      entry = result;
      // A new character starts a new game, even if an unreadable save was lying around.
      restored = null;
      saves?.startFresh();
    }
  }
  // The newest save could not be used: say which one was loaded and why.
  if (!entry && restored && loaded?.report.fellBack) {
    // A start that skipped the title still has the splash up: it must go, or it covers this screen.
    reportBoot('title');
    await showRecover(root, loaded.report, loaded.plain.createdAt);
  }
  // A save brought in at the title may stand in another land than this page started in: the page starts
  // again there, straight into the world, as after a crossing (POW-M12-11).
  if (!entry && restored && !regionParam && placeOf(restored) !== regionId) {
    setRegionHint(placeOf(restored));
    markCrossing(placeOf(restored));
    location.reload();
    return;
  }
  // The start's art, on a line so slow that the title did not cover it: a card says where to, and it
  // is asked for until it comes. Nothing is drawn, and nothing runs, without it. The sheets' code is waited
  // for too, but not for ever: the world runs without it.
  const sheetsIn = sheets.within(LATE_SHEETS_MS);
  for (let card = false; ;) {
    const got = await Promise.race([
      Promise.all([bring(neededArt()), sheetsIn]).then(
        () => 'in' as const,
        () => new Promise<'failed'>((r) => setTimeout(() => r('failed'), ART_RETRY_MS)),
      ),
      ...(card ? [] : [new Promise<'slow'>((r) => setTimeout(() => r('slow'), ART_CARD_MS))]),
    ]);
    if (got === 'in') break;
    if (!card) {
      card = true;
      reportBoot('title');
      showTravelCard(root, indexed('region', regionId)?.name ?? regionId);
    }
  }
  root.querySelector('.pow-travel')?.remove();
  // The boot sync has had the whole title screen to finish. Offline or blocked, it just says no.
  await bootSync;
  const timeMemory = restored && loaded ? loaded.plain.time : null;
  clock.load(mergeClockMemory(timeMemory, readDeviceClock()));
  // The world clock counts from the save's epoch; a new character starts it now.
  const worldEpoch = timeMemory?.epoch ?? clock.trustedNow();
  marks.timeSynced = String(clock.isSynced());
  marks.closedMs = String(Math.round(clock.elapsedSinceLastSession()));
  /** The trusted-time record every save carries. */
  function saveTime(): SaveTime {
    const memory = clock.snapshot();
    writeDeviceClock(memory);
    return { epoch: worldEpoch, ...memory };
  }
  let baseDoll = entry ? entry.look : restored && loaded ? loaded.plain.look : randomDoll(rand);
  // A continued game starts in what the character had on when it was saved.
  const startGear = wornIn(restored, startGear0);
  const player = dolls.create('char.player', dollWithGear(baseDoll, startGear));
  /** Draws the avatar in what is worn, and says so on the canvas for the browser tests. */
  const dressPlayer = (worn: Worn): void => {
    const d = dollWithGear(baseDoll, worn);
    player.draw(d);
    marks.look = [d.top, d.topColor, d.bottom, d.bottomColor, d.mainHand, d.offHand].join(' ');
  };
  dressPlayer(startGear);
  for (const n of Object.values(npcTable())) dolls.create(`char.${n.id}`, n.doll);
  // Anim handles by sprite, action and facing, looked up once. A missing action (a rooted plant
  // has no walk) falls back to idle.
  const animCache = new Map<string, number>();
  // Doll sprites for Travelers, made when a Traveler is first seen (M5-04).
  const travelerDolls = new Set<number>();
  const travelerDoll = (slot: number, look: DollSpec): string => {
    const id = `char.traveler.${slot}`;
    if (!travelerDolls.has(slot)) {
      dolls.create(id, look);
      travelerDolls.add(slot);
    }
    return id;
  };
  /** How high a creature's picture stands over its feet, px, for the marks and bars above it. */
  const tallCache = new Map<string, number>();
  const tallOf = (id: number): number => {
    const sprite = findCreature(state.entities.comps.ai[id]?.creature ?? '')?.sprite;
    if (!sprite) return 16;
    let h = tallCache.get(sprite);
    if (h === undefined) {
      h = atlas.height(atlas.firstFrame(sprite));
      tallCache.set(sprite, h);
    }
    // An Old one stands twice as high (POW-M11-03).
    return state.entities.comps.ai[id]?.twists?.includes('old') ? h * 2 : h;
  };
  /** How high the player sits on the mount under them, px, or 0 on foot. */
  const seatOf = (): number => {
    const sprite = state.taming.mounted ? companionDrawList(state)[0]?.sprite : undefined;
    if (!sprite) return 0;
    return Math.max(0, atlas.height(atlas.firstFrame(sprite)) / 2 - TAMING.seatPx);
  };
  const animOf = (id: string, name: string, facing: number): number => {
    const dir = FACE_NAME[facing as 0 | 2 | 4 | 6];
    const key = `${id}#${name}#${dir}`;
    let h = animCache.get(key);
    if (h === undefined) {
      try {
        h = atlas.anim(id, `${name}_${dir}`);
      } catch {
        h = atlas.anim(id, `idle_${dir}`);
      }
      animCache.set(key, h);
    }
    return h;
  };

  const settings = new SettingsStore(browserSettingsEnv());
  // Settings outlive a session and a Log Out. Not part of the save (tech/01).
  if (!fly && params.get('nosave') !== '1') {
    const backend = createSettingsBackend();
    if (backend) {
      await restoreSettings(settings, backend);
      persistSettings(settings, backend);
    }
  }
  const uiImage = atlas.image(atlas.frame('ui.panel', 'base')) as HTMLImageElement;
  const panels = new PanelCache(atlas);
  const fonts = {
    small: new PixelFont(atlas, m, m.fonts.small, uiImage),
    large: new PixelFont(atlas, m, m.fonts.large, uiImage),
  };

  const probe = document.getElementById('safe-probe');
  if (!probe) throw new Error('safe-area probe missing');
  // Fetch the clear text font now, so the Menu does not flash in the fallback the first time.
  void document.fonts?.load('400 1rem "Atkinson Hyperlegible"');
  void document.fonts?.load('700 1rem "Atkinson Hyperlegible"');
  // The DOM layer: the Menu and anything else read as clear text.
  applySettings(root, settings.get());
  settings.subscribe((st) => applySettings(root, st));
  const router = new MessageRouter();
  const notices = new Notices(root, router);
  const messageView = new MessageView(root, router, settings);
  // The first line on waking is the origin's, in the notice lane (M4-19). It describes the moment.
  if (entry) {
    const first = ORIGIN_STRINGS[ORIGINS[entry.origin]?.firstLineKey ?? ''];
    if (first) router.post({ lane: 'notice', text: first, key: 'origin.first' });
  }
  // The hint on show, so it is posted once and retracted when the sim drops it.
  let shownHint: string | null = null;
  const fit = (v: Parameters<Canvas2DRenderer['resize']>[0]): void => {
    renderer.resize(v);
    applyPixelScale(root, v.scale / v.dpr);
    camera.setView(v.width, v.height, v.portrait);
  };
  // Region download (M4-03): after the start window is in, fetch the rest of the region in the
  // background so it plays with no network. A pinned region is also marked, and kept.
  let cacheMode = '';
  const syncRegionCache = (): void => {
    const st = settings.get();
    const pinned = st.pinnedRegions.includes(regionId);
    const mode = `${st.prefetchRegions}|${pinned}`;
    if (mode === cacheMode) return;
    cacheMode = mode;
    void loader.pin(regionId, pinned).catch(() => {});
    if (st.prefetchRegions || pinned) void loader.prefetch(regionManifest).catch(() => {});
  };
  settings.subscribe(syncRegionCache);
  setTimeout(syncRegionCache, 1500);
  const vp = watchViewport(probe, fit);
  fit(vp.current);
  // Whether a shield is worn, so the Guard button exists. Kept current by the tick.
  let shieldWorn = false;
  // Whether the second quick slot is earned (Spare Hand, POW-M9-10B).
  let spareHand = false;
  const input = attachInput(canvas, {
    leftHanded: () => settings.get().handedness === 'left',
    scheme: () => settings.get().controlScheme,
    guard: () => shieldWorn,
    spare: () => spareHand,
    hudScale: () => settings.get().hudScale,
    buttonScale: () => settings.get().buttonScale,
    keysEnabled: () =>
      !menuOpen &&
      !notices.tabletOpen &&
      !talkOpen &&
      !mirrorOpen &&
      !cardOpen &&
      !mailOpen &&
      !partyOpen &&
      !guildOpen &&
      !pitOpen &&
      !plotOpen &&
      !houseOpen &&
      !pieceOpen &&
      !penOpen &&
      !boatOpen &&
      !railOpen &&
      !marketOpen &&
      !quayOpen &&
      !stallOpen,
    insets: () => readSafeInsets(probe),
  });
  let menuOpen = false;
  let mirrorOpen = false;
  let talkOpen = false;
  // Who has work for the avatar (POW-M4-22D). Recomputed on a timer and when a request or Trial changes.
  let giverMarkMap = new Map<string, GiverMark>();
  let giverMarkTick = -1e9;
  let giverMarkDirty = true;

  // The avatar lives in the sim. Feet position is the bottom center of its 10 x 8 box.
  const at = params.get('at')?.split(',').map(Number);
  const hasAt = !!at && at.length === 2 && at.every(Number.isFinite);
  // A new character has its own creation seed. Developer paths without one keep seed 1.
  // Dev builds can pick the seed (`?seed=3`) to stage a crowd for a screenshot.
  const devSeed = import.meta.env.DEV ? Number(params.get('seed')) || 1 : 1;
  const state = restored ?? createDemoState(entry?.seed ?? devSeed, 0, regionId);
  // Dev builds can freeze the time of day (`?time=dawn|day|dusk|night`) and force the weather
  // (`?weather=rain`), for screenshots and the frame-rate checks.
  const wantTime = import.meta.env.DEV ? params.get('time') : null;
  const frozenTick = ((): number | null => {
    if (!wantTime) return null;
    let at = 0;
    for (const p of TIME.phases) {
      if (p.phase === wantTime)
        return Math.round((at + p.minutes / 2 - TIME.startMinute) * TIME.ticksPerMinute);
      at += p.minutes;
    }
    return null;
  })();
  const wantWeather = import.meta.env.DEV ? params.get('weather') : null;
  const crowdOff = import.meta.env.DEV && params.get('crowd') === '0';
  state.region = regionId;
  // A new game started straight into another region (a dev path) is saved as standing there.
  if (!restored) state.place = regionId === 'dawnmeadow' ? undefined : regionId;
  if (wantWeather && (WEATHER as readonly string[]).includes(wantWeather))
    state.weatherOverride = wantWeather as Weather;
  // Dev builds can start the world part way through its day (`?tick=54000` is the start of dusk),
  // and the crowd and the chat keep running, unlike `?time=`, which freezes the clock.
  const devTickOffset = import.meta.env.DEV ? Math.max(0, Number(params.get('tick')) || 0) : 0;
  const worldNow = (): number =>
    frozenTick ?? worldTickAt(clock.trustedNow(), worldEpoch) + devTickOffset;
  // The device's offset from UTC, looked up once a real minute: it only changes at a DST step.
  let tzAt = -Infinity;
  let tzMin = 0;
  const tzOffset = (nowMs: number): number => {
    if (nowMs - tzAt >= 60_000 || nowMs < tzAt) {
      tzMin = deviceTzOffsetMin(nowMs);
      tzAt = nowMs;
    }
    return tzMin;
  };
  // Dev builds can set the real local time the Travelers' schedules run on (`?localtime=HH:MM`,
  // 24 hour), without touching the device clock (Gate G5a, POW-M5-13). It shifts the clock the
  // crowd reads forward to the next time it is that hour, then time runs normally.
  const localShiftMs = ((): number => {
    const m = import.meta.env.DEV
      ? /^(\d{1,2}):(\d{2})$/.exec(params.get('localtime') ?? '')
      : null;
    // `?localshift=<minutes>` moves the same clock forward by a whole number of minutes, so a
    // screenshot can stand on a given weekday (dev builds only).
    const extra = import.meta.env.DEV
      ? Math.max(0, Math.floor(Number(params.get('localshift')) || 0)) * 60_000
      : 0;
    if (!m) return extra;
    const target = Number(m[1]) * 60 + Number(m[2]);
    if (Number(m[1]) > 23 || Number(m[2]) > 59) return 0;
    const now = clock.trustedNow();
    const cur = (((Math.floor(now / 60_000) + tzOffset(now)) % 1440) + 1440) % 1440;
    return ((target - cur + 1440) % 1440) * 60_000 + extra;
  })();
  state.worldTick = worldNow();
  // A new character wakes at one of the wake points, outside town and facing it (M4-14). A
  // developer `?at=` overrides that. A region with no wake table (dev regions) starts at its
  // first wake point.
  const wake =
    !restored && entry && !hasAt && WAKE_TABLES[regionId]
      ? chooseWake(state, wakesFor(entry.origin), regionId)
      : null;
  const savedPos = restored ? restored.entities.comps.pos[findAvatar(restored) as number] : null;
  // A start with no choice behind it (`?skip=1`, a dev path) stands by the region's hub Waystone
  // (Hearthford, Mossgate) when it has one, else at its first wake point.
  const hubId = HUB_STONES[regionId] ?? 'hearthford';
  const hub = regionManifest.waystones?.find((w) => w.id === hubId);
  const regionWake = hub ? { x: hub.x, y: hub.y + 2 } : regionManifest.wakePoints?.[0];
  const spawnTile = hasAt
    ? { x: (at as number[])[0] as number, y: (at as number[])[1] as number }
    : wake
      ? { x: wake.x, y: wake.y }
      : savedPos
        ? {
            x: Math.floor(savedPos.x / 256 / TILE_PX),
            y: Math.floor((savedPos.y / 256 - 1) / TILE_PX),
          }
        : regionWake
          ? { x: regionWake.x, y: regionWake.y }
          : { x: 48, y: 48 };
  // Stream in the window around the start before the first frame, so there is never a loading
  // screen after this point. The slice's default start is an object in the map, found once its
  // chunks are in.
  const settleAt = async (tx: number, ty: number): Promise<void> => {
    streamer.update(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
    await streamer.whenReady();
  };
  await settleAt(spawnTile.x, spawnTile.y);
  if (!restored && !hasAt && !wake && !regionWake) {
    for (const k of [...Array(regionManifest.chunks.w * regionManifest.chunks.h).keys()]) {
      const c = world.chunk(k % regionManifest.chunks.w, Math.floor(k / regionManifest.chunks.w));
      const o = c?.objects.find((ob) => ob.kind === 'spawn.player');
      if (c && o) {
        spawnTile.x = c.cx * CHUNK_TILES + o.x;
        spawnTile.y = c.cy * CHUNK_TILES + o.y;
        await settleAt(spawnTile.x, spawnTile.y);
        break;
      }
    }
  }
  state.world = world;
  // Map objects become entities as their chunks enter the window, and fold into the save's chunk
  // deltas as they leave it. `?foes=0` turns spawners off.
  state.stream = newStream(
    world,
    !fly && params.get('foes') !== '0',
    regionManifest.reachableBlocks?.fog,
  );
  // A save from before a dungeon was redrawn is fitted to it first (POW-M8-12).
  if (restored) fitDungeons(state);
  // And one from before the land was redrawn, to the land (POW-M8-35).
  if (restored) fitLand(state, regionManifest.reachableBlocks?.fog);
  const feet = { x: spawnTile.x * TILE_PX + 8, y: spawnTile.y * TILE_PX + 14 };
  const who = restored
    ? (findAvatar(restored) as number)
    : createAvatar(state, px(feet.x), px(feet.y), entry?.handle, entry?.origin);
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
    sleepCard = showSleepCard(root, at, () => pendingCommands.push({ type: 'wake' }));
  };
  /** The last time away this session, for the Routines tab's cap bar (POW-M7-20). */
  let lastAwayMs: number | null = null;
  // Time away (POW-M7-07): the Routines work the gap at the offline efficiency, then one panel.
  const lastSession = mergeClockMemory(timeMemory, readDeviceClock());
  if (restored && lastSession) {
    // Settlement reads the crowd's home and this region (POW-M8-00). Boot has already loaded both
    // packs; if one were missing, time away would not be counted this session, nothing would be
    // guessed, and the System channel would say so.
    const away = await settleWhenPacksLoad(
      packs,
      packsFor(state.region),
      () => {
        const granted = clock.claimOffline((capTicks(state) / 30) * 1000);
        // A sleep that was running when the game closed settles from where it began (M7-14).
        const from = state.automation.sleep?.from ?? lastSession.lastTrustedNow;
        return settle(state, from, lastSession.lastTrustedNow + granted);
      },
      () => router.post({ lane: 'chat', channel: 'system', text: WELCOME_STRINGS.deferred }),
    );
    const worked = away !== null && (away.workers.length > 0 || away.patrol !== undefined);
    if (away && worked) lastAwayMs = away.awayMs;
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
  }
  if (wake) {
    const a = state.entities.comps.avatar[who];
    if (a) a.facing = wake.facing as typeof a.facing;
  }
  // `?at=` also moves a loaded avatar, for screenshots and tests.
  if (restored && hasAt) {
    const p = state.entities.comps.pos[who];
    if (p) {
      p.x = px(feet.x);
      p.y = px(feet.y);
    }
  }
  // `?kit=dev` (dev builds only) adds a quick kit for screenshots and tests, recorded as seeded.
  const bag =
    restored || !import.meta.env.DEV || params.get('kit') !== 'dev'
      ? null
      : state.entities.comps.inventory[who];
  if (bag) {
    for (const [item, qty] of [
      ['item.sword_iron', 1],
      ['item.outfit_leather', 1],
      ['item.shield_wood', 1],
      ['item.raw_meat', 2],
      // A tree cannot be felled without one.
      ['item.axe_copper', 1],
    ] as const) {
      addItem(bag, item, qty);
      madeItems(state, 'seed', item, qty);
    }
  }
  // `?boats=skiff,sloop,cutter` (dev builds only) registers boats at their dock. `?aboard=<tier>`
  // boards one on the first tick, which needs the avatar at a dock.
  const boatParam = restored || !import.meta.env.DEV ? null : params.get('boats');
  if (boatParam) {
    for (const t of boatParam.split(',')) {
      if ((BOAT_TIERS as readonly string[]).includes(t)) {
        const tier = t as (typeof BOAT_TIERS)[number];
        state.boats.owned[tier] = newBoat(tier);
      }
    }
  }
  // Demo keys until the Menu exists (M1-06): G wear the next piece of gear. F is the quick slot now.
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const inv = state.entities.comps.inventory[who];
    if (!inv) return;
    if (e.code === 'KeyR') {
      baseDoll = randomDoll(rand);
      dressPlayer(inv.equipment);
    } else if (e.code === 'KeyG') {
      const slot = inv.slots.findIndex((x) => x && ITEMS[x.item]?.equip);
      if (slot >= 0) pendingCommands.push({ type: 'equip', slot });
    }
  });

  const lastDrawn = new Map<number, { x: number; y: number }>();

  // The inn mirror (M4-19): the setup editor again, minus the origin. Free.
  const mirror = new MirrorPanel(root, {
    current: () => baseDoll,
    drawPreview: (canvas, look, dir) => {
      const inv = state.entities.comps.inventory[who];
      previewDolls0().draw(dollWithGear(look, inv ? inv.equipment : startGear));
      paintPreview(canvas, dir);
    },
    drawCrop: paintCrop,
    art: sceneArt,
    rand,
    apply: (look) => {
      baseDoll = look;
      const inv = state.entities.comps.inventory[who];
      dressPlayer(inv ? inv.equipment : startGear);
      requestSave('manual');
    },
    onOpenChange: (open) => {
      mirrorOpen = open;
      if (open) input.sampler.releaseAll();
    },
  });
  // Item icons, looked up once.
  const iconCache = new Map<string, number>();
  const iconOf = (id: string): number => {
    let h = iconCache.get(id);
    if (h === undefined) {
      h = atlas.frame(id, 'base');
      iconCache.set(id, h);
    }
    return h;
  };
  const dropIcons = new DropIcons(atlas, iconOf);
  // Whisperwood's landmarks (POW-M8-02 part B): drawn above the canopy and lit at night. Each
  // stands on its tile: its sprite's bottom middle at the tile's bottom middle.
  const landmarkBoxes: (PlaceBox & { id: string; handle: number })[] =
    regionManifest.landmarkMarkers
      ? (regionManifest.landmarks ?? []).map((l) => {
          const handle = atlas.frame(`landmark.${l.id}`, 'base');
          const ring = l.id === 'fog_ring';
          const w = ring ? FOG_RING_BOX.w : atlas.width(handle);
          const h = ring ? FOG_RING_BOX.h : atlas.height(handle);
          return {
            id: l.id,
            handle,
            w,
            h,
            x: l.x * TILE_PX + 8 - (w >> 1),
            y: (l.y + 1) * TILE_PX - h,
          };
        })
      : [];
  const beaconLit = (): boolean =>
    state.entities.comps.journal[who]?.flags.includes(BEACON_LIT_FLAG) === true;
  const landmarkHandle = (b: (typeof landmarkBoxes)[number]): number =>
    b.id === 'causeway_beacon' && beaconLit()
      ? atlas.frame('landmark.causeway_beacon', 'lit')
      : b.handle;
  const ringStones = fogRingStones();
  /** The landmarks over the canopy, faded while the avatar stands under one, as crowns fade. */
  const drawLandmarks = (ax: number, ay: number): void => {
    for (const b of landmarkBoxes) {
      // The ring's stones are thin and stand round the avatar, so they never fade.
      const under =
        b.id !== 'fog_ring' && ax >= b.x && ax < b.x + b.w && ay >= b.y && ay < b.y + b.h;
      const L = LANDMARK_BALANCE;
      const alpha = (b.id === 'glimmerpool_shine' ? L.shineAlpha : 1) * (under ? L.underAlpha : 1);
      if (b.id === 'fog_ring')
        for (const p of ringStones)
          renderer.drawSprite(Layer.Overhead, b.handle, b.x + p.x, b.y + p.y, false, alpha);
      else renderer.drawSprite(Layer.Overhead, landmarkHandle(b), b.x, b.y, false, alpha);
    }
  };
  /** The caravan's smoke, marked at the screen edge from anywhere in the Glass Desert (POW-M9-06). */
  const drawCampMarker = (
    cx: number,
    cy: number,
    ax: number,
    ay: number,
    safe: { y: number; h: number },
  ): void => {
    const camp = desertView.now?.campBox(ax, ay);
    if (!camp) return;
    const L = LANDMARK_BALANCE;
    const h = iconOf('mark.mirage');
    const m = edgeMarker({ cx, cy, w: renderer.width, h: renderer.height }, camp, {
      size: atlas.width(h),
      inset: L.markerInsetPx,
      // Below the bars and the status row, and inside the phone's own safe area (POW-M8-32).
      top: safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + L.markerInsetPx,
      bottom: renderer.height - safe.y - safe.h + L.markerBottomPx,
    });
    if (m) renderer.drawSprite(Layer.Hud, h, m.x, m.y, false, 0.9);
  };
  /** Nodes, the camp pot and drops lying in the world. Drops arc out for a few ticks. */
  const drawItemsWorld = (): void => {
    const e = state.entities;
    // Hung lanterns (POW-M8-02) hang on the trunk, over it, under the roofs and crowns' fade.
    for (const l of liveLanterns(state)) {
      const h = iconOf(`icon.${(l.moth ? MOTH_LANTERN : HANGING_LANTERN).slice('item.'.length)}`);
      renderer.drawSprite(
        Layer.Overhead,
        h,
        l.x * 16 + 8 - Math.floor(atlas.width(h) / 2),
        l.y * 16 + 3,
      );
    }
    for (const id of e.comps.node.keys()) {
      const n = e.comps.node[id];
      const p = e.comps.pos[id];
      const def = n ? NODES[n.kind] : undefined;
      if (!n || !p || !def || entityFlooded(state, id)) continue;
      const sprite = state.worldTick >= n.readyAt ? def.sprite.ready : def.sprite.spent;
      // Feet at the node: centered across, with two px under the sprite's bottom edge (a 12 px icon
      // lands where it always did; a tall tree stands on its own trunk).
      const h = iconOf(sprite);
      renderer.drawSprite(
        Layer.Objects,
        h,
        Math.round(p.x / 256) - Math.floor(atlas.width(h) / 2),
        Math.round(p.y / 256) - (atlas.height(h) - 2),
      );
    }
    for (const id of e.comps.interactable.keys()) {
      const it = e.comps.interactable[id];
      const p = e.comps.pos[id];
      if (it?.kind !== 'camp_pot' || !p) continue;
      const x = Math.round(p.x / 256);
      const y = Math.round(p.y / 256);
      renderer.drawRect(Layer.Objects, x - 5, y - 6, 10, 6, DARK);
      renderer.drawRect(Layer.Objects, x - 4, y - 5, 8, 4, '#7a8088');
      renderer.drawRect(Layer.Objects, x - 3, y - 3, 6, 1, '#3a3f46');
      renderer.drawRect(Layer.Objects, x - 1, y - 1, 2, 2, '#ef8a2e');
    }
    for (const id of e.comps.pickup.keys()) {
      const k = e.comps.pickup[id];
      const p = e.comps.pos[id];
      if (!k || !p) continue;
      const pop = ITEMS_BALANCE.loot.popTicks;
      const t = Math.min(1, Math.max(0, k.age / pop));
      const lift = k.age >= pop ? 0 : Math.round(10 * 4 * t * (1 - t));
      const def = ITEMS[k.item];
      if (def) {
        // Centered on the drop by the picture's own width, so a 16 px icon does not sit left of it.
        const h = dropIcons.of(def);
        renderer.drawSprite(
          Layer.Objects,
          h,
          Math.round(p.x / 256) - Math.floor(atlas.width(h) / 2),
          Math.round(p.y / 256) - (atlas.height(h) - 2) - lift,
        );
      }
    }
  };

  /** Doors, gates, plates, blocks, chests, the tablet and the Waystone. Portals have no art. */
  const fixtureHandle = new Map<string, number>();
  const spriteFrame = (sprite: string, frame: string): number => {
    const key = `${sprite}#${frame}`;
    let h = fixtureHandle.get(key);
    if (h === undefined) {
      // A frame that is not there throws, and a throw in here stops the game from drawing. Loud while it
      // is being made and tested, and the wrong picture rather than none for whoever is playing.
      h =
        import.meta.env.DEV || atlas.has(sprite, frame)
          ? atlas.frame(sprite, frame)
          : atlas.firstFrame(sprite);
      fixtureHandle.set(key, h);
    }
    return h;
  };
  /** When each door, gate or chest opened this session, for its opening frames. */
  // The minigames read the fingers directly: a press anywhere plays them.
  const stepPtr = new StepPointer();
  let stepGeom: { x: number; y: number; w: number; h: number; k: number } | null = null;
  /** The avatar's column in CSS px, which the context button centers on; null before the first frame. */
  let contextUnder: { x: number } | null = null;
  /** The context button as drawn this frame, CSS px in the canvas, or null while hidden. */
  let shownContext: Rect | null = null;
  let holdSent = false;
  let reelSent = false;
  let lastMeter: { draw: (r: Draws) => void; until: number } | null = null;
  /** The needle of a trace or a rune (POW-M9-12), and the craft it belongs to. */
  let needle = { x: 500, y: 500, craft: -1 };
  /** The last stroke's word over the scene, and when it was judged. */
  let craftWord: { how: 0 | 1 | 2; at: number } | null = null;
  /** The buttons drawn in the last frame. A slot with nothing in it is not one. */
  const shownButtons = new Set<ButtonId>();
  /** The next tap on the world was a minigame's press, so it picks no target. */
  let pressSpent = false;
  const local = (e: PointerEvent): { x: number; y: number } => {
    const css = canvas.getBoundingClientRect();
    return { x: e.clientX - css.left, y: e.clientY - css.top };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = local(e);
    const g = stepGeom;
    const onPanel =
      !!g &&
      p.x * g.k >= g.x &&
      p.x * g.k <= g.x + g.w &&
      p.y * g.k >= g.y &&
      p.y * g.k <= g.y + g.h;
    const hit =
      shownContext && inRect(shownContext, p)
        ? 'context'
        : buttonAt(input.layout(), p, CONTEXT_HIDDEN);
    stepPtr.land(e.pointerId, p.x, p.y, hit && shownButtons.has(hit) ? hit : null, onPanel);
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    stepPtr.move(e.pointerId, p.x, p.y);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    canvas.addEventListener(type, (e) => stepPtr.lift(e.pointerId));
  window.addEventListener('blur', () => stepPtr.drop());
  const openedAt = new Map<number, number>();
  const OPENING_STEP_MS = 90;
  /**
   * A plot of the reeve's field (M6-02), from its top left px: tilled earth (darker when watered),
   * one plant on each of its six tiles at the crop's stage, or the giant over its square of four,
   * and a twinkle over a ripe crop when the avatar is near.
   */
  const drawPlot = (
    i: number,
    left: number,
    top: number,
    now: number,
    tiles: readonly [number, number] = [2, 3],
  ): void => {
    const plot = state.farm.plots[i];
    if (!plot) return;
    const small = tiles[0] === 1;
    // A homestead plot is a prepared bed from the day it is built, so the land shows what stands on it (M6-08).
    if (plot.tilled || i >= FARMING.homestead.first)
      renderer.drawSprite(
        Layer.Detail,
        spriteFrame(small ? 'plot.soil_small' : 'plot.soil', isWet(state, plot) ? 'wet' : 'dry'),
        left,
        top,
      );
    if (!plot.crop) return;
    const crop = CROPS[plot.crop];
    if (plot.giant !== undefined) {
      // The giant is drawn once, by the first plot of its square, over the middle of the four.
      const square = SQUARES[plot.giant];
      if (square?.[0] === i && crop?.giant)
        renderer.drawSprite(
          Layer.Objects,
          spriteFrame(`crop.giant_${crop.id.replace(/^crop\./, '')}`, 'base'),
          left + 40,
          top + 62,
        );
      return;
    }
    const stage = stageOf(state, plot);
    if (stage < 0) return;
    const h = spriteFrame(plot.crop, `stage_${stage}`);
    for (let j = 0; j < tiles[1]; j++)
      for (let k = 0; k < tiles[0]; k++)
        renderer.drawSprite(Layer.Objects, h, left + k * 16 + 8, top + j * 16 + 15);
    if (stage === 3 && apos) {
      const dx = apos.x / 256 - (left + 16);
      const dy = apos.y / 256 - (top + 24);
      if (dx * dx + dy * dy < SPARKLE_PX * SPARKLE_PX) {
        const t = Math.floor(now / 180) % 6;
        const sx = left + 4 + ((t * 11) % 24);
        const sy = top + 4 + ((t * 17) % 36);
        renderer.drawRect(Layer.Objects, sx, sy - 1, 1, 3, '#fff6c8', 0.9);
        renderer.drawRect(Layer.Objects, sx - 1, sy, 3, 1, '#fff6c8', 0.9);
      }
    }
  };
  /** How close the avatar must be for a ripe crop to twinkle, px. */
  const SPARKLE_PX = 56;
  /** A small integer hash for where an animal wanders: the same pen looks the same on every device. */
  const wander = (a: number, b: number): number => {
    let h = Math.imul(a + 0x9e37, 0x85ebca6b) ^ Math.imul(b + 0x7f4a, 0xc2b2ae35);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  };
  /** How long an animal takes to amble from one spot to the next, ms, and how long it stays. */
  const AMBLE_MS = 3200;
  /**
   * A pen of the reeve's (M6-03), from the top left px of its inside: the feed and water troughs
   * along the top, full or empty, and each animal ambling between spots on the grass below. Where an
   * animal stands is drawing only: the sim does not move it.
   */
  const drawPen = (k: number, left: number, top: number, now: number): void => {
    const pen = state.husbandry.pens[k];
    if (!pen) return;
    const n = pen.animals.length;
    const trough = (what: 'feed' | 'water', amount: number, x: number): void =>
      renderer.drawSprite(
        Layer.Detail,
        spriteFrame('pen.trough', `${what}_${amount > 0 ? 'full' : 'empty'}`),
        x,
        top + 2,
      );
    if (n > 0 || pen.paidUntil > 0) {
      trough('feed', pen.feed, left);
      trough('water', pen.water, left + (PEN_W - 1) * 16);
    }
    const x0 = left + 8;
    const x1 = left + PEN_W * 16 - 8;
    const y0 = top + 26;
    const y1 = top + PEN_H * 16 - 2;
    pen.animals.forEach((a, slot) => {
      const id = a.kind;
      if (id === 'animal.silkmoth') {
        // The moth frames stand in a row along the back of the pen.
        const fx = left + 24 + slot * 12;
        renderer.drawSprite(
          Layer.Objects,
          spriteFrame(id, Math.floor(now / 900) % 2 ? 'r_b' : 'r_a'),
          fx,
          top + 40,
        );
        return;
      }
      const leg = Math.floor((now + slot * 977) / (AMBLE_MS * 2));
      const t = ((now + slot * 977) % (AMBLE_MS * 2)) / AMBLE_MS;
      const spot = (j: number): { x: number; y: number } => ({
        x: x0 + wander(k * 8 + slot, j) * (x1 - x0),
        y: y0 + wander(k * 8 + slot + 31, j) * (y1 - y0),
      });
      const from = spot(leg);
      const to = spot(leg + 1);
      const moving = t < 1;
      const u = moving ? t : 1;
      const x = Math.round(from.x + (to.x - from.x) * u);
      const y = Math.round(from.y + (to.y - from.y) * u);
      const side = to.x >= from.x ? 'r' : 'l';
      const step = moving && Math.floor(now / 220) % 2 === 1 ? 'b' : 'a';
      renderer.drawSprite(Layer.Objects, spriteFrame(id, `${side}_${step}`), x, y);
    });
  };
  /**
   * The square on fair day (POW-M6-10): bunting posts, stalls, hay and the stage. Dressing only: it
   * is drawn from the calendar and holds no entity, so it comes and goes with the day and is never saved.
   */
  const drawFairDressing = (): void => {
    if (!fairOnAt(state.worldTick)) return;
    const D = FAIR.dressing;
    for (const [x, y] of D.bunting!)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    for (const [x, y] of D.stalls!)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.market_stall', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    for (const [x, y] of D.hay!)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_hay', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    const st = FAIR.stage;
    for (let j = 0; j < st.h; j++)
      for (let k = 0; k < st.w; k++)
        renderer.drawSprite(
          Layer.Detail,
          spriteFrame('prop.fair_plank', 'base'),
          (st.x + k) * 16,
          (st.y + j) * 16,
        );
  };
  /** The harbor square on the summer festival: bunting and the three buoys, from the calendar only. */
  const drawSummerDressing = (): void => {
    if (!summerOnAt(state.worldTick) || !hasPack('saltreach')) return;
    for (const [x, y] of SUMMER.dressing.bunting)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
    for (const c of SCORING.boatRace.corners)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        c.x * 16 + 8,
        c.y * 16 + 15,
      );
  };
  /** The Hearth Court on the Long Night: bunting between the braziers, from the calendar only. */
  const drawWinterDressing = (): void => {
    if (!winterOnAt(state.worldTick) || state.region !== 'frostspine') return;
    for (const [x, y] of WINTER.dressing.bunting)
      renderer.drawSprite(
        Layer.Objects,
        spriteFrame('prop.fair_bunting', 'base'),
        x! * 16 + 8,
        y! * 16 + 15,
      );
  };
  /** Where each block was last drawn, so a push is seen as a slide. Speeds in px a second. */
  const slides = new Map<number, { x: number; y: number }>();
  let slidAt = 0;
  const BLOCK_SPEED = 110;
  const CART_SPEED = 260;
  const SLIDE_MAX = 32 * TILE_PX;
  const drawFixtures = (now: number): void => {
    const e = state.entities;
    for (const id of e.comps.fixture.keys()) {
      const f = e.comps.fixture[id];
      const p = e.comps.pos[id];
      const def = f ? FIXTURES[f.kind] : undefined;
      // Under the tide a fixture is hidden until the tile dries (POW-M8-04 part C).
      if (entityFlooded(state, id)) continue;
      if (f && p && def?.type === 'plot' && def.plot !== undefined) {
        drawPlot(
          def.plot,
          Math.round(p.x / 256) - 8,
          Math.round(p.y / 256) - 16,
          now,
          def.plotTiles,
        );
        continue;
      }
      if (f && p && def?.type === 'pen' && def.pen !== undefined) {
        drawPen(def.pen, Math.round(p.x / 256) - 8, Math.round(p.y / 256) - 16, now);
        continue;
      }
      if (!f || !p || !def?.sprite) continue;
      // A depot's cart is not there while it is out on the line.
      if (def.type === 'railcart' && state.rail?.depot === def.rail) continue;
      // The slab over a hidden way is drawn only while the way is shut.
      if (def.unlockedBy && f.open) continue;
      if (def.openSprite && f.open) {
        renderer.drawSprite(
          Layer.Objects,
          spriteFrame(def.openSprite, 'base'),
          Math.round(p.x / 256),
          Math.round(p.y / 256),
        );
        continue;
      }
      let x = Math.round(p.x / 256);
      let y = Math.round(p.y / 256);
      if (def.type === 'block') {
        // A pushed block slides to its tile, and a cart runs to where it stops.
        const seen = slides.get(id);
        const step = ((now - slidAt) / 1000) * (def.rolls ? CART_SPEED : BLOCK_SPEED);
        if (seen && Math.hypot(x - seen.x, y - seen.y) < SLIDE_MAX) {
          x = seen.x + Math.max(-step, Math.min(step, x - seen.x));
          y = seen.y + Math.max(-step, Math.min(step, y - seen.y));
        }
        slides.set(id, { x, y });
        x = Math.round(x);
        y = Math.round(y);
      }
      if (def.type === 'waystone' && !def.mends) {
        const key = `${def.sprite}#glow`;
        let a = fixtureHandle.get(key);
        if (a === undefined) {
          a = atlas.anim(def.sprite, 'glow');
          fixtureHandle.set(key, a);
        }
        renderer.drawSprite(Layer.Objects, atlas.animFrame(a, now), x, y);
        continue;
      }
      // A hidden niche is drawn only once Hexing has revealed it.
      if (def.hidden && !f.revealed) continue;
      if (def.when && 'mirage' in def.when) continue;
      if ((def.present || def.when) && !isPresent(state, who, def)) continue;
      let frame = fixtureFrame(def.type, f.open);
      if (def.type === 'door' || def.type === 'gate' || def.type === 'chest') {
        // A fixture opened this session plays its opening frames first. One loaded already open
        // just shows open.
        const since = f.open ? openedAt.get(id) : undefined;
        if (since !== undefined) {
          const k = Math.floor((now - since) / OPENING_STEP_MS);
          const sprite = def.sprite;
          const step = openingFrame(def.type, k, (name) => atlas.has(sprite, name));
          if (step) frame = step;
          else openedAt.delete(id);
        }
      }
      const layer =
        def.type === 'plate' ||
        def.type === 'vent' ||
        (def.type === 'door' && frame === 'open') ||
        (def.type === 'element' && f.open && !def.hidden) ||
        def.flat ||
        (def.type === 'decor' && !def.size)
          ? Layer.Detail
          : Layer.Objects;
      const own = drawn.now?.desertFixture(state, id, now);
      if (own && own.sprite !== def.sprite) frame = 'base';
      if (def.kind === PILLAR) frame = pillarFrame(state, id);
      frame = drawn.now?.crownFrame(state, id, frame) ?? frame;
      frame = underView()?.frame(state, id, frame) ?? frame;
      renderer.drawSprite(
        layer,
        spriteFrame(own?.sprite ?? def.sprite, frame),
        x + (own?.dx ?? 0),
        y,
      );
      // A sign hangs where it was put (POW-M9-07).
      const sign = drawn.now?.signSprite(f.fed?.[0]);
      if (sign && def.type === 'slot')
        renderer.drawSprite(Layer.Objects, spriteFrame(sign, 'base'), x, y - 6);
    }
    slidAt = now;
  };

  /** What the dungeon drawings draw through (POW-M8-12). */
  const fxPen: FxPen = {
    sprite: (layer, id, frame, x, y, alpha) =>
      renderer.drawSprite(layer, spriteFrame(id, frame), x, y, false, alpha),
    rect: (...a) => renderer.drawRect(...a),
    light: (...a) => renderer.drawLight(...a),
  };
  const desertView = sheets.make((m) => new m.lateDraw.DesertView(state));
  const crownView = sheets.make((m) => new m.lateDraw.CrownView(state));
  /** The fixtures of a room by tile, as the dungeon drawings want them. */
  const fixturesIn = (r: { x0: number; y0: number; x1: number; y1: number }): FxFixture[] => {
    const out: FxFixture[] = [];
    for (const id of state.entities.comps.fixture.keys()) {
      const f = state.entities.comps.fixture[id];
      const p = state.entities.comps.pos[id];
      if (!f || !p) continue;
      const size = FIXTURES[f.kind]?.flood;
      const tx = Math.floor((p.x / 256 - ((size?.w ?? 1) - 1) * 8) / TILE_PX);
      const ty = Math.floor((p.y / 256 - 1) / TILE_PX) - ((size?.h ?? 1) - 1);
      if (tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1)
        out.push({ kind: f.kind, tx, ty, open: f.open, tilt: f.tilt });
    }
    return out;
  };

  void loadLateText();
  // The drawings of spells and skills (POW-M9-21). They come in after the start, so that a phone does not
  // wait for them; until then a skill works and goes undrawn.
  let skillFx: SkillFx | null = null;
  if (!fly)
    void import('../render/skillFx').then(
      (mod) => {
        skillFx = new mod.SkillFx(state, spriteFrame, (id) =>
          state.entities.comps.avatar[id] ? 27 : tallOf(id),
        );
      },
      () => undefined,
    );

  /** Clouds a pour left in the air (POW-M9-03 part A). */
  const BREW_MS = 1400;
  const brews: { x: number; y: number; radius: number; kind: string; born: number }[] = [];
  // Clouds: steam, and what a flask or a Fire Field leaves (`render/cloudArt.ts`).
  const drawClouds = (now: number): void => {
    const e = state.entities;
    for (const id of e.comps.cloud.keys()) {
      const c = e.comps.cloud[id];
      const p = e.comps.pos[id];
      if (!c || !p) continue;
      const x = Math.round(p.x / 256);
      const y = Math.round(p.y / 256);
      if (skillFx?.cloud(renderer, c, x, y, now, settings.get().reducedMotion)) continue;
      if (c.kind === 'double') {
        // What Afterimage leaves is the player, standing where they were (POW-M9-21).
        const a = animOf('char.player', 'idle', 4);
        const left = Math.min(1, (c.until - state.tick) / 45);
        renderer.drawSprite(Layer.Objects, atlas.animFrame(a, 0), x, y + 4, false, 0.5 * left);
        continue;
      }
      for (const d of cloudDabs(c.kind, c.radius, c.until - state.tick, now))
        renderer.drawRect(Layer.Objects, x + d.dx, y + d.dy, d.w, d.h, d.color, d.alpha);
    }
    // A wrong pour or a tub of salt: over at once in the sim, and a moment longer to the eye.
    while (brews[0] && now - brews[0].born > BREW_MS) brews.shift();
    for (const b of brews)
      for (const d of cloudDabs(b.kind, b.radius, ((BREW_MS - now + b.born) * 30) / 1000, now))
        renderer.drawRect(Layer.Objects, b.x + d.dx, b.y + d.dy, d.w, d.h, d.color, d.alpha);
    // The flame carried down the Pilgrims' Way (POW-M9-05), held up beside its bearer.
    const flame = state.flame === undefined ? undefined : e.comps.pos[state.flame];
    if (flame)
      for (const d of flameDabs(now))
        renderer.drawRect(
          Layer.Objects,
          Math.round(flame.x / 256) + 7 + d.dx,
          Math.round(flame.y / 256) - 18 + d.dy,
          d.w,
          d.h,
          d.color,
          d.alpha,
        );
    // The Bog Court's mark, over whoever carries it.
    const m = state.mark;
    const at = m && e.comps.pos[m.who];
    if (m && at)
      for (const d of markDabs((m.until - state.tick) / m.of, now))
        renderer.drawRect(
          Layer.Objects,
          Math.round(at.x / 256) + d.dx,
          Math.round(at.y / 256) - (e.comps.boss[m.who] ? 40 : 30) + d.dy,
          d.w,
          d.h,
          d.color,
          d.alpha,
        );
  };

  // Rooms: the camera is held to the room the avatar is in and snaps when it changes.
  const ROOM_PX = TILE_PX;
  // The slice's rooms (the square and the cave) exist only on the slice. Any other region is one
  // open room as big as the region, until its own interiors and dungeons register (M4-11).
  let nextPortalScan = 0;
  const regionRoom: typeof OUTDOORS = {
    id: 'room.region',
    x0: from,
    y0: from,
    x1: extent.w * CHUNK_TILES,
    y1: extent.h * CHUNK_TILES,
    outdoors: true,
  };
  const roomAt = (tx: number, ty: number): typeof OUTDOORS | null =>
    regionRoomAt(tx, ty, regionId) ?? (regionId === 'slice' ? null : regionRoom);
  const startPos = state.entities.comps.pos[who];
  let room =
    (restored && startPos
      ? roomAt(Math.floor(startPos.x / 256 / TILE_PX), Math.floor((startPos.y / 256 - 1) / TILE_PX))
      : roomAt(spawnTile.x, spawnTile.y)) ?? regionRoom;
  const enterRoom = (r: typeof OUTDOORS): void => {
    room = r;
    camera.setBounds(r.x0 * ROOM_PX, r.y0 * ROOM_PX, r.x1 * ROOM_PX, r.y1 * ROOM_PX);
    camera.snap();
  };
  if (!fly) enterRoom(room);
  const FADE_MS = 300;
  // Arriving: a short fade up from black, and the avatar materializes in a column of light.
  const MATERIALIZE_MS = 1100;
  const arriveAt = performance.now();
  let fadeAt = arriveAt;
  const born = (now: number): number => (fly ? 1 : Math.min(1, (now - arriveAt) / MATERIALIZE_MS));
  const W_STR = UI_STRINGS.world;
  let lastGatherQty = 1;

  const avatar = state.entities.comps.avatar[who];
  const apos = state.entities.comps.pos[who];
  const avel = state.entities.comps.vel[who];
  const afight = state.entities.comps.fighter[who];
  if (!avatar || !apos || !avel || !afight) throw new Error('avatar missing');

  // Control scheme changes from the Menu or the T key go to the sim as a command.
  const pendingCommands: Command[] = [];
  const aboardParam = restored || !import.meta.env.DEV ? null : params.get('aboard');
  // Chunks stream in after the first tick, so the boarding waits a moment for the sea to be there.
  if (aboardParam && (BOAT_TIERS as readonly string[]).includes(aboardParam))
    setTimeout(() => {
      pendingCommands.push({
        type: 'boat',
        op: 'board',
        tier: aboardParam as (typeof BOAT_TIERS)[number],
      });
    }, 1000);
  const assist = new TacticsAssist(state.seed);
  /** What the HUD last said of Tactics: that it has the fight, and why it stands down. */
  let assistOn = false;
  let assistRest: 'dungeon' | 'boss' | null = null;
  const patrol = new PatrolDriver(state.seed);
  /** Dev builds: the inputs that last stopped Patrol, so a test can show why. */
  let patrolStopBy: string[] = [];
  if (state.automation.sleep) openSleepCard();
  const syncScheme = (): void => {
    pendingCommands.push({ type: 'scheme', scheme: settings.get().controlScheme });
  };
  settings.subscribe(syncScheme);
  syncScheme();
  let gentle: boolean | null = null;
  const syncCold = (): void => {
    if (settings.get().gentleCold === gentle) return;
    gentle = settings.get().gentleCold;
    pendingCommands.push({ type: 'gentleCold', on: gentle });
  };
  settings.subscribe(syncCold);
  syncCold();
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyT' && !e.repeat && !menuOpen)
      settings.set({ controlScheme: settings.get().controlScheme === 'flow' ? 'classic' : 'flow' });
  });

  // The Menu (DOM). The sim is read through `read` and changed only through commands.
  const blit = (canvas: HTMLCanvasElement, handle: number): void => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      atlas.image(handle),
      atlas.srcX(handle),
      atlas.srcY(handle),
      atlas.width(handle),
      atlas.height(handle),
      0,
      0,
      atlas.width(handle),
      atlas.height(handle),
    );
  };
  const mapCtx = {
    region: regionId,
    regionName: indexed('region', regionId)?.name ?? regionId,
    chunks: regionManifest.chunks,
    landmarks: regionManifest.landmarks ?? [],
    waystones: regionManifest.waystones ?? [],
    ...(regionManifest.reachableBlocks ? { reachable: regionManifest.reachableBlocks } : {}),
    ...(regionManifest.grounds ? { grounds: regionManifest.grounds } : {}),
  };
  /** The head and shoulders of a person's idle frame, 16 x 16 from the 24 x 32 doll frame. */
  const drawPortrait = (canvas: HTMLCanvasElement, npcId: string): void => {
    const h = atlas.animFrame(animOf(`char.${npcId}`, 'idle', 4), 0);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(atlas.image(h), atlas.srcX(h) + 4, atlas.srcY(h) + 3, 16, 16, 0, 0, 16, 16);
  };
  // Drawings that wait for the sheets' code: a craft's steps, and what only dungeons and far lands show.
  const drawn = sheets.make((m) => m.lateDraw);
  const menu = sheets.make(
    (l) =>
      new l.MenuSheet(root, {
        lastAwayMs: () => lastAwayMs,
        region: regionId,
        openTraveler: (slot) => travelerCard.do((l) => l.open(profileOf(state, slot), state)),
        map: {
          ctx: mapCtx,
          image: mapImage,
          travel: (stone, region) => {
            // A stone in another region: the trip is a crossing, which saves and starts the world there.
            if (region && region !== regionId) {
              if (acrossBlock(state, who, region, stone) !== null) return;
              menu.now?.close();
              pendingCommands.push({ type: 'travel', stone, region });
              return;
            }
            const def = stoneIn(regionId, stone);
            const block = travelBlock(state, who, stone);
            if (!def || (block !== null && block !== 'loading')) return;
            menu.now?.close();
            // Load the ground around the stone first, so the avatar lands on it and nothing hitches.
            fadeAt = performance.now();
            void streamer
              .preload(Math.floor(def.x / CHUNK_TILES), Math.floor(def.y / CHUNK_TILES))
              .then(() => pendingCommands.push({ type: 'travel', stone }))
              .catch(() => notices.toast(MAP_STRINGS.blocked.loading));
          },
          fill: async (chunks) => {
            for (const c of chunks) {
              const f = regionManifest.files.find((x) => x.cx === c.cx && x.cy === c.cy);
              if (f) mapImage.setChunk(await loader.load(regionId, f));
            }
          },
        },
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        settings,
        drawIcon: (canvas, id) => blit(canvas, atlas.frame(id, 'base')),
        drawCreature: (canvas, spriteId) => {
          try {
            const h = atlas.animFrame(animOf(spriteId, 'idle', 4), 0);
            canvas.width = atlas.width(h);
            canvas.height = atlas.height(h);
            blit(canvas, h);
          } catch {
            canvas.width = 1;
            canvas.height = 1;
          }
        },
        drawPortrait: (canvas, npcId) => {
          // Someone from a region whose art is not loaded has no picture here.
          try {
            drawPortrait(canvas, npcId);
          } catch {
            canvas.hidden = true;
          }
        },
        drawAvatar: (canvas) => blit(canvas, atlas.animFrame(animOf('char.player', 'idle', 4), 0)),
        // Log Out saves, then returns to the title screen (a fresh page start shows it).
        trust: () => saves?.currentTrust() ?? intact(),
        beforeUpdate: async () => {
          if (!saves) return;
          saver.request('manual');
          await saver.idle();
        },
        backup: {
          exportCurrent: () => exportFile(),
          planImport: openBackup,
          hasSave: () => saves !== null,
          saveBytes: () => saves?.lastBytes ?? 0,
          applyImport: async (plan) => {
            if (!saves) throw new Error('saving is off');
            await saves.importSave(plan.plain);
          },
          // The game in memory is the old one. Reloading starts from the imported save.
          onImported: () => location.reload(),
          onExported: () => markExported(),
        },
        onDeleteCharacter: () => {
          if (!saves) return;
          void confirmRetire(root, {
            handle: state0Avatar(state)?.handle ?? 'save',
            playSeconds: state.tick / 30,
            exportCurrent: () => exportFile(),
            onExported: () => markExported(),
          }).then(async (yes) => {
            if (!yes) return;
            try {
              // Let a save in flight finish, then stop all saving so the old game is not written back.
              await saver.idle();
              retired = true;
              await saves.retire();
              location.reload();
            } catch {
              retired = false;
              notices.toast(UI_STRINGS.retire.failed);
            }
          });
        },
        onLogOut: () => {
          void (async () => {
            if (saves) {
              saver.request('manual');
              await saver.idle();
            }
            location.reload();
          })();
        },
        onOpenChange: (open) => {
          menuOpen = open;
          audio.playSfx(open ? 'sfx.ui_open' : 'sfx.ui_close');
          if (open) {
            // One sheet at a time (G4 playtest): the Menu sits over a station, shop or board panel
            // that is still open, so the Menu would seem not to open. The panel closes instead.
            if (talk.now?.isOpen) talk.now?.close();
            if (board.now?.isOpen) board.now?.close();
            input.sampler.releaseAll();
            pendingCommands.push({ type: 'hint', id: 'hint.menu' });
          }
        },
      }),
  );
  const FACING = { up: 0, right: 2, down: 4, left: 6 } as const;
  // A Traveler's profile card (M5-04), opened with the context button on a promoted Traveler.
  let cardOpen = false;
  const travelerCard = sheets.make(
    (l) =>
      new l.TravelerCard(root, {
        drawDoll: (canvas, slot) => {
          const look = identitiesOf(state.seed)[slot]?.look;
          if (!look) return;
          const h = atlas.animFrame(animOf(travelerDoll(slot, look), 'idle', 4), 0);
          blit(canvas, h);
        },
        onOpenChange: (open) => {
          cardOpen = open;
          if (open) input.sampler.releaseAll();
        },
        onFriend: (slot, op) => pendingCommands.push({ type: 'friend', slot, op }),
        onTalk: (slot) =>
          messageView.talkTo(slot, identitiesOf(state.seed)[slot]?.handle ?? 'someone'),
        canTalk: (slot) => hailable(state, Infinity).includes(slot),
        onPoke: (slot) => pendingCommands.push({ type: 'poke', slot }),
        onDuel: (slot) => pendingCommands.push({ type: 'duel', slot }),
        onGuildAsk: (slot) => pendingCommands.push({ type: 'guildAsk', slot }),
        onShareFood: (slot) => pendingCommands.push({ type: 'shareFood', slot }),
        hasDish: () =>
          state.entities.comps.inventory[who]?.slots.some((s) => !!s && isDish(s.item)) ?? false,
        myGuild: () => state.guild.id,
      }),
  );
  messageView.onChip = (slot, chip) => pendingCommands.push({ type: 'chip', slot, chip });
  messageView.onHail = (slot) => pendingCommands.push({ type: 'hail', slot });
  messageView.onProfile = (slot) => travelerCard.do((l) => l.open(profileOf(state, slot), state));
  messageView.nearby = () =>
    hailable(state).map((slot) => ({
      slot,
      name: identitiesOf(state.seed)[slot]?.handle ?? 'someone',
    }));
  // The mailbox in the inn yard and the post stand in the square (M5-12).
  // The party finder in the square, and the party frames under the bars (M5-07).
  let partyOpen = false;
  const partySheet = sheets.make(
    (l) =>
      new l.PartySheet(root, {
        read: () => ({ state }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          partyOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  const partyFrames = new PartyFrames(root);
  const lockNote = new LockNote(root);
  // The market terminal (M5-10).
  let marketOpen = false;
  const drawIcon = (canvas: HTMLCanvasElement, id: string): void =>
    blit(canvas, atlas.frame(id, 'base'));
  // Keep marks and quick slot pins, for every screen that sells from the Bag (POW-M8-28).
  const tradePrefs: TradePrefs = {
    keep: () => settings.get().keepItems,
    quick: () => settings.get().quickItems,
    toggleKeep: (id) => {
      const had = settings.get().keepItems;
      settings.set({
        keepItems: had.includes(id) ? had.filter((x) => x !== id) : [...had, id].slice(-MAX_KEPT),
      });
    },
    watched: () => settings.get().watchItems,
    toggleWatch: (item) => {
      const had = settings.get().watchItems;
      settings.set({
        watchItems: had.includes(item)
          ? had.filter((x) => x !== item)
          : [...had, item].slice(-MAX_WATCHED),
      });
    },
  };
  const marketSheet = sheets.make(
    (l) =>
      new l.MarketSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        drawIcon,
        prefs: tradePrefs,
        onOpenChange: (open) => {
          marketOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // A quay stall at Port Brine (POW-M8-06 C2e).
  let quayOpen = false;
  const quaySheet = sheets.make(
    (l) =>
      new l.QuaySheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          quayOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // A market stall or the counter at home (M6-11).
  let stallOpen = false;
  const stallSheet = sheets.make(
    (l) =>
      new l.StallSheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        prefs: tradePrefs,
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          stallOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // The Pit's "Next" board (M5-30).
  let pitOpen = false;
  const pitSheet = sheets.make(
    (l) =>
      new l.PitSheet(root, {
        read: () => ({ state }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          pitOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // A plot of the reeve's field (M6-02).
  let plotOpen = false;
  const plotSheet = sheets.make(
    (l) =>
      new l.PlotSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          plotOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // The offer on the door of a house plot (M6-13).
  let houseOpen = false;
  const houseSheet = sheets.make(
    (l) =>
      new l.HouseSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          houseOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // A trophy stand, a fish tank or a bookshelf (M6-13).
  let pieceOpen = false;
  const pieceSheet = sheets.make(
    (l) =>
      new l.PieceSheet(root, {
        read: () => ({ state, who }),
        onOpenChange: (open) => {
          pieceOpen = open;
          if (open) input.sampler.releaseAll();
        },
        readPiece: (id) => lorePanel.do((l) => l.open(id)),
      }),
  );
  // Old writing, read where it stands or from a shelf at home (POW-M10-02).
  const lorePanel = sheets.make(
    (l) =>
      new l.LorePanel(root, {
        read: () => ({ state, who, player: state.entities.comps.avatar[who]?.handle ?? '' }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          pieceOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // A pen at the reeve's field (M6-03).
  let penOpen = false;
  const penSheet = sheets.make(
    (l) =>
      new l.PenSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          penOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // Boats (POW-M8-05 part B): the dry dock, a dock and the deck.
  let boatOpen = false;
  const boatSheet = sheets.make(
    (l) =>
      new l.BoatSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          boatOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // The rails (POW-M8-07 part D): a station's board.
  let railOpen = false;
  const railSheet = sheets.make(
    (l) =>
      new l.RailSheet(root, {
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          railOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  // A guild hall post (M5-08): goals, stash and leave for members, how to join for the rest.
  let guildOpen = false;
  const guildSheet = sheets.make(
    (l) =>
      new l.GuildSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          guildOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  let mailOpen = false;
  const mailSheet = sheets.make(
    (l) =>
      new l.MailSheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          mailOpen = open;
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  const talk = sheets.make(
    (l) =>
      new l.TalkSheet(root, {
        read: () => ({ state, who }),
        send: (c) => pendingCommands.push(c),
        prefs: tradePrefs,
        drawIcon: (canvas, id) => blit(canvas, atlas.frame(id, 'base')),
        drawPortrait,
        onOpenChange: (open) => {
          talkOpen = open;
          if (!open) giverMarkDirty = true;
          audio.setDucked(open);
          if (open && menu.now?.isOpen) menu.now?.close();
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  const board = sheets.make(
    (l) =>
      new l.BoardSheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        mapPercent: () =>
          mapPercentOf(state, {
            region: regionId,
            regionName: regionId,
            chunks: regionManifest.chunks,
            landmarks: [],
            waystones: [],
            ...(regionManifest.reachableBlocks
              ? { reachable: regionManifest.reachableBlocks }
              : {}),
          }),
        send: (c) => pendingCommands.push(c),
        onOpenChange: (open) => {
          talkOpen = open;
          if (open && menu.now?.isOpen) menu.now?.close();
          if (open) input.sampler.releaseAll();
        },
      }),
  );
  const pinned = new PinnedLine(root, (id) => menu.do((l) => l.openRequest(id)));
  // The minimap (M4-06): a tap opens the Map tab. It sits beside the loadout swap button.
  const minimap = new Minimap(root, mapImage, () => menu.do((l) => l.open('map')));
  let mmRevealedAt = 0;
  let mmRevealed = 0;
  let mmMarks: ReturnType<typeof requestMarks> = [];
  let mmMarksAt = -Infinity;
  attachSwipe({
    height: () => canvas.getBoundingClientRect().height,
    bottomInset: () => readSafeInsets(probe).bottom,
    onEdgeUp: () => menu.do((l) => l.open()),
    onDown: () => menu.now?.close(),
    downZone: (t) => menu.now !== null && menu.now.isOpen && menu.now.isGrip(t),
  });
  const hud = new Hud();

  // Screen tap to world px, for target lock.
  const mapper = new CommandMapper((p) => {
    const r = canvas.getBoundingClientRect();
    if (r.width === 0) return null;
    const k = renderer.width / r.width;
    return { x: Math.round(p.x * k + camera.x), y: Math.round(p.y * k + camera.y) };
  });

  followVolumes(audio, settings);
  const feedback = new CombatFeedback({ hit: INK, crit: GOLD, hurt: HURT });
  /** The player has been told their bolts are weak, and has not had Focus to spare since. */
  let dimTold = false;
  const skillFeed = new SkillFeed(router);
  const centerOf = (id: number): { x: number; y: number } | null => {
    const p = state.entities.comps.pos[id];
    return p ? { x: Math.round(p.x / 256), y: Math.round(p.y / 256) - 4 } : null;
  };

  // Dev builds can show where each chat line came from (`?chatdebug=1`).
  const chatDebug = import.meta.env.DEV && params.get('chatdebug') === '1';

  // Autosave (tech/02): every 60 seconds of play, on room changes and Trials, when the page is
  // hidden or closed. One save runs at a time. `data-saved-seq` and `data-saved-hash` let tests
  // see what was written.
  /**
   * Crossing into another region (POW-M8-10 part A): the world moves in the sim, the save is
   * written, and the page starts again in the region entered, the same way any start does. A
   * travel card covers the gap. Without saving (`?nosave=1`, free flight) the start is told where.
   */
  let crossingOut = false;
  const crossOut = async (
    to: string,
    at: { x: number; y: number },
    boat?: Parameters<typeof crossRegion>[3],
  ): Promise<void> => {
    if (crossingOut) return;
    crossingOut = true;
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
      crossingOut = false;
      // The way is there to try again, once they have stepped off it (POW-M8-32).
      state.crossing = undefined;
      startDoorstep(state, who);
      return;
    }
    demoteAll(state);
    crossRegion(state, to, at, boat);
    setRegionHint(to);
    markCrossing(to);
    if (saves) {
      saver.request('manual');
      await saver.idle();
    }
    const url = new URL(location.href);
    if (regionParam || !saves) url.searchParams.set('region', to);
    url.searchParams.delete('at');
    // A dev boarding would board again at the far side and sail straight back.
    url.searchParams.delete('aboard');
    if (!saves) url.searchParams.set('at', `${at.x},${at.y}`);
    location.replace(url.toString());
  };
  const AUTOSAVE_TICKS = 60 * 30;
  let lastSaveTick = state.tick;
  let saveGlyphAt = -1e9;
  const GLYPH_MS = 1600;
  // Set while a deleted character is being removed: nothing may write the old game back.
  let retired = false;
  const saver = new AutoSaver(
    async () => {
      if (!saves || retired) return;
      // Promoted Travelers are rebuilt from their lives and never saved: write them back first.
      demoteAll(state);
      const h = TEST_BUILD ? hashState(state) : '';
      const seq = await saves.commit({
        sim: state,
        look: baseDoll,
        playSeconds: state.tick / 30,
        time: saveTime(),
      });
      marks.savedSeq = String(seq);
      marks.savedHash = h;
    },
    () => undefined,
    () => {
      saveGlyphAt = performance.now();
    },
  );
  /** Writes the game as it is now, then seals exactly what was written. */
  async function exportFile(): Promise<{ bytes: Uint8Array; fileName: string }> {
    if (!saves) throw new Error('saving is off');
    saver.request('manual');
    await saver.idle();
    const plain = await saves.latestPlain();
    if (!plain) throw new Error('nothing to export');
    const handle = state0Avatar(state)?.handle ?? 'save';
    return {
      bytes: await exportBytes(plain),
      fileName: exportFileName(handle, dateAt(clock.trustedNow())),
    };
  }
  // The backup reminder: after 5 hours of play since the last export, ask once, dismissible.
  // Declared before the Menu uses `markExported`, so it is a function declaration.
  const reminderStore = browserReminderStore();
  let reminderShown = false;
  function playSeconds(): number {
    return state.tick / 30;
  }
  function markExported(): void {
    const id = saves?.currentSaveId();
    if (id)
      saveReminder(reminderStore, id, { exportedAt: playSeconds(), dismissedAt: playSeconds() });
    reminderShown = false;
  }
  const checkReminder = (): void => {
    const id = saves?.currentSaveId();
    if (!saves || !id || reminderShown) return;
    const st = loadReminder(reminderStore, id, playSeconds());
    if (!reminderDue(playSeconds(), st)) return;
    reminderShown = true;
    showReminder(
      root,
      async () => {
        try {
          const file = await exportFile();
          download(file.bytes, file.fileName);
          markExported();
        } catch {
          // The reminder comes back at the next check.
          reminderShown = false;
        }
      },
      () => saveReminder(reminderStore, id, { ...st, dismissedAt: playSeconds() }),
    );
  };
  // Keep the clock honest while playing: ask the server again every few minutes and whenever the
  // network comes back. A failure changes nothing.
  window.setInterval(() => void clock.sync(), 5 * 60_000);
  window.addEventListener('online', () => void clock.sync());
  // Ask the browser to keep the save from being cleared, once, after the first Trial or 15
  // minutes of play, with the reason on screen. The answer is shown in System.
  let persistDone = !saves || persistenceAsked();
  const askPersistence = (): void => {
    if (persistDone) return;
    persistDone = true;
    notices.toast(UI_STRINGS.device.asking);
    void requestPersistence();
  };
  const requestSave = (reason: SaveReason): void => {
    if (saves) saver.request(reason);
  };
  if (saves) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) requestSave('hidden');
    });
    window.addEventListener('pagehide', () => requestSave('pagehide'));
    window.setInterval(checkReminder, 60_000);
    window.setTimeout(checkReminder, 3000);
    // The crash handler writes the emergency slot, once, and touches nothing else.
    let crashed = false;
    const onCrash = (): void => {
      if (crashed || retired) return;
      crashed = true;
      void saves
        .commitEmergency({
          sim: state,
          look: baseDoll,
          playSeconds: state.tick / 30,
          time: saveTime(),
        })
        .catch(() => undefined);
    };
    window.addEventListener('error', onCrash);
    window.addEventListener('unhandledrejection', onCrash);
    if (restored) {
      marks.loadedHash = TEST_BUILD ? hashState(state) : '';
      marks.loadedSeq = String(loaded?.plain.seq ?? 0);
    } else {
      // A save that could not be used: a new game starts, and the damaged one is kept aside.
      if (loadFailed || loaded) notices.toast(UI_STRINGS.save.unreadable);
      requestSave('manual');
    }
  }

  let prev = { x: apos.x, y: apos.y };
  let waypoint = 0;
  const speedPx = auto ? 10 : 8;

  let meter: DevOverlay | null = null;
  // Dev builds load `window.__pow` on its own, and a slow machine can draw the first frame before it
  // is in. The page says it is ready only once both are, so a test never finds it missing.
  let hooksIn = !import.meta.env.DEV || fly;
  if (import.meta.env.DEV && !fly) {
    void import('../dev/slice').then((mod) => {
      mod.installSliceHooks({
        state,
        who,
        settings,
        command: (c) => pendingCommands.push(c),
        patrolStopBy: () => patrolStopBy,
        say: (from, text, opts) => {
          router.post({
            lane: 'chat',
            from,
            text,
            channel: opts?.offer ? 'local' : 'world',
            toYou: opts?.toYou === true,
          });
          if (opts?.offer)
            messageView.offer({
              slot: 0,
              from,
              chips: opts.offer,
              channel: 'local',
              until: performance.now() + UI_BALANCE.messages.chipShowMs,
            });
        },
        loadPack: (region) => packs.load(region),
      });
      hooksIn = true;
    });
  }
  if (import.meta.env.DEV) {
    void Promise.all([import('../dev/overlay'), import('../dev/crowd')]).then(([mod, crowdDev]) => {
      meter = new mod.DevOverlay(() => ({
        entities: state.entities.capacity - state.entities.free.length,
        drawCalls: renderer.drawCalls,
        logicalWidth: renderer.width,
        logicalHeight: renderer.height,
        scale: vp.current.scale,
        extra: `chunks ${world.size} built ${chunkRenderer.chunksBuilt} stalls ${chunkRenderer.stalls} | terrain blits ${renderer.terrainBlits}\n${crowdDev.crowdLines(state)}`,
      }));
    });
  }

  /** What the avatar is working on, if anything: the animation, the thing's position and its box. */
  const workOf = (): { anim: string; x: number; y: number; box: number[] } | null => {
    const e = state.entities;
    const g = e.comps.gather[who];
    if (g) {
      const n = e.comps.node[g.node];
      const p = e.comps.pos[g.node];
      const def = n ? NODES[n.kind] : undefined;
      if (def && p) {
        const x = Math.round(p.x / 256);
        const y = Math.round(p.y / 256);
        return { anim: def.workAnim, x, y, box: [x - 7, y - 11, 14, 14] };
      }
    }
    const c = e.comps.craft[who];
    const st = c ? STATIONS[c.station] : undefined;
    const ap = e.comps.pos[who];
    if (c && st && ap) {
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (const id of e.comps.interactable.keys()) {
        const it = e.comps.interactable[id];
        const p = e.comps.pos[id];
        if (it?.kind !== c.station || !p) continue;
        const d = Math.hypot(p.x - ap.x, p.y - ap.y);
        if (d < bestD) {
          bestD = d;
          best = { x: Math.round(p.x / 256), y: Math.round(p.y / 256) };
        }
      }
      if (best) return { anim: st.workAnim, ...best, box: [best.x - 8, best.y - 12, 16, 14] };
    }
    return null;
  };
  /** Hit sparks at the thing being worked: render only, off under reduced motion. */
  const sparks: { x: number; y: number; born: number }[] = [];

  const swimFrames = {
    ring: [0, 1].map((v) => atlas.frame(`fx.swim_ring_${v}`, 'base')),
    wave: [0, 1].map((v) => atlas.frame(`fx.swim_wave_${v}`, 'base')),
  };
  const mireFrames = {
    wade: [0, 1].map((v) => atlas.frame(`fx.wade_line_${v}`, 'base')),
    stilts: [0, 1, 2].map((v) => atlas.frame(`fx.stilts_${v}`, 'base')),
    bubbles: [0, 1].map((v) => atlas.frame(`fx.bubbles_${v}`, 'base')),
  };
  /** Rings a wader sends out and bubbles over a diver, each for half a second (POW-M9-02). */
  const ripples: { x: number; y: number; born: number; bubbles: boolean }[] = [];
  const drawRipples = (now: number): void => {
    while (ripples[0] && now - ripples[0].born > 500) ripples.shift();
    for (const p of ripples) {
      const k = now - p.born < 250 ? 0 : 1;
      const f = p.bubbles ? mireFrames.bubbles[k] : swimFrames.ring[k];
      renderer.drawSprite(Layer.Detail, f as number, p.x, p.y, false, k === 0 ? 0.8 : 0.4);
    }
  };
  // Frostspine (POW-M9-04): the sled under its rider, the snow it throws, and breath on cold air.
  const frostFrames = {
    sled: atlas.frame('fx.sled', 'base'),
    over: atlas.frame('fx.sled_over', 'base'),
    spray: [0, 1].map((v) => atlas.frame(`fx.sled_spray_${v}`, 'base')),
    breath: [0, 1].map((v) => atlas.frame(`fx.breath_${v}`, 'base')),
  };
  /** The cold where the avatar stands, asked of the sim twice a second, and when a breath last showed. */
  let coldNow = 0;
  let coldAskedAt = 0;
  let breathAt = 0;
  const drawBreath = (now: number, x: number, y: number): void => {
    if (now - coldAskedAt > 500) {
      coldAskedAt = now;
      coldNow = exposureOf(state, who);
    }
    if (coldNow <= 0 || isHot(state) || settings.get().reducedMotion) return;
    if (now - breathAt > 2800) breathAt = now;
    const t = now - breathAt;
    if (t > 900) return;
    const f = state.entities.comps.avatar[who]?.facing ?? 4;
    if (f === 0) return;
    const side = f === 2 ? 1 : f === 6 ? -1 : 0;
    renderer.drawSprite(
      Layer.Objects,
      frostFrames.breath[t < 400 ? 0 : 1] as number,
      Math.round(x + side * (7 + t / 180)),
      Math.round(y - 15 - t / 220),
      side < 0,
      t < 400 ? 0.8 : 0.45,
    );
  };
  /** Rime creeping in from the edges of the screen, from half cold to freezing, or a glare in the sun. */
  const drawRime = (w: number, h: number): void => {
    const k = Math.min(1, (state.frost.cold - FROST.cold.half) / FROST.cold.half);
    if (k <= 0) return;
    const c = PALETTE[isHot(state) ? 22 : 31] as string;
    for (let i = 0; i < 4; i++) {
      const d = Math.round((i + 1) * (2 + 3 * k));
      const a = 0.05 + 0.13 * k;
      renderer.drawRect(Layer.Hud, 0, 0, w, d, c, a);
      renderer.drawRect(Layer.Hud, 0, h - d, w, d, c, a);
      renderer.drawRect(Layer.Hud, 0, d, d, h - 2 * d, c, a);
      renderer.drawRect(Layer.Hud, w - d, d, d, h - 2 * d, c, a);
    }
  };
  chunkRenderer.cut = (tx, ty) =>
    state.region === UNWRITTEN && state.far?.cut?.[`${tx},${ty}`] !== undefined;
  // Only low ground, bad pools and slick ice can change, so the draw asks the sim about those tiles alone.
  chunkRenderer.mire = (tx, ty) => {
    const t = world.terrainAt(tx, ty, 0);
    // Slick ice stands under water where a fire has been at it (POW-M9-05).
    if (t === Terrain.SlickIce) return thawedAt(state, tx, ty) ? 'clean' : null;
    if (t !== Terrain.LowBog && t !== Terrain.Murk) return null;
    if (badWaterAt(state, tx, ty)) return t === Terrain.LowBog ? 'murk' : null;
    // Cleared, water stands clean: over a pool always, over low ground while it is under.
    return clearedAt(state, tx, ty) && wadingAt(state, tx, ty) ? 'clean' : null;
  };
  // The three boats' frames by facing and sail, found once (POW-M8-05 part B).
  const boatFrames = {
    wake: [0, 1].map((v) => atlas.frame(`fx.wake_${v}`, 'base')),
    hull: new Map<string, number>(),
  };
  const boatFrame = (tier: string, dir: string, sail: string): number => {
    const key = `${tier}.${dir}_${sail}`;
    let h = boatFrames.hull.get(key);
    if (h === undefined) {
      h = atlas.frame(`boat.${tier}`, `${dir}_${sail}`);
      boatFrames.hull.set(key, h);
    }
    return h;
  };
  /** Draws a boat at a tile-foot point. `face` is the avatar's facing (0 north, 2 east, 4 south, 6 west). */
  const drawBoat = (tier: string, face: number, sailUp: boolean, x: number, y: number): void => {
    const dir = face === 0 ? 'n' : face === 4 ? 's' : 'e';
    renderer.drawSprite(
      Layer.Objects,
      boatFrame(tier, dir, sailUp ? 'up' : 'down'),
      x,
      y,
      face === 6,
      1,
    );
  };
  // The cart that is out (POW-M8-07 part D). Its near side is drawn over whoever stands in it.
  const cartFrames: Record<number, number> = {
    0: atlas.frame('prop.rail_cart', 'n'),
    2: atlas.frame('prop.rail_cart', 'e'),
    4: atlas.frame('prop.rail_cart', 's'),
    6: atlas.frame('prop.rail_cart', 'e'),
  };
  const drawCart = (x: number, y: number): void => {
    const r = state.rail;
    const net = railNet(state);
    if (!r || !net) return;
    const face = railFacing(net, r.track, r.s, r.dir);
    renderer.drawSprite(Layer.Objects, cartFrames[face] as number, x, y + 1, face === 6, 1);
  };
  const hazardFrames = {
    rock: atlas.frame('sea.rock', 'base'),
    dry: atlas.frame('sea.reef_dry', 'base'),
    awash: atlas.frame('sea.reef_awash', 'base'),
  };
  /** Rocks and reefs in view (POW-M8-05 part C): a reef the tide has covered is drawn pale and flat. */
  const drawHazards = (): void => {
    const list = HAZARDS[state.region ?? ''];
    if (!list) return;
    const x0 = camera.x - 16;
    const y0 = camera.y - 16;
    const x1 = camera.x + renderer.width + 16;
    const y1 = camera.y + renderer.height + 32;
    for (const h of list) {
      const x = h.x * 16 + 8;
      const y = h.y * 16 + 14;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const f =
        h.kind === 'rock'
          ? hazardFrames.rock
          : hazardBlocks(h, state.world?.tideHeight ?? -1)
            ? hazardFrames.dry
            : hazardFrames.awash;
      renderer.drawSprite(Layer.Objects, f, x, y, false, 1);
    }
  };
  const berths = new Map<string, { x: number; y: number }>();
  /** The boats lying at their berths in view, sails down, bow east. */
  const drawBerthed = (): void => {
    if (state.region !== 'saltreach') return;
    for (const t of BOAT_TIERS) {
      const boat = state.boats.owned[t];
      if (!boat || !boat.at) continue;
      const dock = DOCK_BY_ID[boat.at];
      if (!dock) continue;
      // Low water moves a berth out to the sea.
      const at = `${dock.id}${Math.floor((state.world?.tideHeight ?? 0) / 10)}`;
      let b = berths.get(at);
      if (!b) {
        const found = berthTile(state, dock);
        if (!found) continue;
        b = found;
        berths.set(at, b);
      }
      // Tiers lying at one berth stand a little apart so each can be seen.
      const off = BOAT_TIERS.indexOf(t) * 12;
      drawBoat(t, 2, false, b.x * 16 + 8, b.y * 16 + 14 + off);
    }
  };
  const mireLine = (text: string): void => notices.toast(text, 'mire');
  const frostLine = (text: string): void => notices.toast(text, 'frost');
  // Whoever came off the edge of the Crown is told so where they come down (POW-M9-09).
  let jumped = crossedInto === UNDERCROFT;
  const drawActor = (
    spriteId: string,
    id: number,
    now: number,
    x: number,
    y: number,
    face?: number,
  ): void => {
    // A diver is under the water: only their bubbles show (POW-M9-02).
    if (isDiving(state, id) || isUnder(state, id)) return;
    const f = state.entities.comps.fighter[id];
    const v = state.entities.comps.vel[id];
    let facing = face ?? state.entities.comps.avatar[id]?.facing ?? (f ? cardinalOf(f.aim) : 4);
    const working = id === who ? workOf() : null;
    let name = 'idle';
    let t = now;
    const last = lastDrawn.get(id);
    lastDrawn.set(id, { x, y });
    const walking = last !== undefined && (last.x !== x || last.y !== y);
    if (state.entities.comps.ai[id]?.state === 'warn' && f?.state === 'idle') {
      // The warning pose: the wind-up frame, held. A creature that rears is telling you to back off.
      name = 'attack';
      t = 0;
    } else if (f?.state === 'attack') {
      name = 'attack';
      t = Math.min(Math.max(0, f.t) * (1000 / 30), 249);
    } else if (f?.state === 'dodge') {
      name = 'dodge';
      t = Math.min(Math.max(0, f.t) * (1000 / 30), 249);
    } else if (f?.state === 'hurt' || f?.state === 'stagger' || f?.state === 'dead') name = 'hurt';
    else if (id === who && working) {
      name = working.anim;
      // Face the thing being worked.
      const wx = working.x - x;
      const wy = working.y - y;
      facing = Math.abs(wx) > Math.abs(wy) ? (wx > 0 ? 2 : 6) : wy > 0 ? 4 : 0;
    } else if ((v && (v.x !== 0 || v.y !== 0)) || (!state.entities.comps.avatar[id] && walking))
      name = 'walk';
    // The body's part in a spell or skill that no swing shows (POW-M9-21). A singer on the move walks.
    const cast = id === who && !working ? skillFx?.pose(id, now) : null;
    if (cast && !(name === 'walk' && cast.name === 'work_hands')) [name, t] = [cast.name, cast.t];
    // On a wall the climber faces it, whichever way they move (POW-M9-04).
    if (id === who && isClimbing(state, id)) facing = 0;
    else if (id === who && isSledding(state, id)) facing = 4;
    const a = animOf(spriteId, name, facing);
    const dead = f?.state === 'dead';
    const twists = state.entities.comps.ai[id]?.twists;
    const twisted = twists
      ? farView()?.twists(renderer, state, id, twists, { x, y, tall: tallOf(id), facing }, now)
      : undefined;
    if (twisted?.hidden) return;
    // A blink always means "hit". A creature winding up a blow has a mark of its own (`drawTells`).
    const blink = feedback.flashing(id, now);
    // Swimming: the body bobs on a two-phase stroke, the water hides the legs to the waist and a
    // ripple spreads from the feet (POW-M8-05). The doll layers are one sprite, so the waist line
    // is the water strip drawn over the lower body, not a clipped redraw.
    const swim = id === who && isSwimming(state, id);
    // Sunken Mire (POW-M9-02): shins under in knee-deep water, or up on two poles above it.
    const wade = id === who && !swim && inWater(state, id);
    const poles = id === who && onStilts(state, id);
    // Frostspine (POW-M9-04): on a sled, the sled is under the rider and snow flies off its runners.
    const sledding = id === who && isSledding(state, id);
    const spilled = sledding && state.tick < (state.sled?.spilled ?? 0);
    if (sledding && !spilled) {
      if (v && v.y > FROST.sled.min)
        renderer.drawSprite(
          Layer.Detail,
          frostFrames.spray[Math.floor(now / 90) % 2] as number,
          x,
          y - 10,
          false,
          0.9,
        );
      renderer.drawSprite(Layer.Objects, frostFrames.sled, x, y + 2, false, 1);
    }
    // Aboard: the boat under the avatar, who sits a little higher, with a wake while it moves.
    const aboard = id === who ? state.boats.aboard : null;
    if (aboard) {
      const moving = !!v && (v.x !== 0 || v.y !== 0);
      const face = state.entities.comps.avatar[id]?.facing ?? 4;
      drawBoat(aboard, face, moving, x, y - 1);
      if (moving) {
        const k = Math.floor(now / 160) % 2;
        const back = face === 2 ? -1 : face === 6 ? 1 : 0;
        const down = face === 0 ? 1 : face === 4 ? -1 : 0;
        renderer.drawSprite(
          Layer.Detail,
          boatFrames.wake[k] as number,
          x + back * WAKE_ASTERN[aboard],
          y + down * (WAKE_ASTERN[aboard] - 4),
          false,
          0.9,
        );
      }
    }
    // Off the edge of the Crown (POW-M9-08): down and away, small and then gone.
    if (id === who && state.drift?.fall !== undefined) {
      const { drop, alpha } = drawn.now?.falling(state.drift.fall) ?? { drop: 0, alpha: 1 };
      renderer.drawSprite(
        Layer.Detail,
        atlas.animFrame(a, t),
        x,
        y + drop,
        atlas.animFlip(a),
        alpha,
      );
      return;
    }
    // In a room with a glass in it, everybody is there twice (POW-M9-07).
    const twin = dead ? null : drawn.now?.inTheGlass(state, id, facing);
    const shows = drawn.now?.bossShows(state, id);
    if (twin) {
      const g = animOf(shows ? spriteId.replace('creature.', 'fx.') : spriteId, name, twin.facing);
      renderer.drawSprite(
        Layer.Objects,
        atlas.animFrame(g, t),
        twin.x,
        twin.y,
        atlas.animFlip(g),
        0.82,
      );
    }
    // The Noon Lion at the last is only in the glass: out here there is its shadow, and nothing over it.
    if (shows === 'glass') {
      renderer.drawRect(Layer.Detail, x - 13, y - 5, 26, 7, '#2b1a4d', 0.4);
      renderer.drawRect(Layer.Detail, x - 10, y - 7, 20, 11, '#2b1a4d', 0.3);
      return;
    }
    // Manyfold shows as five, and only one of the five has a shadow (POW-M9-06). So does the Noon Lion.
    if ((spriteId === 'creature.manyfold' || shows === 'five') && !dead) {
      const b = animOf(spriteId.replace('creature.', 'fx.'), name, facing);
      for (const o of drawn.now?.manyfoldOthers(now) ?? [])
        renderer.drawSprite(
          Layer.Objects,
          atlas.animFrame(b, t),
          x + o.x,
          y + o.y,
          atlas.animFlip(b),
          0.92,
        );
    }
    const carted = id === who && state.rail?.rider === who;
    const seat = id === who ? seatOf() : 0;
    const stroke = Math.floor(now / (SWIM.strokeTicks * (1000 / 30))) % 2;
    renderer.drawSprite(
      Layer.Objects,
      atlas.animFrame(a, t),
      x,
      swim
        ? y + 4 - stroke
        : aboard
          ? y - 2
          : carted
            ? y - 6
            : poles
              ? y - 10
              : wade
                ? y + 2
                : sledding
                  ? y - 4
                  : y - seat,
      atlas.animFlip(a),
      (dead ? 0.35 : blink ? 0.45 : 1) *
        (id === who ? born(now) * (skillFx?.solid(id) ?? 1) * paleness(state, id, now) : 1),
      twisted?.scale,
      // Facing us, the mount's head is before its rider. Every other way, the rider's leg is.
      seat > 0 ? seat + (facing === 4 ? -1 : 1) : 0,
    );
    if (spilled) renderer.drawSprite(Layer.Objects, frostFrames.over, x + 9, y + 2, false, 1);
    if (carted) drawCart(x, y);
    if (poles) {
      const moving = !!v && (v.x !== 0 || v.y !== 0);
      const k = moving ? 1 + (Math.floor(now / 180) % 2) : 0;
      renderer.drawSprite(Layer.Objects, mireFrames.stilts[k] as number, x, y + 1, false, 1);
    } else if (wade)
      renderer.drawSprite(Layer.Objects, mireFrames.wade[stroke] as number, x, y + 3, false, 0.9);
    if (swim) {
      renderer.drawSprite(Layer.Detail, swimFrames.ring[stroke] as number, x, y, false, 0.8);
      renderer.drawSprite(Layer.Objects, swimFrames.wave[stroke] as number, x, y + 6, false, 1);
    }
  };

  // Auto flight: the slice's fixed loop, or a back and forth sweep across any other region.
  const loopPath: readonly [number, number][] =
    regionId === 'slice'
      ? LOOP
      : [
          [200, worldH / 2],
          [worldW - 200, worldH / 2],
          [worldW - 200, worldH / 3],
          [200, worldH / 3],
        ];
  let lastFrame = performance.now();
  let lastWorked = 0;
  startBrowserLoop(
    {
      tick: () => {
        // Crossing into another region: the world is saving and about to reload; nothing moves.
        if (crossingOut) return;
        meter?.tickBegin(performance.now());
        prev = { x: apos.x, y: apos.y };
        if (fly) {
          // Free flight for the frame-rate check and for crossing the map: no collision, no sim step.
          let mx = 0;
          let my = 0;
          if (auto) {
            const target = loopPath[waypoint] as readonly [number, number];
            const dx = target[0] - apos.x / 256;
            const dy = target[1] - (apos.y / 256 - 14);
            const d = Math.hypot(dx, dy);
            if (d < 12) waypoint = (waypoint + 1) % loopPath.length;
            else {
              mx = dx / d;
              my = dy / d;
            }
          } else {
            const rec = input.sampler.sample(performance.now());
            mx = rec.move.x;
            my = rec.move.y;
          }
          apos.x += Math.round(mx * speedPx * 256);
          apos.y += Math.round(my * speedPx * 256);
          avatar.intent = mx !== 0 || my !== 0 ? 0 : null;
          if (mx !== 0 || my !== 0)
            avatar.facing = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 2 : 6) : my > 0 ? 4 : 0;
        } else {
          const rec = input.sampler.sample(performance.now());
          shieldWorn = hasShield(state, who);
          spareHand = mastered(state, who, 'skill.tinkering');
          mapper.guardToggle = settings.get().guardToggle;
          // A craft's step owns the pointer (POW-M9-12): no walking, no flick and no button under the
          // thumb. A tap counts as the finger lands, anywhere on the screen.
          const craft0 = state.entities.comps.craft[who];
          const step0 = activeStep(state, who);
          if (craft0 && step0) {
            const kb = input.sampler.keyboard.move();
            // The context button fires as the finger lifts: that press was already counted.
            const context = rec.context && stepPtr.ups === 0;
            Object.assign(rec, { ...emptyRecord(), menu: rec.menu, bag: rec.bag, context });
            const waits = stepWaits(craft0);
            if (TAP_STEPS.has(step0)) {
              if (stepPtr.downs > 0) pendingCommands.push({ type: 'craftStep' });
            } else if (PRESS_STEPS.has(step0)) {
              const want = stepPtr.down || input.sampler.keyboard.contextHeld();
              if (want !== holdSent) {
                holdSent = want;
                pendingCommands.push({ type: 'craftHold', on: want });
              }
            } else if (stepGeom) {
              // The first press moves the craft's start to its own tick, and the needle goes on from there.
              if (needle.craft !== craft0.start) {
                const [x, y] =
                  waits || needle.craft < 0
                    ? needleStart(step0, craft0.recipe)
                    : [needle.x, needle.y];
                needle = { x, y, craft: craft0.start };
              }
              // The needle goes the way the thumb goes, wherever the thumb is, so it never hides it.
              const g = stepGeom;
              const gain = stepPtr.onPanel ? 1 : UI_BALANCE.meter.needleGain;
              const keys = (UI_BALANCE.meter.needleKeys * g.w) / (1000 * g.k * gain);
              const travel = { x: stepPtr.dx + kb.x * keys, y: stepPtr.dy + kb.y * keys };
              Object.assign(needle, moveNeedle(needle, travel, g, g.k, gain));
              const moved = stepPtr.down || stepPtr.downs > 0 || kb.x !== 0 || kb.y !== 0;
              if (moved || (waits && context))
                pendingCommands.push({ type: 'craftPoint', x: needle.x, y: needle.y });
            }
          } else {
            holdSent = false;
            // A swing, a bite, a held out hand and a song: a press on open ground is the context button's,
            // as the finger lands (POW-M12-15). The same tap picks no target when it lifts.
            if (stepPtr.free > 0 && pressPlays(state, who)) {
              rec.context = true;
              pressSpent = true;
            }
          }
          if (pressSpent && !stepPtr.down) {
            rec.targetTap = null;
            pressSpent = false;
          }
          stepPtr.clear();
          // A fish on the line (M6-05): the pointer anywhere, or the context key, holds the line.
          // The walk, the flick and the lock are off while it fights, so a thumb on the screen only reels.
          const fish0 = state.entities.comps.gather[who]?.fish;
          if (fish0 && fish0.phase === 'reel') {
            rec.move = { x: 0, y: 0 };
            rec.moveDir = null;
            rec.full = false;
            rec.dodge = null;
            rec.targetTap = null;
            const want = stepPtr.down || input.sampler.keyboard.contextHeld();
            if (want !== reelSent) {
              reelSent = want;
              pendingCommands.push({ type: 'reel', on: want });
            }
          } else if (reelSent) {
            reelSent = false;
            pendingCommands.push({ type: 'reel', on: false });
          }
          mapper.syncGuard(state.entities.comps.fighter[who]?.guard === true);
          if (rec.menu) menu.do((l) => l.toggle());
          if (rec.bag) menu.do((l) => l.toggle('bag'));
          // The quick slot (G4 playtest): a tap uses its item, a long press steps it on.
          if (rec.quickNext) {
            const inv = state.entities.comps.inventory[who];
            const next = quickNext(inv, settings.get());
            if (next && next !== quickItem(inv, settings.get())) {
              settings.set({ quickPick: next });
              router.post({
                lane: 'floater',
                text: ITEM_STRINGS[ITEMS[next]?.nameKey ?? ''] ?? next,
                key: 'quick',
              });
            }
          }
          if (rec.quick) {
            const inv = state.entities.comps.inventory[who];
            const item = quickItem(inv, settings.get());
            const slot = item ? quickSlotOf(inv, item) : -1;
            if (slot >= 0) pendingCommands.push({ type: 'use', slot });
          }
          if (rec.quick2 && spareHand) {
            const inv = state.entities.comps.inventory[who];
            const item = quickSecond(inv, settings.get());
            const slot = item ? quickSlotOf(inv, item) : -1;
            if (slot >= 0) pendingCommands.push({ type: 'use', slot });
          }
          const trustedNow = clock.trustedNow();
          // Tactics Assist (POW-M7-05): with no input this tick, the saved set fights.
          const given = [...pendingCommands.splice(0), ...mapper.map(rec)];
          const touched = takesControl(given) || anyInput(rec);
          // Patrol (POW-M7-06) walks and fights on its own; any input stops it first, but opening or
          // closing the Menu does not.
          const takeover = takesControl(given) || takesOver(rec);
          if (takeover && state.automation.patrol.zone !== null) {
            patrolStopBy = [...given.map((c) => c.type), ...(takesOver(rec) ? ['keys'] : [])];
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
          stepWorld(state, who, {
            commands: [...patrolled, ...assisted, ...given],
            worldTick: worldNow(),
            // Dev builds can put the crowd to sleep (`?crowd=0`), for frame-budget comparisons.
            ...(crowdOff
              ? {}
              : {
                  clock: {
                    nowMs: trustedNow + localShiftMs,
                    epochMs: worldEpoch,
                    tzOffsetMin: tzOffset(trustedNow),
                  },
                }),
          });
          {
            // Hints are notices with a glyph (design/09): posted once, retracted when acted on.
            const hint = state.entities.comps.journal[who]?.hint?.id.replace('hint.', '') ?? null;
            if (hint !== shownHint) {
              if (shownHint) router.retract(`hint.${shownHint}`);
              const text = hint ? (UI_STRINGS.hints as Record<string, string>)[hint] : undefined;
              if (hint && text) router.post({ lane: 'hint', text, key: `hint.${hint}` });
              shownHint = hint;
            }
          }
          if (state.tick - lastSaveTick >= AUTOSAVE_TICKS) {
            lastSaveTick = state.tick;
            requestSave('timer');
            if (state.tick / 30 >= PERSIST_AFTER_SECONDS) askPersistence();
          }
          const now = performance.now();
          feedback.onEvents(state.events.list, now, centerOf, who, settings.get().reducedMotion);
          skillFx?.onTick(state.events.list, now);
          const spare = state.entities.comps.pools[who];
          if (spare && spare.foc * 2 > spare.focMax) dimTold = false;
          {
            const ids = identitiesOf(state.seed);
            for (const e of state.events.list) {
              const under = underView()?.says(state, e, who);
              if (under) frostLine(under);
              if (e.type === 'under' && (e.step === 'north' || e.step === 'coat') && e.who === who)
                frostLine(PIECE_LINES[e.step]);
              if (e.type === 'travelerInspect')
                travelerCard.do((l) => l.open(profileOf(state, e.slot), state));
              else if (e.type === 'mailOpened') mailSheet.do((l) => l.open());
              else if (e.type === 'sleepStarted' && e.who === who) openSleepCard();
              else if (e.type === 'woke' && e.who === who) {
                closeSleepCard();
                const rep = e.report as SettleReport;
                lastAwayMs = rep.awayMs;
                if (rep.awayMs >= A.welcome.minMinutes * 60_000)
                  void showWelcomeBack(root, rep, capTicks(state) / A.hourTicks).then(() =>
                    collectAll(state, who),
                  );
                else collectAll(state, who);
              } else if (
                (e.type === 'patrolStarted' ||
                  e.type === 'patrolStopped' ||
                  e.type === 'patrolRefused') &&
                e.who === who
              ) {
                const t = patrolNotice(state, e);
                if (t) notices.toast(t, 'patrol');
              } else if (e.type === 'partyBoardOpened') partySheet.do((l) => l.open());
              else if (e.type === 'guildHallOpened') guildSheet.do((l) => l.open(e.hall));
              else if (e.type === 'pitBoardOpened') pitSheet.do((l) => l.open());
              // Farming (M6-02): the plot sheet, and a word when something cannot be done.
              else if (e.type === 'plotOpened') plotSheet.do((l) => l.open(e.plot));
              // Housing (M6-13): the offer on a house door, and a word when a sale is refused.
              else if (e.type === 'houseOffered' && e.id === who)
                houseSheet.do((l) => l.open(e.plot));
              else if (e.type === 'houseDenied' && e.id === who)
                notices.toast(FURNITURE_STRINGS.house.denied[e.reason] ?? '', 'house.denied');
              else if (e.type === 'innPaid' && e.id === who)
                notices.toast(
                  FURNITURE_STRINGS.house.innPaid.replace('{coin}', String(e.coin)),
                  'house.inn',
                );
              else if (e.type === 'visitorArrived' && e.who === who)
                notices.toast(
                  FURNITURE_STRINGS.visit.arrived.replace(
                    '{name}',
                    identitiesOf(state.seed)[e.slot]?.handle ?? '',
                  ),
                  'visit.arrived',
                );
              else if (e.type === 'visitorSays' && e.who === who) {
                const piece = (ITEM_STRINGS[`item.furn_${e.piece}.name`] ?? e.piece).toLowerCase();
                const text = (FURNITURE_STRINGS.visit.lines[e.t] ?? '').replace(
                  '{furniture}',
                  piece,
                );
                notices.toast(
                  `${identitiesOf(state.seed)[e.slot]?.handle ?? ''}: ${text}`,
                  `visit.says.${e.t}`,
                );
              } else if (e.type === 'pieceOpened' && e.who === who)
                pieceSheet.do((l) => l.open(e.piece));
              else if (e.type === 'potGrowing' && e.who === who)
                notices.toast(FURNITURE_STRINGS.piece.potGrowing, 'pot.growing');
              else if (e.type === 'potHarvested' && e.who === who)
                notices.toast(FURNITURE_STRINGS.piece.potHarvested, 'pot.harvested');
              else if (e.type === 'houseBought' && e.id === who)
                notices.toast(
                  e.plot > 2
                    ? FURNITURE_STRINGS.house.wagon.bought
                    : FURNITURE_STRINGS.house.bought,
                  'house.bought',
                );
              else if (e.type === 'farmRefused') {
                const t = FARM_STRINGS.refused[e.why];
                if (t) notices.toast(t);
              } else if (e.type === 'canFilled') notices.toast(FARM_STRINGS.filled);
              // Husbandry (M6-03): the pen sheet, an animal's card, and a word for each thing done.
              else if (e.type === 'penOpened') penSheet.do((l) => l.open(e.pen));
              else if (e.type === 'penRefused') {
                const t = PEN_STRINGS.refused[e.why];
                if (t) notices.toast(t);
              } else if (e.type === 'tended' && e.op === 'pet')
                penSheet.do((l) => l.open(e.pen, e.slot));
              else if (e.type === 'animalNamed') penSheet.do((l) => l.open(e.pen));
              else if (e.type === 'goodsCollected')
                notices.toast(PEN_STRINGS.collected.replace('{n}', String(e.qty)));
              else if (e.type === 'animalBought') {
                const a = state.husbandry.pens[e.pen]?.animals.at(-1);
                if (a)
                  notices.toast(
                    PEN_STRINGS.bought
                      .replace('{name}', a.name)
                      .replace('{kind}', ANIMAL_NAMES[e.kind]?.one ?? e.kind)
                      .replace('{pen}', penName(state, e.pen)),
                  );
              }
              // Cooking (M6-04).
              else if (e.type === 'campMeal' && e.who === who) notices.toast(COOK_STRINGS.campMeal);
              else if (e.type === 'milled') notices.toast(COOK_STRINGS.milled);
              else if (e.type === 'foodShared')
                notices.toast(
                  COOK_STRINGS.shared
                    .replace('{item}', ITEM_STRINGS[`${e.item}.name`] ?? e.item)
                    .replace('{handle}', identitiesOf(state.seed)[e.slot]?.handle ?? ''),
                );
              else if (e.type === 'seedLearned')
                notices.toast(
                  FARM_STRINGS.learned.replace('{crop}', CROP_NAMES[e.crop]?.crop ?? e.crop),
                );
              else if (e.type === 'giantGrew') notices.toast(FARM_STRINGS.giantGrew);
              else if (e.type === 'marketOpened') marketSheet.do((l) => l.open());
              else if (e.type === 'quayOpened') quaySheet.do((l) => l.open(e.stall));
              else if (e.type === 'stallOpened') stallSheet.do((l) => l.open(e.stall));
              else if (e.type === 'stallDenied') stallSheet.do((l) => l.deny(e.reason));
              else if (e.type === 'shopDone' || e.type === 'shopSold') stallSheet.now?.refresh();
              // The tide (POW-M8-04 part C): the bells and the washed-up line go to System.
              else if (e.type === 'tideBell')
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text:
                    e.bell === 'harbor'
                      ? TIDE_STRINGS.harborBell[e.kind === 'high' ? 'high' : 'low']
                      : TIDE_STRINGS.lampwickBell[e.kind === 'warn' ? 'warn' : 'flood'],
                });
              else if (e.type === 'tideStranded' && e.who === who)
                // On the screen, not only in the log: it moves the player (POW-M9-28).
                notices.toast(
                  `${e.cause === 'swim' ? TIDE_STRINGS.washedAshore : TIDE_STRINGS.stranded} ${whereAbouts(feetTile(apos), regionId, state.map.waystones)}`.trim(),
                  'sea',
                );
              // Sunken Mire's water (POW-M9-02): rings and bubbles, and a line for what changed.
              else if (e.type === 'ripple' || e.type === 'bubbles')
                ripples.push({ x: e.x, y: e.y, born: now, bubbles: e.type === 'bubbles' });
              else if (e.type === 'badWater' && e.who === who) mireLine(MIRE_STRINGS.badWater);
              else if (e.type === 'noBadWater' && e.who === who) mireLine(MIRE_STRINGS.noBadWater);
              else if (e.type === 'poolCleared' && e.who === who) mireLine(MIRE_STRINGS.cleared);
              else if (e.type === 'stilts' && e.who === who)
                mireLine(
                  e.on
                    ? MIRE_STRINGS.stiltsUp
                    : e.knocked
                      ? MIRE_STRINGS.stiltsKnocked
                      : MIRE_STRINGS.stiltsDown,
                );
              else if (e.type === 'dive' && e.step === 'back' && e.who === who)
                mireLine(MIRE_STRINGS.diveBack);
              // Frostspine (POW-M9-04): the cold, the walls, the sled and the bell.
              else if (e.type === 'cold' && e.who === who)
                frostLine((isHot(state) ? DESERT_STRINGS : FROST_STRINGS)[e.step]);
              // The Glass Desert (POW-M9-06): the storm's warning, the wells, and the moving city.
              else if (e.type === 'stormWarning') frostLine(DESERT_STRINGS.storm);
              else if (e.type === 'campMoved' && e.who === who)
                frostLine(
                  (e.inside ? DESERT_STRINGS.movedInside : DESERT_STRINGS.moved).replace(
                    '{well}',
                    DESERT_STRINGS.wells[e.to as CampId],
                  ),
                );
              else if (e.type === 'well' && e.who === who)
                frostLine(e.filled ? DESERT_STRINGS.filled : DESERT_STRINGS.drank);
              else if (e.type === 'waterSkin' && e.who === who)
                frostLine(
                  e.ok
                    ? DESERT_STRINGS.skin.replace('{n}', String(e.left))
                    : e.left === 0
                      ? DESERT_STRINGS.skinEmpty
                      : DESERT_STRINGS.skinNo,
                );
              else if (e.type === 'wayShut' && e.who === who)
                frostLine(
                  { ...DESERT_STRINGS.shut, ...CROWN_STRINGS.shut }[
                    e.why as keyof (typeof DESERT_STRINGS.shut & typeof CROWN_STRINGS.shut)
                  ],
                );
              // The Crown (POW-M9-08): the drift, storms, the forge and the iron door.
              else if (e.type === 'tumbled' && e.who === who) frostLine(CROWN_STRINGS.tumbled);
              else if (e.type === 'fell' && e.who === who && state.region === 'crown')
                frostLine(
                  e.amount > 0
                    ? CROWN_STRINGS.fell.replace('{n}', String(e.amount))
                    : CROWN_STRINGS.fellSoft,
                );
              else if (e.type === 'stoneCalled' && e.who === who)
                frostLine(CROWN_STRINGS.call[e.ok ? 'ok' : (e.why ?? 'far')]);
              else if (e.type === 'boltComing') {
                if (!e.drawn) frostLine(CROWN_STRINGS.bolt);
              } else if (e.type === 'boltStruck') crownView.now?.strike(e.x, e.y, now);
              else if (e.type === 'stepGone' && e.who === who)
                frostLine(CROWN_STRINGS.stepGone.replace('{n}', String(e.amount)));
              else if (e.type === 'dialTurned' && e.who === who) {
                const def = FIXTURES[state.entities.comps.fixture[e.id]?.kind ?? ''];
                const said = def?.callsBack ? CROWN_STRINGS.yours : CROWN_STRINGS.orders[e.at];
                if (said && def?.sprite?.startsWith('prop.eg_board')) frostLine(said);
              } else if (e.type === 'evening' && e.who === who)
                frostLine(CROWN_STRINGS.evening[e.part] ?? '');
              else if (e.type === 'channel') {
                const said = (
                  CROWN_STRINGS.channel as Record<string, Record<string, string> | undefined>
                )[e.boss]?.[e.step];
                if (said) frostLine(said);
              } else if (e.type === 'drill') frostLine(CROWN_STRINGS.drill[e.step]);
              else if (e.type === 'relieve' && e.who === who)
                frostLine(CROWN_STRINGS.relieve[e.step]);
              else if (e.type === 'ironDoor' && e.who === who) frostLine(CROWN_STRINGS.ironDoor);
              else if (e.type === 'offering' && e.who === who)
                frostLine(
                  e.missing.length > 0
                    ? CROWN_STRINGS.forge.wants.replace(
                        '{list}',
                        e.missing.map((m) => `${m.qty} ${itemName(m.item)}`).join(', '),
                      )
                    : CROWN_STRINGS.forge.lit,
                );
              else if (e.type === 'handWarmer' && e.who === who)
                frostLine(e.ok ? FROST_STRINGS.warmer : FROST_STRINGS.warmerNo);
              else if (e.type === 'slipped' && e.who === who) frostLine(FROST_STRINGS.slipped);
              else if (e.type === 'sled' && e.who === who) {
                if (e.step === 'noSnow' || e.step === 'spill') frostLine(FROST_STRINGS[e.step]);
              } else if (e.type === 'sledRun' && e.who === who)
                notices.toast(
                  (e.best ? FROST_STRINGS.best : FROST_STRINGS.run)
                    .replace('{run}', SLED_RUNS.find((r) => r.id === e.run)?.name ?? '')
                    .replace('{time}', `${(e.ticks / 30).toFixed(1)} s`),
                  'frost.run',
                );
              else if (e.type === 'blizzardBell') frostLine(FROST_STRINGS.bell);
              else if (e.type === 'charmBell' && e.who === who)
                frostLine(e.of === 'sandstorm' ? DESERT_STRINGS.charm : FROST_STRINGS.charm);
              // Its dungeons (POW-M9-05 part A): the roof, the flame, the bosses' turns, and the watch.
              else if (e.type === 'roofFell') {
                brews.push({
                  x: Math.round(e.x),
                  y: Math.round(e.y),
                  radius: e.radius,
                  kind: 'snow',
                  born: now,
                });
                frostLine(FROST_STRINGS.roofFell);
              } else if (e.type === 'dug' && e.who === who) frostLine(FROST_STRINGS.dug);
              else if (e.type === 'flame' && e.who === who) frostLine(FROST_STRINGS.flame[e.step]);
              else if (e.type === 'keepStill' && e.who === who) frostLine(FROST_STRINGS.keepStill);
              else if (e.type === 'vigilWait' && e.who === who)
                notices.toast(waitText(e), 'request.wait');
              else if (e.type === 'shattered') frostLine(FROST_STRINGS.shattered[e.step]);
              else if (e.type === 'doused') frostLine(FROST_STRINGS.doused);
              else if (e.type === 'bossCrash') frostLine(FROST_STRINGS.bossCrash);
              else if (e.type === 'nightWatch' && e.who === who)
                frostLine(FROST_STRINGS.nightWatch[e.step]);
              // The Glass Desert's dungeons (POW-M9-07 part A).
              else if (e.type === 'slotUsed' && e.who === who) {
                const plank = e.item === 'item.gd_plank';
                const S = DESERT_STRINGS.slot;
                frostLine(
                  (plank ? (e.step === 'taken' ? S.lifted : S.laid) : S[e.step]).replace(
                    '{item}',
                    itemName(e.item),
                  ),
                );
              } else if (e.type === 'wokeRoom' && e.who === who) frostLine(DESERT_STRINGS.woke);
              else if (e.type === 'handsWet' && e.who === who) frostLine(DESERT_STRINGS.wet);
              else if (e.type === 'turnedBack') frostLine(DESERT_STRINGS.turnedBack);
              else if (e.type === 'decree')
                frostLine(
                  e.step === 'made'
                    ? DESERT_STRINGS.decree.made[e.rule]
                    : e.step === 'broken'
                      ? DESERT_STRINGS.decree.fined
                      : DESERT_STRINGS.decree.lifted,
                );
              else if (e.type === 'bossDrag') frostLine(DESERT_STRINGS.drags);
              else if (e.type === 'basking') frostLine(DESERT_STRINGS.basking[e.step]);
              else if (e.type === 'sandFall') {
                frostLine(DESERT_STRINGS.sandFall[e.hit ? 'hit' : 'miss']);
                brews.push({
                  x: Math.round(e.x),
                  y: Math.round(e.y),
                  radius: 34,
                  kind: 'sand',
                  born: now,
                });
              }
              // Sunken Mire's dungeons (POW-M9-03 part A).
              else if (e.type === 'brewCloud')
                brews.push({
                  x: Math.round(e.x),
                  y: Math.round(e.y),
                  radius: e.radius,
                  kind: e.salt ? 'salt' : 'brew',
                  born: now,
                });
              else if (e.type === 'mark' && (e.who === who || e.step === 'passed'))
                mireLine(MIRE_STRINGS.mark[e.who === who ? e.step : 'gave']);
              else if (e.type === 'followed' && e.who === who)
                mireLine(e.done ? MIRE_STRINGS.followed : MIRE_STRINGS.following);
              else if (e.type === 'poolFed' && e.who === who)
                mireLine(MIRE_STRINGS.given.replace('{item}', itemName(e.fish)));
              else if (e.type === 'bossDrank') mireLine(MIRE_STRINGS.drank);
              // Boats (POW-M8-05 part B): the sheet, and a System line for each thing that happens.
              else if (e.type === 'boatSheet' && e.who === who) boatSheet.do((l) => l.open(e.mode));
              else if (e.type === 'gatherRefused' && e.id === who)
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: UI_STRINGS.needsTool.replace(
                    '{tool}',
                    UI_STRINGS.toolNames[e.tool] ?? `a ${e.tool}`,
                  ),
                });
              else if (e.type === 'boatRefused' && e.who === who) {
                const t = BOAT_STRINGS.refused[e.reason];
                if (t) router.post({ lane: 'chat', channel: 'system', text: t });
              } else if (e.type === 'boatHold' && e.who === who) boatSheet.do((l) => l.open());
              else if (e.type === 'boatBuilt' && e.who === who) {
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.built.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name),
                });
                boatSheet.do((l) => l.open());
              } else if (e.type === 'boatRepaired' && e.who === who) {
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.repaired.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name),
                });
                boatSheet.do((l) => l.open());
              } else if (e.type === 'boatBoarded' && e.who === who)
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.boarded.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name),
                });
              else if (e.type === 'boatLeft' && e.who === who)
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.left.replace(
                    '{dock}',
                    BOAT_STRINGS.docks[e.dock as keyof typeof BOAT_STRINGS.docks] ?? '',
                  ),
                });
              else if (e.type === 'boatTurnedBack' && e.who === who)
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.turnedBack[e.tier] ?? '',
                });
              else if (e.type === 'seaHazard' && e.who === who)
                router.post({ lane: 'chat', channel: 'system', text: BOAT_STRINGS[e.kind] });
              else if (e.type === 'seaStorm' && e.who === who)
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.storm.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name),
                });
              else if (e.type === 'boatWrecked' && e.who === who)
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: BOAT_STRINGS.wrecked.replace(
                    '{dock}',
                    BOAT_STRINGS.docks[
                      (state.boats.owned[e.tier]?.at ?? '') as keyof typeof BOAT_STRINGS.docks
                    ] ?? '',
                  ),
                });
              else if (e.type === 'fixtureUsed' && e.who === who && e.kind === 'fixture.tide_board')
                notices.toast(
                  nextTurns(state.worldTick, 2)
                    .map((t) =>
                      TIDE_STRINGS.board[t.kind].replace('{time}', clockView(t.tick).hhmm),
                    )
                    .join(' '),
                  e.kind,
                );
              // World events (M5-11): announced and begun in the System channel.
              else if (e.type === 'worldEventSoon') {
                const t = EVENT_STRINGS.soon[e.kind];
                if (t)
                  router.post({
                    lane: 'chat',
                    channel: 'system',
                    text: t.replace('{m}', String(e.inMin)),
                  });
              } else if (e.type === 'worldEventStarted') {
                const t = EVENT_STRINGS.started[e.kind];
                if (t)
                  router.post({
                    lane: 'chat',
                    channel: 'system',
                    text: t.replace('{place}', PLACE_NAMES[e.site] ?? 'Hearthford'),
                  });
              } else if (e.type === 'raidEnded')
                router.post({
                  lane: 'chat',
                  channel: 'system',
                  text: e.won ? EVENT_STRINGS.raidWon : EVENT_STRINGS.raidLost,
                });
              else if (e.type === 'eventRewarded')
                notices.toast(EVENT_STRINGS.reward.replace('{coin}', String(e.coin)));
              else if (e.type === 'raidMustered') notices.toast(EVENT_STRINGS.mustered);
              else if (e.type === 'guildGoalRefused') notices.toast(GUILD_STRINGS.refusedQuality);
              else if (e.type === 'invasionRenown') notices.toast(EVENT_STRINGS.renown);
              else if (e.type === 'marketSold')
                notices.toast(
                  MARKET_STRINGS.sold
                    .replace('{qty}', String(e.qty))
                    .replace('{item}', ITEM_STRINGS[`${e.item}.name`] ?? e.item),
                );
              else if (e.type === 'pitHonor')
                notices.toast(
                  PIT_STRINGS.honorEarned.replace('{honor}', PIT_HONOR_NAMES[e.tier] ?? ''),
                );
              else if (e.type === 'guildJoined' || e.type === 'guildLeft') {
                const name = GUILDS.find((g) => g.id === e.guild)?.name ?? '';
                notices.toast(
                  (e.type === 'guildJoined' ? GUILD_STRINGS.joined : GUILD_STRINGS.left).replace(
                    '{guild}',
                    name,
                  ),
                );
                if (guildSheet.now?.isOpen) guildSheet.now?.refresh();
              } else if (e.type === 'guildGoalDone')
                notices.toast(GUILD_STRINGS.goalDone.replace('{coin}', String(e.coin)));
              else if (e.type === 'partyLootRoll') partyFrames.showRoll(state, e, now);
              else if (
                partySheet.now?.isOpen &&
                (e.type === 'partyJoined' || e.type === 'partyLeft')
              )
                partySheet.now?.refresh();
              else if (e.type === 'mailArrived') notices.toast(MAIL_STRINGS.arrived);
              else if (e.type === 'duelStarted') notices.toast(FRIEND_STRINGS.duel.begins);
              else if (e.type === 'duelEnded')
                notices.toast(
                  e.result === 'player'
                    ? FRIEND_STRINGS.duel.won
                    : e.result === 'traveler'
                      ? FRIEND_STRINGS.duel.lost
                      : FRIEND_STRINGS.duel.draw,
                );
              else if (e.type === 'travelerSpoke') {
                router.post({
                  lane: 'chat',
                  from: ids[e.slot]?.handle ?? 'someone',
                  text: chatDebug ? `${e.text} [${e.template} ${e.source}]` : e.text,
                  channel: e.channel,
                  toYou: e.toYou === true,
                });
                messageView.heard(e.slot, e.channel);
                if (e.chips.length > 0) {
                  const channel = e.channel === 'whisper' ? 'whisper' : 'local';
                  const first = e.chips[0]!.id;
                  messageView.offer({
                    slot: e.slot,
                    from: ids[e.slot]?.handle ?? 'someone',
                    chips: e.chips,
                    channel,
                    follow: e.follow === true,
                    // The sim decides how long an answer keeps: the chips never outlive it.
                    live: () => openOffer(state, e.slot, channel)?.chips[0] === first,
                  });
                }
              } else if (e.type === 'playerSpoke')
                router.post({
                  lane: 'chat',
                  text: e.text,
                  channel: e.channel,
                  mine: true,
                  to: ids[e.slot]?.handle ?? 'someone',
                });
              else if (e.type === 'chatMissed') {
                messageView.heard(e.slot, e.channel);
                router.post({
                  lane: 'chat',
                  text: FRIEND_STRINGS.chips.missed[e.why].replace(
                    '{name}',
                    ids[e.slot]?.handle ?? 'someone',
                  ),
                  channel: e.channel,
                  toYou: true,
                });
              }
            }
          }
          for (const e of state.events.list)
            if (e.type === 'craftMark' && e.id === who) craftWord = { how: e.how, at: now };
            else if (e.type === 'craftStarted' && e.id === who) craftWord = null;
          for (const e of state.events.list) {
            const c = calloutFor(state, who, e);
            if (c) feedback.callout(c.id, c.text, c.boss ? HURT : GOLD, now);
          }
          if (!settings.get().reducedMotion) {
            const w = workOf();
            if (w)
              for (const e of state.events.list)
                if (
                  (e.type === 'craftMark' && e.id === who && e.how > 0) ||
                  ((e.type === 'gatherSwing' || e.type === 'gatherResolved') &&
                    e.id === who &&
                    e.sweet)
                )
                  sparks.push({ x: w.x, y: w.y, born: now });
          }
          skillFeed.ingest(state.events.list, who);
          // Redress on any change of gear, taking an item off included, so an unarmed avatar holds nothing.
          if (
            state.events.list.some(
              (ev) => (ev.type === 'equipped' || ev.type === 'unequipped') && ev.id === who,
            )
          )
            dressPlayer(state.entities.comps.inventory[who]?.equipment ?? startGear);
          for (const e of state.events.list) {
            if (e.type === 'roomChanged' && e.who === who) {
              const tx = Math.floor(apos.x / 256 / TILE_PX);
              const ty = Math.floor((apos.y / 256 - 1) / TILE_PX);
              enterRoom(roomAt(tx, ty) ?? regionRoom);
              fadeAt = performance.now();
              requestSave('transition');
            } else if (e.type === 'trialPassed' && e.id === who) askPersistence();
            else if (e.type === 'itemPickedUp' && e.id === who)
              router.post({
                lane: 'floater',
                text: ITEM_STRINGS[ITEMS[e.item]?.nameKey ?? ''] ?? e.item,
                key: e.item,
                amount: e.qty,
              });
            else if (e.type === 'gatherResolved' && e.id === who) lastGatherQty = e.qty;
            else if (e.type === 'gatherBite' && e.id === who)
              notices.toast(FISH_STRINGS.bite, 'fish.bite');
            else if (e.type === 'fishHooked' && e.id === who)
              notices.toast(FISH_STRINGS.hooked, 'fish.hooked');
            else if (e.type === 'furnitureDenied' && e.id === who)
              notices.toast(
                FURNITURE_STRINGS.denied[e.reason] ?? FURNITURE_STRINGS.denied.taken ?? '',
                'furniture.denied',
              );
            else if (e.type === 'furniturePlaced' && e.id === who)
              notices.toast(
                FURNITURE_STRINGS.placedToast.replace(
                  '{item}',
                  itemName(PIECE_BY_ID[e.piece]?.item ?? ''),
                ),
                'furniture.placed',
              );
            else if (e.type === 'furnitureStored' && e.id === who)
              notices.toast(
                FURNITURE_STRINGS.storedToast.replace(
                  '{item}',
                  itemName(PIECE_BY_ID[e.piece]?.item ?? ''),
                ),
                'furniture.stored',
              );
            else if (e.type === 'fishBaited' && e.id === who)
              notices.toast(FISH_STRINGS.baited, 'fish.baited');
            else if (e.type === 'fishLost' && e.id === who)
              notices.toast(
                e.reason === 'slow' ? FISH_STRINGS.lostSlow : FISH_STRINGS.lostTired,
                'fish.lost',
              );
            else if (e.type === 'fishLanded' && e.id === who && e.record)
              notices.toast(
                FISH_STRINGS.newBest
                  .replace('{item}', itemName(e.item))
                  .replace('{cm}', String(e.size)),
                `fish.best.${e.item}`,
              );
            else if (e.type === 'gathered' && e.id === who)
              notices.toast(
                (e.tag === 'fishing' ? W_STR.caught : W_STR.gathered)
                  .replace('{n}', String(lastGatherQty))
                  .replace('{item}', itemName(e.item)),
                `gather.${e.item}`,
              );
            else if (e.type === 'boltDim' && e.who === who) {
              // Said once, until Focus has come back enough for a full bolt.
              if (!dimTold) notices.toast(W_STR.boltDim, 'boltDim');
              dimTold = true;
            } else if (e.type === 'denied' && e.id === who)
              notices.toast(
                {
                  cooldown: W_STR.deniedCooldown,
                  stamina: W_STR.deniedStamina,
                  focus: W_STR.deniedFocus,
                  requires: W_STR.deniedRequires,
                  skill: W_STR.deniedSkill,
                  locked: W_STR.deniedLocked,
                  ammo: W_STR.deniedAmmo,
                  meal: W_STR.deniedMeal,
                  bench: W_STR.deniedBench,
                }[e.reason],
                `denied.${e.reason}`,
              );
            else if (e.type === 'signRead' && e.kind === 'fixture.le_clock')
              notices.toast(CROWN_STRINGS.evening[partNow(state)] ?? '', e.kind);
            else if (e.type === 'signRead' && e.who === who) {
              const claim = MINE_STRINGS.names[e.kind.replace('fixture.claim_sign_', '')];
              notices.toast(
                claim
                  ? fill(MINE_STRINGS.claim, { mine: claim })
                  : (SIGN_STRINGS[e.kind.replace('fixture.sign_', 'sign.')] ??
                      LATE.signs[e.kind.replace('fixture.', '')] ??
                      ''),
                e.kind,
              );
            } else if (e.type === 'liftCalled') notices.toast(MINE_STRINGS.liftCalled);
            else if (e.type === 'liftHere') notices.toast(MINE_STRINGS.liftHere);
            else if (e.type === 'railSheet' && e.who === who) {
              const net = railNet(state);
              if (net) railSheet.do((l) => l.open(net, e.station));
            } else if ((e.type === 'railStarted' || e.type === 'railArrived') && e.who === who)
              notices.toast(
                fill(e.type === 'railStarted' ? RAIL_STRINGS.riding : RAIL_STRINGS.arrived, {
                  station: RAIL_STRINGS.stations[e.to] ?? e.to,
                }),
              );
            else if (e.type === 'railBoarded' && e.who === who) notices.toast(RAIL_STRINGS.boarded);
            else if (e.type === 'railLever' && e.who === who)
              notices.toast(e.branch ? RAIL_STRINGS.leverBranch : RAIL_STRINGS.leverStraight);
            else if (e.type === 'railRefused' && e.who === who)
              notices.toast(
                RAIL_STRINGS.refused[e.reason as keyof typeof RAIL_STRINGS.refused] ??
                  RAIL_STRINGS.refused.busy,
              );
            else if (e.type === 'roomReset' && e.who === who)
              notices.toast(e.count > 0 ? W_STR.roomReset : W_STR.roomResetNone);
            else if (e.type === 'doorLocked') notices.toast(W_STR.locked);
            else if (e.type === 'doorOpened') {
              openedAt.set(e.id, performance.now());
              notices.toast(W_STR.unlocked);
            } else if (e.type === 'chestOpened') {
              openedAt.set(e.id, performance.now());
              const def = FIXTURES[state.entities.comps.fixture[e.id]?.kind ?? ''];
              const parts = (def?.loot?.items ?? []).map((l) =>
                l.qty > 1 ? `${l.qty} ${itemName(l.item)}` : itemName(l.item),
              );
              if (def?.loot?.coin) parts.push(W_STR.coin.replace('{n}', String(def.loot.coin)));
              notices.toast(
                parts.length
                  ? W_STR.chestFound.replace('{items}', parts.join(', '))
                  : W_STR.chestEmpty,
              );
            } else if (e.type === 'slideOpened') {
              openedAt.set(e.id, performance.now());
              notices.toast(W_STR.slid);
            } else if (e.type === 'shortcutOpened') notices.toast(W_STR.shortcut);
            else if (e.type === 'pathEarned' && e.who === who) {
              const def = PATHS[e.path];
              notices.toast(
                `${fill(UI_STRINGS.rest.banner, { name: PATH_STRINGS[def?.nameKey ?? ''] ?? e.path })}. ${PATH_STRINGS[def?.giftKey ?? ''] ?? ''}`,
              );
            } else if (e.type === 'techniqueLearned' && e.who === who)
              notices.toast(
                W_STR.learned.replace(
                  '{name}',
                  TECHNIQUE_STRINGS[`${e.technique}.name`] ?? e.technique,
                ),
              );
            else if (e.type === 'skillAwakened' && e.id === who)
              notices.toast(W_STR.awakens.replace('{skill}', SKILLS[e.skill]?.name ?? e.skill));
            else if (e.type === 'itemStolen' && e.who === who)
              notices.toast(W_STR.stolen.replace('{item}', itemName(e.item)), 'stolen');
            else if (e.type === 'itemReturned' && e.who === who)
              notices.toast(W_STR.returned.replace('{item}', itemName(e.item)), 'returned');
            else if (tamingToast(state, e, who) !== null)
              notices.toast(tamingToast(state, e, who)!);
            else if (homesteadToast(state, e, who) !== null) {
              notices.toast(homesteadToast(state, e, who)!);
              // The ground of an outpost just claimed is drawn again, cleared (POW-M11-06B).
              const c = e.type === 'outpostClaimed' ? world.chunk(e.cx, e.cy) : undefined;
              if (c) {
                chunkRenderer.drop(c.cx, c.cy);
                lightIndex.remove(c.cx, c.cy);
                lightIndex.add(c);
              }
            } else if (caravanToast(e, who) !== null) notices.toast(caravanToast(e, who)!);
            else if (fairToast(state, e, who) !== null) notices.toast(fairToast(state, e, who)!);
            else if (e.type === 'bagGrew' && e.who === who)
              notices.toast(W_STR.bagGrew.replace('{n}', String(e.slots)));
            else if (e.type === 'bagOverflow' && e.id === who) {
              notices.toast(
                W_STR.bagOverflow.replace('{n}', String(e.qty)).replace('{item}', itemName(e.item)),
              );
              if (e.free <= ITEMS_BALANCE.storage.nearlyFull) notices.toast(W_STR.chestFilling);
            } else if (e.type === 'bagBigEnough' && e.who === who)
              notices.toast(W_STR.bagBigEnough);
            else if (e.type === 'manualKnown' && e.who === who)
              notices.toast(
                W_STR.manualKnown
                  .replace('{skill}', SKILLS[e.skill]?.name ?? e.skill)
                  .replace('{name}', TECHNIQUE_STRINGS[`${e.technique}.name`] ?? e.technique),
              );
            else if (e.type === 'manualStudied' && e.who === who)
              notices.toast(
                W_STR.manualStudied
                  .replace('{skill}', SKILLS[e.skill]?.name ?? e.skill)
                  .replace('{name}', TECHNIQUE_STRINGS[`${e.technique}.name`] ?? e.technique),
              );
            else if (e.type === 'campSettled' && e.who === who) notices.toast(W_STR.campSettled);
            else if (e.type === 'campSpent' && e.who === who) notices.toast(W_STR.campSpent);
            else if (e.type === 'gateOpened') {
              openedAt.set(e.id, performance.now());
              notices.toast(W_STR.gate);
            } else if (e.type === 'waystoneSet') {
              notices.toast(W_STR.waystone);
              // A second stone makes travel possible, so the Map opens on it (M4-07).
              if ((state.map.waystones.filter((k) => k.startsWith(`${regionId}:`)).length ?? 0) > 1)
                menu.do((l) => l.open('map'));
            } else if (
              (e.type === 'singularStep' || e.type === 'worldFirst') &&
              singularBanner(state, who, e)
            ) {
              notices.toast(singularBanner(state, who, e) as string);
            } else if (e.type === 'waystoneAttuned' && e.who === who) {
              const n = stoneName(regionId, e.stone);
              if (n) notices.toast(fill(MAP_STRINGS.attunedToast, { name: n }));
            } else if (farNotice(who, e)) {
              notices.toast(farNotice(who, e) as string);
            } else if (e.type === 'regionCross' && e.who === who) {
              void crossOut(e.region, { x: e.x, y: e.y }, e.boat);
            } else if (e.type === 'traveled' && e.who === who) {
              fadeAt = performance.now();
              const n = stoneName(regionId, e.to);
              if (n) notices.toast(fill(MAP_STRINGS.arrived, { name: n }));
              requestSave('transition');
            } else if (e.type === 'mirrorOpened') mirror.open();
            else if (e.type === 'tabletRead') {
              input.sampler.releaseAll();
              const f = state.entities.comps.fixture[e.id];
              if (f?.kind === 'fixture.tw_order') notices.openTablet({ order: BELL_ORDER });
              else if (FIXTURES[f?.kind ?? '']?.type === 'tablet') {
                const at = feetTile(f!.home);
                const line = PLAIN_TABLETS[(at.x + at.y) % PLAIN_TABLETS.length]!;
                const marks = marksMet(state, who);
                notices.openTablet({ line: scriptEl(line, marks), say: scriptSay(line, marks) });
              }
            } else if (e.type === 'loreRead' && e.who === who) {
              input.sampler.releaseAll();
              lorePanel.do((l) => l.open(e.piece));
            } else if (e.type === 'lookedAt' && e.who === who) {
              input.sampler.releaseAll();
              lorePanel.do((l) => l.look(e.look, e.id));
            } else if (e.type === 'formRefused' && e.who === who)
              notices.toast(FORM_S.no[e.why], 'form');
            else if (e.type === 'formChanged' && e.lost) notices.toast(FORM_S.lost[e.lost], 'form');
            else if (e.type === 'flagSet' && e.flag.startsWith('form.')) {
              const id = FORM_IDS.find((f) => formFlag(f) === e.flag);
              if (id) notices.toast(FORM_S.found.replace('{name}', FORM_S.names[id]), 'form');
            }
            if ((e.type === 'requestReady' || e.type === 'requestStep') && e.who === who) {
              const line = requestNotice(state, who, e);
              if (line) notices.toast(line, `request.${e.request}`);
            }
            if (
              e.type === 'requestStarted' ||
              e.type === 'requestDropped' ||
              e.type === 'requestReady' ||
              e.type === 'trialOffered' ||
              e.type === 'trialPassed'
            )
              giverMarkDirty = true;
            if (talk.now) talk.now.onEvent(e);
            else talk.do((l) => l.onEvent(e));
            marketSheet.now?.onEvent(e);
            quaySheet.now?.onEvent(e);
            if (board.now) board.now.onEvent(e);
            else board.do((l) => l.onEvent(e));
            const sfx = sfxFor(
              e,
              who,
              (id) => {
                const c = state.entities.comps.ai[id]?.creature;
                return c ? findCreature(c)?.sounds : undefined;
              },
              (node) => NODES[state.entities.comps.node[node]?.kind ?? '']?.tag,
            );
            if (sfx) audio.playSfx(sfx);
            const h = hapticFor(e, who);
            if (h !== null) vibrate(h, settings.get().haptics);
          }
        }
        // A door, a lift or a trip sets the avatar down somewhere else in one tick. Blending the two
        // places swept the view across the map between them, through the rooms on the way, and each
        // of those faded in anew (POW-M8-32). The view cuts there under a single fade instead.
        if (!fly && isJump(prev, apos)) {
          prev = { x: apos.x, y: apos.y };
          camera.snap();
          fadeAt = performance.now();
        }
        // The board redraws when what it shows changes, such as the bag (POW-M4-22A).
        board.now?.update();
        meter?.tickEnd(performance.now());
      },
      render: (alpha) => {
        const now = performance.now();
        meter?.frameBegin(now);
        const dt = now - lastFrame;
        lastFrame = now;
        const fx = (prev.x + (apos.x - prev.x) * alpha) / 256;
        const fy = (prev.y + (apos.y - prev.y) * alpha) / 256;
        const pxX = Math.round(fx);
        const pxY = Math.round(fy);
        // Rooms follow the avatar wherever it is, including a respawn at a Waystone in another room.
        if (!fly) {
          const here = roomAt(Math.floor(pxX / TILE_PX), Math.floor((pxY - 1) / TILE_PX));
          if (here && here.id !== room.id) {
            enterRoom(here);
            fadeAt = now;
          }
        }
        streamer.update(chunkOfPx(pxX), chunkOfPx(pxY));
        if (!fly) listener.frame(state, who, room, now);
        // A portal whose far side is in a chunk that is not loaded (the Rootway, under the region)
        // gets that ground loaded while the avatar is still near it, so the step through is instant.
        if (now > nextPortalScan) {
          nextPortalScan = now + 250;
          for (const id of state.entities.comps.fixture.keys()) {
            const f = state.entities.comps.fixture[id];
            const p = state.entities.comps.pos[id];
            const def = f ? FIXTURES[f.kind] : undefined;
            if (def?.type !== 'portal' || !p) continue;
            if (Math.hypot(p.x / 256 - pxX, p.y / 256 - pxY) > 160) continue;
            const on = feetTile(p);
            const to = def.far
              ? farSim(state)?.through(on.x, on.y, def.far)
              : def.to && FIXTURES[def.to]?.at;
            if (!to) continue;
            void streamer
              .preload(Math.floor(to.x / CHUNK_TILES), Math.floor(to.y / CHUNK_TILES))
              .catch(() => {});
          }
        }
        // So does a cart tunnel's far mouth, while the avatar is near this one.
        const rails = state.rail?.rider === who ? railNet(state) : undefined;
        for (const t of rails?.tracks ?? []) {
          const [a, b] = t.tiles;
          if (!t.tunnel || !a || !b) continue;
          for (const [here, far] of [
            [a, b],
            [b, a],
          ] as const)
            if (Math.hypot(here.x * TILE_PX - pxX, here.y * TILE_PX - pxY) < 480)
              void streamer
                .preload(Math.floor(far.x / CHUNK_TILES), Math.floor(far.y / CHUNK_TILES))
                .catch(() => {});
        }
        // Under the water the view follows the diver, not the body left at the hole (POW-M9-02).
        const under = !fly && state.dive?.who === who ? divePoint(state.dive) : null;
        if (under) camera.follow(under.x / 256, under.y / 256 - 14, dt);
        else {
          const middle = fly ? null : drawn.now?.betweenTheTwo(state, who, (h) => camera.shows(h));
          camera.follow(pxX, (middle ?? pxY) - 14, dt);
        }
        const shake = feedback.shake(now);
        renderer.begin(camera.x + shake.x, camera.y + shake.y);
        // A dark room shows telegraphs, the avatar and the ground at their feet, and nothing else,
        // until a torch is lit or a lantern is held (M4-08, POW-M8-12).
        // Between a cart tunnel's mouths there is nothing to see (POW-M8-07 part D).
        const tunnel = !fly && (state.rail?.tunnel ?? 0) > 0;
        const dark = tunnel || (!fly && !litFor(state, who));
        const drawnRoom = fly
          ? undefined
          : state.region === UNWRITTEN
            ? farView()?.room(feetTile(apos).x, feetTile(apos).y)
            : drawn.now?.fxRoom(room.id);
        const view = { x: camera.x, y: camera.y, w: renderer.width, h: renderer.height };
        if (tunnel) {
          renderer.drawRect(
            Layer.Ground,
            camera.x,
            camera.y,
            renderer.width,
            renderer.height,
            DARK,
          );
        } else {
          chunkRenderer.drawVisible(
            renderer,
            camera.x,
            camera.y,
            renderer.width,
            renderer.height,
            Math.floor(now / 500),
            { x: pxX, y: pxY },
            dt,
          );
          const working = drawnRoom ? fixturesIn(room) : [];
          if (drawnRoom) drawn.now?.drawDungeonFloor(fxPen, drawnRoom, working, now);
          crownView.now?.drawDrift(fxPen, view, now, settings.get().reducedMotion);
          desertView.now?.drawShade(fxPen, view);
          if (state.region === UNWRITTEN) farView()?.ground(renderer, state, now);
          drawFixtures(now);
          desertView.now?.drawMirages(fxPen, who, now, settings.get().reducedMotion);
          crownView.now?.drawWarning(fxPen);
          if (drawnRoom && !dark) drawn.now?.drawWind(fxPen, working, now);
          else if (farLandNow(state) === 'white_fells')
            drawn.now?.drawWind(fxPen, fixturesIn(room), now);
          if (drawnRoom && !dark && working.some((f) => FIXTURES[f.kind]?.type === 'beam'))
            drawn.now?.drawBeams(fxPen, traceBeams(state).runs, now);
          drawFairDressing();
          drawSummerDressing();
          drawWinterDressing();
          drawClouds(now);
          if (drawnRoom) drawn.now?.drawNoonRoom(fxPen, state, who, now);
          if (drawnRoom) drawn.now?.drawCrownBoss(fxPen, state, now);
          if (state.cameIn) {
            delete state.cameIn;
            const b = BOAT_TIERS.map((t) => state.boats.owned[t]).find((o) => o);
            const dock = BOAT_STRINGS.docks[b?.home as keyof typeof BOAT_STRINGS.docks];
            if (dock) notices.toast(BOAT_STRINGS.cameIn.replace('{dock}', dock), 'sea');
          }
          if (jumped) {
            jumped = false;
            if (Math.hypot(pxX / 16 - CROWN_JUMP.down.x, pxY / 16 - CROWN_JUMP.down.y) < 4)
              frostLine(CROWN_STRINGS.jump);
          }
          underView()?.draw(fxPen, state, { x: pxX, y: pxY - 8 }, now);
          // In a closed room, whatever lies past its walls (the sea over the Rootway, rock) is not
          // drawn: four bands of black cover the rest of the view.
          if (!room.outdoors) {
            const x0 = room.x0 * ROOM_PX;
            const y0 = room.y0 * ROOM_PX;
            const x1 = room.x1 * ROOM_PX;
            const y1 = room.y1 * ROOM_PX;
            const vx1 = camera.x + renderer.width;
            const vy1 = camera.y + renderer.height;
            const band = (x: number, y: number, w: number, h: number): void => {
              if (w > 0 && h > 0) renderer.drawRect(Layer.Overhead, x, y, w, h, DARK);
            };
            band(camera.x, camera.y, renderer.width, y0 - camera.y);
            band(camera.x, y1, renderer.width, vy1 - y1);
            band(
              camera.x,
              Math.max(y0, camera.y),
              x0 - camera.x,
              Math.min(y1, vy1) - Math.max(y0, camera.y),
            );
            band(x1, Math.max(y0, camera.y), vx1 - x1, Math.min(y1, vy1) - Math.max(y0, camera.y));
          }
        }
        // People: they stand still and turn to face you when you are close.
        const marksOn = !dark && settings.get().showGiverMarks && !talkOpen;
        if (
          marksOn &&
          (giverMarkDirty || state.tick - giverMarkTick >= UI_BALANCE.giverMarkRecheckTicks)
        ) {
          giverMarkMap = giverMarks(state, who);
          giverMarkTick = state.tick;
          giverMarkDirty = false;
        }
        for (const id of dark ? [] : state.entities.comps.npc.keys()) {
          const n = state.entities.comps.npc[id];
          const np = state.entities.comps.pos[id];
          const def = n ? findNpc(n.id) : undefined;
          if (!n || !np || !def) continue;
          const dx = apos.x - np.x;
          const dy = apos.y - np.y;
          const near = Math.hypot(dx, dy) / 256 < 48;
          const face = near
            ? Math.abs(dx) > Math.abs(dy)
              ? dx > 0
                ? 2
                : 6
              : dy > 0
                ? 4
                : 0
            : FACING[def.facing];
          const a = animOf(`char.${n.id}`, 'idle', face);
          const frame = atlas.animFrame(a, now);
          renderer.drawSprite(
            Layer.Objects,
            frame,
            Math.round(np.x / 256),
            Math.round(np.y / 256),
            atlas.animFlip(a),
          );
          // A mark over a person who wants to talk, centered 2 px above the doll's head. Never
          // over the person being talked to, and never anywhere but on screen (design/02).
          const mark = marksOn ? giverMarkMap.get(n.id) : undefined;
          if (mark && talk.now?.speaker !== n.id) {
            const bob = settings.get().reducedMotion
              ? 0
              : Math.sin((now / 1000) * Math.PI * 2) > 0
                ? -1
                : 0;
            renderer.drawSprite(
              Layer.Overhead,
              atlas.frame(mark === 'ready' ? 'ui.mark_ready' : 'ui.mark_offer', 'base'),
              Math.round(np.x / 256),
              Math.round(np.y / 256) - atlas.originY(frame) + 3 - 2 + bob,
            );
          }
        }
        // A mark over each rest point near the player, so a place to rest reads from a distance (M5-25).
        if (marksOn)
          for (const id of state.entities.comps.fixture.keys()) {
            const fx = state.entities.comps.fixture[id];
            const fp = state.entities.comps.pos[id];
            if (!fx || !fp || FIXTURES[fx.kind]?.type !== 'rest') continue;
            if (Math.hypot(apos.x - fp.x, apos.y - fp.y) / 256 > 20 * 16) continue;
            const bob = settings.get().reducedMotion
              ? 0
              : Math.sin((now / 1000) * Math.PI * 2) > 0
                ? -1
                : 0;
            renderer.drawSprite(
              Layer.Overhead,
              atlas.frame('ui.mark_rest', 'base'),
              Math.round(fp.x / 256),
              Math.round(fp.y / 256) - 12 - 2 + bob,
            );
          }
        // Travelers near the player (M5-04): dolls, shimmers, and names in pixel text over their heads.
        if (!dark && state.crowd) {
          const ids = identitiesOf(state.seed);
          const names = settings.get().showNames && !talkOpen;
          const shim = TRAVELER_SHIMMER;
          const visitor = visitorSpot(state);
          const crowdViews = travelerViews(state);
          if (visitor) {
            const t = ids[visitor.slot]!;
            crowdViews.push({
              id: -1,
              slot: visitor.slot,
              x: visitor.x,
              y: visitor.y,
              face: 4,
              anim: 'idle',
              handle: t.handle,
              title: '',
              afk: false,
              asleep: false,
              look: t.look,
              mode: 'stand',
              glyph: '',
              dy: 0,
              group: 0,
            });
            crowdViews.sort((a, b) => a.y - b.y || a.slot - b.slot);
          }
          const labels: NameTag[] = [];
          const overHead = new Map<number, number>();
          for (const tv of crowdViews) {
            const doll = travelerDoll(tv.slot, tv.look);
            const a = animOf(doll, tv.anim, tv.face);
            const frame = atlas.animFrame(a, now);
            const wx = Math.round(tv.x);
            const wy = Math.round(tv.y);
            renderer.drawSprite(Layer.Objects, frame, wx, wy + tv.dy, atlas.animFlip(a));
            if (!names && !tv.glyph && !tv.asleep) continue;
            const font = chooseTextRenderer({
              text: tv.handle,
              lines: 1,
              physicalMmPerLogicalPx: vp.current.mmPerLogicalPx,
            });
            if (font.renderer !== 'pixel') continue;
            const head = wy + tv.dy - Math.round(camera.y + shake.y) - atlas.originY(frame) - 2;
            overHead.set(tv.slot, head);
            if (names)
              labels.push({
                slot: tv.slot,
                x: wx - Math.round(camera.x + shake.x),
                y: head,
                name: atlas.width(fonts.small.bake(tv.handle, INK, DARK)),
                title: tv.title ? atlas.width(fonts.small.bake(tv.title, GREY, DARK)) : 0,
              });
          }
          const placed = nameTags.place(
            labels,
            { x: apos.x / 256 - camera.x, y: apos.y / 256 - camera.y },
            { w: renderer.width, h: renderer.height },
            keepOut(vp.current.safe, vp.current.dpr / vp.current.scale),
          );
          for (const tv of crowdViews) {
            const head = overHead.get(tv.slot);
            if (head === undefined) continue;
            const sx = Math.round(tv.x) - Math.round(camera.x + shake.x);
            // Baked labels: one draw each (the outline is part of the sprite), centered over the head.
            let y = head - TAG_LINE;
            const tag = placed.get(tv.slot);
            if (tag) {
              if (tag.title) {
                const lh = fonts.small.bake(tv.title, GREY, DARK);
                renderer.drawSprite(Layer.Hud, lh, tag.x - (atlas.width(lh) >> 1), y);
                y -= TAG_LINE;
              }
              const nh = fonts.small.bake(tv.handle, INK, DARK);
              renderer.drawSprite(Layer.Hud, nh, tag.x - (atlas.width(nh) >> 1), y);
              y -= TAG_LINE;
            }
            // Asleep: a small z that floats up and down beside the head (M5-31).
            if (tv.asleep) {
              const bob = Math.round(Math.sin(now / 350) * 1.5);
              renderer.drawSprite(
                Layer.Hud,
                atlas.frame('ui.mark_snore', 'base'),
                sx + 9,
                head + 2 + bob,
              );
            }
            // An emote shows as a glyph over the name, with its pose.
            if (tv.glyph) {
              const gh = fonts.small.bake(tv.glyph, GOLD, DARK);
              renderer.drawSprite(Layer.Hud, gh, sx - (atlas.width(gh) >> 1), y);
            }
          }
          // Logging in and out: the doll fades while a column of light rises and thins.
          for (const fx of state.crowd.fx) {
            const doll = travelerDoll(fx.slot, ids[fx.slot]!.look);
            const a = animOf(doll, 'idle', fx.face);
            const frame = atlas.animFrame(a, now);
            const k = Math.min(shim.ticks - 1, fx.t);
            const alpha = shim.alpha[fx.kind === 'in' ? k : shim.ticks - 1 - k] ?? 1;
            const wx = Math.round(fx.x);
            const wy = Math.round(fx.y);
            const w = shim.column[k] ?? 1;
            renderer.drawRect(
              Layer.Objects,
              wx - (w >> 1),
              wy - 30,
              w,
              30,
              PALETTE[shim.glow] as string,
              0.45 * (1 - k / shim.ticks),
              'lighter',
            );
            renderer.drawSprite(Layer.Objects, frame, wx, wy, atlas.animFlip(a), alpha);
          }
        }
        // The sky: weather particles, the tint of the hour and the weather, and the lights of the
        // night. Under open sky only: caves, dungeons and houses keep their own light (M4-09).
        const outdoors =
          fly ||
          room.outdoors === true ||
          roomAt(Math.floor(pxX / TILE_PX), Math.floor((pxY - 1) / TILE_PX)) === null;
        const sky: Weather = outdoors ? currentWeather(state) : 'clear';
        weatherFx.update(dt, sky, renderer.width, renderer.height, now);
        chunkRenderer.storm = state.region === 'saltreach' && sky === 'storm';
        if (outdoors) {
          const gx = camera.x + shake.x;
          const gy = camera.y + shake.y;
          drawLandmarks(pxX, pxY - 8);
          drawCampMarker(gx, gy, pxX, pxY, vp.current.safe);
          desertView.now?.drawSmoke(fxPen, now, settings.get().reducedMotion);
          crownView.now?.drawBolts(fxPen, view, now, settings.get().reducedMotion);
          weatherFx.draw(renderer, gx, gy, sky, now);
          const sky2 = skyOverlays(state.worldTick, sky);
          if (sky2.multiply)
            renderer.drawRect(
              Layer.Grade,
              gx,
              gy,
              renderer.width,
              renderer.height,
              sky2.multiply,
              1,
              'multiply',
            );
          if (sky2.haze)
            renderer.drawRect(
              Layer.Grade,
              gx,
              gy,
              renderer.width,
              renderer.height,
              sky2.haze.color,
              sky2.haze.alpha,
            );
          const level = lightLevel(state.worldTick);
          // The lighthouse lamp turns at night and in storms (POW-M8-04 part C): a beam of glows
          // swept round it, one turn every few seconds.
          if (state.region === 'saltreach' && (level > 0 || sky === 'storm')) {
            const lamp = LIGHTS.tiles['tile.lighthouse_lamp'];
            const turn = (now / 3200) * Math.PI * 2;
            const k = Math.max(level, 0.7);
            if (lamp)
              lightIndex.forVisible(gx, gy, renderer.width, renderer.height, 200, (l) => {
                if (l.def !== lamp) return;
                for (let i = 1; i <= 5; i++)
                  renderer.drawLight(
                    Layer.Grade,
                    l.x + Math.cos(turn) * i * 26,
                    l.y + Math.sin(turn) * i * 26,
                    16 + i * 4,
                    PALETTE[lamp.color] as string,
                    0.32 * k * (1 - i / 7),
                  );
              });
          }
          if (level > 0) {
            drawFarLight(renderer, state.region ?? '', now, level);
            const glow = (
              x: number,
              y: number,
              def: { radius: number; color: number; alpha: number },
            ): void => {
              const flicker = 1 + 0.05 * Math.sin(now / 140 + x * 0.7);
              renderer.drawLight(
                Layer.Grade,
                x,
                y,
                def.radius * flicker,
                PALETTE[def.color] as string,
                def.alpha * level,
              );
            };
            lightIndex.forVisible(gx, gy, renderer.width, renderer.height, 64, (l) =>
              glow(l.x, l.y, l.def),
            );
            for (const id of state.entities.comps.fixture.keys()) {
              const f = state.entities.comps.fixture[id];
              const fp = state.entities.comps.pos[id];
              const t = f ? FIXTURES[f.kind]?.type : undefined;
              if (!f || !fp || (t !== 'waystone' && !(t === 'torch' && f.open))) continue;
              if (FIXTURES[f.kind]?.mends && !f.open) continue;
              glow(
                Math.round(fp.x / 256),
                Math.round(fp.y / 256) - 8,
                LIGHTS.fixtures[t as string] as never,
              );
            }
            // Any lantern in the off hand glows, the guarded one too (POW-M8-08 part B1).
            const off = state.entities.comps.inventory[who]?.equipment.off?.item;
            if (off && ITEMS[off]?.gadget === 'lantern') glow(pxX, pxY - 8, LIGHTS.lantern);
            // Lamplighter: hung lanterns light twice as far (POW-M8-09 part D).
            const hungPct = modPct(pathMods(state, who), 'lanternRadiusPct');
            const hung = hungPct
              ? { ...LIGHTS.hung, radius: (LIGHTS.hung.radius * (100 + hungPct)) / 100 }
              : LIGHTS.hung;
            for (const l of liveLanterns(state)) glow(l.x * 16 + 8, l.y * 16 + 8, hung);
            for (const b of landmarkBoxes)
              for (const l of LIGHTS.landmarks[b.id] ?? [])
                if (b.id !== 'causeway_beacon' || beaconLit()) glow(b.x + l.x, b.y + l.y, l);
          }
        }
        // A dungeon's own air, and the lamps, fires and glowing things that push it back (POW-M8-12).
        if (drawnRoom && !outdoors && !dark) {
          drawn.now?.drawDungeonMood(fxPen, drawnRoom, view);
          const glow = (x: number, y: number, def: LightDef): void =>
            renderer.drawLight(
              Layer.Grade,
              x,
              y,
              def.radius * (1 + 0.05 * Math.sin(now / 140 + x * 0.7)),
              PALETTE[def.color] as string,
              def.alpha * INDOOR_LIGHT,
            );
          lightIndex.forVisible(view.x, view.y, view.w, view.h, 64, (l) => glow(l.x, l.y, l.def));
          for (const f of fixturesIn(room)) {
            const def = FIXTURES[f.kind];
            const l =
              def?.brazier || (def?.glows && f.open)
                ? LIGHTS.fixtures.torch
                : f.open
                  ? LIGHTS.fixtures[def?.type ?? '']
                  : undefined;
            if (l && def?.type !== 'waystone') glow(f.tx * 16 + 8, f.ty * 16 + 6, l);
          }
          const jar =
            state.entities.comps.inventory[who]?.equipment.off?.item === 'item.shoal_jar'
              ? jarLight(now)
              : { x: 0, y: 0 };
          if (handLight(state, who)) glow(pxX + jar.x, pxY - 8 + jar.y, LIGHTS.lantern);
        }
        // A mine lift's ride: the light goes as the cage sinks or climbs, until the far landing.
        const riding = rideProgress(state, who);
        if (riding !== null)
          renderer.drawRect(
            Layer.Grade,
            camera.x,
            camera.y,
            renderer.width,
            renderer.height,
            DARK,
            riding,
          );
        drawHazards();
        drawRipples(now);
        drawBerthed();
        if (!dark && state.rail && state.rail.rider === null)
          drawCart(Math.round(state.rail.at.x / 256), Math.round(state.rail.at.y / 256));
        if (dark && !tunnel) {
          const here = { x: pxX, y: pxY - 10 };
          const deaf = underView()?.dark(fxPen, state, view, here, settings.get().longSounds);
          if (!deaf) drawn.now?.drawDarkness(fxPen, view, here, DARK);
          const exits = drawn.now?.knowsExits(pathMods(state, who));
          for (const f of drawnRoom ? fixturesIn(room) : [])
            if (FIXTURES[f.kind]?.glows) drawn.now?.drawSpark(fxPen, f, now);
            else if (exits && FIXTURES[f.kind]?.type === 'portal')
              drawn.now?.drawExit(fxPen, f, now);
        }
        underView()?.over(fxPen, state, now, settings.get().oddHint);
        drawHeed(fxPen, state, { x: pxX, y: pxY - 10 }, now);
        drawTelegraphs(renderer, state, dark ? Layer.Overhead : Layer.Detail);
        drawWarnings(renderer, state, dark ? Layer.Overhead : Layer.Detail);
        drawCommitMarks(renderer, state);
        if (!dark) drawItemsWorld();
        const worked = workOf();
        if (worked) {
          const [bx, by, bw, bh] = worked.box as [number, number, number, number];
          renderer.drawRect(Layer.Overhead, bx, by, bw, 1, GOLD);
          renderer.drawRect(Layer.Overhead, bx, by + bh - 1, bw, 1, GOLD);
          renderer.drawRect(Layer.Overhead, bx, by + 1, 1, bh - 2, GOLD);
          renderer.drawRect(Layer.Overhead, bx + bw - 1, by + 1, 1, bh - 2, GOLD);
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i] as (typeof sparks)[number];
          const age = (now - sp.born) / UI_BALANCE.meter.sparkMs;
          if (age >= 1) {
            sparks.splice(i, 1);
            continue;
          }
          const d = 2 + Math.round(5 * age);
          for (const [sx, sy] of [
            [-d, -d],
            [d, -d],
            [-d, d],
            [d, d],
          ] as const)
            renderer.drawRect(Layer.Overhead, sp.x + sx - 1, sp.y - 6 + sy, 2, 2, GOLD, 1 - age);
        }
        // What glints for this player: hidden things under a Clear Eye, veins after a ringing strike.
        for (const g of dark ? [] : glints(state, who)) {
          const beat = Math.sin(now / 220 + g.x * 0.7 + g.y);
          if (beat < 0) continue;
          const c = g.kind === 'vein' ? '#cfe3ff' : GOLD;
          renderer.drawRect(Layer.Overhead, g.x - 1, g.y - 12, 2, 6, c, beat);
          renderer.drawRect(Layer.Overhead, g.x - 3, g.y - 10, 6, 2, c, beat);
        }
        // A borrowed shadow is the creature it was cast by, and dark.
        const shade = state.mastery?.shadow;
        const sp0 = shade && state.entities.comps.pos[shade.ent];
        if (!dark && shade && sp0) {
          const x = Math.round(sp0.x / 256);
          const y = Math.round(sp0.y / 256);
          const sprite = findCreature(shade.kind)?.sprite;
          for (let i = 0; i < 5; i++) {
            const a = now / 500 + i * 1.26;
            renderer.drawRect(
              Layer.Objects,
              x + Math.round(Math.cos(a) * 9) - 2,
              y - 6 + Math.round(Math.sin(a) * 6),
              4,
              4,
              '#2a1f3d',
              0.55,
            );
          }
          if (sprite) drawActor(sprite, shade.ent, now, x, y);
        }
        // A companion is drawn like the creature it is, and a rider sits on it (M6-06).
        companionDrawList(state).forEach((c, i) => {
          const p = state.entities.comps.pos[c.id];
          if (dark || !p) return;
          // Under a rider it is where the rider is, to the px, and looks where the rider looks.
          if (i === 0 && state.taming.mounted)
            drawActor(c.sprite, c.id, now, pxX, pxY, avatar.facing);
          else drawActor(c.sprite, c.id, now, Math.round(p.x / 256), Math.round(p.y / 256));
        });
        for (const id of dark ? [] : state.entities.comps.ai.keys()) {
          const ai = state.entities.comps.ai[id];
          const p = state.entities.comps.pos[id];
          const def = ai ? findCreature(ai.creature) : undefined;
          // A boss in pieces is its pieces, until they come together (the Shardback).
          if (ai && p && def && state.entities.alive[id] && !inPieces(state, id))
            drawActor(def.sprite, id, now, Math.round(p.x / 256), Math.round(p.y / 256));
        }
        if (fly) {
          const moving = avatar.intent !== null;
          const a = animOf('char.player', moving ? 'walk' : 'idle', avatar.facing);
          renderer.drawSprite(Layer.Objects, atlas.animFrame(a, now), pxX, pxY, atlas.animFlip(a));
        } else {
          drawActor(formOf(state, who)?.sprite ?? 'char.player', who, now, pxX, pxY);
          drawBreath(now, pxX, pxY);
        }
        const b = born(now);
        if (b < 1) {
          // The materialize beam: wide and bright at first, narrowing to nothing as the avatar fills in.
          const k = 1 - b;
          const w = 2 + Math.round(12 * k);
          renderer.drawRect(Layer.Objects, pxX - Math.floor(w / 2), pxY - 46, w, 46, GOLD, 0.5 * k);
          renderer.drawRect(Layer.Objects, pxX - 1, pxY - 46, 2, 46, INK, 0.7 * k);
        }
        const target = contextTarget(state, who);
        const tp = target === null ? undefined : state.entities.comps.pos[target];
        if (tp) {
          // Stand-in for the HUD context button (M1-06): a marker above whatever can be used.
          const mx = Math.round(tp.x / 256);
          const my = Math.round(tp.y / 256) - 20;
          renderer.drawRect(Layer.Objects, mx - 2, my - 2, 4, 4, '#ffd96a');
          // What is biting here, for a hand that reads the water (POW-M9-10B).
          const biting = target === null ? [] : bitingAt(state, who, target).slice(0, 3);
          biting.forEach((item, i) => {
            const icon = ITEMS[item]?.icon;
            if (icon)
              renderer.drawSprite(
                Layer.Overhead,
                iconOf(icon),
                mx + Math.round((i - (biting.length - 1) / 2) * 18) - 8,
                my - 22,
              );
          });
        }
        for (const id of state.entities.comps.projectile.keys()) {
          const bp = state.entities.comps.pos[id];
          const pr = state.entities.comps.projectile[id];
          if (bp && pr) {
            const bx = Math.round(bp.x / 256);
            const by = Math.round(bp.y / 256);
            const kind = shotSprite(pr);
            const frame =
              kind === 'archery' || kind === 'pinning'
                ? arrowFrame(pr.vx, pr.vy)
                : Math.floor(now / 90) % 2 === 0
                  ? 'a'
                  : 'b';
            // A short tail in the school's color shows where a bolt came from and whose it is: a
            // creature's burns red.
            const tail =
              pr.team === 1 ? HURT : (BOLT_TAIL[pr.element] ?? (pr.plain ? BOLT_PLAIN : undefined));
            if (tail && pr.burst) {
              // An Orb is a big slow light: a glow round the bolt, in the school's color.
              const beat = Math.floor(now / 90) % 2;
              renderer.drawRect(Layer.Objects, bx - 5 - beat, by - 3, 10 + 2 * beat, 6, tail, 0.6);
              renderer.drawRect(Layer.Objects, bx - 3, by - 5 - beat, 6, 10 + 2 * beat, tail, 0.6);
            }
            const vl = Math.hypot(pr.vx, pr.vy) || 1;
            if (tail)
              for (let k = 1; k <= (pr.dim ? 1 : 3); k++)
                renderer.drawRect(
                  Layer.Objects,
                  Math.round(bx - (pr.vx / vl) * k * 4) - 1,
                  Math.round(by - (pr.vy / vl) * k * 4) - 1,
                  2,
                  2,
                  tail,
                  0.8 - 0.2 * k,
                );
            renderer.drawSprite(Layer.Objects, spriteFrame(`proj.${kind}`, frame), bx, by);
          }
        }
        for (const id of state.entities.comps.echo.keys()) {
          const ep = state.entities.comps.pos[id];
          if (ep && state.entities.comps.echo[id])
            renderer.drawRect(
              Layer.Objects,
              Math.round(ep.x / 256) - 3,
              Math.round(ep.y / 256) - 6,
              6,
              6,
              '#ffd96a',
            );
        }
        skillFx?.draw(renderer, view, now, settings.get().reducedMotion, dark);
        const grand = SKILLS[state.entities.comps.paths[who]?.shown ?? '']?.family;
        if (grand) skillFx?.aura(renderer, grand, pxX, pxY, now, settings.get().reducedMotion);
        drawTells(renderer, state, tallOf);
        if (!dark)
          drawFoeBars(renderer, state, who, camera.x + shake.x, camera.y + shake.y, now, tallOf);
        feedback.drawNumbers(
          renderer,
          fonts.large,
          camera.x + shake.x,
          camera.y + shake.y,
          now,
          DARK,
          vp.current.safe,
        );
        feedback.drawCallouts(
          renderer,
          fonts.large,
          camera.x + shake.x,
          camera.y + shake.y,
          now,
          DARK,
          centerOf,
          settings.get().reducedMotion,
          vp.current.safe,
        );

        // Screen space: bars, lock frame, controls.
        const v = vp.current;
        // The shown Path's title, above the avatar's head. Pixel text only where the text rule allows it.
        const shownPath = state.entities.comps.paths[who]?.shown;
        const title = shownTitle(shownPath);
        if (
          title &&
          chooseTextRenderer({ text: title, lines: 1, physicalMmPerLogicalPx: v.mmPerLogicalPx })
            .renderer === 'pixel'
        )
          fonts.small.draw(
            renderer,
            title,
            Math.round(pxX - camera.x - shake.x),
            Math.round(pxY - camera.y - shake.y) - 40,
            GOLD,
            { align: 'center', outline: DARK },
          );
        drawRime(v.width, v.height);
        hud.draw({
          r: renderer,
          fonts,
          state,
          who,
          now,
          safe: v.safe,
          width: v.width,
          mmPerLogicalPx: v.mmPerLogicalPx,
          settings: settings.get(),
          cold: state.frost.cold > 0 || coldNow > 0 ? state.frost.cold / FROST.cold.full : null,
          hot: isHot(state),
          icon: iconOf,
        });
        drawLockFrame(renderer, fonts.small, state, who, Math.floor(v.width / 2), v.safe.y + 15);
        // The message lanes (design/09): placed from the same control layout the HUD uses, so the
        // lanes, the action meter and the thumb zone never overlap.
        const cssBox = canvas.getBoundingClientRect();
        const lay = computeLayout(
          cssBox.width,
          cssBox.height,
          settings.get().handedness === 'left',
          {
            scheme: settings.get().controlScheme,
            guard: shieldWorn,
            spare: spareHand,
            hudScale: settings.get().hudScale,
            buttonScale: settings.get().buttonScale,
            insets: readSafeInsets(probe),
          },
        );
        const lanes = lanesFor(
          v,
          lay,
          readSafeInsets(probe),
          settings.get().minimap && lay.buttons.swap
            ? minimapRect(
                lay.buttons.swap,
                settings.get().hudScale,
                settings.get().handedness === 'left',
              )
            : null,
        );
        const kCss = v.cssWidth / v.width;
        // A craft's step is a panel over the avatar: lanes wait behind it like any panel.
        const panelStep = activeStep(state, who) !== null;
        router.update(
          now,
          menuOpen || talkOpen || mirrorOpen || notices.tabletOpen || messageView.open || panelStep,
        );
        messageView.setBusy(
          panelStep,
          panelStep || !!state.entities.comps.gather[who] || pressPlays(state, who),
        );
        messageView.setFighting(playerFighting(state));
        partyFrames.update(state, now);
        lockNote.update(state, who);
        messageView.layout(lanes, cssBox.height * (1 - UI_BALANCE.messages.sheetFraction));
        messageView.render();
        drawFloaters(renderer, fonts.small, router, {
          x: lanes.floaters.x / kCss,
          y: lanes.floaters.y / kCss,
          w: lanes.floaters.w / kCss,
          h: lanes.floaters.h / kCss,
        });
        skillFeed.draw(
          renderer,
          fonts.small,
          now,
          v.safe.x + 3,
          v.safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + 4,
          settings.get().reducedMotion,
        );
        // The pinned request is clear text in the DOM (design/09), under the bars and status icons.
        const pin = menuOpen || talkOpen || panelStep ? null : pinnedLine(state, who);
        pinned.set(pin, lanes.pin);
        partyFrames.under(pin ? lanes.pin.y + lanes.pin.h + UI_BALANCE.messages.laneGap : null);
        // The action meter (design/09): over the avatar while it works, faded out over fadeMs after.
        {
          const feetY = Math.round(pxY - camera.y - shake.y);
          const anchor = {
            x: Math.round(pxX - camera.x - shake.x),
            headY: feetY - UI_BALANCE.meter.headDy,
            feetY,
          };
          const mvp = {
            safe: v.safe,
            // Under the status row and under the message lanes, so the meter never rises into them.
            topLimit: Math.max(
              v.safe.y + 3 + POOLS_HEIGHT + STATUS_HEIGHT + 4,
              Math.ceil(lanes.meterTop / kCss),
            ),
            zoneTop: Math.round(lay.stickZone.y * (v.dpr / v.scale)),
          };
          // The context button sits on the avatar's column, a third up from the bottom.
          contextUnder = { x: anchor.x * kCss };
          let draw: ((r: Draws) => void) | null = null;
          let craftText: (() => void) | null = null;
          const gat = state.entities.comps.gather[who];
          const gs = gat ? gatherSweep(state, who) : null;
          if (gat && gs) {
            const r = meterRect(anchor, mvp, 'track');
            const fight = gat.fish;
            if (fight && fight.phase === 'reel') {
              // The fight (M6-05): the band, the marker and the catch bar.
              const view = {
                track: FISH_BAL.track,
                center: FISH_BAL.center,
                band: fight.band,
                m: fight.m,
                fill: fight.fill,
                full: FISH_BAL.fill.full,
              };
              draw = (rr) =>
                drawReelMeter(rr, r, view, { ink: INK, dark: DARK, gold: GOLD, track: '#3a3f46' });
            } else {
              // A cast fills while it waits, then the bite window is gold.
              const total = gs.def.fishing ? gat.wait + FISH_BAL.biteTicks : gs.sweep.ticks;
              const view = {
                total,
                from: gs.def.fishing ? gat.wait : gs.sweep.sweetFrom,
                to: gs.def.fishing ? total - 1 : gs.sweep.sweetTo,
                t: gat.t,
                swing: gat.swing,
                swings: gs.sweep.swings,
              };
              draw = (rr) =>
                drawGatherMeter(rr, r, view, {
                  ink: INK,
                  dark: DARK,
                  gold: GOLD,
                  track: '#3a3f46',
                });
            }
          }
          // A hand held out (M6-06): the same track as a gather, with the middle of the sweep gold.
          const pos = sweepAt(state);
          if (state.tameTry && pos !== null && draw === null) {
            const r = meterRect(anchor, mvp, 'track');
            const S = TAMING.sweep.sweepTicks;
            const half = (TAMING.sweep.windowPct / 200) * S;
            const view = {
              total: S,
              from: Math.round(S / 2 - half),
              to: Math.round(S / 2 + half),
              t: Math.min(S - 1, Math.round(pos * S)),
              swing: 0,
              swings: 1,
            };
            draw = (rr) =>
              drawGatherMeter(rr, r, view, { ink: INK, dark: DARK, gold: GOLD, track: '#3a3f46' });
          }
          // A song (M6-10): the beats come at the cursor, and the context button taps.
          if (state.stage && state.stage.who === who && draw === null) {
            const r = meterRect(anchor, mvp, 'track');
            const sg = state.stage;
            const view = {
              total: (sg.times[sg.times.length - 1] ?? 1) + PERFORM.windowTicks * 2,
              beats: sg.times,
              window: PERFORM.windowTicks,
              t: state.tick - sg.start,
              taps: sg.taps,
            };
            draw = (rr) =>
              drawSongMeter(rr, r, view, { ink: INK, dark: DARK, gold: GOLD, track: '#3a3f46' });
          }
          // A craft (POW-M9-12): the station's own step, or the bar of a piece being worked.
          const cs = state.entities.comps.craft[who];
          const meterNow = craftMeter(state, who);
          stepGeom = null;
          if (cs && meterNow && 'step' in meterNow) {
            const view = meterNow.step;
            const r = meterRect(anchor, mvp, NEEDLE_STEPS.has(view.kind) ? 'panel' : 'scene');
            stepGeom = { ...r, k: v.dpr / v.scale };
            const t = state.tick - cs.start;
            const still = settings.get().reducedMotion;
            draw = (rr) => drawn.now?.drawCraftStep(rr, r, view, t, still, waits);
            // One short line in the strip under it: how it is played, then how each stroke went.
            const waits = stepWaits(cs);
            // How it is played, from the press that starts it until the first stroke is judged.
            const fresh = view.marks.length === 0 && t < UI_BALANCE.meter.cueTicks;
            const word =
              craftWord && now - craftWord.at < UI_BALANCE.meter.wordMs ? craftWord : null;
            const text = word
              ? (UI_STRINGS.craft.marks[word.how] ?? '')
              : waits
                ? (UI_STRINGS.craft.starts[view.kind] ?? UI_STRINGS.craft.start)
                : fresh
                  ? UI_STRINGS.craft.cues[view.kind]
                  : '';
            if (text)
              craftText = () =>
                fonts.small.draw(
                  renderer,
                  text,
                  r.x + r.w,
                  r.y + r.h + 3,
                  word?.how === 2 ? GOLD : INK,
                  {
                    outline: DARK,
                    align: 'right',
                  },
                );
          } else if (meterNow && 'work' in meterNow) {
            const r = meterRect(anchor, mvp, 'track');
            const { done, n, of } = meterNow.work;
            draw = (rr) => drawn.now?.drawCraftWork(rr, r, done);
            if (of > 1)
              craftText = () =>
                fonts.small.draw(
                  renderer,
                  fill(UI_STRINGS.craft.runAt, { n: String(n), of: String(of) }),
                  r.x + r.w / 2,
                  r.y + r.h + 3,
                  INK,
                  { outline: DARK, align: 'center' },
                );
          }
          if (draw) {
            draw(renderer);
            craftText?.();
            lastMeter = { draw, until: now + UI_BALANCE.meter.fadeMs };
          } else if (lastMeter && now < lastMeter.until) {
            const fade = Math.max(0, (lastMeter.until - now) / UI_BALANCE.meter.fadeMs);
            lastMeter.draw(faded(renderer, fade));
          } else lastMeter = null;
        }
        // Build id and time, so a refreshed page can be told from a stale one. Dim, in the bottom
        // corner opposite the chat lane: right, or left when left-handed (owner, 2026-11-27).
        const labelRight = settings.get().handedness !== 'left';
        fonts.small.draw(
          renderer,
          BUILD_LABEL,
          labelRight ? v.safe.x + v.safe.w - 3 : v.safe.x + 3,
          v.safe.y + v.safe.h - 9,
          GREY,
          {
            outline: DARK,
            align: labelRight ? 'right' : 'left',
            alpha: UI_BALANCE.messages.buildLabelAlpha,
          },
        );
        if (!fly) {
          const k = v.dpr / v.scale;
          const css = canvas.getBoundingClientRect();
          const layout = computeLayout(
            css.width,
            css.height,
            settings.get().handedness === 'left',
            {
              scheme: settings.get().controlScheme,
              guard: shieldWorn,
              spare: spareHand,
              hudScale: settings.get().hudScale,
              buttonScale: settings.get().buttonScale,
              insets: readSafeInsets(probe),
            },
          );
          {
            // Under the top row, beside the loadout swap button (away from the screen edge), so it
            // never covers the clock. Only when it is wanted.
            const bag = layout.buttons.swap;
            // A craft's step takes a press anywhere, so nothing else there may take it.
            minimap.hidden =
              !settings.get().minimap || menuOpen || talkOpen || mirrorOpen || panelStep;
            if (!minimap.button.hidden && bag) {
              const at = minimapRect(
                bag,
                settings.get().hudScale,
                settings.get().handedness === 'left',
              );
              minimap.place(css.left + at.x, css.top + at.y);
              const me = state.entities.comps.pos[who];
              if (me) {
                // Counting the fog is a few hundred reads, so it runs about four times a second.
                if (now - mmRevealedAt > 250) {
                  mmRevealedAt = now;
                  mmRevealed = countRevealed(state.map.fog[regionId] ?? {});
                }
                const fog = state.map.fog[regionId] ?? {};
                const tx = Math.floor(me.x / 256 / 16);
                const ty = Math.floor((me.y / 256 - 1) / 16);
                const sheet = groundSheet(regionId, fog, tx, ty);
                // Where requests go next changes with the hour and the steps, not with each frame.
                if (now - mmMarksAt > 500) {
                  mmMarksAt = now;
                  mmMarks = requestMarks(state, who, mapCtx);
                }
                // The place the player asked to be pointed to, until they stand by it (M8-29).
                let track = readTrack(settings.get().menuViews['mapTrack']);
                if (track?.region !== regionId) track = null;
                if (track && Math.hypot(track.x - tx, track.y - ty) < TRACK_DONE_TILES) {
                  notices.toast(MAP_STRINGS.trackArrived.replace('{name}', track.name), 'track');
                  settings.set({ menuViews: { ...settings.get().menuViews, mapTrack: '' } });
                  track = null;
                }
                minimap.update(
                  fog,
                  tx,
                  ty,
                  mmRevealed,
                  sheet ? [] : [...mmMarks, ...scents(state, who)],
                  // In a house there is no sheet, and the small map keeps the room it is in.
                  !sheet && ty >= landEnd(regionId) ? undefined : mapMask(regionId, sheet),
                  sheet ? `${sheet.label}:${sheet.rooms.length}` : '',
                  sheet ? null : track,
                );
              }
            }
          }
          const kit: ButtonKit = {
            panels,
            fonts,
            mmPerLogicalPx: v.mmPerLogicalPx,
            ink: LABEL,
            outline: DARK,
            opacity: settings.get().hudOpacity,
          };
          const held = new Set<string>(input.sampler.keyboard.held());
          const slotOf: Record<string, number> = { tech1: 0, tech2: 1, tech3: 2, tech4: 3 };
          // A hand held out or a mount under you keeps the button up (M6-06).
          const hasTarget =
            contextTarget(state, who) !== null ||
            lanternAhead(state, who) !== null ||
            state.tameTry !== undefined ||
            state.stage !== undefined ||
            state.taming.mounted ||
            state.rail?.rider === who ||
            leftCartNear(state, who);
          // A hidden context button takes no touch: the stick can start where it would be.
          input.sampler.touch.setHidden(hasTarget ? NO_HIDDEN : CONTEXT_HIDDEN);
          // Dodge, attack and any technique with nothing to aim fire as the finger lands (POW-M8-21).
          // So does the context button while it is a minigame's: its timing is the press, not the release.
          const instant = instantButtons(state.entities.comps.fighter[who]?.slots ?? []);
          input.sampler.touch.setInstant(
            pressPlays(state, who) ? new Set([...instant, 'context' as const]) : instant,
          );
          // It hangs under the avatar while shown (owner, 2026-12-13), in the drawing and for touch.
          const contextRect = contextUnder
            ? contextNear(layout, css.width, css.height, contextUnder.x)
            : layout.buttons.context;
          input.sampler.touch.place('context', contextUnder ? contextRect : null);
          shownContext = hasTarget ? contextRect : null;
          // Where it is, for tests that tap it (CSS px in the canvas, empty while hidden).
          const tag = shownContext
            ? `${shownContext.x},${shownContext.y},${shownContext.w},${shownContext.h}`
            : '';
          if (marks.context !== tag) marks.context = tag;
          const guardUp = state.entities.comps.fighter[who]?.guard === true;
          const quickInv = state.entities.comps.inventory[who];
          const quickOf: Record<string, string | null> = {
            quick: quickItem(quickInv, settings.get()),
            quick2: quickSecond(quickInv, settings.get()),
          };
          shownButtons.clear();
          for (const [id, laid] of Object.entries(layout.buttons)) {
            const r = id === 'context' ? contextRect : laid;
            // Slots with no technique and a context button with nothing to use are not shown.
            const slot = slotOf[id];
            if (slot !== undefined && !afight.slots[slot]) continue;
            if (id === 'context' && !hasTarget) continue;
            // The quick slot shows while the Bag holds something it can use.
            const quickNow = quickOf[id] ?? null;
            if (id in quickOf && !quickNow) continue;
            shownButtons.add(id as ButtonId);
            const rect = {
              x: Math.round(r.x * k),
              y: Math.round(r.y * k),
              w: Math.round(r.w * k),
              h: Math.round(r.h * k),
            };
            // The quick slot dims while the last meal goes down, as a technique does on cooldown.
            const cooling =
              (slot !== undefined && (afight.cooldowns[slot] ?? 0) > 0) ||
              (!!quickNow && !!ITEMS[quickNow]?.food && mealWait(state, who) > 0);
            const iconId =
              slot !== undefined
                ? TECHNIQUES[afight.slots[slot] as string]?.icon
                : quickNow
                  ? ITEMS[quickNow]?.icon
                  : BUTTON_ICONS[id];
            const icon = iconId
              ? { handle: atlas.frame(iconId, 'base'), size: 12, alpha: cooling ? 0.45 : 1 }
              : undefined;
            drawCanvasButton(
              renderer,
              kit,
              rect,
              // The swap button shows which loadout is in use.
              id === 'swap'
                ? String((state.entities.comps.loadouts[who]?.active ?? 0) + 1)
                : quickNow
                  ? String(Math.min(99, quickCount(quickInv, quickNow)))
                  : (LABELS[id] ?? '?'),
              held.has(id) || cooling || (id === 'guard' && guardUp),
              'small',
              icon,
            );
            if (quickNow) {
              // How many are left, in the corner, since the icon takes the label's place.
              const n = String(Math.min(99, quickCount(quickInv, quickNow)));
              fonts.small.draw(renderer, n, rect.x + rect.w - 2, rect.y + rect.h - 8, INK, {
                align: 'right',
                outline: DARK,
              });
            }
            if (slot === 0 && state.entities.comps.combatant[who]?.weapon === 'bow') {
              // The arrows left in the tier the bow is using, beside the technique button (POW-M6-32).
              const q = quiverOf(state, who);
              const tier = q ? tierInUse(q) : -1;
              const left = q && tier >= 0 ? q.n[tier]! : 0;
              fonts.small.draw(
                renderer,
                String(left),
                rect.x + rect.w - 2,
                rect.y + rect.h - 8,
                INK,
                {
                  align: 'right',
                  outline: DARK,
                },
              );
            }
            if (cooling && slot !== undefined) {
              // The cooldown drains down the button: dark over what is still cooling.
              const total = TECHNIQUES[afight.slots[slot] as string]?.cooldown ?? 0;
              const left = afight.cooldowns[slot] ?? 0;
              const frac = total > 0 ? Math.min(1, left / total) : 1;
              const hh = Math.round(rect.h * frac);
              renderer.drawRect(Layer.Hud, rect.x, rect.y + rect.h - hh, rect.w, hh, DARK, 0.55);
            }
          }
        }
        // The save glyph: a small disk in the bottom right corner for a moment after each save.
        const gk = 1 - (now - saveGlyphAt) / GLYPH_MS;
        if (gk > 0) {
          const gx = v.safe.x + v.safe.w - 12;
          const gy = v.safe.y + v.safe.h - 12;
          renderer.drawRect(Layer.Hud, gx - 1, gy - 1, 10, 10, DARK, gk);
          renderer.drawRect(Layer.Hud, gx, gy, 8, 8, INK, gk);
          renderer.drawRect(Layer.Hud, gx + 2, gy, 4, 3, DARK, gk);
          renderer.drawRect(Layer.Hud, gx + 1, gy + 5, 6, 3, GOLD, gk);
        }
        const fade = 1 - (now - fadeAt) / FADE_MS;
        if (fade > 0) renderer.drawRect(Layer.Hud, 0, 0, v.width, v.height, '#000000', fade);
        renderer.end();
        // Input, the Menu and the first frame are all live. Tests and tools wait for this.
        if (hooksIn && marks.ready !== 'true') {
          // The region this page plays (POW-M8-10), for tests and bug reports.
          marks.region = regionId;
          marks.ready = 'true';
          // A start that skips the title (`?skip=1`, dev paths) drops the splash here.
          reportBoot('title');
        }
        // The larger of this and the last frame's work, so one heavy frame holds painting back for two.
        const frameWork = performance.now() - now;
        chunkRenderer.lastFrameMs = Math.max(frameWork, lastWorked);
        lastWorked = frameWork;
        meter?.frameEnd(performance.now());
      },
    },
    upright.held,
  );
}
