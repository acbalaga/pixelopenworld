import { BANDS, INSTRUMENTS, type InstrumentId } from '../../../content/audio/instruments';
import { TUNES } from '../../../content/audio/tunes';
import type { BandDef, Setting, TrackDef, TuneDef } from '../../../content/audio/types';
import type { Hall, Part } from './mix';
import {
  midiOf,
  readChords,
  readFigure,
  readLine,
  scaleOf,
  scaleStep,
  type Line,
} from './notation';

/**
 * Sets a tune for a band (POW-M12-34). A land has one melody; out walking a flute has it, at night a
 * harp plays pieces of it, in town it dances, and in a fight the strings drive it. What is played is
 * all data in `content/audio`; this is only who comes in when.
 */

/** The lowest and highest notes the band plays. */
export const RANGE = { low: midiOf('D2'), high: midiOf('A6') };

type Phrase = 'a1' | 'a2' | 'a3' | 'b1' | 'b2';
/** The halves of a tune: the first time round it is left open, the second time it closes. */
const OPEN: readonly Phrase[] = ['a1', 'a2'];
const CLOSED: readonly Phrase[] = ['a1', 'a3'];
const OTHER: readonly Phrase[] = ['b1', 'b2'];

/** Figures for three in a bar and for four (see `readFigure`). */
const FIGURES = {
  6: {
    roll: 'b24342',
    busy: 'b24^342b2(45)342',
    drive: 'b24b24',
    bass: 'b---b-',
    one: 'b-----',
    march: 'b-bb-b',
    chord: '(246)-----',
    high: 'b.4.6.',
    answer: '..46864...6.',
    chop: '(24)^.(24)(24).(24)',
    off: '..(24).(24).',
    wide: 'b.3.5.b...4.',
  },
  8: {
    roll: 'b2435342',
    busy: 'b24^3(45)342b2^435(46)42',
    drive: 'b24b24b4',
    bass: 'b-----b-',
    one: 'b-------',
    march: 'b-bb-bb-',
    chord: '(246)-------',
    high: 'b..4.6..',
    answer: '..4686.4..6864..',
    chop: '(24)^.(24)(24).(24)(24).',
    off: '..(24)...(24).',
    wide: 'b..3.5..b...4...',
  },
} as const;
type Figure = keyof (typeof FIGURES)[6];

/** Drum patterns: `x` loud, `o` soft, `-` a touch. */
const BEATS = {
  6: {
    soft: ['o...-.', '', '..o.o.'],
    walk: ['x..-o.', '....-.', '-.o.o.'],
    full: ['x..oo-', '..o...', 'o-o-o-'],
    dance: ['x..o.-', '..o..o', 'o-oo-o'],
    fight: ['x..o..x..oo.', '..o..o', 'o-oo-o'],
    hard: ['x.ox..x.oxoo', '-.o-.o', 'o-oo-o'],
    slow: ['o.....', '', ''],
  },
  8: {
    soft: ['o.....-.', '', '..o...o.'],
    walk: ['x..-o.-.', '....-...', '-.o.-.o.'],
    full: ['x..oo.o-', '..o...o.', 'o-o-o-o-'],
    dance: ['x..o.-o.', '..o...o.', 'o-oo-oo-'],
    fight: ['x..o.o..x..o.ooo', '..o...o.', 'o-oo-oo-'],
    hard: ['x.ox.ox.x.ox.ooo', '-.o-.-o-', 'o-oo-oo-'],
    slow: ['o.......', '', ''],
  },
} as const;
type Beat = keyof (typeof BEATS)[6];

/** What a track needs beside its notes: how long it is, the hall it is in and how loud it sits. */
export interface Score {
  parts: Part[];
  sec: number;
  hall: Hall;
  level: number;
}

interface PutOptions {
  /** Octaves up or down. */
  oct?: number;
  /** Steps of the scale away: a second voice. */
  harm?: number;
  vel?: number;
  /** How much of its length a note is held. */
  len?: number;
}

/** A score being written, bar by bar. */
class Page {
  readonly parts = new Map<string, Part>();
  bars = 0;
  private readonly scale: number[];

  constructor(
    readonly tune: TuneDef,
    readonly band: BandDef,
    readonly eighth: number,
  ) {
    this.scale = scaleOf(tune.scale);
  }

  part(name: string, play: string, gain: number, pan: number, send: number, loose = 0.012): this {
    const def = INSTRUMENTS[play as InstrumentId];
    if (!def) throw new Error(`no instrument ${play}`);
    this.parts.set(name, { name, play: def, gain, pan, send, loose, notes: [] });
    return this;
  }

  /** Lays a line in from a bar. The first of a bar leans, and the off beats sit back. */
  put(name: string, bar: number, line: Line, o: PutOptions = {}): this {
    const p = this.parts.get(name);
    if (!p) throw new Error(`no part ${name}`);
    const size = this.tune.bar;
    for (const n of line.notes) {
      const near = o.harm ? scaleStep(this.scale, n.midi, o.harm) : n.midi;
      if (near === null) continue;
      let midi = near + 12 * (o.oct ?? 0);
      // Past here a whistle is a kettle, on a phone above all.
      while (midi > RANGE.high) midi -= 12;
      const lean = n.row % size === 0 ? 1.06 : n.row % 2 ? 0.9 : 0.97;
      p.notes.push({
        at: (bar * size + n.row) * this.eighth,
        dur: n.rows * this.eighth * (o.len ?? 1),
        midi,
        vel: Math.min(1, n.vel * lean * (o.vel ?? 1)),
      });
    }
    return this;
  }

  melody(name: string, bar: number, phrases: readonly Phrase[], o?: PutOptions): this {
    return this.put(name, bar, readLine(phrases.map((p) => this.tune[p]).join(' ')), o);
  }

  figure(
    name: string,
    bar: number,
    chords: string,
    figure: Figure,
    low: string,
    vel: number,
    o?: PutOptions,
  ): this {
    const c = readChords(chords, this.tune.bar);
    return this.put(name, bar, readFigure(c, FIGURES[this.tune.bar][figure], low, vel), o);
  }

  chords(phrases: readonly Phrase[]): string {
    return phrases.map((p) => this.tune.chords[p]).join(' ');
  }

  /** The chord a phrase starts on, held for so many bars. */
  home(bars: number): string {
    const first = this.tune.chords.a1.split(' ')[0] as string;
    return Array<string>(bars).fill(first).join(' ');
  }

  beat(bar: number, bars: number, kind: Beat): this {
    const size = this.tune.bar;
    // A quiet land still fights out loud.
    const loud = kind === 'fight' || kind === 'hard' ? 1 : (this.band.beat ?? 1);
    (['drum', 'tick', 'shake'] as const).forEach((name, i) => {
      const pat = BEATS[size][kind][i] as string;
      const p = this.parts.get(name);
      if (!pat || !p) return;
      for (let r = 0; r < bars * size; r++) {
        const c = pat[r % pat.length];
        const vel = c === 'x' ? 0.95 : c === 'o' ? 0.6 : c === '-' ? 0.3 : 0;
        if (vel)
          p.notes.push({
            at: (bar * size + r) * this.eighth,
            dur: 0.1,
            midi: 69,
            vel: vel * loud,
          });
      }
    });
    return this;
  }

  done(bars: number, hall: Hall, level: number): Score {
    return {
      parts: [...this.parts.values()].filter((p) => p.notes.length > 0),
      sec: bars * this.tune.bar * this.eighth,
      hall,
      level,
    };
  }
}

/** A few high notes of the land's first chord, where there is room for them. */
function sparkle(p: Page, bar: number, bars: number, every: number): void {
  const size = p.tune.bar;
  const chord = readChords(p.home(1), size);
  const { notes } = readFigure(chord, '4', 'A5', 0.5);
  const top = readFigure(chord, '2', 'A5', 0.4).notes[0];
  const first = notes[0];
  if (!first || !top) return;
  for (let b = 0; b < bars; b += every)
    p.put('bright', bar + b, {
      notes: [
        { ...first, row: size - 2, rows: 2, midi: first.midi - 12 },
        { ...top, row: size - 1, rows: 1, midi: top.midi },
      ],
      rows: size,
    });
}

/** The walking band: everyone in their place. */
function walkers(p: Page): void {
  const b = p.band;
  p.part('pluck', b.pluck, 0.44, -0.35, 0.3)
    .part('harp', 'harp', 0.34, 0.45, 0.5)
    .part('low', 'low', 0.6, 0, 0.12)
    .part('lead', b.lead, 0.72, 0.12, 0.5, 0.02)
    .part('second', b.second, 0.8, -0.2, 0.5, 0.02)
    .part('pad', 'strings', 0.2, 0.25, 0.6)
    .part('bright', b.bright, 0.24, 0.5, 0.7)
    .part('drum', b.drum, 0.8, 0.05, 0.25)
    .part('tick', b.tick, 0.4, 0.3, 0.3)
    .part('shake', b.shake, 0.26, -0.4, 0.2);
}

/** Out walking: the tune alone, the other half on the second voice, then everyone. */
function day(p: Page): Score {
  walkers(p);
  const harm = p.band.harmony !== false;
  const intro = p.home(2);
  p.figure('pluck', 0, intro, 'roll', 'D3', 0.6).figure('low', 0, intro, 'one', 'D2', 0.6);
  sparkle(p, 0, 2, 1);
  let b = 2;
  let c = p.chords(OPEN);
  p.melody('lead', b, OPEN, { len: 0.96 })
    .figure('pluck', b, c, 'roll', 'C3', 0.66)
    .figure('low', b, c, 'bass', 'E2', 0.72)
    .beat(b + 4, 4, 'soft');
  b += 8;
  c = p.chords(OTHER);
  p.melody('second', b, OTHER, { oct: -1, vel: 1.05 })
    .figure('pluck', b, c, 'busy', 'C3', 0.6)
    .figure('harp', b, c, 'answer', 'C4', 0.5)
    .figure('low', b, c, 'bass', 'E2', 0.75)
    .figure('pad', b, c, 'chord', 'G3', 0.6)
    .beat(b, 8, 'walk');
  b += 8;
  const full = (bar: number): void => {
    const cc = p.chords(CLOSED);
    p.melody('lead', bar, CLOSED, { len: 0.96 })
      .figure('pluck', bar, cc, 'busy', 'C3', 0.7)
      .figure('harp', bar, cc, 'high', 'C4', 0.55)
      .figure('low', bar, cc, 'bass', 'E2', 0.8)
      .figure('pad', bar, cc, 'chord', 'G3', 0.7)
      .beat(bar, 8, 'full');
    if (harm) p.melody('second', bar, CLOSED, { harm: -5, vel: 0.4 });
    sparkle(p, bar, 8, 4);
  };
  full(b);
  b += 8;
  // A quick tune goes round again another way, so it is a good minute before it repeats.
  if (b * p.tune.bar * p.eighth < 52) {
    c = p.tune.chords.a1;
    p.figure('pluck', b, c, 'roll', 'C3', 0.6)
      .figure('harp', b, c, 'answer', 'C4', 0.6)
      .figure('low', b, c, 'one', 'E2', 0.7)
      .beat(b, 4, 'soft');
    b += 4;
    c = p.chords(OTHER);
    p.melody('lead', b, OTHER, { len: 0.96, vel: 0.95 })
      .figure('pluck', b, c, 'roll', 'C3', 0.62)
      .figure('low', b, c, 'bass', 'E2', 0.75)
      .figure('pad', b, c, 'chord', 'G3', 0.65)
      .beat(b, 8, 'walk');
    b += 8;
    full(b);
    b += 8;
  }
  return p.done(b, p.band.hall, 0.11);
}

/** Night: a harp has pieces of the tune, slow strings hold it up, and there is room between. */
function night(p: Page): Score {
  p.part('harp', 'harp', 1.05, -0.15, 0.6, 0.03)
    .part('left', 'harp', 0.36, -0.35, 0.5, 0.03)
    .part('pad', 'strings', 0.24, 0.2, 0.8, 0.05)
    .part('low', 'cello', 0.34, 0, 0.5, 0.04)
    .part('lead', p.band.lead === 'reed' ? 'flute' : p.band.lead, 0.34, 0.3, 0.9, 0.04)
    .part('bright', p.band.bright === 'anvil' ? 'chime' : p.band.bright, 0.3, 0.55, 1, 0.04);
  const under = (bar: number, c: string, v: number): void => {
    p.figure('left', bar, c, 'wide', 'C3', 0.5)
      .figure('low', bar, c, 'one', 'E2', v)
      .figure('pad', bar, c, 'chord', 'G3', v);
  };
  under(0, p.home(2), 0.55);
  sparkle(p, 0, 2, 2);
  under(2, p.chords(OPEN), 0.62);
  p.melody('harp', 2, ['a1'], { vel: 0.95 }).melody('harp', 6, ['a2'], { vel: 0.85 });
  under(10, p.tune.chords.b1, 0.72);
  p.melody('lead', 10, ['b1'], { vel: 0.9 });
  sparkle(p, 10, 4, 2);
  under(14, p.tune.chords.a3, 0.6);
  p.melody('harp', 14, ['a3'], { vel: 0.85 });
  under(18, p.home(2), 0.5);
  return p.done(20, { ...p.band.hall, t60: p.band.hall.t60 + 0.9 }, 0.08);
}

/** In town: quicker and lighter, plucked from end to end, with clapping hands. */
function town(p: Page): Score {
  walkers(p);
  const harm = p.band.harmony !== false;
  const round = (bar: number, ph: readonly Phrase[], who: 'lead' | 'second'): void => {
    const c = p.chords(ph);
    p.melody(who, bar, ph, { len: 0.8, oct: who === 'second' ? -1 : 0 })
      .figure('pluck', bar, c, 'busy', 'C3', 0.72)
      .figure('harp', bar, c, 'off', 'C4', 0.6, { len: 0.5 })
      .figure('low', bar, c, 'march', 'E2', 0.66, { len: 0.7 })
      .beat(bar, 8, 'dance');
  };
  p.figure('pluck', 0, p.home(2), 'busy', 'C3', 0.7).beat(0, 2, 'soft');
  round(2, OPEN, 'lead');
  round(10, CLOSED, 'lead');
  if (harm) p.melody('second', 10, CLOSED, { harm: -5, vel: 0.42, len: 0.85 });
  round(18, OTHER, 'second');
  sparkle(p, 18, 8, 2);
  round(26, CLOSED, 'lead');
  p.figure('pad', 26, p.chords(CLOSED), 'chord', 'G3', 0.6);
  return p.done(34, { ...p.band.hall, t60: Math.min(1.5, p.band.hall.t60), wet: 0.35 }, 0.1);
}

/** A fight: strings chop, low strings march, and a fiddle has the tune. `hard` is for the great ones. */
function fight(p: Page, hard: boolean): Score {
  const b = p.band;
  p.part('pluck', b.pluck, 0.36, -0.4, 0.2)
    .part('chop', 'chop', 0.4, 0.25, 0.25)
    .part('low', 'cello', hard ? 0.65 : 0.55, 0, 0.2)
    .part('lead', 'fiddle', 0.78, -0.1, 0.35)
    .part('high', b.lead === 'reed' ? 'reed' : 'whistle', b.lead === 'reed' ? 0.24 : 0.32, 0.2, 0.4)
    .part('pad', 'strings', 0.24, -0.2, 0.5)
    .part('drum', 'big', 0.75, 0, 0.25)
    .part('tick', b.tick, 0.5, 0.35, 0.25)
    .part('shake', b.shake, 0.28, -0.4, 0.15);
  const harm = b.harmony !== false;
  const under = (bar: number, c: string, v: number): void => {
    p.figure('chop', bar, c, 'chop', 'G3', 0.6)
      .figure('low', bar, c, 'march', 'E2', v, { len: 0.7 })
      .figure('pluck', bar, c, 'drive', 'C3', v - 0.08);
  };
  under(0, p.home(4), 0.8);
  p.beat(0, 4, 'fight');
  under(4, p.chords(OPEN), 0.85);
  p.melody('lead', 4, OPEN, { vel: 1.1, len: 0.94 })
    .melody('high', 8, ['a2'], { oct: 1, vel: 0.75 })
    .beat(4, 8, 'fight');
  under(12, p.chords(CLOSED), 0.9);
  p.melody('lead', 12, CLOSED, { vel: 1.1, len: 0.94 });
  if (harm) p.melody('high', 12, CLOSED, { harm: 2, vel: 0.9 });
  p.beat(12, 8, 'hard');
  // The other half: the low strings take it and the drums open out.
  const c = p.chords(OTHER);
  under(20, c, 0.8);
  p.melody('lead', 20, OTHER, { oct: -1, vel: 1.1 })
    .figure('pad', 20, c, 'chord', 'G3', 0.85)
    .beat(20, 8, hard ? 'hard' : 'fight');
  under(28, p.chords(CLOSED), 0.92);
  p.melody('lead', 28, CLOSED, { vel: 1.15, len: 0.94 })
    .melody('high', 28, CLOSED, { oct: 1, vel: 0.7 })
    .figure('pad', 28, p.chords(CLOSED), 'chord', 'G3', 0.8)
    .beat(28, 8, 'hard');
  return p.done(36, { t60: 1.3, dark: 4500, wet: hard ? 0.45 : 0.35 }, hard ? 0.13 : 0.12);
}

/** Under the ground: a low flute a long way off, one drum, and water. */
function below(p: Page): Score {
  p.part('lead', p.band.lead === 'fiddle' ? 'cello' : p.band.lead, 0.6, 0.15, 0.8, 0.04)
    .part('pluck', p.band.pluck, 0.42, -0.3, 0.6, 0.03)
    .part('low', 'cello', 0.5, 0, 0.5, 0.03)
    .part('pad', 'strings', 0.2, 0.2, 0.8, 0.05)
    .part('bright', p.band.bright, 0.55, 0.55, 1, 0.05)
    .part('drum', 'big', 0.5, 0, 0.6)
    .part('tick', p.band.tick, 0.3, 0.4, 0.6);
  const under = (bar: number, c: string, v: number): void => {
    p.figure('pluck', bar, c, 'wide', 'C3', 0.55)
      .figure('low', bar, c, 'one', 'E2', v)
      .figure('pad', bar, c, 'chord', 'G3', v - 0.1);
  };
  under(0, p.home(4), 0.65);
  p.beat(0, 4, 'slow');
  sparkle(p, 0, 4, 2);
  under(4, p.chords(OPEN), 0.7);
  p.melody('lead', 4, OPEN, { oct: -1, vel: 1 }).beat(4, 8, 'soft');
  under(12, p.chords(OTHER), 0.75);
  p.melody('lead', 12, OTHER, { oct: -1, vel: 0.9 }).beat(12, 8, 'slow');
  sparkle(p, 12, 8, 4);
  under(20, p.tune.chords.a3, 0.65);
  p.melody('pluck', 20, ['a3'], { vel: 0.9 }).beat(20, 4, 'slow');
  return p.done(24, { ...p.band.hall, t60: Math.max(2.8, p.band.hall.t60), wet: 0.75 }, 0.08);
}

/** A fair: the jig goes round and round, and someone new joins each time. */
function feast(p: Page): Score {
  walkers(p);
  const round = (bar: number, ph: readonly Phrase[], who: 'lead' | 'second'): void => {
    const c = p.chords(ph);
    p.melody(who, bar, ph, { len: 0.85 })
      .figure('pluck', bar, c, 'busy', 'C3', 0.78)
      .figure('harp', bar, c, 'off', 'C4', 0.6, { len: 0.5 })
      .figure('low', bar, c, 'march', 'E2', 0.66, { len: 0.7 })
      .beat(bar, 8, 'dance');
  };
  round(0, OPEN, 'second');
  round(8, CLOSED, 'second');
  p.melody('lead', 8, CLOSED, { len: 0.85, harm: -5, vel: 0.6 });
  round(16, OTHER, 'lead');
  round(24, CLOSED, 'lead');
  p.melody('second', 24, CLOSED, { harm: -5, vel: 0.5 });
  round(32, OTHER, 'second');
  p.figure('pad', 32, p.chords(OTHER), 'chord', 'G3', 0.7);
  round(40, CLOSED, 'lead');
  p.melody('second', 40, CLOSED, { vel: 0.7 }).beat(40, 8, 'full');
  return p.done(48, { t60: 1.1, dark: 4400, wet: 0.3 }, 0.115);
}

/** Indoors: a lute, a little box that plays by itself, and nobody in a hurry. */
function home(p: Page): Score {
  p.part('lead', 'box', 1, 0.15, 0.45, 0.02)
    .part('pluck', 'lute', 0.4, -0.25, 0.35, 0.02)
    .part('low', 'low', 0.45, 0, 0.15)
    .part('second', 'flute', 0.3, 0.3, 0.6, 0.02)
    .part('pad', 'strings', 0.14, 0, 0.6, 0.03);
  const under = (bar: number, c: string): void => {
    p.figure('pluck', bar, c, 'roll', 'C3', 0.6).figure('low', bar, c, 'one', 'E2', 0.66);
  };
  under(0, p.home(2));
  under(2, p.chords(OPEN));
  p.melody('lead', 2, OPEN, { oct: 1 });
  under(10, p.chords(OTHER));
  p.melody('second', 10, OTHER).figure('pad', 10, p.chords(OTHER), 'chord', 'G3', 0.6);
  under(18, p.chords(CLOSED));
  p.melody('lead', 18, CLOSED, { oct: 1 }).melody('second', 18, CLOSED, { harm: -5, vel: 0.6 });
  return p.done(26, { t60: 1.2, dark: 3200, wet: 0.35 }, 0.085);
}

/** At sea: the harbor's tune, rocking, with the wind in the strings. */
function sea(p: Page): Score {
  walkers(p);
  const under = (bar: number, c: string, v: number): void => {
    p.figure('pluck', bar, c, 'roll', 'C3', v)
      .figure('low', bar, c, 'bass', 'E2', v)
      .figure('pad', bar, c, 'chord', 'G3', v + 0.15);
  };
  under(0, p.home(4), 0.6);
  under(4, p.chords(OPEN), 0.66);
  p.melody('second', 4, OPEN, { oct: 0, vel: 0.9 }).beat(4, 8, 'soft');
  under(12, p.chords(OTHER), 0.7);
  p.melody('lead', 12, OTHER)
    .figure('harp', 12, p.chords(OTHER), 'answer', 'C4', 0.6)
    .beat(12, 8, 'walk');
  under(20, p.chords(CLOSED), 0.74);
  p.melody('second', 20, CLOSED)
    .melody('lead', 20, CLOSED, { harm: -5, vel: 0.6 })
    .beat(20, 8, 'walk');
  return p.done(28, { t60: 2.2, dark: 4200, wet: 0.5 }, 0.105);
}

/** The title: a harp alone, then the flute, then the whole band steps in. */
function title(p: Page): Score {
  walkers(p);
  p.figure('harp', 0, p.home(2), 'high', 'D4', 0.8).figure(
    'pluck',
    0,
    p.home(2),
    'wide',
    'D3',
    0.6,
  );
  let c = p.chords(OPEN);
  p.melody('lead', 2, OPEN, { len: 0.96 })
    .figure('harp', 2, c, 'high', 'C4', 0.75)
    .figure('pluck', 2, c, 'wide', 'C3', 0.6)
    .figure('low', 2, c, 'one', 'E2', 0.66)
    .figure('pad', 6, p.tune.chords.a2, 'chord', 'G3', 0.55);
  c = p.chords(OTHER);
  p.melody('second', 10, OTHER, { oct: -1, vel: 1.05 })
    .figure('pluck', 10, c, 'roll', 'C3', 0.62)
    .figure('harp', 10, c, 'answer', 'C4', 0.55)
    .figure('low', 10, c, 'bass', 'E2', 0.75)
    .figure('pad', 10, c, 'chord', 'G3', 0.7)
    .beat(10, 8, 'soft');
  c = p.chords(CLOSED);
  p.melody('lead', 18, CLOSED)
    .melody('second', 18, CLOSED, { harm: -5, vel: 0.5 })
    .figure('pluck', 18, c, 'busy', 'C3', 0.7)
    .figure('harp', 18, c, 'high', 'C4', 0.6)
    .figure('low', 18, c, 'bass', 'E2', 0.8)
    .figure('pad', 18, c, 'chord', 'G3', 0.8)
    .beat(18, 8, 'walk');
  sparkle(p, 18, 8, 4);
  return p.done(26, { t60: 2.2, dark: 4400, wet: 0.55 }, 0.105);
}

/** Seconds to an eighth in a setting, from the tune's own walking pace. */
const PACE: Readonly<Record<Setting, (t: TuneDef) => number>> = {
  day: (t) => t.eighth,
  night: (t) => Math.min(0.46, t.eighth * 1.3),
  town: (t) => Math.min(0.235, Math.max(0.17, t.eighth * 0.8)),
  fight: (t) => (t.bar === 6 ? 0.152 : 0.172),
  boss: (t) => t.eighth,
  below: (t) => t.eighth,
  feast: (t) => t.eighth,
  home: (t) => t.eighth,
  sea: (t) => t.eighth,
  title: (t) => t.eighth,
};
const SET: Readonly<Record<Setting, (p: Page) => Score>> = {
  day,
  night,
  town,
  fight: (p) => fight(p, false),
  boss: (p) => fight(p, true),
  below,
  feast,
  home,
  sea,
  title,
};

/** Writes out a track's score. */
export function arrange(t: TrackDef): Score {
  const tune = TUNES[t.tune];
  const band: BandDef | undefined = BANDS[t.band as keyof typeof BANDS];
  if (!tune || !band) throw new Error(`track ${t.id} has no tune or band`);
  const score = SET[t.set](new Page(tune, band, t.eighth ?? PACE[t.set](tune)));
  if (t.shift) for (const p of score.parts) for (const n of p.notes) n.midi += t.shift;
  return score;
}
