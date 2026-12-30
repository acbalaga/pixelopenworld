import { pictures } from './picture';

/**
 * The pieces that places in the Unwritten are put together from (POW-M11-04, design/17, Places). Each is a
 * small picture in characters, the same for every land: `dress.ts` says what a wall or a wreck is there.
 *
 *   space  the land as it is           .  trodden ground          ,  the land's ground, cleared
 *   -  trodden, with litter on it      "  cleared, in flower      #  a low wall      f  a fence
 *   %  fallen wall, to step over       I  a broken column         i  a standing stone
 *   ^  a tent    l  something to sit on    c  crates    b  a barrel    j  jars    h  a stack of fuel
 *   r  a rack    w  the head of a well     W  a wreck   o  a boulder   T  a tree    H  a bush
 *   B  great bones   n  old bones   e  a nest   g  a cairn   p  a pole with a rag on it
 *
 * And what is put there: `F` a fire ring, `$` a chest, `s` a dropped pack, `G` whatever keeps the place,
 * `N` something to gather, `L` a light at night, `K` smoke by day, `V` birds overhead, `M` a way down,
 * `P` a broken Waystone, `E` a bed. A place has one chest or one pack and never both.
 */
export type FarPlaceKind = 'camp' | 'ruin' | 'well' | 'wreck' | 'den' | 'garden' | 'mouth';

/** The middle of a place, by what kind of place it is. */
export const FAR_CORES: Readonly<
  Record<FarPlaceKind, Readonly<Record<string, readonly string[]>>>
> = {
  camp: pictures(`
two_tents
  ^  ,  ^
 ,,,...,,,
 ,..-..-.,
 c..lFl..h
 ,..-.K..,
 ,,,...$,,
   ,...,

long_stay
 fff.fff
f^,...,^f
f,..-..,f
fr.lFl.bf
f,..K..$f
f,,...,,f
 fff.fff

lean_to
  hhh
 ,^,^,,
 ,...-,,
,..FK.s,
 ,..l.,,
  ,...,

hunters
 r ,,, r
,,,...,,,
,^.-B-.r,
,..lFl..,
,,..KL.$,
  ,...,,

one_night
  ,,,
 ,^.,,
 ,.F-s
 ,l.K,
  ,.,

wagon_ring
  W ,, W
 ,,....,,
W,..-..,
 ,.lFl.,W
W,..K.$,
 ,,....,,
  ,,..,,

tied_down
p,,,,,p
,^,.,^,
,,.-.,,
c..FK.b
,,..l,,
p,s.L,p

late_supper
 ,,,,,,,
,,l.l.l,,
,^.....^,
,,.-FK.,,
,b.l.l.j,
 ,,..$.,

broken_up
 ,-,,,-,
,-W.^,-,
,..-..n,
,-.F..-,
,n..-.s,
 ,-,.,,

cook_place
  jjj,
 ,...,,
,b.F.c,,
,j.FK..^
,b.F.l,,
 ,...L,
  ,$,,
`),
  ruin: pictures(`
roofless
###.#####
#..-..%.#
#.-....-#
#...%..$#
#.%...-.#
%..-....#
##.-.####
  ...

three_walls
#########
#..-..n.#
#.$...-.#
#..-....%
%.%..-.%
 ,.. .,

colonnade
I.I.I.I.I
.........
I.-...-.I
...%$%...
I.-...-.I
.........
I.I.%.I.I

two_rooms
####%####
#...#..-#
#.-.#.$.#
#...%...#
#-..#..-#
##.###.##
 ...,...

watch_house
 #####
##..-##
#..-..#
#.$.V.#
#..-..%
##...##
 #.-#%
  ..

long_hall
#############
#..-...%..-.#
#.I..I..I...%
...-....-..$#
#.I..I..I...#
#..%....-...#
####%####.###

fallen_arch
 I,   ,I
,%,,.,,%,
,,-...-,,
 ,.%$%.,
,,-...-,,
 ,,,.,,,

round_house
  ##%##
 #..-..#
#.-....-#
%...i...#
#.-...$.#
 #..-..#
  ##.##
   ...

steps
.........
 #######
 .-...-.
  #####
  .-$-.
   ###
  V.-.

old_yard
fff.fffff
f..-....f
f.####..f
f.#.$#.-f
f.#..#..f
f.##.#..f
f..-....f
fffff.fff

toll
# ... #
#..-..#
%.....#
#.s...%
#..-..#
# ... #

stones
  i . i
 ,,...,,
i,.-.-.,i
.,..$..,.
i,.-.-.,i
 ,,...,,
  i . i
`),
  well: pictures(`
well_yard
  ,...,
 ,..-..,
 ...w...
 j..-..l
 ,.....,
  ,..s,

two_buckets
 ##.##
 #...#
 ..w..
 #b.j#
 ##s##

deep_well
  i,.,i
 ,.....,
i..-w-..i
 ,..$..,
  i,.,i

spring_head
 ooo,o
o,"w",o
,"..."N
 ,...,,
  ,s,

dry_well
 %#%#
%..-.%
#.nw.#
%.-..#
 #.$%
  ..

traveler_well
f,,.,,f
,l...l,
,..w..,
,b.-.p,
f,,s,,f
`),
  wreck: pictures(`
gone_over
 ,,-,,-
,-,W,,-,
,,-..b,-
-,c..n,,
,-,s.-,,
 ,,-,,

three_carts
W,-,,-,
,,...-,W
-,.n..,,
,W...$-,
,,-..,-,
  -,,W,

spilled
 -,c,-
,-,..j-,
-.W.-.,-
,j..-$b,
 -,-.,-

dragged
W-,
,-.-,
 ,-.-,
  ,-.n,
   ,-.s,
    ,V,

nose_down
 oo,oo
o,-W-,o
,-...-,
 ,b.c,
o,-$-,o
 o,,,o

burned
 ,n-n,
,-W-W-,
,n-...-
,-.F.-,
,-..-s,
  ,-,

lost_load
c, -, ,b
 ,-..-,
,j.W..-c
 ,..-..,
b,-..$,,
  ,-,-

long_ago
  T,"
 ,W,-H
",..n,
H,.-s,
 ",,T
`),
  den: pictures(`
bone_bowl
 oo,,,oo
oo,n.n,oo
o,.-B-.,o
,n..G..n,
o,.-.-.,o
oo,n$n,oo
  o,.,o

nest
  ooo
 o,e,o
o,-e-,o
,n.G.n,
o,-.-,o
 ,.s.,

under_roots
 T,T,T
T,-.-,T
,n.G.n,
T,-B-,T
 ,.$.,
   .

larder
 rr,rr
r,n.n,r
,.-G-.,
r,B.B,r
 ,.s.,

rocks
o,oo,oo
,.-..-,o
o,nG.n,,
oo.-..,o
 o,.$,oo
   .

wallow
 ,,,,,
,"...",
,.-G-.,
,..n..,
,"..s",
 ,,,,

grave_robber
 g,g,g
,-.-.-,
g,.G.,g
,-.B.-,
g,.$.,g
 ,...,

high_perch
 ooIoo
o,-.-,o
I,.G.,I
o,n.n,o
 o,s,o
  V.
`),
  garden: pictures(`
gone_wild
f"f"f"f
"N.".N"
f."""."
".".".f
f"N."N"
".f.$f"

orchard
T"T"T"T
".,..."
T"N".."
"....."
T"T.s"T
" "."

herb_rows
ff.f.ff
f"N"N"f
f......
f"N"$"f
f......f
fff.fff

walled
###.###
#"N."N#
#.....#
#"."."#
%N..$"%
###%###

round_bed
 ,,.,,
,"""""
,"N.N",
..".l..
,"N.$",
," " ",
 ,,.,,

bee_yard
 "b"b"
,.....,
"b.N.b"
,.....,
"N.s.N"
 ","."

pond
 """""
"N~~~H"
"~~~~~"
"~~~~N"
"H~~s"
 "".."

last_tended
f.f f
.N"N,
f"i",
,N"$"
 f.f"
`),
  mouth: pictures(`
hatch
 ,,.,,
,-...-,
,.%M%.,
,.....,
,l.L.c,
 ,...,

tomb
 #####
##...##
#..M..#
%.-.-.#
#I...I#
 ..L..

cave
oooooo
oo,M,oo
o,...,o
,.-.-.,
 ,.L.,

shaft
 hh,ch
,,...,,
h.-M-.c
,.....,
p,.L.,p

well_mouth
 i,.,i
,-...-,
i..M..i
,-...-,
 i.L.i

cellar
####%##
#.-...#
#..M..%
#.-..-#
##...##
  .L.
`),
};

/** What may stand beside the middle of a place. */
export const FAR_SIDES: Readonly<Record<string, readonly string[]>> = pictures(`
graves
g,g
,-,
g,g

wood_stack
hh,
h,-

seat
,l,
l,p

bones
 n,
nBn
 ,n

stones
i,
,,i

broken_wall
##%
#-.
%..

old_fence
fff,f
,.-,f

crates
cb,
,-j

bush
H"H
"N"

poles
p,p
,-,
p,p

boulders
oo,
,oo

column
I%,
,-I

small_wreck
,-,
-W-
,-,

rack
r,r
,-,

tree
,T,
"-"

nodes
,N,
o,o
`);

/** The eight ruined forms an outpost can have (design/17, Outposts): Waystone, fire ring and bed in each. */
export const FAR_OUTPOSTS: Readonly<Record<string, readonly string[]>> = pictures(`
relay
 ####%####
 #..-...E#
 #.-..-..#
 %..-....#
 ###...###
,,.......,,
,F...P...h,
,l.......c,
,,,.....,,,

tower_foot
   #####
  ##..-##
  #.E..-%
  #..-..#
  ##...##
 ,,.....,,
i,...P...,i
,,F.....h,,
 ,l,...,c,

sunk_court
#############
#...-...-...#
#.I.......I.%
#..E..P..F..#
#.I.......I.#
%...-...-.l.#
#####...#####
    ,...,

caravan_stop
fffff.fffffff
f..W..-...W.f
f...........f
f.-..P...E..f
f......F....f
fb...-.l...cf
ffffff.ffffff
     ...

shrine
  i,,.,,i
 ,,.....,,
i,..I.I..,i
,...-P-...,
i,..I.I..,i
 ,E.....F,
  i,,.,,i

farmstead
######.fffff
#..-.#.."".f
#.E...."N".f
#..-.#..""..
###%##.....f
f...P......f
f.F....l..bf
fffff.ffffff

last_wagon
 ,W,,,,W,
,,..-...,,
W,E.....,W
,..-P..-.,
,,...F..,,
W,.c.l.b,W
 ,,,...,,
   ,...,

signal_hill
ooo,p,ooo
oo,...,oo
o,..-..,o
p...P...p
o,E...F,o
oo,.l.,oo
ooo...ooo
   ...
`);
