import { SFX } from '../content/audio/sfx';
import { TRACKS } from '../content/audio/tracks';
import type { BusId } from '../content/audio/types';
import { attachAudioLifecycle, createGameAudio } from '../platform/audio';
import { el, mountDevPage } from './page';

const BUSES: readonly BusId[] = ['master', 'music', 'effects', 'ui', 'ambience'];

/** `/dev/audio`: play any effect or track, adjust bus volumes. */
export function startAudioPage(): void {
  const main = mountDevPage('Audio');
  main.id = 'pow-dev-audio';
  const engine = createGameAudio();
  attachAudioLifecycle(engine);

  const status = el('p');
  const refresh = (): void => {
    const m = engine.playing;
    status.textContent =
      `context ${engine.ready ? 'running' : 'locked (tap anything)'}, voices ${engine.voiceCount()}, ` +
      (m ? `playing ${m.id}, ${m.rounds.toFixed(1)} times round` : 'no music');
  };
  setInterval(refresh, 250);
  refresh();
  main.appendChild(status);

  const shelf = (title: string, ids: readonly string[], play: (id: string) => void): void => {
    main.appendChild(el('h2', undefined, title));
    const bar = el('div', 'dev-bar');
    for (const id of ids) {
      const b = el('button', undefined, id);
      b.type = 'button';
      b.addEventListener('click', () => {
        engine.unlock();
        play(id);
      });
      bar.appendChild(b);
    }
    main.appendChild(bar);
  };
  shelf('Music', ['Stop', ...TRACKS.map((t) => t.id)], (id) =>
    engine.setMusic(id === 'Stop' ? null : id, 1, true),
  );
  shelf(
    'Effects',
    SFX.map((s) => s.id),
    (id) => engine.playSfx(id),
  );

  main.appendChild(el('h2', undefined, 'Volume'));
  for (const bus of BUSES) {
    const row = el('label', 'dev-slider', bus);
    const input = el('input');
    input.type = 'range';
    input.min = '0';
    input.max = '1';
    input.step = '0.05';
    input.value = String(engine.busGain(bus));
    input.addEventListener('input', () => engine.setVolume(bus, Number(input.value)));
    row.appendChild(input);
    main.appendChild(row);
  }
}
