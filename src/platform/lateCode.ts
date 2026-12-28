/**
 * Code that is not on the start path (POW-M12-11): the Menu and the sheets a tap opens. It is
 * fetched once the title is up, precached for offline play like every other chunk, and is nearly
 * always here before the player is. If it is not, the world starts without it, and what was asked of
 * a sheet meanwhile is done when it arrives.
 */

/** How long to wait before asking again after a failed fetch, ms. */
const RETRY_MS = 5_000;
/** A call older than this when the code arrives is dropped: the player has moved on. ms. */
const STALE_MS = 8_000;
/** Between one thing and the next when they are made under a running game: a frame or two. ms. */
const PIECE_MS = 30;

/** One thing made from late code. */
export class Late<T> {
  /** The thing itself, or null until its code is here. */
  now: T | null = null;
  private asked: { at: number; f: (t: T) => void }[] = [];

  constructor(private readonly clock: () => number) {}

  /** Does `f` now, or when the code arrives. */
  do(f: (t: T) => void): void {
    if (this.now !== null) f(this.now);
    else {
      const at = this.clock();
      this.asked = this.asked.filter((a) => at - a.at <= STALE_MS);
      this.asked.push({ at, f });
    }
  }

  /** @internal The code is here. */
  arrive(t: T): void {
    this.now = t;
    const at = this.clock();
    const asked = this.asked;
    this.asked = [];
    for (const a of asked) if (at - a.at <= STALE_MS) a.f(t);
  }
}

/** A module fetched with a dynamic `import()`, asked for again until it comes. */
export class LateCode<M> {
  private module: M | null = null;
  private made: ((m: M) => void)[] = [];
  private coming: Promise<void> | null = null;
  /** Something is running without the code by now, so what waits is made a piece at a time. */
  private running = false;

  constructor(
    private readonly get: () => Promise<M>,
    private readonly clock: () => number = () => performance.now(),
  ) {}

  /** Starts the fetch, once. Resolves when the code is here, however many tries it takes. */
  load(): Promise<void> {
    this.coming ??= (async () => {
      for (;;) {
        try {
          this.module = await this.get();
          break;
        } catch {
          await new Promise((r) => setTimeout(r, RETRY_MS));
        }
      }
      const m = this.module as M;
      const made = this.made;
      this.made = [];
      for (const f of made) {
        // Made all at once under a running game, they are one long frame.
        if (this.running) await new Promise((r) => setTimeout(r, PIECE_MS));
        f(m);
      }
    })();
    return this.coming;
  }

  /** Resolves when the code is here or `ms` have passed, whichever is first. */
  async within(ms: number): Promise<void> {
    await Promise.race([
      this.load(),
      new Promise<void>((r) => setTimeout(r, ms)).then(() => {
        this.running = true;
      }),
    ]);
  }

  /** Makes something from the module: at once if it is here, else in this order when it comes. */
  make<T>(f: (m: M) => T): Late<T> {
    const late = new Late<T>(this.clock);
    if (this.module !== null) late.arrive(f(this.module));
    else this.made.push((m) => late.arrive(f(m)));
    return late;
  }
}
