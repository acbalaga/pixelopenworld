import { describe, expect, it, vi } from 'vitest';
import { LateCode } from '../../src/platform/lateCode';

describe('late code (POW-M12-11)', () => {
  const later = <T>(): { p: Promise<T>; go: (t: T) => void } => {
    let go!: (t: T) => void;
    return { p: new Promise<T>((r) => (go = r)), go };
  };

  it('does what was asked once the code is here, in order, and at once from then on', async () => {
    const code = later<{ n: number }>();
    const get = vi.fn(() => code.p);
    const c = new LateCode(get, () => 0);
    const log: string[] = [];
    const a = c.make((m) => ({ hi: (s: string) => log.push(`a${m.n}${s}`) }));
    const b = c.make((m) => ({ hi: (s: string) => log.push(`b${m.n}${s}`) }));
    b.do((x) => x.hi('!'));
    a.do((x) => x.hi('?'));
    expect(a.now).toBeNull();
    const here = c.load();
    void c.load();
    code.go({ n: 1 });
    await here;
    expect(get).toHaveBeenCalledTimes(1);
    expect(log.sort()).toEqual(['a1?', 'b1!']);
    a.do((x) => x.hi('.'));
    expect(log).toContain('a1.');
    expect(c.make((m) => m.n).now).toBe(1);
  });

  it('drops what was asked long ago: a tap from ten seconds back opens nothing', async () => {
    let t = 0;
    const code = later<object>();
    const c = new LateCode(
      () => code.p,
      () => t,
    );
    const opened: string[] = [];
    const s = c.make(() => ({ open: (x: string) => opened.push(x) }));
    s.do((x) => x.open('old'));
    t = 9_000;
    s.do((x) => x.open('new'));
    code.go({});
    await c.load();
    expect(opened).toEqual(['new']);
  });

  it('makes a piece at a time when the game is already running, and all at once before it is', async () => {
    vi.useFakeTimers();
    try {
      const code = later<object>();
      const c = new LateCode(
        () => code.p,
        () => 0,
      );
      const made: string[] = [];
      for (const x of ['a', 'b', 'c']) c.make(() => made.push(x));
      void c.within(1_000);
      await vi.advanceTimersByTimeAsync(1_100);
      code.go({});
      await vi.advanceTimersByTimeAsync(35);
      expect(made).toEqual(['a']);
      await vi.advanceTimersByTimeAsync(65);
      expect(made).toEqual(['a', 'b', 'c']);

      const early = later<object>();
      const d = new LateCode(
        () => early.p,
        () => 0,
      );
      for (const x of ['d', 'e']) d.make(() => made.push(x));
      void d.within(1_000);
      early.go({});
      await vi.advanceTimersByTimeAsync(0);
      expect(made).toEqual(['a', 'b', 'c', 'd', 'e']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('asks again after a failed fetch, and the start waits only so long', async () => {
    vi.useFakeTimers();
    try {
      let tries = 0;
      const c = new LateCode(
        () => (++tries < 3 ? Promise.reject(new Error('offline')) : Promise.resolve({ ok: 1 })),
        () => 0,
      );
      let started = false;
      void c.within(4_000).then(() => (started = true));
      await vi.advanceTimersByTimeAsync(3_900);
      expect(started).toBe(false);
      await vi.advanceTimersByTimeAsync(200);
      expect(started).toBe(true);
      const m = c.make((x) => x.ok);
      expect(m.now).toBeNull();
      await vi.advanceTimersByTimeAsync(10_000);
      expect(tries).toBe(3);
      expect(m.now).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });
});
