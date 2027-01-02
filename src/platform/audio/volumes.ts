import type { SettingsStore } from '../settings';
import type { AudioEngine } from './engine';

/** A sound of each kind, so a player who moves a slider hears what it does. Music plays already. */
const SAMPLE = { effectsVolume: 'sfx.hit_light', uiVolume: 'sfx.ui_tap' } as const;
/** A dragged slider fires many times a second: one sample in this many ms is enough. */
const SAMPLE_GAP_MS = 140;

/** Keeps the engine's buses at what the settings say, from now on. */
export function followVolumes(
  audio: Pick<AudioEngine, 'setMuted' | 'setVolume' | 'playSfx'>,
  settings: SettingsStore,
  now: () => number = () => performance.now(),
): void {
  let last = settings.get();
  let sampledAt = -Infinity;
  const apply = (st: typeof last): void => {
    audio.setMuted('master', st.muted);
    audio.setVolume('music', st.musicVolume);
    audio.setVolume('effects', st.effectsVolume);
    audio.setVolume('ui', st.uiVolume);
  };
  apply(last);
  settings.subscribe((st) => {
    const was = last;
    last = st;
    apply(st);
    for (const key of ['effectsVolume', 'uiVolume'] as const) {
      if (st[key] === was[key] || now() - sampledAt < SAMPLE_GAP_MS) continue;
      sampledAt = now();
      audio.playSfx(SAMPLE[key]);
    }
  });
}
