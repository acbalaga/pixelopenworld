import { describe, expect, it } from 'vitest';
import { AUDIO_TUNABLES } from '../../src/content/balance/audio';
import { SFX } from '../../src/content/audio/sfx';
import { followVolumes } from '../../src/platform/audio/volumes';
import { SettingsStore } from '../../src/platform/settings';
import { sanitizeSettings } from '../../src/platform/settingsStorage';

const store = (): SettingsStore => new SettingsStore({ prefersReducedMotion: () => false });
function bench() {
  const settings = store();
  const vol: Record<string, number> = {};
  const played: string[] = [];
  let muted = false;
  let t = 0;
  followVolumes(
    {
      setMuted: (_, m) => (muted = m),
      setVolume: (bus, v) => (vol[bus] = v),
      playSfx: (id) => played.push(id) > 0,
    },
    settings,
    () => t,
  );
  return { settings, vol, played, muted: () => muted, wait: (ms: number) => (t += ms) };
}

describe('sound volumes', () => {
  it('starts at the volumes the game always had', () => {
    const { vol, played } = bench();
    const { music, effects, ui } = AUDIO_TUNABLES.defaultVolumes;
    expect(vol).toEqual({ music, effects, ui });
    expect(played).toEqual([]);
  });

  it('follows each slider on its own, and mute silences without losing them', () => {
    const b = bench();
    b.settings.set({ musicVolume: 0.2 });
    b.settings.set({ muted: true });
    expect(b.vol.music).toBe(0.2);
    expect(b.vol.effects).toBe(AUDIO_TUNABLES.defaultVolumes.effects);
    expect(b.muted()).toBe(true);
    expect(b.settings.get().musicVolume).toBe(0.2);
  });

  it('plays one sample of what the slider changes, not one for every step of a drag', () => {
    const b = bench();
    const ids = new Set(SFX.map((s) => s.id));
    b.settings.set({ effectsVolume: 0.5 });
    b.settings.set({ effectsVolume: 0.45 });
    expect(b.played).toHaveLength(1);
    b.wait(1000);
    b.settings.set({ uiVolume: 0.1 });
    b.settings.set({ textScale: 1.2 });
    expect(b.played).toHaveLength(2);
    for (const id of b.played) expect(ids.has(id)).toBe(true);
  });

  it('keeps volumes in range, and keeps them through a reload', () => {
    const s = store();
    s.set({ musicVolume: 3, uiVolume: -1 });
    expect(s.get().musicVolume).toBe(1);
    expect(s.get().uiVolume).toBe(0);
    expect(sanitizeSettings(s.get())).toMatchObject({ musicVolume: 1, uiVolume: 0 });
    expect(sanitizeSettings({ musicVolume: 'loud' })).toEqual({});
  });
});
