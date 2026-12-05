/**
 * Which device the game runs on (design/09, D35). The class is decided once at boot and does not
 * change while the page is open. Only the orientation is followed. Loaded by the shell, so it
 * stays small and imports nothing but its tunables.
 */
import { DEVICE_BALANCE } from '../content/balance/device';

export type DeviceClass = 'phone' | 'tablet' | 'desktop';
export type Orientation = 'portrait' | 'landscape';

/** What the browser tells us, gathered so the rule can be tested without one. */
export interface DeviceProbe {
  /** The primary pointer is a fine one that can hover (mouse, trackpad). */
  finePrimary: boolean;
  /** Any touch input at all. */
  touch: boolean;
  /** The screen's width and height in CSS px (not the window's). */
  screenW: number;
  screenH: number;
  /** `?device=` on the page address, if any. */
  override: string | null;
}

const CLASSES: readonly DeviceClass[] = ['phone', 'tablet', 'desktop'];

/** The rule. A fine hovering pointer wins; touch splits on the screen's short side. */
export function classifyDevice(p: DeviceProbe): DeviceClass {
  if (p.override && (CLASSES as readonly string[]).includes(p.override)) {
    return p.override as DeviceClass;
  }
  if (p.finePrimary || !p.touch) return 'desktop';
  return Math.min(p.screenW, p.screenH) < DEVICE_BALANCE.phoneMaxShortPx ? 'phone' : 'tablet';
}

/**
 * The physical orientation. `screen.orientation` follows the device, not the window, so a soft
 * keyboard that shortens the window does not count as a turn. The screen's own size is the fallback.
 */
export function orientationOf(
  type: string | undefined,
  screenW: number,
  screenH: number,
  /** `window.orientation` on older iOS (0, 90, -90, 180), which has no `screen.orientation`. */
  angle?: number,
): Orientation {
  if (type) return type.startsWith('landscape') ? 'landscape' : 'portrait';
  if (typeof angle === 'number') return Math.abs(angle) === 90 ? 'landscape' : 'portrait';
  return screenW > screenH ? 'landscape' : 'portrait';
}

/** True when the game should hold behind the upright card. */
export function needsUpright(cls: DeviceClass, o: Orientation): boolean {
  return cls === 'phone' && o === 'landscape';
}

/** The UI unit for DOM chrome: the canvas unit held to the band in `DEVICE_BALANCE.uiPx`. */
export function uiUnit(cssPerLogicalPx: number): number {
  const { min, max } = DEVICE_BALANCE.uiPx;
  return Math.min(max, Math.max(min, cssPerLogicalPx));
}

/* ---- Browser side ---- */

let decided: DeviceClass | null = null;
const listeners = new Set<(o: Orientation) => void>();

function browserOrientation(): Orientation {
  const so = (screen as Screen & { orientation?: ScreenOrientation }).orientation;
  const angle = (window as Window & { orientation?: number }).orientation;
  return orientationOf(so?.type, screen.width, screen.height, angle);
}

/** The class this page committed to. Decides it on first call. */
export function deviceClass(): DeviceClass {
  if (decided) return decided;
  const mq = (q: string): boolean => typeof matchMedia === 'function' && matchMedia(q).matches;
  decided = classifyDevice({
    finePrimary: mq('(pointer: fine) and (hover: hover)'),
    touch: (navigator.maxTouchPoints ?? 0) > 0 || mq('(any-pointer: coarse)'),
    screenW: screen.width,
    screenH: screen.height,
    override: new URLSearchParams(location.search).get('device'),
  });
  return decided;
}

/** The current physical orientation. */
export function currentOrientation(): Orientation {
  return browserOrientation();
}

/** Calls `fn` on every orientation change. Returns a stop function. */
export function onOrientation(fn: (o: Orientation) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Stamps `data-device` and `data-orient` on `<html>`, keeps the orientation current, and asks for
 * a portrait lock on phones where the browser allows one. Safe to call more than once.
 */
export function commitDevice(): DeviceClass {
  const root = document.documentElement;
  const cls = deviceClass();
  if (root.dataset.device === cls) return cls;
  root.dataset.device = cls;
  let last = browserOrientation();
  root.dataset.orient = last;
  const update = (): void => {
    const o = browserOrientation();
    if (o === last) return;
    last = o;
    root.dataset.orient = o;
    for (const fn of listeners) fn(o);
  };
  const so = (screen as Screen & { orientation?: ScreenOrientation }).orientation;
  so?.addEventListener?.('change', update);
  window.addEventListener('resize', update);
  window.addEventListener('orientationchange', update);
  if (cls === 'phone') {
    // Allowed only in an installed app or full screen on most browsers. Elsewhere it refuses, and
    // the upright card covers the turn instead.
    const lock = (so as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined)
      ?.lock;
    if (lock) void lock.call(so, 'portrait').catch(() => undefined);
  }
  return cls;
}
