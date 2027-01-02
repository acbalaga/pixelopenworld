/** Reading the scores in `content/audio`: notes, chords, and figures played over chords. */

/** A note in a line, in rows from where the line starts. */
export interface Note {
  row: number;
  rows: number;
  midi: number;
  vel: number;
}
export interface Line {
  notes: Note[];
  rows: number;
}

const SEMITONE: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** `A4` is 69. */
export function midiOf(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return 12 * (Number(m[3]) + 1) + (SEMITONE[m[1] as string] as number) + acc;
}

export const hzOf = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

/**
 * Reads `D5:2 F5 . A5!:3 | G5,`: a note and its rows (one if left out), `.` for a rest, `!` leans on
 * the note and `,` eases off it, `+` joins notes, and `|` is only for the eye.
 */
export function readLine(text: string): Line {
  const notes: Note[] = [];
  let row = 0;
  for (const tok of text.trim().split(/\s+/)) {
    if (tok === '|') continue;
    const m = /^(\.|[A-G][#b]?-?\d(?:\+[A-G][#b]?-?\d)*)([!,]?)(?::(\d+))?$/.exec(tok);
    if (!m) throw new Error(`bad token ${tok}`);
    const rows = Number(m[3] ?? 1);
    const vel = m[2] === '!' ? 1 : m[2] === ',' ? 0.6 : 0.8;
    if (m[1] !== '.')
      for (const n of (m[1] as string).split('+')) notes.push({ row, rows, midi: midiOf(n), vel });
    row += rows;
  }
  return { notes, rows: row };
}

const CHORDS: Readonly<Record<string, readonly number[]>> = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  sus: [0, 5, 7],
  '5': [0, 7],
};

/** A chord's pitch classes, the root first. */
export function chordOf(name: string): number[] {
  const m = /^([A-G][#b]?)(m|sus|5|)$/.exec(name);
  const shape = m && CHORDS[m[2] as string];
  if (!m || !shape) throw new Error(`bad chord ${name}`);
  const root = midiOf(`${m[1]}0`) % 12;
  return shape.map((x) => (root + x) % 12);
}

/** The chord's tones from `low` up, as a hand finds them in one place on the neck. */
function grip(chord: number[], low: number): number[] {
  const out: number[] = [];
  for (let m = low; out.length < 10; m++) if (chord.includes(m % 12)) out.push(m);
  return out;
}

/** Chords as `[name, rows]`, from `Dm F G_A`: one a bar, or two with a `_` between them. */
export function readChords(text: string, bar: number): { name: string; rows: number }[] {
  return text
    .trim()
    .split(/\s+/)
    .flatMap((b) => {
      const two = b.split('_');
      return two.map((name) => ({ name, rows: bar / two.length }));
    });
}

/**
 * Plays a figure over chords, one character a row: a digit is a tone of the grip counted from `low`,
 * `b` the chord's own bass, `(135)` together, `-` holds and `.` rests. `^` after a step leans on it.
 */
export function readFigure(
  chords: readonly { name: string; rows: number }[],
  figure: string,
  low: string,
  vel: number,
): Line {
  const steps = figure.match(/\([0-9b]+\)\^?|[0-9b]\^?|[.-]/g);
  if (!steps || steps.join('') !== figure) throw new Error(`bad figure ${figure}`);
  const notes: Note[] = [];
  const from = midiOf(low);
  let start = 0;
  for (const { name, rows } of chords) {
    const tones = chordOf(name);
    const hand = grip(tones, from);
    let bass = from;
    while (bass % 12 !== tones[0]) bass++;
    for (let i = 0; i < rows; i++) {
      const s = steps[(start + i) % steps.length] as string;
      if (s === '.' || s === '-') continue;
      let held = 1;
      while (i + held < rows && steps[(start + i + held) % steps.length] === '-') held++;
      const lean = s.endsWith('^');
      for (const d of s.replace(/[()^]/g, ''))
        notes.push({
          row: start + i,
          rows: held,
          midi: d === 'b' ? bass : (hand[Number(d)] as number),
          vel: lean ? Math.min(1, vel + 0.2) : vel,
        });
    }
    start += rows;
  }
  return { notes, rows: start };
}

/** Moves a note up or down by steps of a scale (`D E F G A B C`). Null if it is not in the scale. */
export function scaleStep(scale: readonly number[], midi: number, steps: number): number | null {
  const i = scale.indexOf(midi % 12);
  if (i < 0) return null;
  let m = midi;
  for (let k = 0; k < Math.abs(steps); k++)
    do m += Math.sign(steps);
    while (!scale.includes(m % 12));
  return m;
}
export const scaleOf = (text: string): number[] => text.split(' ').map((n) => midiOf(`${n}0`) % 12);
