import { MAP_STRINGS } from '../content/strings/map';
import { UI_STRINGS } from '../content/strings/ui';
import { LateCode } from '../platform/lateCode';
import { MAX_KEPT, MAX_WATCHED } from '../platform/settings';
import { type ChunkLoader } from '../platform/world/loader';
import { ChunkStreamer } from '../platform/world/streamer';
import { MapImage } from '../render/mapImage';
import { SaveManager } from '../save';
import { type ImportPlan } from '../save/exportImport';
import { intact } from '../save/integrity';
import { hailable } from '../sim/chat/talk';
import { isDish } from '../sim/cooking';
import type { Command } from '../sim/kernel/commands';
import { acrossBlock, travelBlock } from '../sim/systems/waystones';
import { profileOf } from '../sim/travelers/entities';
import { identitiesOf } from '../sim/travelers/generate';
import { stoneIn } from '../sim/waystoneAt';
import { CHUNK_TILES } from '../sim/world/chunk';
import { LockNote } from '../ui/dom/lockNote';
import { Notices } from '../ui/dom/notices';
import { PartyFrames } from '../ui/dom/partyFrames';
import { confirmRetire } from '../ui/dom/retire';
import type { TradePrefs } from '../ui/dom/shopPanel';
import { mapPercentOf } from '../ui/menu/mapModel';
import { MessageView } from '../ui/messages/view';

import type { AudioEngine } from '../platform/audio/engine';
import type { RegionManifest } from '../platform/world/chunkSource';
import type { MapContext } from '../ui/menu/mapModel';
import { blit, drawPortrait } from './portraits';
import { avatarOf, type Saving } from './saving';
import type { OpenSheet, Scene } from './scene';

/**
 * The Menu and every sheet a tap in the world opens. They read the sim and change it only through
 * commands. Their code comes in behind the title (POW-M12-11), so each is a `Late`.
 */
export interface SheetDeps {
  root: HTMLElement;
  late: LateCode<typeof import('../ui/dom/lateSheets')>;
  audio: AudioEngine;
  notices: Notices;
  messageView: MessageView;
  send: (c: Command) => void;
  releaseKeys: () => void;
  saving: Saving;
  saves: SaveManager | null;
  openBackup: (bytes: Uint8Array) => Promise<ImportPlan>;
  mapCtx: MapContext;
  mapImage: MapImage;
  streamer: ChunkStreamer;
  loader: ChunkLoader;
  regionManifest: RegionManifest;
}

export type Sheets = ReturnType<typeof createSheets>;

export function createSheets(scene: Scene, deps: SheetDeps) {
  const { state, who, regionId, atlas, settings, animOf, travelerDoll, live } = scene;
  const {
    root,
    late: sheets,
    audio,
    notices,
    messageView,
    send,
    saving,
    saves,
    openBackup,
    mapCtx,
    mapImage,
    streamer,
    loader,
    regionManifest,
  } = deps;
  const note = (name: OpenSheet, open: boolean): void => {
    if (open) live.open.add(name);
    else live.open.delete(name);
  };
  /** A sheet that only holds the keys while it is up. */
  const shows =
    (name: OpenSheet) =>
    (open: boolean): void => {
      note(name, open);
      if (open) deps.releaseKeys();
    };
  /** A talk or a board takes the Menu's place. */
  const overMenu = (): void => {
    if (menu.now?.isOpen) menu.now?.close();
    deps.releaseKeys();
  };
  const drawIcon = (canvas: HTMLCanvasElement, id: string): void =>
    blit(atlas, canvas, atlas.frame(id, 'base'));
  const menu = sheets.make(
    (l) =>
      new l.MenuSheet(root, {
        lastAwayMs: () => live.lastAwayMs,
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
              send({ type: 'travel', stone, region });
              return;
            }
            const def = stoneIn(regionId, stone);
            const block = travelBlock(state, who, stone);
            if (!def || (block !== null && block !== 'loading')) return;
            menu.now?.close();
            // Load the ground around the stone first, so the avatar lands on it and nothing hitches.
            live.fadeAt = performance.now();
            void streamer
              .preload(Math.floor(def.x / CHUNK_TILES), Math.floor(def.y / CHUNK_TILES))
              .then(() => send({ type: 'travel', stone }))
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
        send,
        settings,
        drawIcon,
        drawCreature: (canvas, spriteId) => {
          try {
            const h = atlas.animFrame(animOf(spriteId, 'idle', 4), 0);
            canvas.width = atlas.width(h);
            canvas.height = atlas.height(h);
            blit(atlas, canvas, h);
          } catch {
            canvas.width = 1;
            canvas.height = 1;
          }
        },
        drawPortrait: (canvas, npcId) => {
          // Someone from a region whose art is not loaded has no picture here.
          try {
            drawPortrait(atlas, animOf, canvas, npcId);
          } catch {
            canvas.hidden = true;
          }
        },
        drawAvatar: (canvas) =>
          blit(atlas, canvas, atlas.animFrame(animOf('char.player', 'idle', 4), 0)),
        // Log Out saves, then returns to the title screen (a fresh page start shows it).
        trust: () => saves?.currentTrust() ?? intact(),
        beforeUpdate: async () => {
          await saving.now();
        },
        backup: {
          exportCurrent: saving.exportFile,
          planImport: openBackup,
          hasSave: () => saves !== null,
          saveBytes: () => saves?.lastBytes ?? 0,
          applyImport: async (plan) => {
            if (!saves) throw new Error('saving is off');
            await saves.importSave(plan.plain);
          },
          // The game in memory is the old one. Reloading starts from the imported save.
          onImported: () => location.reload(),
          onExported: saving.markExported,
        },
        onDeleteCharacter: () => {
          if (!saves) return;
          void confirmRetire(root, {
            handle: avatarOf(state)?.handle ?? 'save',
            playSeconds: state.tick / 30,
            exportCurrent: saving.exportFile,
            onExported: saving.markExported,
          }).then(async (yes) => {
            if (!yes) return;
            try {
              await saving.retire();
              location.reload();
            } catch {
              notices.toast(UI_STRINGS.retire.failed);
            }
          });
        },
        onLogOut: () => {
          void (async () => {
            await saving.now();
            location.reload();
          })();
        },
        onOpenChange: (open) => {
          note('menu', open);
          audio.playSfx(open ? 'sfx.ui_open' : 'sfx.ui_close');
          if (open) {
            // One sheet at a time (G4 playtest): the Menu sits over a station, shop or board panel
            // that is still open, so the Menu would seem not to open. The panel closes instead.
            if (talk.now?.isOpen) talk.now?.close();
            if (board.now?.isOpen) board.now?.close();
            deps.releaseKeys();
            send({ type: 'hint', id: 'hint.menu' });
          }
        },
      }),
  );
  // A Traveler's profile card (M5-04), opened with the context button on a promoted Traveler.
  const travelerCard = sheets.make(
    (l) =>
      new l.TravelerCard(root, {
        drawDoll: (canvas, slot) => {
          const look = identitiesOf(state.seed)[slot]?.look;
          if (!look) return;
          const h = atlas.animFrame(animOf(travelerDoll(slot, look), 'idle', 4), 0);
          blit(atlas, canvas, h);
        },
        onOpenChange: shows('card'),
        onFriend: (slot, op) => send({ type: 'friend', slot, op }),
        onTalk: (slot) =>
          messageView.talkTo(slot, identitiesOf(state.seed)[slot]?.handle ?? 'someone'),
        canTalk: (slot) => hailable(state, Infinity).includes(slot),
        onPoke: (slot) => send({ type: 'poke', slot }),
        onDuel: (slot) => send({ type: 'duel', slot }),
        onGuildAsk: (slot) => send({ type: 'guildAsk', slot }),
        onShareFood: (slot) => send({ type: 'shareFood', slot }),
        hasDish: () =>
          state.entities.comps.inventory[who]?.slots.some((s) => !!s && isDish(s.item)) ?? false,
        myGuild: () => state.guild.id,
      }),
  );
  messageView.onChip = (slot, chip) => send({ type: 'chip', slot, chip });
  messageView.onHail = (slot) => send({ type: 'hail', slot });
  messageView.onProfile = (slot) => travelerCard.do((l) => l.open(profileOf(state, slot), state));
  messageView.nearby = () =>
    hailable(state).map((slot) => ({
      slot,
      name: identitiesOf(state.seed)[slot]?.handle ?? 'someone',
    }));
  // The party finder in the square, and the party frames under the bars (M5-07).
  const partySheet = sheets.make(
    (l) =>
      new l.PartySheet(root, {
        read: () => ({ state }),
        send,
        onOpenChange: shows('party'),
      }),
  );
  const partyFrames = new PartyFrames(root);
  const lockNote = new LockNote(root);
  // The market terminal (M5-10).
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
        send,
        drawIcon,
        prefs: tradePrefs,
        onOpenChange: shows('market'),
      }),
  );
  // A quay stall at Port Brine (POW-M8-06 C2e).
  const quaySheet = sheets.make(
    (l) =>
      new l.QuaySheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        send,
        onOpenChange: shows('quay'),
      }),
  );
  // A market stall or the counter at home (M6-11).
  const stallSheet = sheets.make(
    (l) =>
      new l.StallSheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        prefs: tradePrefs,
        send,
        onOpenChange: shows('stall'),
      }),
  );
  // The Pit's "Next" board (M5-30).
  const pitSheet = sheets.make(
    (l) =>
      new l.PitSheet(root, {
        read: () => ({ state }),
        send,
        onOpenChange: shows('pit'),
      }),
  );
  // A plot of the reeve's field (M6-02).
  const plotSheet = sheets.make(
    (l) =>
      new l.PlotSheet(root, {
        read: () => ({ state, who }),
        send,
        onOpenChange: shows('plot'),
      }),
  );
  // The offer on the door of a house plot (M6-13).
  const houseSheet = sheets.make(
    (l) =>
      new l.HouseSheet(root, {
        read: () => ({ state, who }),
        send,
        onOpenChange: shows('house'),
      }),
  );
  // A trophy stand, a fish tank or a bookshelf (M6-13).
  const pieceSheet = sheets.make(
    (l) =>
      new l.PieceSheet(root, {
        read: () => ({ state, who }),
        onOpenChange: shows('piece'),
        readPiece: (id) => lorePanel.do((l) => l.open(id)),
      }),
  );
  // Old writing, read where it stands or from a shelf at home (POW-M10-02).
  const lorePanel = sheets.make(
    (l) =>
      new l.LorePanel(root, {
        read: () => ({ state, who, player: state.entities.comps.avatar[who]?.handle ?? '' }),
        send,
        onOpenChange: shows('piece'),
      }),
  );
  // A pen at the reeve's field (M6-03).
  const penSheet = sheets.make(
    (l) =>
      new l.PenSheet(root, {
        read: () => ({ state, who }),
        send,
        onOpenChange: shows('pen'),
      }),
  );
  // Boats (POW-M8-05 part B): the dry dock, a dock and the deck.
  const boatSheet = sheets.make(
    (l) =>
      new l.BoatSheet(root, {
        read: () => ({ state, who }),
        send,
        onOpenChange: shows('boat'),
      }),
  );
  // The rails (POW-M8-07 part D): a station's board.
  const railSheet = sheets.make(
    (l) =>
      new l.RailSheet(root, {
        send,
        onOpenChange: shows('rail'),
      }),
  );
  // A guild hall post (M5-08): goals, stash and leave for members, how to join for the rest.
  const guildSheet = sheets.make(
    (l) =>
      new l.GuildSheet(root, {
        read: () => ({ state, who }),
        send,
        onOpenChange: shows('guild'),
      }),
  );
  // The mailbox in the inn yard and the post stand in the square (M5-12).
  const mailSheet = sheets.make(
    (l) =>
      new l.MailSheet(root, {
        read: () => ({ state, who }),
        drawIcon,
        send,
        onOpenChange: shows('mail'),
      }),
  );
  const talk = sheets.make(
    (l) =>
      new l.TalkSheet(root, {
        read: () => ({ state, who }),
        send,
        prefs: tradePrefs,
        drawIcon,
        drawPortrait: (canvas, npcId) => drawPortrait(atlas, animOf, canvas, npcId),
        onOpenChange: (open) => {
          note('talk', open);
          if (!open) live.giverMarksDue = true;
          audio.setDucked(open);
          if (open) overMenu();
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
        send,
        onOpenChange: (open) => {
          note('talk', open);
          if (open) overMenu();
        },
      }),
  );
  return {
    menu,
    travelerCard,
    partySheet,
    partyFrames,
    lockNote,
    marketSheet,
    quaySheet,
    stallSheet,
    pitSheet,
    plotSheet,
    houseSheet,
    pieceSheet,
    lorePanel,
    penSheet,
    boatSheet,
    railSheet,
    guildSheet,
    mailSheet,
    talk,
    board,
  };
}
