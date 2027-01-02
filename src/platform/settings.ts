/**
 * Player settings. Not part of the save (tech/01: settings and UI preferences live outside it).
 * A plain observable store with clamping. Persistence to IndexedDB comes with the save work.
 */

import { AUDIO_TUNABLES } from '../content/balance/audio';

export type Handedness = 'right' | 'left';
export type ControlScheme = 'flow' | 'classic';

export interface Settings {
  /** Clear text scale, 0.8 to 1.6. */
  textScale: number;
  /** HUD and control scale, 0.8 to 1.5. */
  hudScale: number;
  /** Size of the on-screen buttons on their own, 0.8 to 1.5. Never below the touch minimum. */
  buttonScale: number;
  /** Opacity of the on-screen controls and HUD, 0.3 to 1. */
  hudOpacity: number;
  handedness: Handedness;
  reducedMotion: boolean;
  /** Flow plays on its own swings; Classic has an attack button and a three hit combo. */
  controlScheme: ControlScheme;
  /** Haptic ticks on hit and perfect dodge, where the device supports them. */
  haptics: boolean;
  /** Silences all audio (master bus). The volumes themselves are kept. */
  muted: boolean;
  /** How loud each kind of sound is, 0 to 1 (design/09). */
  musicVolume: number;
  effectsVolume: number;
  uiVolume: number;
  /** Touch guard: a tap raises it and the next tap lowers it. Off holds it while the finger is down. */
  guardToggle: boolean;
  /** The chat lane is folded to its unread glyph (M4-17). A UI setting, outside the save. */
  chatCollapsed: boolean;
  /** The chat sheet's last tab. */
  chatTab: string;
  /** The Menu reopens on this tab and scroll position (M4-18). UI settings, outside the save. */
  menuTab: string;
  menuScroll: number;
  /** Ids of Menu sections the player folded. Everything else is open. */
  closedSections: string[];
  /** Show the minimap, top right (M4-06). A UI setting, outside the save. */
  minimap: boolean;
  /** Show a mark over people who have work for you (POW-M4-22D). A UI setting, outside the save. */
  showGiverMarks: boolean;
  /** Show the name and title over other people's heads, Travelers included (M5-04). A UI setting, outside the save. */
  showNames: boolean;
  /** Download the region being played in the background, so it plays offline (M4-03). */
  prefetchRegions: boolean;
  /** Regions the player keeps for offline play. They are fetched whole and stay cached. */
  pinnedRegions: string[];
  /** Items pinned to the quick slot from the Bag, oldest first, at most three (G4 playtest). */
  quickItems: string[];
  /** The item showing on the quick slot, or ''. */
  quickPick: string;
  /** What the player marked Keep in a shop (POW-M8-28): an item id, with `#q` for a quality. Outside the save. */
  keepItems: string[];
  /** Items whose market price the player watches. Outside the save. */
  watchItems: string[];
  /**
   * How each Menu tab is arranged (POW-M8-29): a sort, a page, the map marks switched off. Keys are
   * the Menu's own, values short words. Outside the save.
   */
  menuViews: Readonly<Record<string, string>>;
  /** Tactics Assist (POW-M7-05): with no input, the saved Tactics set fights. Off by default. */
  tacticsAssist: boolean;
  /** Gentle cold (POW-M9-04): Frostspine's cold fills half as fast. Off by default. */
  gentleCold: boolean;
  /** The Undercroft (POW-M9-09): what a sound shows is shown for longer, and the odd door gives itself away. */
  longSounds: boolean;
  oddHint: boolean;
}

/** Keep marks the store holds. Past this the oldest goes. */
export const MAX_KEPT = 200;
/** Watched market prices the store holds. Past this the oldest goes. */
export const MAX_WATCHED = 60;

export const TEXT_SCALE_RANGE = [0.8, 1.6] as const;
export const HUD_SCALE_RANGE = [0.8, 1.5] as const;
export const BUTTON_SCALE_RANGE = [0.8, 1.5] as const;
export const HUD_OPACITY_RANGE = [0.3, 1] as const;
export const VOLUME_RANGE = [0, 1] as const;

const clamp = (v: number, [lo, hi]: readonly [number, number]): number =>
  Math.min(hi, Math.max(lo, v));

/** Equal in value: the settings hold plain values, lists of text, and one flat map. */
function same(a: unknown, b: unknown): boolean {
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return a === b;
  const x = Object.entries(a);
  return x.length === Object.keys(b).length && x.every(([k, v]) => v === Reflect.get(b, k));
}

/** What the store needs from the platform. */
export interface SettingsEnv {
  prefersReducedMotion: () => boolean;
}

/** The observable store. */
export class SettingsStore {
  private value: Settings;
  private listeners = new Set<(s: Readonly<Settings>) => void>();

  constructor(env: SettingsEnv) {
    this.value = {
      textScale: 1,
      hudScale: 1,
      buttonScale: 1,
      hudOpacity: 1,
      handedness: 'right',
      reducedMotion: env.prefersReducedMotion(),
      controlScheme: 'flow',
      haptics: true,
      muted: false,
      musicVolume: AUDIO_TUNABLES.defaultVolumes.music,
      effectsVolume: AUDIO_TUNABLES.defaultVolumes.effects,
      uiVolume: AUDIO_TUNABLES.defaultVolumes.ui,
      guardToggle: true,
      chatCollapsed: false,
      chatTab: 'world',
      menuTab: 'character',
      menuScroll: 0,
      closedSections: [],
      minimap: true,
      showGiverMarks: true,
      showNames: true,
      prefetchRegions: true,
      pinnedRegions: [],
      quickItems: [],
      quickPick: '',
      keepItems: [],
      watchItems: [],
      menuViews: {},
      tacticsAssist: false,
      gentleCold: false,
      longSounds: false,
      oddHint: false,
    };
  }

  get(): Readonly<Settings> {
    return this.value;
  }

  /** Applies a change, clamping scales, and notifies listeners if anything changed. */
  set(patch: Partial<Settings>): void {
    const next: Settings = { ...this.value, ...patch };
    next.textScale = clamp(next.textScale, TEXT_SCALE_RANGE);
    next.hudScale = clamp(next.hudScale, HUD_SCALE_RANGE);
    next.buttonScale = clamp(next.buttonScale, BUTTON_SCALE_RANGE);
    next.hudOpacity = clamp(next.hudOpacity, HUD_OPACITY_RANGE);
    for (const k of ['musicVolume', 'effectsVolume', 'uiVolume'] as const)
      next[k] = clamp(next[k], VOLUME_RANGE);
    if ((Object.keys(next) as (keyof Settings)[]).every((k) => same(next[k], this.value[k])))
      return;
    this.value = next;
    for (const l of this.listeners) l(next);
  }

  subscribe(fn: (s: Readonly<Settings>) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

/** The browser environment. */
export function browserSettingsEnv(): SettingsEnv {
  return {
    prefersReducedMotion: () =>
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}
