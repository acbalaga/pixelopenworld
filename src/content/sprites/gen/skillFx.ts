import type { SpriteDef } from '../types';
import { KEY } from '../ui/iconGrid';
import { arrowFrame, ARROW_FACINGS } from './projectiles';
import { outline } from './iconKit';
import { Img, toSprite } from './img';

/**
 * The pieces that spells and skills are drawn from (POW-M9-21): a tongue of flame, the crest of a
 * wave, a curl of wind, a spike of rock. `render/skillFx.ts` sets many of one piece along the real
 * reach of the blow, each at its own moment, so a ring of fire is as wide as the ring that burns.
 * Frames run `f0`, `f1` and on, from the piece appearing to the last of it going. Letters are those
 * of the button icons (`ui/iconGrid.ts`).
 */
type Rows = readonly string[];

/** Frames of any size, set on one canvas: middle to middle, feet to feet (or middle to middle). */
function piece(
  name: string,
  stand: 'foot' | 'mid',
  frames: readonly Rows[],
  line = true,
): SpriteDef {
  const w = Math.max(...frames.flatMap((f) => f.map((r) => r.length))) + 2;
  const h = Math.max(...frames.map((f) => f.length)) + 2;
  const out: Record<string, Img> = {};
  frames.forEach((rows, n) => {
    const im = new Img(w, h);
    const wide = Math.max(...rows.map((r) => r.length));
    const x0 = Math.floor((w - wide) / 2);
    const y0 = stand === 'foot' ? h - 1 - rows.length : Math.floor((h - rows.length) / 2);
    rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const c = KEY[ch];
        if (c === undefined) throw new Error(`fx.sk_${name}: letter '${ch}' has no color`);
        im.set(x0 + x, y0 + y, c);
      }),
    );
    out[`f${n}`] = line ? outline(im) : im;
  });
  return toSprite(`fx.sk_${name}`, 'core', [w >> 1, stand === 'foot' ? h - 2 : h >> 1], out);
}

/** The same drawing with every letter of one ramp swapped for another's. */
const dyed = (frames: readonly Rows[], from: string, to: string): Rows[] =>
  frames.map((f) => f.map((r) => [...r].map((c) => to[from.indexOf(c)] ?? c).join('')));

/** Turned a quarter, so what blew right blows down. */
const turned = (frames: readonly Rows[]): Rows[] =>
  frames.map((f) => {
    const w = Math.max(...f.map((r) => r.length));
    return Array.from({ length: w }, (_, x) =>
      f
        .map((r) => r[x] ?? '.')
        .reverse()
        .join(''),
    );
  });

const FLAME: readonly Rows[] = [
  ['..F..', '.fFf.', '.FyF.', '.fyf.'],
  ['...F...', '..FF...', '..fFf..', '.fFyF..', '.FyyFf.', '.FywyF.', '..fyf..'],
  [
    '....F....',
    '...FF....',
    '...fFf.F.',
    '.F.FFFf..',
    '.ffFyFF..',
    '.fFyyyFf.',
    'fFFywyFF.',
    'fFyywyyFf',
    'fFywwwyFf',
    '.fFywyFf.',
    '..ffFff..',
  ],
  [
    '.....F...',
    '..F..FF..',
    '..FF.Ff..',
    '...fFFf..',
    '.FfFFFFf.',
    '.fFFyFFf.',
    'fFFyyyFf.',
    'fFyywyyFf',
    'fFyywwyFf',
    '.fFywyFf.',
    '..fFFFf..',
  ],
  ['..f...F..', '....f....', '..ff.Ff..', '.fFf.fF..', '.fFFfFFf.', '..fFyFf..', '...fFf...'],
  ['...T...', '..T.f..', '.f..T..', '..fFf..'],
];

const WAVE: readonly Rows[] = [
  ['....st...', '..sssst..', '.rrssssr.'],
  ['.....ttw..', '...tssswww', '..tssr..w.', '.tssrr....', 'rsssrrrr..', 'qrrrrrrqq.'],
  [
    '....wwww....',
    '..wwttttww..',
    '.wtssssstw..',
    '.tssrrr.sw..',
    'tssrr....tw.',
    'tssrr...w...',
    'rssrrr...wt.',
    'rrssrrrrrrr.',
    'qqrrrrrrrqqq',
  ],
  [
    '..w....w....',
    '.w..ww...w..',
    '..wwttww.w..',
    '.wtsssstww..',
    'wtsssrsssttw',
    'rsssrrrssssr',
    'qqrrrrrrrrqq',
  ],
  ['..w...w...', '.....w....', '.ww.tt.ww.', 'wttsstttsw'],
];

const WIND: readonly Rows[] = [
  ['....wwwwMM...'],
  ['.........ww..', '...........w.', '.........M.w.', '.wwwwwwwwwwM.', '..ttttttt....'],
  [
    '........www..',
    '...........w.',
    '........w..w.',
    'wwwwwwwwwwwM.',
    '.............',
    '.ttttttttt...',
    '..........M..',
    '........MM...',
  ],
  ['.........ww..', '...........M.', '.....wwwwww..', '..ttt........', '........tt...'],
  ['..........M..', '......ww.....', '...t.....t...'],
];

const ROCK: readonly Rows[] = [
  ['..zZ.....', '.zZZT.ZT.', 'zZZTTZTTS'],
  ['...zZ....', '..zzZT...', '..zZZT.Z.', '.zZZTTzZT', '.zZZTTZTT', 'zZZTTTTTS'],
  [
    '....z....',
    '...zzZ...',
    '...zZZ...',
    '..zzZZT..',
    '..zZZTT..',
    '..zZZTT.Z',
    '.zzZZTTzZ',
    '.zZZTTTZT',
    'zzZZTTTTT',
    'zZZTTTTSS',
  ],
  [
    '...z.....',
    '..zZ..Z..',
    '..zZZ.T..',
    '.zZZ.TT..',
    '.zZZTT..Z',
    'zzZ.TTTzZ',
    'zZZTT.TZT',
    'zZZTTTTSS',
  ],
  ['.....Z...', '.z.......', '...ZT..Z.', '.zZ..TT..', 'zZTT.TTSS'],
];

const DUST: readonly Rows[] = [
  ['..dd..', '.ddcc.', '.dcccc'],
  ['...ddd...', '.dddddc..', 'dddddccc.', '.dccccccc'],
  ['...dd..dd..', '.dddd.dddc.', 'dddddddccc.', 'ddddcccccc.', '.dcccc.ccc.'],
  ['.dd....d...', '.....d...c.', 'd..dd....c.', '...c...cc..'],
];

const SMOKE = dyed(
  [
    ['..dd..', '.ddcc.', '.dcccc'],
    ['...ddd...', '.dddddc..', 'dddddccc.', 'ddcccccc.', '.dccccccc'],
    ['...ddd.dd..', '.dddddddcc.', 'ddddddddccc', 'dddddcccccc', '.dddcccccc.', '..cccc.cc..'],
    ['..dd...d...', '.d...dd..c.', '...d.....cc', 'd...cc..c..', '..c....c...'],
  ],
  'dc',
  'Uu',
);

const HEX: readonly Rows[] = [
  ['..x..', '.xXx.', '..U..'],
  ['..Xx...', '.Xx.x..', '.x..xX.', '.U...x.', '..Uxx..'],
  [
    '...XX....',
    '..Xx.xx..',
    '.Xx...xX.',
    '.x..X..x.',
    '.x.xX..U.',
    '.Ux...xU.',
    '..UUxxU..',
    '....UU...',
  ],
  ['..X...X..', '.x..x..x.', '...x.x...', 'x..X...U.', '.x...xU..', '..U.U....'],
  ['.x...x.', '...U...', 'U....x.'],
];

const MOTE: readonly Rows[] = [
  ['.j.', 'jwj', '.j.'],
  ['..j..', '..w..', 'jwwwj', '..w..', '..j..'],
  ['...j...', '...i...', '..jwj..', 'jiwwwij', '..jwj..', '...i...', '...j...'],
  ['j...j', '.i.i.', '..w..', '.i.i.', 'j...j'],
  ['i..', '..j', '.i.'],
];

const PANE: readonly Rows[] = [
  ['.t.', 'twt', 'tts', '.s.'],
  ['..w..', '.wtt.', 'wwtts', 'wttss', '.tss.', '..s..'],
  ['...w...', '..wtt..', '.wwttt.', 'wwwttss', 'wttttss', '.tttss.', '..tss..', '...s...'],
  ['...t...', '..t.s..', '.t...s.', '...t...', '.t...s.', '..t.s..', '...s...'],
];

const PLATE: readonly Rows[] = [
  ['.wwwM.', '.wMmn.', '.wMmn.', '..mn..'],
  [
    'wwwwwwwwM',
    'wMMMwMMmn',
    'wMMwJwMmn',
    'wMwJIHwmn',
    'wMMwHwmmn',
    'wMMMwmmmn',
    '.wMMmmmn.',
    '..wMmmn..',
    '...mnn...',
  ],
  [
    'wwwwwwwwJ',
    'wMMMwMMwn',
    'wMMwJwwmn',
    'wMwJwwwmn',
    'wMMwwwmmn',
    'wMwwwmmmn',
    '.wwwmmmn.',
    '..wMmmn..',
    '...mnn...',
  ],
  ['M..w..m', '..M...n', 'm...m..', '..n..n.'],
];

const NOTE: readonly Rows[] = [
  ['...JJ.', '...IJJ', '...I.J', '...I..', '.JJI..', 'JJJI..', '.JI...'],
  ['..JJJJJ', '..IIIII', '..I...I', '..I...I', '.JI..JI', 'JJI.JJI', '.I...I.'],
];

const STAR: readonly Rows[] = [
  ['.J.', 'JwJ', '.J.'],
  ['...J...', '...w...', '..JwJ..', 'JwwwwwJ', '..JwJ..', '...w...', '...J...'],
  [
    '....J....',
    '.J..w..J.',
    '..JJwJJ..',
    '..JwwwJ..',
    'JwwwwwwwJ',
    '..JwwwJ..',
    '..JJwJJ..',
    '.J..w..J.',
    '....J....',
  ],
  ['.I..J..I.', '.........', '..J...J..', 'J.......J', '..J...J..', '.........', '.I..J..I.'],
];

const DROP: readonly Rows[] = [
  ['.t.', 'twt', 'tss', '.r.'],
  ['..t..', '.tst.', 'twsss', '.srr.'],
  ['t.t.t', '.t.t.', '..s..'],
];

const HALO: readonly Rows[] = [
  ['..JJJJJJJ..', 'JJ.......II', '..IIIIIII..'],
  ['..wwJJJJJ..', 'wJ.......IJ', '..JIIIIJJ..'],
];

const BUBBLE: readonly Rows[] = [0, 1].map((n) => {
  const R = 9;
  return Array.from({ length: R * 2 + 1 }, (_, y) =>
    Array.from({ length: R * 2 + 1 }, (_, x) => {
      const [dx, dy] = [x - R, y - R];
      const d = Math.hypot(dx * (n ? 1.05 : 1), dy * (n ? 1 : 1.05));
      if (d > R + 0.3 || d < R - 1) {
        const shine = Math.hypot(dx + 4, dy + 4.5) < 1.6 || (dx === -6 && dy === 0);
        return d < R && (shine || (n === 1 && dx === 4 && dy === 5)) ? 'w' : '.';
      }
      return dx + dy < -4 ? 'w' : dx + dy < 5 ? 't' : 's';
    }).join(''),
  );
});

const HAND: readonly Rows[] = [
  [
    '..w.w.w...',
    '.wHwHwHw..',
    '.wHwHwHw..',
    '.wHwHwHwJ.',
    '.wwwwwwwHw',
    '.JwwwwwwwJ',
    '.JwwwwwwJ.',
    '..JJwwJJ..',
  ],
  [
    '.J..J..J..',
    '..........',
    'J..w.w...J',
    '...www....',
    'J..www...J',
    '..........',
    '..J...J...',
  ],
];

/** Tendrils that hold a foot down. */
const ROOT: readonly Rows[] = [
  ['.h.....h.', '.ih...hi.', '..ih.hi..', 'hh.ihi.hh', '.hiihiih.'],
  ['..h...h..', '.hi...ih.', '..ih.hi..', '.hihhihh.', 'hhiihiihh'],
];

const COIN: readonly Rows[] = [
  ['.JJI.', 'JwJIH', 'JJJIH', 'JJIIH', '.IHH.'],
  ['.JI.', 'JwIH', 'JJIH', 'JIIH', '.HH.'],
  ['.JH.', '.wH.', '.JH.', '.JH.', '.IH.'],
];

const SLIVER: readonly Rows[] = [
  ['.F.', 'fFf', 'fFf', 'eff', '.e.'],
  ['...F', '.ff.', 'fe..'],
];

const ARROW_FIXED: readonly Rows[] = [
  ['fF.Ff', '.fdf.', '..d..', '..c..', '..c..', '..c..', '.bcb.', 'b.b.b'],
];

/** The heavy arrow of Pinning Shot: barbed, bound in red, one drawing for each facing. */
function pinning(): SpriteDef {
  const frames: Record<string, Img> = {};
  for (let k = 0; k < ARROW_FACINGS; k++) {
    const a = (k * Math.PI) / 4;
    const [dx, dy] = [Math.round(Math.cos(a)), Math.round(Math.sin(a))];
    const im = new Img(18, 18);
    const half = dx && dy ? 5 : 7;
    const at = (i: number, side: number, c: number): void =>
      im.set(9 + dx * i - dy * side, 9 + dy * i + dx * side, c);
    for (let i = -half; i <= half; i++) at(i, 0, i < 0 ? 6 : 7);
    for (const s of [-1, 1]) {
      for (const i of [half - 1, half - 2]) at(i, s, 30);
      at(half - 3, s * 2, 29);
      at(half - 2, s * 2, 29);
      for (const i of [-half, 1 - half, 2 - half]) at(i, s, i === -half ? 20 : 21);
      at(0, s, 22);
    }
    at(half, 0, 31);
    at(half - 1, 0, 31);
    frames[arrowFrame(dx, dy)] = outline(im);
  }
  return toSprite('proj.pinning', 'core', [9, 9], frames);
}

/** The bubble on its way to whoever it will wrap: two frames that wobble. */
function bubbleShot(): SpriteDef {
  const shot = (wide: number): Img => {
    const im = new Img(14, 14);
    for (let y = 0; y < 14; y++)
      for (let x = 0; x < 14; x++) {
        const [dx, dy] = [(x - 7) * wide, (y - 7) / wide];
        const d = Math.hypot(dx, dy);
        if (d < 4.4) im.set(x, y, dx + dy < -4 ? 3 : d > 3.2 ? (dx + dy < 1 ? 15 : 14) : 13);
      }
    im.set(5, 5, 3);
    im.set(9, 9, 15);
    return outline(im);
  };
  return toSprite('proj.bubble', 'core', [7, 7], { a: shot(1.08), b: shot(0.93) });
}

/** Every piece, and the two shots that had only a plain bolt or arrow to show. */
export function skillFxSprites(): SpriteDef[] {
  return [
    piece('flame', 'foot', FLAME),
    piece('wave', 'foot', WAVE),
    piece('windr', 'mid', WIND),
    piece('windd', 'mid', turned(WIND)),
    piece(
      'windu',
      'mid',
      turned(WIND).map((f) => [...f].reverse()),
    ),
    piece('rock', 'foot', ROCK),
    piece('dust', 'foot', DUST),
    piece('smoke', 'foot', SMOKE),
    piece('hex', 'mid', HEX),
    piece('mote', 'mid', MOTE),
    piece('spark', 'mid', dyed(MOTE, 'ji', 'Xx')),
    piece('pane', 'mid', PANE),
    piece('plate', 'mid', PLATE),
    piece('note', 'mid', NOTE),
    piece('lull', 'mid', dyed(NOTE, 'JI', 'ts')),
    piece('rally', 'mid', dyed(NOTE, 'JI', 'yF')),
    piece('star', 'mid', STAR),
    piece('drop', 'mid', DROP),
    piece('halo', 'mid', HALO),
    piece('bubble', 'mid', BUBBLE, false),
    piece('hand', 'mid', HAND),
    piece('coin', 'mid', COIN),
    piece('sliver', 'mid', SLIVER),
    piece('pin', 'foot', ARROW_FIXED),
    piece('root', 'foot', ROOT),
    pinning(),
    bubbleShot(),
  ];
}
