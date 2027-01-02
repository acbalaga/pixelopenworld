import { type DollSpec } from '../content/dolls/parts';
import { UI_STRINGS } from '../content/strings/ui';
import { TrustedClock, dateAt } from '../platform/clock';
import {
  browserReminderStore,
  loadReminder,
  reminderDue,
  saveReminder,
} from '../platform/exportReminder';
import { PERSIST_AFTER_SECONDS, persistenceAsked, requestPersistence } from '../platform/pwa';
import { Canvas2DRenderer, Layer } from '../render/renderer';
import { AutoSaver, SaveManager, type SaveReason } from '../save';
import { exportBytes, exportFileName } from '../save/exportImport';
import type { SaveTime } from '../save/types';
import { TEST_BUILD } from '../shared/build';
import { findAvatar } from '../shared/summary';
import { hashState, type SimState } from '../sim/state';
import { demoteAll } from '../sim/travelers/entities';
import { download, showReminder } from '../ui/dom/backup';
import { Notices } from '../ui/dom/notices';

import type { ViewportInfo } from '../render/viewport';
import { DARK, GOLD, INK } from './colors';
import type { Scene } from './scene';

/** The avatar component of a state, or null. */
export function avatarOf(st: SimState): { handle: string } | null {
  const id = findAvatar(st);
  return id === null ? null : (st.entities.comps.avatar[id] ?? null);
}

export interface SavingDeps {
  root: HTMLElement;
  notices: Notices;
  saves: SaveManager | null;
  clock: TrustedClock;
  /** The trusted-time record every save carries. */
  saveTime: () => SaveTime;
  /** The avatar's own look, under what is worn. */
  look: () => DollSpec;
  /** What the browser tests read off the canvas. */
  marks: DOMStringMap;
}

export type Saving = ReturnType<typeof createSaving>;

const AUTOSAVE_TICKS = 60 * 30;
const GLYPH_MS = 1600;

/**
 * Autosave (tech/02): every 60 seconds of play, on room changes and Trials, when the page is hidden
 * or closed. One save runs at a time. With saving off, all of it does nothing.
 */
export function createSaving({ state }: Scene, deps: SavingDeps) {
  const { root, notices, saves, clock, saveTime, look, marks } = deps;
  let lastSaveTick = state.tick;
  let savedAt = -1e9;
  // Set while a deleted character is being removed: nothing may write the old game back.
  let retired = false;
  const playSeconds = (): number => state.tick / 30;
  const record = () => ({ sim: state, look: look(), playSeconds: playSeconds(), time: saveTime() });
  const saver = new AutoSaver(
    async () => {
      if (!saves || retired) return;
      // Promoted Travelers are rebuilt from their lives and never saved: write them back first.
      demoteAll(state);
      const h = TEST_BUILD ? hashState(state) : '';
      const seq = await saves.commit(record());
      marks.savedSeq = String(seq);
      marks.savedHash = h;
    },
    () => undefined,
    () => {
      savedAt = performance.now();
    },
  );
  const request = (reason: SaveReason): void => {
    if (saves) saver.request(reason);
  };
  /** Saves, and resolves when it is written. */
  const now = async (): Promise<void> => {
    if (!saves) return;
    saver.request('manual');
    await saver.idle();
  };
  /** Writes the game as it is now, then seals exactly what was written. */
  const exportFile = async (): Promise<{ bytes: Uint8Array; fileName: string }> => {
    if (!saves) throw new Error('saving is off');
    await now();
    const plain = await saves.latestPlain();
    if (!plain) throw new Error('nothing to export');
    return {
      bytes: await exportBytes(plain),
      fileName: exportFileName(avatarOf(state)?.handle ?? 'save', dateAt(clock.trustedNow())),
    };
  };
  /** Deletes the character. A save in flight finishes first, and none follows it. */
  const retire = async (): Promise<void> => {
    await saver.idle();
    retired = true;
    try {
      await saves?.retire();
    } catch (e) {
      retired = false;
      throw e;
    }
  };
  // The backup reminder: after 5 hours of play since the last export, ask once, dismissible.
  const reminderStore = browserReminderStore();
  let reminderShown = false;
  const markExported = (): void => {
    const id = saves?.currentSaveId();
    if (id)
      saveReminder(reminderStore, id, { exportedAt: playSeconds(), dismissedAt: playSeconds() });
    reminderShown = false;
  };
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
  // Ask the browser to keep the save from being cleared, once, after the first Trial or 15
  // minutes of play, with the reason on screen. The answer is shown in System.
  let persistDone = !saves || persistenceAsked();
  const askPersistence = (): void => {
    if (persistDone) return;
    persistDone = true;
    notices.toast(UI_STRINGS.device.asking);
    void requestPersistence();
  };
  /** The crash handler writes the emergency slot, once, and touches nothing else. */
  const watchForCrashes = (to: SaveManager): void => {
    let crashed = false;
    const onCrash = (): void => {
      if (crashed || retired) return;
      crashed = true;
      void to.commitEmergency(record()).catch(() => undefined);
    };
    window.addEventListener('error', onCrash);
    window.addEventListener('unhandledrejection', onCrash);
  };
  /** From here on the game is saved. `damaged`: a save was there and could not be used. */
  const start = (loadedSeq: number | null, damaged: boolean): void => {
    if (!saves) return;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) request('hidden');
    });
    window.addEventListener('pagehide', () => request('pagehide'));
    window.setInterval(checkReminder, 60_000);
    window.setTimeout(checkReminder, 3000);
    watchForCrashes(saves);
    if (loadedSeq !== null) {
      marks.loadedHash = TEST_BUILD ? hashState(state) : '';
      marks.loadedSeq = String(loadedSeq);
    } else {
      // A new game starts, and the damaged save is kept aside.
      if (damaged) notices.toast(UI_STRINGS.save.unreadable);
      request('manual');
    }
  };
  /** Once a tick. */
  const tick = (): void => {
    if (state.tick - lastSaveTick < AUTOSAVE_TICKS) return;
    lastSaveTick = state.tick;
    request('timer');
    if (playSeconds() >= PERSIST_AFTER_SECONDS) askPersistence();
  };
  /** A small disk in the bottom right corner for a moment after each save. */
  const drawGlyph = (renderer: Canvas2DRenderer, v: ViewportInfo, at: number): void => {
    const gk = 1 - (at - savedAt) / GLYPH_MS;
    if (gk > 0) {
      const gx = v.safe.x + v.safe.w - 12;
      const gy = v.safe.y + v.safe.h - 12;
      renderer.drawRect(Layer.Hud, gx - 1, gy - 1, 10, 10, DARK, gk);
      renderer.drawRect(Layer.Hud, gx, gy, 8, 8, INK, gk);
      renderer.drawRect(Layer.Hud, gx + 2, gy, 4, 3, DARK, gk);
      renderer.drawRect(Layer.Hud, gx + 1, gy + 5, 6, 3, GOLD, gk);
    }
  };
  return {
    request,
    now,
    exportFile,
    markExported,
    retire,
    start,
    tick,
    askPersistence,
    drawGlyph,
  };
}
