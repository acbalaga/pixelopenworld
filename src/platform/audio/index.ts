import { AudioEngine, type EffectInfo, type PutPiece } from './engine';
import type { SoundReply, SoundRequest } from './maker';

type GotEffect = (id: string, samples: Float32Array, info: EffectInfo) => void;

/**
 * Where sounds come from: the audio worker, started the first time one is asked for, which is after
 * the first tap. Where a worker will not start, they are made here, one at a time.
 */
function soundSource(): {
  makeEffects: (got: GotEffect) => void;
  makeTune: (id: string, put: PutPiece) => Promise<void>;
} {
  let post: ((m: SoundRequest | { type: 'effects' }) => void) | null = null;
  let got: GotEffect | null = null;
  const waiting = new Map<string, { put: PutPiece; done: () => void }>();
  const take = (r: SoundReply): void => {
    const [one] = r.sides;
    if (r.bus) {
      if (one) got?.(r.id, one, { bus: r.bus, vary: r.vary ?? 0 });
      return;
    }
    const tune = waiting.get(r.id);
    const { at = 0, of = one?.length ?? 0 } = r;
    if (one) tune?.put(r.sides, at, of);
    if (at + (one?.length ?? 0) < of) return;
    waiting.delete(r.id);
    tune?.done();
  };
  const byHand = (): typeof post => {
    const code = import('./maker');
    let line: Promise<unknown> = code;
    const make = (m: SoundRequest): void => {
      line = line.then(async () => {
        take((await code).makeSound(m));
        await new Promise((ok) => setTimeout(ok, 20));
      });
    };
    return (m) => {
      if (m.type !== 'effects') make(m);
      else void code.then((c) => c.SOUND_ORDER.forEach((id) => make({ type: 'effect', id })));
    };
  };
  const ask = (m: SoundRequest | { type: 'effects' }): void => {
    if (!post)
      try {
        const w = new Worker(new URL('./audioWorker.ts', import.meta.url), { type: 'module' });
        w.onmessage = (e: MessageEvent<SoundReply>) => {
          take(e.data);
          // Sent back, the samples leave this thread's memory at once. Left here they would pile up, tens of
          // MB with each new tune, until the browser stops the game to clear them out.
          const back = e.data.sides.map((s) => s.buffer as ArrayBuffer);
          if (back.length > 0) w.postMessage({ type: 'back' }, back);
        };
        post = (x) => w.postMessage(x);
      } catch {
        post = byHand();
      }
    post?.(m);
  };
  return {
    makeEffects: (f) => {
      got = f;
      ask({ type: 'effects' });
    },
    makeTune: (id, put) =>
      new Promise((done) => {
        waiting.set(id, { put, done });
        ask({ type: 'tune', id });
      }),
  };
}

/** Builds the game's engine. Nothing is created, fetched or made until the first user gesture. */
export function createGameAudio(): AudioEngine {
  return new AudioEngine({
    createContext: () => new AudioContext({ latencyHint: 'interactive' }),
    rand: Math.random,
    ...soundSource(),
  });
}

/** What a tap on answers with a sound: anything in the menus and sheets that can be pressed. */
const PRESSED = 'button, a, summary, select, [role="button"], [role="tab"], [role="switch"]';

/** Unlocks on the first user gesture and silences output while the page is hidden. */
export function attachAudioLifecycle(engine: AudioEngine): () => void {
  const ac = new AbortController();
  const unlock = (): void => engine.unlock();
  for (const type of ['pointerdown', 'keydown', 'touchend'] as const) {
    window.addEventListener(type, unlock, { signal: ac.signal, capture: true });
  }
  document.addEventListener(
    'click',
    (e) => {
      if (e.target instanceof Element && e.target.closest(PRESSED)) engine.playSfx('sfx.ui_tap');
    },
    { signal: ac.signal, capture: true },
  );
  document.addEventListener('visibilitychange', () => engine.setHidden(document.hidden), {
    signal: ac.signal,
  });
  return () => ac.abort();
}
