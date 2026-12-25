import { InputSampler } from './sampler';
import { GAME_KEYS } from './keyboard';
import { computeLayout } from './layout';
import { TouchController } from './touch';

/** Settings the input layer reads. */
export interface InputOptions {
  leftHanded: () => boolean;
  /** Control scheme; Classic adds an attack button. */
  scheme?: () => 'flow' | 'classic';
  /** Whether a shield is worn, so the Guard button exists. */
  guard?: () => boolean;
  /** The second quick slot is earned (Spare Hand). */
  spare?: () => boolean;
  /** HUD scale setting; scales the buttons. */
  hudScale?: () => number;
  /** Button size setting, on top of the HUD scale. */
  buttonScale?: () => number;
  /** False while a DOM panel such as the Menu has the keyboard. Only Escape still reaches the game. */
  keysEnabled?: () => boolean;
  /** Device safe-area insets in CSS px; buttons stay inside them. */
  insets?: () => { top: number; right: number; bottom: number; left: number };
}

/**
 * Attaches DOM listeners to the game surface and returns the sampler. Also suppresses browser
 * gestures: scroll, zoom, selection, context menu, pull to refresh.
 */
export function attachInput(
  surface: HTMLElement,
  opts: InputOptions,
): { sampler: InputSampler; layout: () => ReturnType<typeof computeLayout>; detach: () => void } {
  const rect = (): DOMRect => surface.getBoundingClientRect();
  const makeLayout = (): ReturnType<typeof computeLayout> => {
    const r = rect();
    return computeLayout(r.width, r.height, opts.leftHanded(), {
      scheme: opts.scheme?.() ?? 'flow',
      guard: opts.guard?.() ?? false,
      spare: opts.spare?.() ?? false,
      hudScale: opts.hudScale?.() ?? 1,
      buttonScale: opts.buttonScale?.() ?? 1,
      insets: opts.insets?.() ?? { top: 0, right: 0, bottom: 0, left: 0 },
    });
  };
  let layout = makeLayout();
  const touch = new TouchController(layout);
  const sampler = new InputSampler(touch, () => {
    const pads = navigator.getGamepads?.() ?? [];
    for (const p of pads) if (p?.connected) return p;
    return null;
  });

  const local = (e: PointerEvent): { x: number; y: number } => {
    const r = rect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const refresh = (): void => {
    layout = makeLayout();
    touch.setLayout(layout);
  };

  const ac = new AbortController();
  const o = { signal: ac.signal };
  const noPassive = { signal: ac.signal, passive: false } as const;

  surface.addEventListener(
    'pointerdown',
    (e) => {
      surface.setPointerCapture(e.pointerId);
      refresh();
      const p = local(e);
      touch.down(e.pointerId, p.x, p.y, e.timeStamp);
      e.preventDefault();
    },
    noPassive,
  );
  surface.addEventListener(
    'pointermove',
    (e) => {
      const p = local(e);
      touch.move(e.pointerId, p.x, p.y);
    },
    o,
  );
  surface.addEventListener(
    'pointerup',
    (e) => {
      const p = local(e);
      touch.up(e.pointerId, p.x, p.y, e.timeStamp);
    },
    o,
  );
  surface.addEventListener('pointercancel', (e) => touch.cancel(e.pointerId), o);
  surface.addEventListener('lostpointercapture', (e) => touch.cancel(e.pointerId), o);
  for (const type of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart'] as const) {
    surface.addEventListener(type, (e) => e.preventDefault(), noPassive);
  }
  surface.addEventListener('touchstart', (e) => e.preventDefault(), noPassive);
  surface.addEventListener('touchmove', (e) => e.preventDefault(), noPassive);
  window.addEventListener('resize', refresh, o);
  window.addEventListener(
    'keydown',
    (e) => {
      if (opts.keysEnabled?.() === false && e.code !== 'Escape') return;
      if (GAME_KEYS.has(e.code)) e.preventDefault();
      sampler.keyboard.keyDown(e.code);
    },
    noPassive,
  );
  window.addEventListener('keyup', (e) => sampler.keyboard.keyUp(e.code), o);
  window.addEventListener('blur', () => sampler.releaseAll(), o);
  // A held key can lose its keyup: the tab goes to the background, the context menu opens, or the
  // OS swallows the release while Meta is down (G6a playtest: a diagonal walk that never stopped).
  // Dropping everything is safe, since a key that is still held repeats its keydown at once.
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) sampler.releaseAll();
    },
    o,
  );
  window.addEventListener('contextmenu', () => sampler.keyboard.reset(), o);
  window.addEventListener(
    'keyup',
    (e) => {
      if (e.key === 'Meta' || e.key === 'OS') sampler.keyboard.reset();
    },
    o,
  );

  return { sampler, layout: () => layout, detach: () => ac.abort() };
}
