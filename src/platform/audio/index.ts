import { SFX } from '../../content/audio/sfx';
import {
  IRONVALE_DAY_TRACK,
  IRONVALE_NIGHT_TRACK,
  CROWN_DAY_TRACK,
  CROWN_NIGHT_TRACK,
  UNDER_DAY_TRACK,
  UNDER_NIGHT_TRACK,
  DESERT_DAY_TRACK,
  DESERT_NIGHT_TRACK,
  FROST_DAY_TRACK,
  FROST_NIGHT_TRACK,
  MIRE_DAY_TRACK,
  MIRE_NIGHT_TRACK,
  SALTREACH_DAY_TRACK,
  SALTREACH_NIGHT_TRACK,
  THEME_TRACK,
  WHISPERWOOD_DAY_TRACK,
  WHISPERWOOD_NIGHT_TRACK,
} from '../../content/audio/music';
import { AudioEngine } from './engine';

/** Builds the game's engine from content. Nothing is created until the first user gesture. */
export function createGameAudio(): AudioEngine {
  return new AudioEngine({
    createContext: () => new AudioContext({ latencyHint: 'interactive' }),
    rand: Math.random,
    sfx: new Map(SFX.map((s) => [s.id, s])),
    tracks: new Map(
      [
        THEME_TRACK,
        WHISPERWOOD_DAY_TRACK,
        WHISPERWOOD_NIGHT_TRACK,
        SALTREACH_DAY_TRACK,
        SALTREACH_NIGHT_TRACK,
        IRONVALE_DAY_TRACK,
        IRONVALE_NIGHT_TRACK,
        MIRE_DAY_TRACK,
        MIRE_NIGHT_TRACK,
        FROST_DAY_TRACK,
        FROST_NIGHT_TRACK,
        DESERT_DAY_TRACK,
        DESERT_NIGHT_TRACK,
        CROWN_DAY_TRACK,
        CROWN_NIGHT_TRACK,
        UNDER_DAY_TRACK,
        UNDER_NIGHT_TRACK,
      ].map((t) => [t.id, t]),
    ),
  });
}

/** Unlocks on the first user gesture and silences output while the page is hidden. */
export function attachAudioLifecycle(engine: AudioEngine): () => void {
  const ac = new AbortController();
  const unlock = (): void => engine.unlock();
  for (const type of ['pointerdown', 'keydown', 'touchend'] as const) {
    window.addEventListener(type, unlock, { signal: ac.signal, capture: true });
  }
  document.addEventListener('visibilitychange', () => engine.setHidden(document.hidden), {
    signal: ac.signal,
  });
  return () => ac.abort();
}
