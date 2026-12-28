/**
 * The old script (POW-M10-03): one mark for each letter and numeral, as strokes on a grid of 5 by 7. Each
 * stroke is a run of points, two digits a point (x, then y). The first seven are the marks that every carved
 * tablet has shown since the first region, redrawn where they could be taken for a letter of ours.
 */
const STROKES: Readonly<Record<string, string>> = {
  e: '20 26,02 42',
  t: '00 40 46,03 33',
  o: '06 20 46 06',
  n: '00 06 46,21 24',
  i: '03 20 43 26 03',
  a: '00 43 06,40 46',
  s: '10 16,30 36,03 43',
  h: '00 40,10 16,30 36',
  r: '40 00 06,03 33 36',
  l: '20 24,06 24 46',
  d: '00 46,06 23',
  w: '00 26 40,13 33',
  y: '00 04 44 40,24 26',
  u: '10 14 34 30,06 46',
  p: '06 02 42 46,20 22',
  f: '46 40 02 42,06 26',
  m: '06 02 20 42 46,24 26',
  g: '40 00 06 46 43,20 23',
  k: '00 06 43 00',
  c: '40 03 46,20 26',
  b: '20 02 24 42 20,24 26',
  v: '00 40 04 44,26 26 24',
  x: '00 46,40 06,20 26',
  q: '10 30 43 26 03 10,23 24',
  j: '00 40,20 23 05,23 45',
  z: '00 40,02 42,04 44,06 46',
  '0': '21 41 45 05 01 21',
  '1': '20 26,12 32',
  '2': '10 16,30 36',
  '3': '00 06,20 26,40 46',
  '4': '20 26,03 43,05 45',
  '5': '02 20 42,26 24',
  '6': '02 20 42,16 14,36 34',
  '7': '02 20 42,06 03,26 23,46 43',
  '8': '00 40 26 00',
  '9': '00 40 26 00,06 46',
};

export type Stroke = readonly (readonly [x: number, y: number])[];

/** Every letter and numeral that has a mark. */
export const SCRIPT_CHARS: readonly string[] = Object.keys(STROKES);

/** The strokes of a character's mark, or null for one that has none (a space, a full stop). */
export const strokesOf = (ch: string): readonly Stroke[] | null => {
  const s = STROKES[ch.toLowerCase()];
  return s
    ? s
        .split(',')
        .map((run) => run.split(' ').map((p) => [Number(p[0]), Number(p[1])] as [number, number]))
    : null;
};
