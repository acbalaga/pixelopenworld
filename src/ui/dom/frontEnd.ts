import { playedText as minutes } from '../../shared/text';
import { put, el } from './parts/dom';
import type { Trust } from '../../save/integrity/reasons';
import { download, startImport, type ImportDeps } from './backup';
import { createSeal } from './seal';
import { confirmRetire } from './retire';
import {
  applyUpdate,
  checkForUpdate,
  downloading,
  installHint,
  onInstallChange,
  onUpdateChange,
  promptInstall,
  updateReady,
  updateSupported,
} from '../../platform/pwa';
import { normalizeDoll, randomDoll, type DollSpec } from '../../content/dolls/parts';
import { createIconPicker } from './iconPicker';
import { createLookEditor, type Facing } from './lookEditor';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { checkHandle, HANDLE_MAX } from '../../shared/handle';
import { BUILD_ID } from '../../shared/version';
import { GATE_W } from '../../content/sprites/ui/gate';
import { PortalScene } from './portalScene';
import type { SceneArt } from './sceneArt';
import type { SceneryId } from './scenery';

/** What the front end needs from the game around it. */
export interface FrontEndDeps {
  root: HTMLElement;
  /** A saved character on this device, or null. */
  save: {
    handle: string;
    playSeconds: number;
    look: DollSpec;
    trust: Trust;
    /** Where they were when the player last left. */
    place?: { name: string; scenery: SceneryId };
  } | null;
  /** Draws the game's own tiles and props into the opening screens. */
  art: SceneArt;
  /** Draws part of a look's front view into a small canvas, from (x, y) of the frame. */
  drawCrop: (canvas: HTMLCanvasElement, look: DollSpec, x: number, y: number) => void;
  /** Paints the character preview (24 x 32) into a canvas. */
  /** `saved` dresses the figure in what the saved character wears, not a new one's clothes. */
  drawPreview: (canvas: HTMLCanvasElement, look: DollSpec, dir?: Facing, saved?: boolean) => void;
  rand: () => number;
  /** Restoring a save file from the title. `onImported` is set here; the game applies the import. */
  importer: Omit<ImportDeps, 'onImported'>;
  /** Exports the saved character as a sealed file, for the delete confirm. */
  exportSaved: () => Promise<{ bytes: Uint8Array; fileName: string }>;
  /** Removes the saved character from this device (kept as a recovery snapshot). */
  retire: () => Promise<void>;
  /** True when this launch runs a newer build than the last one seen. Shows a small note. */
  updated?: boolean;
  /** How long the "connecting" beat lasts, ms. */
  connectMs?: number;
}

export type FrontEndResult =
  | { mode: 'continue' }
  | { mode: 'new'; handle: string; look: DollSpec; seed: number; origin: string };

/**
 * The title screen, then either the connecting beat (a saved character) or the character setup
 * (a new one). Resolves when the player is ready to enter the world. All DOM, clear text, built
 * with `textContent` only. The first tap here is also the gesture that unlocks audio.
 */
export function runFrontEnd(deps: FrontEndDeps): Promise<FrontEndResult> {
  return new Promise((resolve) => {
    const screen = el('main', 'pow-front');
    deps.root.appendChild(screen);
    const done = (r: FrontEndResult): void => {
      screen.remove();
      resolve(r);
    };

    // The saved character shown on the title. Deleting it turns the title into a new-character one.
    let save = deps.save;
    let offUpdate: (() => void) | null = null;
    let offInstall: (() => void) | null = null;
    let scene: PortalScene | null = null;
    let stopScene = (): void => undefined;
    const finish = (r: FrontEndResult): void => {
      offUpdate?.();
      offInstall?.();
      stopScene();
      done(r);
    };

    /**
     * The title: the gate, and whoever is signed in on this device in front of it. A card says who
     * they are and where they were, one button steps through, and everything else waits behind More.
     * With nobody yet, a silhouette stands there for a new character.
     */
    const title = (): void => {
      screen.textContent = '';
      screen.className = 'pow-front pow-title';
      offUpdate?.();
      offInstall?.();
      stopScene();

      // The gate's place on the page is the loading splash's, so one hands over to the other.
      const slot = el('div', 'pow-gate-slot');
      const heading = el('h1', 'pow-sr', S.title.name);
      const portrait = el('canvas', 'pow-title-doll');
      portrait.width = 24;
      portrait.height = 32;
      portrait.setAttribute('aria-hidden', 'true');
      if (save) deps.drawPreview(portrait, save.look, 'down', true);
      else {
        deps.drawPreview(portrait, { ...randomDoll(deps.rand), mainHand: 'none', offHand: 'none' });
        portrait.classList.add('pow-silhouette');
      }
      slot.appendChild(portrait);
      put(screen, slot, heading);
      startScene(slot, save?.place?.scenery ?? 'meadow');

      const status = el(
        'p',
        'pow-front-status pow-sr',
        save
          ? fill(S.title.saveFound, { name: save.handle, time: minutes(save.playSeconds) })
          : S.title.noSave,
      );
      status.setAttribute('role', 'status');
      /** Something happened that the player should read, not only hear. */
      const say = (text: string): void => {
        status.textContent = text;
        status.classList.toggle('pow-sr', !text);
      };

      const card = el('section', 'pow-panel pow-title-card');
      if (save) {
        const facts = el('dl', 'pow-title-facts');
        const fact = (name: string, value: string): void => {
          put(facts, put(el('div'), el('dt', undefined, name), el('dd', undefined, value)));
        };
        if (save.place?.name) fact(S.title.lastSeen, save.place.name);
        fact(S.title.played, minutes(save.playSeconds));
        put(
          card,
          put(
            el('div', 'pow-title-who'),
            el('h2', 'pow-title-name', save.handle),
            createSeal(save.trust),
          ),
          facts,
        );
      } else {
        status.classList.remove('pow-sr');
        put(card, status, el('p', 'pow-title-hint', S.title.noSaveHint));
      }

      const go = el(
        'button',
        'pow-button pow-big pow-primary',
        save ? fill(S.title.logInAs, { name: save.handle }) : S.title.logIn,
      );
      go.type = 'button';
      go.addEventListener('click', () => (save ? stepThrough(go, portrait, say) : setup()));
      // The character is a target too, for whoever taps them first. The button is what is announced.
      portrait.addEventListener('click', () => go.click());

      const importer = (): HTMLButtonElement => {
        const b = el('button', 'pow-button pow-front-import', S.backup.import);
        b.type = 'button';
        b.addEventListener('click', () => {
          closeMore();
          startImport(
            deps.root,
            { ...deps.importer, onImported: () => finish({ mode: 'continue' }) },
            (text) => {
              if (text) say(text);
            },
          );
        });
        return b;
      };

      // More: what is needed once in a while, and Delete, last and apart, away from Log In.
      const more = el('button', 'pow-button pow-title-more', S.title.more);
      more.type = 'button';
      more.setAttribute('aria-haspopup', 'dialog');
      const scrim = el('div', 'pow-more-scrim');
      scrim.hidden = true;
      const {
        sheet,
        open: openMore,
        close: closeMore,
      } = bottomSheet(S.title.moreTitle, scrim, more);
      more.addEventListener('click', openMore);
      // A build found from inside More closes it, so the offer on the title is in view.
      const update = updateBlock(closeMore);
      if (save) put(sheet, importer());
      put(
        sheet,
        update.check,
        el('p', 'pow-front-version', fill(S.title.version, { id: BUILD_ID })),
      );
      if (save) {
        const del = el('button', 'pow-button pow-danger pow-front-delete', S.title.deleteCharacter);
        del.type = 'button';
        del.addEventListener('click', () => {
          const who = save;
          if (!who) return;
          void confirmRetire(deps.root, {
            handle: who.handle,
            playSeconds: who.playSeconds,
            exportCurrent: deps.exportSaved,
          }).then(async (yes) => {
            if (!yes) return;
            try {
              await deps.retire();
              save = null;
              title();
            } catch {
              closeMore();
              say(S.retire.failed);
            }
          });
        });
        put(sheet, put(el('div', 'pow-more-delete'), el('p', 'pow-hint', S.title.deleteNote), del));
      }

      const body = el('div', 'pow-title-body');
      put(body, card);
      if (save) put(body, status);
      put(body, update.ready, go);
      const row = put(el('div', 'pow-title-row'), more);
      // On a new device, bringing a save over is as likely as starting fresh: it stays in view.
      if (!save) row.insertBefore(importer(), more);
      put(body, row);
      if (deps.updated) {
        const note = el('p', 'pow-title-note', fill(S.title.updated, { id: BUILD_ID }));
        note.setAttribute('role', 'status');
        put(body, note);
      }
      const install = installBlock(scrim, say);
      row.insertBefore(install.button, more);
      put(body, update.progress);
      put(screen, body, scrim, sheet, install.sheet);
      go.focus();
    };

    /** A sheet over the title, with its name and Close on top. One is open at a time. */
    const bottomSheet = (
      name: string,
      scrim: HTMLElement,
      opener: HTMLElement,
    ): { sheet: HTMLElement; open: () => void; close: () => void } => {
      const sheet = el('section', 'pow-panel pow-more');
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-label', name);
      sheet.hidden = true;
      const close = (): void => {
        if (sheet.hidden) return;
        sheet.hidden = true;
        scrim.hidden = true;
        opener.focus();
      };
      const shut = el('button', 'pow-button', S.title.moreClose);
      shut.type = 'button';
      shut.addEventListener('click', close);
      scrim.addEventListener('click', close);
      sheet.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') close();
      });
      put(sheet, put(el('div', 'pow-more-head'), el('h2', undefined, name), shut));
      const open = (): void => {
        sheet.hidden = false;
        scrim.hidden = false;
        shut.focus();
      };
      return { sheet, open, close };
    };

    /**
     * Install, on the title itself (POW-M12-11). The button opens a sheet to choose the app icon in,
     * which has to come first. Where the browser has an install dialog, the sheet's own button opens
     * that. An iPhone or iPad has none, so the sheet has the steps, and says what the player would
     * otherwise find out too late: the installed game there keeps saves of its own, and starts with
     * no character. The button is not there once the game is installed, nor in a browser that
     * offers no way to do it.
     */
    const installBlock = (
      scrim: HTMLElement,
      say: (text: string) => void,
    ): { button: HTMLElement; sheet: HTMLElement } => {
      const T = S.title.install;
      const button = el('button', 'pow-button pow-title-install', T.button);
      button.type = 'button';
      const { sheet, open } = bottomSheet(T.heading, scrim, button);
      const steps = el('ol', 'pow-install-steps');
      put(steps, ...T.steps.map((t) => el('li', undefined, t)));
      const iconNote = el('p', 'pow-install-line');
      const go = el('button', 'pow-button pow-primary', T.button);
      go.type = 'button';
      go.addEventListener('click', () => void promptInstall().catch(() => say(T.failed)));
      // For a browser whose dialog is not to be had again after the icon changed.
      const byHand = el('p', 'pow-install-line', S.device.install.other);
      const ownSave = el('div', 'pow-install-own');
      put(sheet, el('p', 'pow-install-line', T.why), iconNote, createIconPicker());
      put(sheet, go, byHand, steps, ownSave);
      if (save) {
        put(ownSave, el('p', 'pow-install-save', T.ownSave));
        const out = el('button', 'pow-button', S.backup.export);
        out.type = 'button';
        const told = el('p', 'pow-front-version');
        told.setAttribute('role', 'status');
        out.addEventListener('click', () => {
          out.disabled = true;
          told.textContent = S.backup.working;
          deps
            .exportSaved()
            .then((f) => {
              download(f.bytes, f.fileName);
              told.textContent = S.backup.exported;
            })
            .catch(() => (told.textContent = S.backup.errors.failed))
            .finally(() => (out.disabled = false));
        });
        put(ownSave, out, told);
      } else put(ownSave, el('p', 'pow-install-save', T.noSave));
      const show = (): void => {
        const h = installHint();
        // The offer can come and go while the sheet is open, and the sheet then says what is left.
        button.hidden = h !== 'prompt' && h !== 'ios' && sheet.hidden;
        iconNote.textContent = h === 'ios' ? S.appIcon.beforeIos : S.appIcon.before;
        go.hidden = h !== 'prompt';
        byHand.hidden = h !== 'other';
        steps.hidden = ownSave.hidden = h !== 'ios';
      };
      button.addEventListener('click', open);
      show();
      offInstall = onInstallChange(show);
      return { button, sheet };
    };

    /** Paints the clearing behind the page, with the gate where the page has kept its place. */
    const startScene = (slot: HTMLElement, scenery: SceneryId): void => {
      const lay = (): void => {
        scene?.destroy();
        const box = slot.getBoundingClientRect();
        const k = box.width / GATE_W || 3;
        // Whole art px left of and above the gate, so its stones sit exactly on the splash's.
        const left = Math.ceil(box.left / k);
        const top = Math.ceil(box.top / k);
        const w = left + Math.ceil((window.innerWidth - box.left) / k);
        const h = top + Math.ceil((window.innerHeight - box.top) / k);
        scene = new PortalScene({
          w,
          h,
          gateX: left,
          gateY: top,
          art: deps.art,
          scenery,
          sign: S.title.name,
        });
        const c = scene.canvas;
        c.style.setProperty('left', `${box.left - left * k}px`);
        c.style.setProperty('top', `${box.top - top * k}px`);
        c.style.setProperty('width', `${w * k}px`);
        c.style.setProperty('height', `${h * k}px`);
        screen.insertBefore(c, screen.firstChild);
      };
      lay();
      window.addEventListener('resize', lay);
      stopScene = (): void => {
        window.removeEventListener('resize', lay);
        scene?.destroy();
        scene = null;
      };
    };

    /**
     * Whether a newer build is waiting, and the way to take it before logging in. A save loads into
     * whatever build is running, so updating here is what makes new content show up for it. Nothing
     * is running at the title, so there is nothing to save first.
     */
    const updateBlock = (
      onFound: () => void,
    ): { check: HTMLElement; ready: HTMLElement; progress: HTMLElement } => {
      const box = el('div', 'pow-front-update');
      // A build that is waiting is worth taking before logging in, so it shows on the title itself.
      const ready = el('div', 'pow-front-ready');
      const news = el('p', 'pow-title-note', S.title.updateReady);
      news.setAttribute('role', 'status');
      const msg = el('p', 'pow-front-version');
      msg.setAttribute('role', 'status');
      const check = el('button', 'pow-button', S.title.updateCheck);
      check.type = 'button';
      const apply = el('button', 'pow-button', S.title.updateNow);
      apply.type = 'button';
      // What is on its way: a new version, or the lands a first visit left for later. Never waited for.
      const progress = el('div', 'pow-title-load');
      const loadText = el('span');
      const loadBar = el('progress', 'pow-title-bar');
      loadBar.max = 100;
      loadBar.setAttribute('aria-hidden', 'true');
      put(progress, loadText, loadBar);
      let asked = false;
      const show = (): void => {
        const d = downloading();
        progress.hidden = d === null;
        if (d) {
          loadText.textContent = fill(S.title.loading[d.what], { n: d.percent });
          loadBar.value = d.percent;
        }
        const waiting = updateReady();
        ready.hidden = !waiting;
        check.hidden = waiting || !updateSupported();
        if (waiting) {
          msg.textContent = '';
          onFound();
        } else if (!msg.dataset.busy) msg.textContent = updateSupported() ? S.title.updateNone : '';
        // The first time the worker is known, look for a newer build without being asked.
        if (updateSupported() && !asked) {
          asked = true;
          msg.dataset.busy = '1';
          msg.textContent = S.title.updateChecking;
          void checkForUpdate().then(() => {
            delete msg.dataset.busy;
            show();
          });
        }
      };
      check.addEventListener('click', () => {
        msg.dataset.busy = '1';
        msg.textContent = S.title.updateChecking;
        check.disabled = true;
        void checkForUpdate().then(() => {
          delete msg.dataset.busy;
          check.disabled = false;
          show();
        });
      });
      apply.addEventListener('click', () => {
        apply.disabled = true;
        news.textContent = S.title.updateRestarting;
        applyUpdate();
      });
      show();
      offUpdate = onUpdateChange(show);
      put(ready, news, apply);
      return { check: put(box, check, msg), ready, progress };
    };

    /**
     * The character walks into the gate. It is the "connecting" beat, about 0.9 seconds, and any
     * tap or key skips it.
     */
    const stepThrough = (
      go: HTMLButtonElement,
      doll: HTMLElement,
      say: (text: string) => void,
    ): void => {
      go.disabled = true;
      screen.classList.add('pow-entering');
      doll.classList.add('pow-walking');
      scene?.enter();
      say(S.title.connecting);
      let finished = false;
      const end = (): void => {
        if (finished) return;
        finished = true;
        window.removeEventListener('keydown', end);
        screen.removeEventListener('click', end);
        finish({ mode: 'continue' });
      };
      // Registered after this click has finished bubbling, so it does not skip itself.
      window.setTimeout(() => {
        if (finished) return;
        window.addEventListener('keydown', end);
        screen.addEventListener('click', end);
      }, 0);
      window.setTimeout(end, deps.connectMs ?? 900);
    };

    /**
     * The setup: the character on top in their origin's own place, one page of choices at a time
     * under them, and the tabs, the handle and Enter where a thumb rests.
     */
    const setup = (): void => {
      screen.textContent = '';
      screen.className = 'pow-front pow-making';
      offUpdate?.();
      offInstall?.();
      stopScene();
      const look: DollSpec = {
        ...randomDoll(deps.rand),
        mainHand: 'sword',
        offHand: 'none',
      };
      look.bottomColor = look.topColor;
      const form = el('form', 'pow-setup');
      form.noValidate = true;
      form.setAttribute('aria-labelledby', 'pow-setup-h');
      const h = el('h2', 'pow-setup-title', S.setup.heading);
      h.id = 'pow-setup-h';
      h.tabIndex = -1;

      // The look editor owns the preview, the pages of choices, the dice and the origin.
      const editor = createLookEditor(look, deps, {
        origin: true,
        onRandomize: () =>
          Object.assign(look, randomDoll(deps.rand), { mainHand: 'sword', offHand: 'none' }),
      });

      // Handle.
      const hl = el('label', 'pow-field-label', S.setup.handle);
      const input = el('input', 'pow-input');
      input.type = 'text';
      input.maxLength = HANDLE_MAX + 4;
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.id = 'pow-handle';
      input.setAttribute('autocapitalize', 'off');
      input.enterKeyHint = 'go';
      hl.htmlFor = input.id;
      const hint = el('p', 'pow-hint', S.setup.handleHint);
      hint.id = 'pow-handle-hint';
      const err = el('p', 'pow-error');
      err.id = 'pow-handle-err';
      err.setAttribute('role', 'alert');
      input.setAttribute('aria-describedby', 'pow-handle-hint pow-handle-err');

      const enter = el('button', 'pow-button pow-primary pow-setup-enter', S.setup.enter);
      enter.type = 'submit';
      const validate = (show: boolean): boolean => {
        const p = checkHandle(input.value);
        const wrong = show && p !== 'ok';
        err.textContent = wrong ? S.setup.handleErrors[p] : '';
        // The reason takes the hint's line, so nothing under the thumb moves.
        hint.hidden = wrong;
        input.setAttribute('aria-invalid', String(wrong));
        return p === 'ok';
      };
      input.addEventListener('input', () => validate(input.value.length > 0));

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validate(true)) {
          input.focus();
          return;
        }
        // The creation seed is drawn here, in the platform layer, never in the sim.
        const seed = crypto.getRandomValues(new Uint32Array(1))[0] as number;
        // The two clothing colors chosen here are the character's own colors (M4-19).
        const final: DollSpec = { ...look, ownColors: [look.topColor, look.bottomColor] };
        finish({
          mode: 'new',
          handle: input.value.trim(),
          look: normalizeDoll(final),
          seed,
          origin: editor.origin(),
        });
      });

      put(
        form,
        h,
        editor.el,
        put(el('div', 'pow-setup-name'), hl, input, enter, put(el('div'), hint, err)),
      );
      screen.appendChild(form);
      // The heading, not the handle: focusing a field here would open the keyboard over the
      // choices before the player has seen them.
      h.focus();
    };

    title();
  });
}
