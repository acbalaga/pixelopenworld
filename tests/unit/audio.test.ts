import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AUDIO_TUNABLES } from '../../src/content/balance/audio';
import { SFX } from '../../src/content/audio/sfx';
import { AudioEngine, type EffectInfo } from '../../src/platform/audio/engine';
import { VoicePool } from '../../src/platform/audio/voices';

class FakeParam {
  value = 0;
  setValueAtTime(v: number) {
    this.value = v;
    return this;
  }
  linearRampToValueAtTime(v: number) {
    this.value = v;
    return this;
  }
  cancelScheduledValues() {
    return this;
  }
}
class FakeNode {
  gain = new FakeParam();
  playbackRate = new FakeParam();
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
  buffer: { duration: number } | null = null;
  loop = false;
  started: number[] | null = null;
  stopped: number | null = null;
  connect(n: FakeNode) {
    return n;
  }
  start(...a: number[]) {
    this.started = a;
  }
  stop(at: number) {
    this.stopped = at;
  }
}
class FakeCtx {
  static created = 0;
  currentTime = 0;
  state = 'suspended';
  destination = new FakeNode();
  sources: FakeNode[] = [];
  constructor() {
    FakeCtx.created++;
  }
  createGain() {
    return new FakeNode();
  }
  createDynamicsCompressor() {
    return new FakeNode();
  }
  createBufferSource() {
    const n = new FakeNode();
    this.sources.push(n);
    return n;
  }
  createBuffer(_sides: number, length: number, rate: number) {
    return { duration: length / rate, copyToChannel() {} };
  }
  async resume() {
    this.state = 'running';
  }
  async suspend() {
    this.state = 'suspended';
  }
}

const TUNE_SEC = 60;
function bench() {
  let ctx: FakeCtx | null = null;
  const asked: string[] = [];
  const engine = new AudioEngine({
    createContext: () => (ctx = new FakeCtx()) as unknown as AudioContext,
    rand: () => 0.5,
    makeEffects: (got) => {
      const info: EffectInfo = { bus: 'effects', vary: 0 };
      for (let i = 0; i < 40; i++) got(`sfx.${i}`, new Float32Array(16_000), info);
      got('sfx.tap', new Float32Array(1600), { bus: 'ui', vary: 0 });
    },
    makeTune: async (id, put) => {
      asked.push(id);
      const of = TUNE_SEC * AUDIO_TUNABLES.rate;
      const side = { length: of / 2 } as Float32Array;
      if (id === 'music.none') return;
      put([side, side], 0, of);
      put([side, side], of / 2, of);
    },
  });
  const settle = (): Promise<void> => new Promise((ok) => setTimeout(ok, 0));
  const loops = (): FakeNode[] => ctx?.sources.filter((s) => s.loop) ?? [];
  return { engine, asked, settle, loops, ctx: () => ctx as unknown as FakeCtx };
}

describe('audio context lifecycle', () => {
  it('creates no context and makes no sound before a gesture, and play calls are silent no-ops', async () => {
    FakeCtx.created = 0;
    const b = bench();
    expect(b.engine.playSfx('sfx.0')).toBe(false);
    b.engine.setMusic('music.title', 0);
    await b.settle();
    expect(FakeCtx.created).toBe(0);
    expect(b.asked).toEqual([]);
    b.engine.unlock();
    b.engine.unlock();
    expect(FakeCtx.created).toBe(1);
    expect(b.engine.playSfx('sfx.0')).toBe(true);
    // What was asked for before the first tap starts with it.
    await b.settle();
    expect(b.engine.playing?.id).toBe('music.title');
  });

  it('suspends when hidden and resumes when visible', () => {
    const b = bench();
    b.engine.unlock();
    b.engine.setHidden(true);
    expect(b.ctx().state).toBe('suspended');
    b.engine.setHidden(false);
    expect(b.ctx().state).toBe('running');
  });

  it('ducks only the music bus during dialogue, and restores it', () => {
    const { engine } = bench();
    engine.unlock();
    engine.setVolume('music', 0.6);
    engine.setVolume('effects', 0.9);
    engine.setDucked(true);
    expect(engine.busGain('music')).toBeCloseTo(0.6 * 0.35);
    expect(engine.busGain('effects')).toBe(0.9);
    engine.setDucked(false);
    expect(engine.busGain('music')).toBe(0.6);
  });

  it('muting each bus zeroes it and unmuting restores the volume', () => {
    const { engine } = bench();
    engine.unlock();
    for (const bus of ['master', 'music', 'effects', 'ambience', 'ui'] as const) {
      engine.setVolume(bus, 0.5);
      engine.setMuted(bus, true);
      expect(engine.busGain(bus)).toBe(0);
      engine.setMuted(bus, false);
      expect(engine.busGain(bus)).toBe(0.5);
    }
  });
});

describe('music', () => {
  it('fades one tune out under the next, and takes the first up again where it was left', async () => {
    const b = bench();
    b.engine.unlock();
    b.engine.setMusic('music.a', 2);
    await b.settle();
    expect(b.loops()[0]?.started).toEqual([0, 0]);
    b.ctx().currentTime = 75;
    expect(b.engine.playing?.rounds).toBeCloseTo(75 / TUNE_SEC);
    b.engine.setMusic('music.fight', 0.5, true);
    await b.settle();
    expect(b.loops()[0]?.stopped).toBeCloseTo(75.55);
    b.ctx().currentTime = 100;
    b.engine.setMusic('music.a', 2);
    await b.settle();
    expect(b.loops()[2]?.started).toEqual([100, 15]);
    // And a fight always starts at its first bar.
    b.ctx().currentTime = 110;
    b.engine.setMusic('music.fight', 0.5, true);
    await b.settle();
    expect(b.loops()[3]?.started).toEqual([110, 0]);
    expect(b.asked).toEqual(['music.a', 'music.fight']);
  });

  it('plays what is wanted now, not what was wanted when the making began', async () => {
    const b = bench();
    b.engine.unlock();
    b.engine.setMusic('music.a', 1);
    b.engine.setMusic('music.b', 1);
    await b.settle();
    expect(b.engine.playing?.id).toBe('music.b');
    b.engine.setMusic(null, 1);
    expect(b.engine.playing).toBeNull();
    b.engine.setMusic('music.none', 1);
    await b.settle();
    expect(b.engine.playing).toBeNull();
  });

  it('makes nothing and plays nothing while it is off, and comes back when it is turned up', async () => {
    const b = bench();
    b.engine.setVolume('music', 0);
    b.engine.unlock();
    b.engine.setMusic('music.a', 1);
    b.engine.prepare('music.b');
    await b.settle();
    expect(b.asked).toEqual([]);
    b.engine.setVolume('music', 0.4);
    await b.settle();
    expect(b.engine.playing?.id).toBe('music.a');
    b.engine.setMuted('master', true);
    expect(b.engine.playing).toBeNull();
    b.engine.setMuted('master', false);
    await b.settle();
    expect(b.engine.playing?.id).toBe('music.a');
  });

  it('keeps a few tunes ready and lets go of the rest', async () => {
    const b = bench();
    b.engine.unlock();
    for (const id of ['a', 'b', 'c', 'd', 'e', 'a']) {
      b.engine.setMusic(`music.${id}`, 0);
      await b.settle();
    }
    // Four tunes of a minute are past the limit, so the first had to be made again.
    expect(b.asked.filter((x) => x === 'music.a')).toHaveLength(2);
  });
});

describe('voice cap', () => {
  it('40 effects in one tick never exceed 16 voices, and the music is not one of them', async () => {
    const b = bench();
    b.engine.unlock();
    b.engine.setMusic('music.a', 0);
    await b.settle();
    let max = 0;
    for (let i = 0; i < 40; i++) {
      b.engine.playSfx(`sfx.${i}`);
      max = Math.max(max, b.engine.voiceCount());
    }
    expect(max).toBe(16);
    expect(b.engine.playing?.id).toBe('music.a');
  });

  it('plays the same effect once when two of it land together', () => {
    const b = bench();
    b.engine.unlock();
    expect(b.engine.playSfx('sfx.1')).toBe(true);
    expect(b.engine.playSfx('sfx.1')).toBe(false);
    b.ctx().currentTime = 0.1;
    expect(b.engine.playSfx('sfx.1')).toBe(true);
  });

  it('drops lowest priority first and stops the stolen voice', () => {
    const pool = new VoicePool(2);
    const stopped: string[] = [];
    expect(pool.acquire(0, 1, 5, () => stopped.push('low'))).toBe(true);
    expect(pool.acquire(0, 2, 5, () => stopped.push('ui'))).toBe(true);
    expect(pool.acquire(0, 3, 5, () => stopped.push('fx'))).toBe(true);
    expect(stopped).toEqual(['low']);
    expect(pool.acquire(0, 1, 5, () => {})).toBe(false);
    expect(pool.size(6)).toBe(0);
  });
});

describe('the sounds the game names', () => {
  it('are all in the content, and no two share an id', () => {
    const ids = SFX.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of [
      'src/platform/combatFx.ts',
      'src/platform/audio/index.ts',
      'src/platform/audio/scene.ts',
      'src/platform/audio/volumes.ts',
      'src/game/world.ts',
    ])
      for (const m of readFileSync(f, 'utf8').matchAll(/'(sfx\.[a-z_]+)'/g))
        expect(ids, `${m[1]} in ${f}`).toContain(m[1]);
  });
});
