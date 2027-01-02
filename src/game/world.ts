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
import coreUrl from '../../baked/atlas-core.png?url';
import { npcTable } from '../content/registry';
import { followVolumes } from '../platform/audio/volumes';
// Whisperwood's creatures (POW-M8-03) have their own atlas, so the core one keeps its room.
import dungeonUrl from '../../baked/atlas-dungeon.png?url';
import region10Url from '../../baked/atlas-region-10.png?url';
import region2Url from '../../baked/atlas-region-2.png?url';
import region3Url from '../../baked/atlas-region-3.png?url';
import region4Url from '../../baked/atlas-region-4.png?url';
import region5Url from '../../baked/atlas-region-5.png?url';
import region6Url from '../../baked/atlas-region-6.png?url';
import region7Url from '../../baked/atlas-region-7.png?url';
import region8Url from '../../baked/atlas-region-8.png?url';
import region9Url from '../../baked/atlas-region-9.png?url';
import uiUrl from '../../baked/atlas-ui.png?url';
import frameImg from '../../baked/ui-frame-base.png?url';
import panelBase from '../../baked/ui-panel-base.png?url';
import panelPressed from '../../baked/ui-panel-pressed.png?url';
import { WEATHER, type Weather } from '../content/balance/time';
import { UI_BALANCE } from '../content/balance/ui';
import { randomDoll, type DollSpec } from '../content/dolls/parts';
import { FONTS } from '../content/fonts';
import { indexed, packsFor } from '../content/regionIndex';
import { SKILLS } from '../content/skills';
import { ORIGIN_STRINGS } from '../content/strings/origins';
import { UI_STRINGS } from '../content/strings/ui';
import { ORIGINS } from '../content/world/origins';
import { roomAt as regionRoomAt } from '../content/world/rooms';
import { Terrain } from '../content/world/tileset';
import { UNDERCROFT } from '../content/world/undercroftStairs';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { HUB_STONES, WAYSTONES } from '../content/world/waystones';
import type { DevOverlay } from '../dev/overlay';
import { attachAudioLifecycle, createGameAudio } from '../platform/audio';
import { Listener } from '../platform/audio/scene';
import {
  TrustedClock,
  browserClockEnv,
  dateAt,
  mergeClockMemory,
  readDeviceClock,
  writeDeviceClock,
} from '../platform/clock';
import { attachInput } from '../platform/input/dom';
import { CommandMapper } from '../platform/input/sampler';
import { attachSwipe } from '../platform/input/swipe';
import { LateCode } from '../platform/lateCode';
import { loadLateText } from '../platform/lateText';
import { startBrowserLoop } from '../platform/loop';
import {
  captureInstallPrompt,
  fillOffline,
  registerServiceWorker,
  takeUpdateNote,
} from '../platform/pwa';
import { SettingsStore, browserSettingsEnv } from '../platform/settings';
import {
  createSettingsBackend,
  persistSettings,
  restoreSettings,
} from '../platform/settingsStorage';
import { browserLoader, type ChunkLoader } from '../platform/world/loader';
import { PACK_REGIONS, packs } from '../platform/world/packs';
import {
  clearRegionRetry,
  markCrossing,
  mayRetryRegion,
  regionHint,
  setRegionHint,
  takeCrossing,
} from '../platform/world/regionHint';
import { ChunkStreamer } from '../platform/world/streamer';
import { ART_FAR, ART_FIRST, ART_LATER, artFor } from '../render/artGroups';
import { atlasLoader, type Manifest } from '../render/atlas';
import { loadBakedManifest } from '../render/bakedManifest';
import { Camera } from '../render/camera';
import { ChunkRenderer, TILE_PX } from '../render/chunks';
import { DollFactory } from '../render/dollSprite';
import { farView } from '../render/farHook';
import { CombatFeedback } from '../render/feedback';
import { dollWithGear, wornIn, type Worn } from '../render/gearDoll';
import { isJump } from '../render/interp';
import { LightIndex } from '../render/lights';
import { MapImage } from '../render/mapImage';
import { Canvas2DRenderer, Layer } from '../render/renderer';
import { drawTelegraphs, drawTells } from '../render/telegraph';
import { drawHeed, underView } from '../render/under/hook';
import { readSafeInsets, watchViewport } from '../render/viewport';
import { drawCommitMarks, drawWarnings } from '../render/warning';
import {
  IdbKeyStore,
  SaveManager,
  SecureCodec,
  checkSaveSupport,
  createStorage,
  loadDeviceKey,
  newSaveId,
  type SavePlain,
} from '../save';
import { exportBytes, exportFileName, planImport, type ImportPlan } from '../save/exportImport';
import { validateSave } from '../save/integrity';
import { needsEveryRegion } from '../save/regions';
import { warmSealMaterial } from '../save/seal/source';
import type { SaveTime } from '../save/types';
import { reportBoot } from '../shared/boot';
import { TEST_BUILD, testParams } from '../shared/build';
import { findAvatar } from '../shared/summary';
import { BUILD_ID } from '../shared/version';
import { createAvatar } from '../sim/avatar';
import { hasShield } from '../sim/combat/guard';
import { mastered } from '../sim/combat/knowledge';
import { divePoint } from '../sim/dive';
import { farSim } from '../sim/far/hook';
import { newInventory } from '../sim/items';
import type { Command } from '../sim/kernel/commands';
import { px } from '../sim/kernel/fixed';
import { badWaterAt, clearedAt, wadingAt } from '../sim/mireWater';
import { crossRegion, placeOf } from '../sim/regionCross';
import { thawedAt } from '../sim/slide';
import { createDemoState, deserializeState, type SimState } from '../sim/state';
import { stepWorld } from '../sim/step';
import { litFor } from '../sim/systems/dungeon';
import { rideProgress } from '../sim/systems/lift';
import { feetTile } from '../sim/tide';
import { CHUNK_TILES } from '../sim/world/chunk';
import { fitDungeons, offTheDrops } from '../sim/world/dungeonRepair';
import { fitLand } from '../sim/world/landRepair';
import { newStream } from '../sim/world/stream';
import { chunkOfPx } from '../sim/world/window';
import { TileWorld } from '../sim/world/world';
import { calloutFor } from '../ui/combat/callout';
import { PinnedLine } from '../ui/dom/ambient';
import { runFrontEnd, type FrontEndResult } from '../ui/dom/frontEnd';
import { Minimap } from '../ui/dom/minimap';
import { MirrorPanel } from '../ui/dom/mirror';
import { Notices } from '../ui/dom/notices';
import {
  applyPaletteVars,
  applyPanelImages,
  applyPixelScale,
  applySettings,
  createOverlay,
} from '../ui/dom/overlay';
import { showRecover, showUnsupported } from '../ui/dom/saveNotices';
import { atlasArt } from '../ui/dom/sceneArt';
import { showTravelCard } from '../ui/dom/travelCard';
import { installUprightCard } from '../ui/dom/upright';
import { drawFoeBars } from '../ui/hud/combatHud';
import { SkillFeed } from '../ui/hud/skillFeed';
import { lastPlace } from '../ui/menu/lastPlace';
import type { MapContext } from '../ui/menu/mapModel';
import { MessageRouter } from '../ui/messages/router';
import { MessageView } from '../ui/messages/view';
import { PixelFont } from '../ui/text/pixelFont';
import { createAutopilot } from './autopilot';
import { DARK, GOLD, HURT, INK } from './colors';
import { createControls, newPad } from './controls';
import { createCrossOut } from './crossOut';
import { giveKit, wantedBoat } from './devStart';
import { createActors } from './drawActors';
import { createButtons } from './drawButtons';
import { createFixtures } from './drawFixtures';
import { createGround } from './drawGround';
import { createItems } from './drawItems';
import { createLife } from './drawLife';
import { createLight } from './drawLight';
import { createMeter } from './drawMeter';
import { createMinimap } from './drawMinimap';
import { createPeople } from './drawPeople';
import { createVessels } from './drawVessels';
import { createHudFrame } from './hudFrame';
import { createLandDressing } from './landDressing';
import { createLoadAhead } from './loadAhead';
import { createLook } from './look';
import { createPlayerNotices } from './playerNotices';
import { paintCrop, paintPreview } from './portraits';
import { avatarOf, createSaving } from './saving';
import type { Frame, Live, Room, Scene } from './scene';
import { createSheets } from './sheets';
import { chooseStart } from './startPlace';
import { createTimeAway } from './timeAway';
import { createWorldClock } from './worldClock';
import { createWorldNotices } from './worldNotices';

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
  const sheetCode = new LateCode(() => import('../ui/dom/lateSheets'));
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
  void sheetCode.load();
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

  const drawCrop = (canvas: HTMLCanvasElement, look: DollSpec, x: number, y: number): void =>
    paintCrop(dolls, canvas, look, x, y);
  const sceneArt = atlasArt(atlas, m.fonts.large);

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
    const savedAvatar = restored ? avatarOf(restored) : null;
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
        paintPreview(atlas, canvas, dir);
      },
      drawCrop,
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
  const sheetsIn = sheetCode.within(LATE_SHEETS_MS);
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
  const live: Live = { open: new Set(), fadeAt: 0, giverMarksDue: true, lastAwayMs: null };
  const pad = newPad();
  const input = attachInput(canvas, {
    leftHanded: () => settings.get().handedness === 'left',
    scheme: () => settings.get().controlScheme,
    guard: () => pad.shield,
    spare: () => pad.spare,
    hudScale: () => settings.get().hudScale,
    buttonScale: () => settings.get().buttonScale,
    keysEnabled: () => live.open.size === 0 && !notices.tabletOpen,
    insets: () => readSafeInsets(probe),
  });
  const releaseKeys = (): void => input.sampler.releaseAll();

  // The avatar lives in the sim. Feet position is the bottom center of its 10 x 8 box.
  const at = params.get('at')?.split(',').map(Number);
  const hasAt = !!at && at.length === 2 && at.every(Number.isFinite);
  // A new character has its own creation seed. Developer paths without one keep seed 1.
  // Dev builds can pick the seed (`?seed=3`) to stage a crowd for a screenshot.
  const devSeed = import.meta.env.DEV ? Number(params.get('seed')) || 1 : 1;
  const state = restored ?? createDemoState(entry?.seed ?? devSeed, 0, regionId);
  // Dev builds can force the weather (`?weather=rain`).
  const wantWeather = import.meta.env.DEV ? params.get('weather') : null;
  state.region = regionId;
  // A new game started straight into another region (a dev path) is saved as standing there.
  if (!restored) state.place = regionId === 'dawnmeadow' ? undefined : regionId;
  if (wantWeather && (WEATHER as readonly string[]).includes(wantWeather))
    state.weatherOverride = wantWeather as Weather;
  const worldClock = createWorldClock(params, clock, worldEpoch);
  state.worldTick = worldClock.tick();
  const origin = !restored && !hasAt ? entry?.origin : undefined;
  if (restored) offTheDrops(state);
  const { spawnTile, wake } = await chooseStart({
    state,
    regionId,
    regionManifest,
    world,
    streamer,
    at: hasAt ? { x: at[0] as number, y: at[1] as number } : null,
    saved: restored ? (restored.entities.comps.pos[findAvatar(restored) as number] ?? null) : null,
    origin,
  });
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
  const timeAway = createTimeAway({ state, who, root, clock, send: (c) => send(c) });
  if (restored) live.lastAwayMs = await timeAway.settle(timeMemory, router, regionId);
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
  if (import.meta.env.DEV && !restored) giveKit(params, state, who);
  // The inn mirror (M4-19): the setup editor again, minus the origin. Free.
  const mirror = new MirrorPanel(root, {
    current: () => baseDoll,
    drawPreview: (canvas, look, dir) => {
      const inv = state.entities.comps.inventory[who];
      previewDolls0().draw(dollWithGear(look, inv ? inv.equipment : startGear));
      paintPreview(atlas, canvas, dir);
    },
    drawCrop,
    art: sceneArt,
    rand,
    apply: (look) => {
      baseDoll = look;
      const inv = state.entities.comps.inventory[who];
      dressPlayer(inv ? inv.equipment : startGear);
      saving.request('manual');
    },
    onOpenChange: (open) => {
      if (open) {
        live.open.add('mirror');
        releaseKeys();
      } else live.open.delete('mirror');
    },
  });
  // Rooms: the camera is held to the room the avatar is in and snaps when it changes.
  // The slice's rooms (the square and the cave) exist only on the slice. Any other region is one
  // open room as big as the region, until its own interiors and dungeons register (M4-11).
  const regionRoom: Room = {
    id: 'room.region',
    x0: from,
    y0: from,
    x1: extent.w * CHUNK_TILES,
    y1: extent.h * CHUNK_TILES,
    outdoors: true,
  };
  const roomAt = (tx: number, ty: number): Room | null =>
    regionRoomAt(tx, ty, regionId) ?? (regionId === 'slice' ? null : regionRoom);
  /** The room round a point at the feet, world px. */
  const roomUnder = (x: number, y: number): Room | null =>
    roomAt(Math.floor(x / TILE_PX), Math.floor((y - 1) / TILE_PX));
  const startPos = state.entities.comps.pos[who];
  let room =
    (restored && startPos
      ? roomAt(Math.floor(startPos.x / 256 / TILE_PX), Math.floor((startPos.y / 256 - 1) / TILE_PX))
      : roomAt(spawnTile.x, spawnTile.y)) ?? regionRoom;
  const enterRoom = (r: Room): void => {
    room = r;
    camera.setBounds(r.x0 * TILE_PX, r.y0 * TILE_PX, r.x1 * TILE_PX, r.y1 * TILE_PX);
    camera.snap();
  };
  if (!fly) enterRoom(room);
  const FADE_MS = 300;
  // Arriving: a short fade up from black, and the avatar materializes in a column of light.
  const MATERIALIZE_MS = 1100;
  const arriveAt = performance.now();
  live.fadeAt = arriveAt;
  const born = (now: number): number => (fly ? 1 : Math.min(1, (now - arriveAt) / MATERIALIZE_MS));

  const avatar = state.entities.comps.avatar[who];
  const apos = state.entities.comps.pos[who];
  const avel = state.entities.comps.vel[who];
  const fighter = state.entities.comps.fighter[who];
  if (!avatar || !apos || !avel || !fighter) throw new Error('avatar missing');
  // Control scheme changes from the Menu or the T key go to the sim as a command.
  const pendingCommands: Command[] = [];
  const send = (c: Command): void => void pendingCommands.push(c);
  // Chunks stream in after the first tick, so the boarding waits a moment for the sea to be there.
  const aboard = import.meta.env.DEV && !restored ? wantedBoat(params) : undefined;
  if (aboard) setTimeout(() => send({ type: 'boat', op: 'board', tier: aboard }), 1000);
  if (state.automation.sleep) timeAway.openSleepCard();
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
    if (e.code === 'KeyT' && !e.repeat && !live.open.has('menu'))
      settings.set({ controlScheme: settings.get().controlScheme === 'flow' ? 'classic' : 'flow' });
  });

  const mapCtx: MapContext = {
    region: regionId,
    regionName: indexed('region', regionId)?.name ?? regionId,
    chunks: regionManifest.chunks,
    landmarks: regionManifest.landmarks ?? [],
    waystones: regionManifest.waystones ?? [],
    ...(regionManifest.reachableBlocks ? { reachable: regionManifest.reachableBlocks } : {}),
    ...(regionManifest.grounds ? { grounds: regionManifest.grounds } : {}),
  };
  const look = createLook(atlas, state, dolls);
  const posed = (id: string, anim: string, face: number, x: number, y: number): void => {
    const a = look.animOf(id, anim, face);
    const frame = atlas.animFrame(a, performance.now());
    renderer.drawSprite(Layer.Objects, frame, x, y, atlas.animFlip(a));
  };
  const scene: Scene = {
    ...look,
    state,
    who,
    regionId,
    atlas,
    renderer,
    camera,
    settings,
    fonts,
    apos,
    avatar,
    feedback: new CombatFeedback({ hit: INK, crit: GOLD, hurt: HURT }),
    fly,
    live,
    desertView: sheetCode.make((m) => new m.lateDraw.DesertView(state)),
    crownView: sheetCode.make((m) => new m.lateDraw.CrownView(state)),
    drawn: sheetCode.make((m) => m.lateDraw),
    skillFx: null,
    pen: {
      sprite: (layer, id, frame, x, y, alpha) =>
        renderer.drawSprite(layer, look.spriteFrame(id, frame), x, y, false, alpha),
      rect: (...a) => renderer.drawRect(...a),
      light: (...a) => renderer.drawLight(...a),
      doll: (slot, doll, anim, face, x, y) =>
        posed(look.travelerDoll(slot, doll), anim, face, x, y),
      creature: (...a) => posed(...a),
    },
  };
  const { feedback, drawn } = scene;
  void loadLateText();
  // The drawings of spells and skills (POW-M9-21). They come in after the start, so that a phone does not
  // wait for them; until then a skill works and goes undrawn.
  if (!fly)
    void import('../render/skillFx').then(
      (mod) => {
        scene.skillFx = new mod.SkillFx(state, look.spriteFrame, (id) =>
          state.entities.comps.avatar[id] ? 27 : look.tallOf(id),
        );
      },
      () => undefined,
    );

  const saving = createSaving(scene, {
    root,
    notices,
    saves,
    clock,
    saveTime,
    look: () => baseDoll,
    marks,
  });
  const sheets = createSheets(scene, {
    root,
    late: sheetCode,
    audio,
    notices,
    messageView,
    send,
    releaseKeys,
    saving,
    saves,
    openBackup,
    mapCtx,
    mapImage,
    streamer,
    loader,
    regionManifest,
  });
  const { menu, board } = sheets;
  const pinned = new PinnedLine(root, (id) => menu.do((l) => l.openRequest(id)));
  const minimap = new Minimap(root, mapImage, () => menu.do((l) => l.open('map')));
  attachSwipe({
    height: () => canvas.getBoundingClientRect().height,
    bottomInset: () => readSafeInsets(probe).bottom,
    onEdgeUp: () => menu.do((l) => l.open()),
    onDown: () => menu.now?.close(),
    downZone: (t) => menu.now !== null && menu.now.isOpen && menu.now.isGrip(t),
  });

  // Screen tap to world px, for target lock.
  const mapper = new CommandMapper((p) => {
    const r = canvas.getBoundingClientRect();
    if (r.width === 0) return null;
    const k = renderer.width / r.width;
    return { x: Math.round(p.x * k + camera.x), y: Math.round(p.y * k + camera.y) };
  });

  followVolumes(audio, settings);
  const skillFeed = new SkillFeed(router);
  const centerOf = (id: number): { x: number; y: number } | null => {
    const p = state.entities.comps.pos[id];
    return p ? { x: Math.round(p.x / 256), y: Math.round(p.y / 256) - 4 } : null;
  };

  const crossing = createCrossOut(scene, {
    root,
    saves,
    saving,
    bring,
    byName: regionParam !== null,
  });
  // Keep the clock honest while playing: ask the server again every few minutes and whenever the
  // network comes back. A failure changes nothing.
  window.setInterval(() => void clock.sync(), 5 * 60_000);
  window.addEventListener('online', () => void clock.sync());
  saving.start(restored ? (loaded?.plain.seq ?? 0) : null, loadFailed || loaded !== null);

  // The parts of the picture, and of what is said of each tick.
  const controls = createControls(scene, { canvas, input, pad, router, send });
  const autopilot = createAutopilot(scene, router, notices);
  const dressing = createLandDressing(scene);
  const fixtures = createFixtures(scene, dressing);
  const items = createItems(scene, regionManifest);
  const vessels = createVessels(scene);
  const actors = createActors(scene, vessels, born);
  const loadAhead = createLoadAhead(state, who, streamer);
  const drawGround = createGround(
    scene,
    chunkRenderer,
    fixtures,
    dressing.drawFestivals,
    items.drawClouds,
  );
  const drawPeople = createPeople(scene, sheets.talk);
  const light = createLight(scene, { lightIndex, items, fixturesIn: fixtures.fixturesIn });
  const life = createLife(scene, actors, born);
  const meter = createMeter(scene, pad);
  const drawHud = createHudFrame(scene, {
    canvas,
    insets: () => readSafeInsets(probe),
    pad,
    router,
    notices,
    messageView,
    skillFeed,
    sheets,
    pinned,
    actors,
    meter,
    minimap: createMinimap(scene, mapCtx, notices, minimap),
    buttons: createButtons(scene, { input, pad, fighter, marks }),
  });
  const worldNotices = createWorldNotices(scene, {
    root,
    router,
    notices,
    messageView,
    sheets,
    sleepCard: { open: timeAway.openSleepCard, close: timeAway.closeSleepCard },
    ripples: actors.ripples,
    brews: items.brews,
    // Dev builds can show where each chat line came from (`?chatdebug=1`).
    chatDebug: import.meta.env.DEV && params.get('chatdebug') === '1',
    fell: crossedInto === UNDERCROFT,
  });
  const playerNotices = createPlayerNotices(scene, {
    router,
    notices,
    sheets,
    mirror,
    openedAt: fixtures.openedAt,
    audio,
    releaseKeys,
    roomChanged: () => enterRoom(roomUnder(apos.x / 256, apos.y / 256) ?? regionRoom),
    requestSave: saving.request,
    askPersistence: saving.askPersistence,
    crossOut: crossing.go,
    repaint: (cx, cy) => {
      const c = world.chunk(cx, cy);
      if (!c) return;
      chunkRenderer.drop(c.cx, c.cy);
      lightIndex.remove(c.cx, c.cy);
      lightIndex.add(c);
    },
  });
  let prev = { x: apos.x, y: apos.y };
  let waypoint = 0;
  const speedPx = auto ? 10 : 8;

  let overlay: DevOverlay | null = null;
  // Dev builds load `window.__pow` on its own, and a slow machine can draw the first frame before it
  // is in. The page says it is ready only once both are, so a test never finds it missing.
  let hooksIn = !import.meta.env.DEV || fly;
  if (import.meta.env.DEV && !fly) {
    void import('../dev/slice').then((mod) => {
      mod.installSliceHooks({
        state,
        who,
        settings,
        command: send,
        patrolStopBy: autopilot.stoppedBy,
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
      overlay = new mod.DevOverlay(() => ({
        entities: state.entities.capacity - state.entities.free.length,
        drawCalls: renderer.drawCalls,
        logicalWidth: renderer.width,
        logicalHeight: renderer.height,
        scale: vp.current.scale,
        extra: `chunks ${world.size} built ${chunkRenderer.chunksBuilt} stalls ${chunkRenderer.stalls} | terrain blits ${renderer.terrainBlits}\n${crowdDev.crowdLines(state)}`,
      }));
    });
  }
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

  /** Free flight for the frame-rate check and for crossing the map: no collision, no sim step. */
  const flyOn = (): void => {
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
  };

  /** One tick of the game: what the player did, the sim's step, and what came of it. */
  const play = (): void => {
    const rec = input.sampler.sample(performance.now());
    pad.shield = hasShield(state, who);
    pad.spare = mastered(state, who, 'skill.tinkering');
    mapper.guardToggle = settings.get().guardToggle;
    controls.minigames(rec);
    mapper.syncGuard(state.entities.comps.fighter[who]?.guard === true);
    if (rec.menu) menu.do((l) => l.toggle());
    if (rec.bag) menu.do((l) => l.toggle('bag'));
    controls.quickSlots(rec);
    const given = [...pendingCommands.splice(0), ...mapper.map(rec)];
    const own = autopilot.step(given, rec);
    stepWorld(state, who, {
      commands: [...own, ...given],
      worldTick: worldClock.tick(),
      ...worldClock.crowd(),
    });
    // Hints are notices with a glyph (design/09): posted once, retracted when acted on.
    const hint = state.entities.comps.journal[who]?.hint?.id.replace('hint.', '') ?? null;
    if (hint !== shownHint) {
      if (shownHint) router.retract(`hint.${shownHint}`);
      const text = hint ? (UI_STRINGS.hints as Record<string, string>)[hint] : undefined;
      if (hint && text) router.post({ lane: 'hint', text, key: `hint.${hint}` });
      shownHint = hint;
    }
    saving.tick();
    const now = performance.now();
    const events = state.events.list;
    feedback.onEvents(events, now, centerOf, who, settings.get().reducedMotion);
    scene.skillFx?.onTick(events, now);
    worldNotices.onEvents(events, now);
    meter.onEvents(events, now);
    for (const e of events) {
      const c = calloutFor(state, who, e);
      if (c) feedback.callout(c.id, c.text, c.boss ? HURT : GOLD, now);
    }
    life.strike(events, now);
    skillFeed.ingest(events, who);
    // Redress on any change of gear, taking an item off included, so an unarmed avatar holds nothing.
    if (events.some((ev) => (ev.type === 'equipped' || ev.type === 'unequipped') && ev.id === who))
      dressPlayer(state.entities.comps.inventory[who]?.equipment ?? startGear);
    playerNotices(events);
  };

  /** The sky or a room's own air with its lights, what stands in water, and the dark. */
  const drawAir = (f: Frame): void => {
    const { now, dark, view } = f;
    // Under open sky only: caves, dungeons and houses keep their own light (M4-09).
    const outdoors = fly || room.outdoors === true || roomUnder(f.x, f.y) === null;
    const sky = light.skyNow(f, outdoors);
    chunkRenderer.storm = state.region === 'saltreach' && sky === 'storm';
    if (outdoors) light.outside(f, sky);
    else if (f.drawnRoom && !dark) light.inside(f, f.drawnRoom);
    // A mine lift's ride: the light goes as the cage sinks or climbs, until the far landing.
    const riding = rideProgress(state, who);
    if (riding !== null) light.wash(view.x, view.y, DARK, riding);
    vessels.drawHazards();
    actors.drawRipples(now);
    vessels.drawBerthed();
    if (!dark && state.rail && state.rail.rider === null)
      vessels.drawCart(Math.round(state.rail.at.x / 256), Math.round(state.rail.at.y / 256));
    if (dark && !f.tunnel) light.darkness(f);
  };

  /** What warns: telegraphs and marks on the ground, over the dark where it is dark. */
  const drawMarks = ({ now, dark, x, y }: Frame): void => {
    const { pen } = scene;
    underView()?.over(pen, state, now, settings.get().oddHint);
    drawHeed(pen, state, { x, y: y - 10 }, now);
    const layer = dark ? Layer.Overhead : Layer.Detail;
    drawTelegraphs(renderer, state, layer);
    drawWarnings(renderer, state, layer);
    drawCommitMarks(renderer, state);
    if (!dark) items.drawItemsWorld();
  };

  /** What goes over everything that lives: the drawings of skills, tells, bars and numbers. */
  const drawOver = ({ now, dark, x, y, view, shake, v }: Frame): void => {
    const { skillFx, tallOf } = scene;
    const still = settings.get().reducedMotion;
    skillFx?.draw(renderer, view, now, still, dark);
    const grand = SKILLS[state.entities.comps.paths[who]?.shown ?? '']?.family;
    if (grand) skillFx?.aura(renderer, grand, x, y, now, still);
    drawTells(renderer, state, tallOf);
    const gx = view.x + shake.x;
    const gy = view.y + shake.y;
    if (!dark) drawFoeBars(renderer, state, who, gx, gy, now, tallOf);
    const { safe } = v;
    feedback.drawNumbers(renderer, fonts.large, gx, gy, now, DARK, safe);
    feedback.drawCallouts(renderer, fonts.large, gx, gy, now, DARK, centerOf, still, safe);
  };

  /** One frame of the picture. `alpha` is how far it is from the last tick to the next. */
  const render = (alpha: number): void => {
    const now = performance.now();
    overlay?.frameBegin(now);
    const dt = now - lastFrame;
    lastFrame = now;
    const x = Math.round((prev.x + (apos.x - prev.x) * alpha) / 256);
    const y = Math.round((prev.y + (apos.y - prev.y) * alpha) / 256);
    // Rooms follow the avatar wherever it is, including a respawn at a Waystone in another room.
    const here = fly ? null : roomUnder(x, y);
    if (here && here.id !== room.id) {
      enterRoom(here);
      live.fadeAt = now;
    }
    streamer.update(chunkOfPx(x), chunkOfPx(y));
    if (!fly) listener.frame(state, who, room, now);
    loadAhead(x, y, now);
    // Under the water the view follows the diver, not the body left at the hole (POW-M9-02).
    const under = !fly && state.dive?.who === who ? divePoint(state.dive) : null;
    if (under) camera.follow(under.x / 256, under.y / 256 - 14, dt);
    else {
      const middle = fly ? null : drawn.now?.betweenTheTwo(state, who, (h) => camera.shows(h));
      camera.follow(x, (middle ?? y) - 14, dt);
    }
    const shake = feedback.shake(now);
    renderer.begin(camera.x + shake.x, camera.y + shake.y);
    const v = vp.current;
    const tunnel = !fly && (state.rail?.tunnel ?? 0) > 0;
    const f: Frame = {
      now,
      dt,
      x,
      y,
      shake,
      room,
      view: { x: camera.x, y: camera.y, w: renderer.width, h: renderer.height },
      tunnel,
      dark: tunnel || (!fly && !litFor(state, who)),
      drawnRoom: fly
        ? undefined
        : state.region === UNWRITTEN
          ? farView()?.room(feetTile(apos).x, feetTile(apos).y)
          : drawn.now?.fxRoom(room.id),
      v,
    };
    drawGround(f);
    if (!tunnel) worldNotices.arrivals(x, y);
    drawPeople(f);
    drawAir(f);
    drawMarks(f);
    life.draw(f);
    drawOver(f);
    drawHud(f);
    saving.drawGlyph(renderer, v, now);
    const fade = 1 - (now - live.fadeAt) / FADE_MS;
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
    overlay?.frameEnd(performance.now());
  };

  startBrowserLoop(
    {
      tick: () => {
        // Crossing into another region: the world is saving and about to reload; nothing moves.
        if (crossing.busy()) return;
        overlay?.tickBegin(performance.now());
        prev = { x: apos.x, y: apos.y };
        if (fly) flyOn();
        else play();
        // A door, a lift or a trip sets the avatar down somewhere else in one tick. Blending the two
        // places swept the view across the map between them, through the rooms on the way, and each
        // of those faded in anew (POW-M8-32). The view cuts there under a single fade instead.
        if (!fly && isJump(prev, apos)) {
          prev = { x: apos.x, y: apos.y };
          camera.snap();
          live.fadeAt = performance.now();
        }
        // The board redraws when what it shows changes, such as the bag (POW-M4-22A).
        board.now?.update();
        overlay?.tickEnd(performance.now());
      },
      render,
    },
    upright.held,
  );
}
