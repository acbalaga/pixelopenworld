import { clueId, CLUES, handmadeId, TRAILS } from './ids';
import { FAR } from '../../balance/unwritten';
import { pictures } from './picture';

/**
 * The forty places made by hand (POW-M11-04, design/17, Places): eight that stand alone, then eight trails of
 * three finds and the place they lead to. Each stands once, at a fixed spot, and wins over whatever the
 * ground there would have had. Their names and their clues are in `trails.ts`.
 *
 * The characters are those of `stamps.ts`, and three more: `C` a clue to read, `U` the chest a trail
 * ends in, `A` a lamp on a long rope.
 */
export interface Handmade {
  /** What a save calls it. */
  id: string;
  /** The tile its middle is on. */
  x: number;
  y: number;
  rows: readonly string[];
  /** The trail it is on, and which stop of it: 0 to 2 a find, 3 the end. */
  trail?: number;
  stop?: number;
}

/** Those that stand alone. The first three can be seen from the Continent. */
const ALONE = pictures(`
net_frames
I.I.I.I.I
.........
I.r...r.I
.-..$..-.
I.r...r.I
.........
I.I.-.I.I
 ,..V..,

swinging_lamp
  ooooo
 oo.-.oo
oo.....oo
o..#.#..o
.-.#A#.-.
...#$#...
o..-.-..o
oo..F..oo
 oo...oo
   ...

late_window
"".......""
".#######."
..#..E..#..
".#.-..$#."
..#..l..#..
"L###.###L"
""..-.-..""
"N"..."N"
   ",.,"

long_table
p.........p
.ll.lll.ll.
...........
.cccc.cccc.
.b.......j.
.cccc.cccc.
...........
.ll.lll.ll.
p....F....p
 "...$..."

cart_garden
  "T"  "T"
 ,.......,
,.fffffff.,
.ff""-""ff.
.f"".W.""f.
.f".$..."f.
.ff.....ff.
,.fff.fff.,
 ,..j.b..,
  ,,,.,,,

great_board
###########
#i.i.i.i..#
#.-.-.-.-.#
#-.-.i.-..#
#.-.-.-.-.#
#..g.-.-..#
#.-.-.g.-.#
#..-.$.-..#
#.g.-.-.g.#
####.C.####
   .....

stone_people
   g   g
 ,.....,
g.......g
.....F...
g..-....g
 ,..$..,
  g.. g
   ...

rope_walk
.........
.#######.
.-.-.-.-.
.........
.#######.
.-.-.-.-.
...$.....
.#######.
.-.-.-.-.
.........
`);

/** The stops of the trails, three finds and an end each. */
const STOPS = pictures(`
t0_0
,cc.c,
c.-..,
,.C.b,
,..-h,

t0_1
c,^.^,c
,..-..,
clF.K.c
,.....,
c,.C.,c

t0_2
 ,.-.,
.h...h.
...C...
~~.-.~~
~~~.~~~
 L...,

t0_3
f.........f
.p-------p.
...........
.p-------p.
..^.....^..
....lFl....
...........
.h...U...b.
f.........f

t1_0
p.p.p.p
.......
,..C..,
 ,.-.,

t1_1
i  ,  i
 ,...,
i,.l.,i
 ,.C.,
i,.-.,i
   L

t1_2
o,,.,,o
,.....,
,lF...K
,.....,
o,.C.,o

t1_3
p.p.p.p.p.p
..#######..
p.#..E..#.p
..#.-...#..
p.#l..U.#.p
..###.###..
p...L.L...p
...........
p.p.....p.p

t2_0
 j,.j,
,.....,
b.F.C.,
,..-..j

t2_1
,j.j.j,
F.....,
,..C..,
,j.j.j,
   .
   L

t2_2
,,...,,
,.^.K.,
,..F..,
,b...j,
,,.C.,,

t2_3
j.........j
.l.l.l.l.l.
...........
.ccccccccc.
...........
.l.l.l.l.l.
...........
..b..F..U..
j...L.L...j

t3_0
,h...h,
.......
,..C..,
,.l.r.,

t3_1
r..r..r
.......
...C...
r..-..r
 ,.r.,
   L

t3_2
o,.^.,o
,..F..K
,.....,
,..C..,
o,...,o

t3_3
 ooooooo
oo.^.^.oo
o...F...o
o.l...l.o
o...l...o
o.h.U.h.o
oo.....oo
 oo.L.oo
   ...

t4_0
,,...,,
,.---.,
,..C..,
,h...f,

t4_1
h.---.h
.-----.
h..C..h
.--.--.
h.....h
   L

t4_2
,,.V.,,
,.---.,
,.-C-.,
,.---.,
,,.h.,,

t4_3
---.---.---
-.........-
-.h.....h.-
...........
-..l.U.l..-
...........
-.h.....h.-
-.........-
---.L.L.---

t5_0
T.,.,.T
,..-..,
,..C..,
T.-.b.T

t5_1
T,l.l,T
,.....,
,l.C.l,
,.....,
T,l.l,T
   L

t5_2
,,.K.,,
,..F..,
T.lCl.T
,..-..,
,,...,,

t5_3
T.T.T.T.T
.........
T..lll..T
.........
...F.F...
T.......T
...hUh...
T..L.L..T
.........

t6_0
,~~~~~,
~~~~~~~
~~~~~~~
,..C..,
,.l.p.,

t6_1
p.~~~.p
.~~~~~.
p.~~~.p
...C...
.p...p.
   L

t6_2
,o~~~o,
o~~~~~o
,o~~~o,
,..C..,
,.K.l.,

t6_3
#####.#####
#...~~~...#
#.~~~~~~~.#
#.~~~~~~~.#
#.~~~~~~~.#
#...~~~...#
#p.p.U.p.p#
#..L...L..#
####...####

t7_0
,,.p.,,
,.....,
#.#C#.#
,..-..,

t7_1
c.#.#.c
..#.#..
c..C..c
.......
c..L..c

t7_2
,###.##
.#..-.#
.#.F..#
K##.###
,..C..,

t7_3
"""...."""
".######.."
..#E...#p.
".#..l.#.."
"L#.U..#L"
".##.###.."
"....-..."
""".C."""
   ...
`);

/** Where each is, in the order of the pictures: tiles from the north west corner of the Continent. */
const AT: readonly (readonly [number, number])[] = [
  [-110, 1098],
  [1290, -140],
  [646, -247],
  [376, -1192],
  [-954, 2377],
  [-58, -401],
  [293, -213],
  [250, 1330],
  [-524, 942],
  [-588, 845],
  [-648, 845],
  [-652, 979],
  [116, 1450],
  [199, 1738],
  [199, 1798],
  [43, 1809],
  [-48, 562],
  [-588, 506],
  [-648, 506],
  [-666, 664],
  [1431, -259],
  [1357, -589],
  [1357, -649],
  [1494, -656],
  [868, -819],
  [913, -849],
  [913, -789],
  [777, -920],
  [-884, 459],
  [-950, 495],
  [-950, 435],
  [-816, 559],
  [-1044, -245],
  [-1040, -144],
  [-980, -144],
  [-969, -280],
  [-1020, 1997],
  [-955, 1967],
  [-955, 2027],
  [-1114, 1893],
];

const at = (n: number): { x: number; y: number } => {
  const [x, y] = AT[n] ?? [0, 0];
  return { x: FAR.footprint.x * 32 + x, y: FAR.footprint.y * 32 + y };
};
const all = Object.values(ALONE);
export const HANDMADE_PLACES: readonly Handmade[] = [
  ...all.map((rows, n) => ({ id: handmadeId(n), ...at(n), rows })),
  ...Object.values(STOPS).map((rows, i) => ({
    ...{ id: handmadeId(all.length + i), ...at(all.length + i), rows },
    ...{ trail: Math.floor(i / (CLUES + 1)), stop: i % (CLUES + 1) },
  })),
];

/** The fixture that holds a trail's clue, and the chest at its end. */
export const clueKind = (trail: number, n: number): string => `fixture.far_clue_${trail}_${n}`;
export const trailChest = (trail: number): string => `fixture.far_trail_${trail}`;
export const ALL_CLUES: readonly { trail: number; n: number; id: string }[] = Array.from(
  { length: TRAILS * CLUES },
  (_, i) => {
    const [trail, n] = [Math.floor(i / CLUES), i % CLUES];
    return { trail, n, id: clueId(trail, n) };
  },
);
