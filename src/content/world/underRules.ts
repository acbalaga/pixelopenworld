/**
 * What the fixtures of the Undercroft's last five depths do (POW-M9-09, regions/09-the-undercroft). Only types:
 * the rules themselves are in `sim/under`, which comes with the region.
 */

/** N, E, S, W, as a gust or a beam has it. */
export type Way = 0 | 2 | 4 | 6;
/** A stretch of floor: x and y from the fixture's own tile, then how wide and how tall, in tiles. */
export type Lane = readonly [x: number, y: number, w: number, h: number];

export type UnderRule =
  /**
   * A lodestone: everything iron in `lane` goes `dir`. Only while the dial `when` names stands at `at`, or in
   * its turn of `beat`: one of `of` stones, the `nth`, for `ticks` each. Without either it never lets go.
   */
  | {
      is: 'lode';
      dir: Way;
      lane: Lane;
      when?: { dial: string; at: string };
      beat?: { nth: number; of: number; ticks: number };
    }
  /** A block of iron: a stone that is awake has it, all the way across. */
  | { is: 'iron' }
  /** Something to ring: heard `tiles` away, and again every so often for `ticks`. */
  | { is: 'chime'; tiles: number; ticks: number }
  /** A pile of stones to carry: one at a time, as many as `most`, and then all of them back. */
  | { is: 'pile'; most: number }
  /** One pan of a beam, with so many stones in it to begin with: a stone goes in, or comes out. */
  | { is: 'pan'; beam: string; side: 'a' | 'b'; starts: number }
  /** A gate or a drop that is open while its beam hangs level, or for good once `or` is thrown. */
  | { is: 'level'; beam: string; or?: string }
  /** A plate that goes down under exactly this much, no less and no more. */
  | { is: 'scale'; exact: number }
  /** A floor that bears up to this much. More goes through it, and comes to at `back`, in tiles from it. */
  | { is: 'thin'; lane: Lane; bears: number; back: readonly [number, number] }
  /** A wind that carries off whatever weighs less than this. */
  | { is: 'draft'; dir: Way; lane: Lane; holds: number }
  /**
   * One door of a stretch of the Long Straight, the `nth` of `of`. One of them has something changed about
   * it. `runs` right ones in a row, and the stretch is done with. `start` is where it all begins again.
   */
  | {
      is: 'again';
      hall: string;
      nth: number;
      of: number;
      runs: number;
      start: readonly [number, number];
      done: string;
    }
  /** A way that is there for whoever has their back to it, and stands still, for `ticks`. */
  | { is: 'shy'; ticks: number; px: number; dir: Way }
  /**
   * One of the lamps of the way down to the Sleeper: lit and put out by hand. Every one of them lit opens the
   * last door for good (`opens`, a flag). After that they can be put out, in order, and not otherwise.
   */
  | { is: 'wick'; nth: number; of: number; opens: string }
  /** Where the Sleeper is sung to: for whoever is good enough at one of these, with every wick out. */
  | { is: 'lull'; skills: readonly string[]; points: number };
