import type { SpriteDef } from '../types';
import { Img, toSprite } from '../gen/img';
import { outline } from '../gen/iconKit';

/**
 * Button and status icons, 12 x 12, drawn like the item icons (POW-M12-07): shaded from the top
 * left, three tones to a material, and closed by a 1 px outline. The outline is what lets one icon
 * read on a dark button, a light one and the open world. One frame each, `base`.
 */
const SIZE = 12;

/** Grid letters to palette indices. Each ramp runs dark to light. */
const KEY: Readonly<Record<string, number>> = {
  // Neutrals.
  k: 0,
  w: 3,
  // Wood and skin.
  o: 4,
  b: 5,
  c: 6,
  d: 7,
  // Leaf.
  g: 8,
  h: 9,
  i: 10,
  j: 11,
  // Water.
  q: 12,
  r: 13,
  s: 14,
  t: 15,
  // Stone.
  S: 16,
  T: 17,
  Z: 18,
  z: 19,
  // Fire.
  e: 20,
  f: 21,
  F: 22,
  y: 23,
  // Violet.
  u: 24,
  U: 25,
  x: 26,
  X: 27,
  // Metal.
  N: 28,
  n: 29,
  m: 30,
  M: 31,
  // Gold.
  G: 44,
  H: 45,
  I: 46,
  J: 47,
};

/** The drawing of each icon, so a sibling technique can start from the same art (see `variant`). */
const DRAWN = new Map<string, readonly string[]>();

/** Paints a 10 x 10 grid inside the 1 px margin the outline needs, then outlines it. */
function paint(rows: readonly string[]): Img {
  const im = new Img(SIZE, SIZE);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const c = KEY[ch];
      if (c === undefined) throw new Error(`icon letter '${ch}' has no color`);
      im.set(x + 1, y + 1, c);
    }),
  );
  return outline(im);
}

function icon(id: string, rows: readonly string[]): SpriteDef {
  DRAWN.set(id, rows);
  return toSprite(id, 'ui', [0, 0], { base: paint(rows) });
}

/** The badge: light marks on the darkest neutral, so it stays apart from the art under it. */
const BADGE_BACK = 0;
const BADGE_INK = 3;
/** Rank 75 has gold ones. */
const BADGE_GOLD = 47;

/** Corner badges that tell two techniques of one family apart: bars, dots, a plus. */
const BADGES: readonly (readonly [number, number][])[] = [
  [
    [8, 8],
    [8, 9],
    [8, 10],
    [10, 8],
    [10, 9],
    [10, 10],
  ],
  [
    [8, 8],
    [10, 8],
    [9, 9],
    [8, 10],
    [10, 10],
  ],
  [
    [9, 8],
    [8, 9],
    [9, 9],
    [10, 9],
    [9, 10],
  ],
  // The third band, rank 30 (POW-M8-09 part B): a ring.
  [
    [8, 8],
    [9, 8],
    [10, 8],
    [8, 9],
    [10, 9],
    [8, 10],
    [9, 10],
    [10, 10],
  ],
  // Rank 75 (POW-M9-10B): a gold square, full.
  [
    [8, 8],
    [9, 8],
    [10, 8],
    [8, 9],
    [9, 9],
    [10, 9],
    [8, 10],
    [9, 10],
    [10, 10],
  ],
];

/**
 * A technique that would otherwise share its icon with another (the second of a family, or one
 * that reuses a status picture). It is the same art with a small badge on a dark corner, so the
 * button changes when the player swaps one for the other (G4 playtest).
 */
function variant(id: string, baseId: string, badge: 0 | 1 | 2 | 3 | 4): SpriteDef {
  const base = DRAWN.get(baseId);
  if (!base) throw new Error(`no icon ${baseId} to vary`);
  const im = paint(base);
  im.rect(7, 7, 11, 11, BADGE_BACK);
  for (const [x, y] of BADGES[badge] as readonly [number, number][])
    im.set(x, y, badge === 4 ? BADGE_GOLD : BADGE_INK);
  return toSprite(id, 'ui', [0, 0], { base: im });
}

/** Attack: a sword on the diagonal. */
const attack = icon('ui.icon_attack', [
  '........wM',
  '.......wMm',
  '......wMm.',
  '.....wMm..',
  '....wMm...',
  '.I.wMm....',
  '.JImm.....',
  '..HJI.....',
  '.dc.HI....',
  'dc........',
]);

/** Lunge: a sword thrust forward with speed lines behind it. */
const lunge = icon('ui.icon_lunge', [
  '..........',
  'nnnn......',
  '.....J....',
  '.....I....',
  '.ddc.Iwwww',
  '.bbb.HMMM.',
  '.....I....',
  '.....H....',
  'nnnn......',
  '..........',
]);

/** Orb, a staff's signature: a round light with sparks thrown off it. */
const orb = icon('ui.icon_orb', [
  'X...xx...X',
  '.x.xXXx.x.',
  '..xXwwXx..',
  '.xXwwwXXx.',
  'xXwwwXXxxU',
  'xXXwXXxxxU',
  '.xXXXxxxU.',
  '..UxxxxU..',
  '.x.UUUU.x.',
  'X........X',
]);

/** Quickfire, a wand's signature: a stream of bolts down one line. */
const quickfire = icon('ui.icon_quickfire', [
  '.......xX.',
  '......xXwX',
  '.....U.xX.',
  '....xX....',
  '...xXwX...',
  '..U.xX....',
  '.xX.......',
  'xXwX......',
  '.xX.......',
  'U.........',
]);

/** Siphon, a spell rod's signature: a ring drawn in to a blue heart. */
const siphon = icon('ui.icon_siphon', [
  '..xXXXXx..',
  '.X......X.',
  'x..x..x..x',
  'X...ss...X',
  'X..stws..X',
  'X..ssts..X',
  'X...ss...X',
  'x..x..x..x',
  '.X......X.',
  '..xXXXXx..',
]);

/** Ember bolt: a fireball with a tail. */
const ember = icon('ui.icon_ember', [
  '.....FFFF.',
  '....FyyyFF',
  '...FyywwyF',
  '...FywwwyF',
  '..fFyywyyF',
  '.fFFFyyyFf',
  '..f.fFFFf.',
  '.fF..fff..',
  'ff..f.....',
  'f..f......',
]);

/** Dodge: two chevrons showing a quick step. */
const dodge = icon('ui.icon_dodge', [
  '..........',
  'wM...wM...',
  '.wMm..wMm.',
  '..wMm..wMm',
  '...wMm..wM',
  '...wMm..wM',
  '..wMm..wMm',
  '.wMm..wMm.',
  'mm...mm...',
  '..........',
]);

/** Guard: a heater shield with a boss, the thing the button raises. */
const guard = icon('ui.icon_guard', [
  'wwwwwwwwwM',
  'wMMMMMMMmn',
  'wMMfFFFmmn',
  'wMMFyyFmmn',
  'wMMFyFfmmn',
  'wMMfFffmmn',
  'wMMMmmmmmn',
  '.wMMmmmmn.',
  '..wMmmmn..',
  '...wmmn...',
]);

/** Context: an exclamation mark, something here can be used. */
const context = icon('ui.icon_context', [
  '...yyyF...',
  '...ywyFf..',
  '...ywyFf..',
  '...ywyFf..',
  '...yyFFf..',
  '....yFf...',
  '....yFf...',
  '..........',
  '....yyF...',
  '....yFf...',
]);

/** Menu: three bars. */
const menu = icon('ui.icon_menu', [
  '..........',
  'wwwwwwwwww',
  'mmmmmmmmmm',
  '..........',
  'wwwwwwwwww',
  'mmmmmmmmmm',
  '..........',
  'wwwwwwwwww',
  'mmmmmmmmmm',
  '..........',
]);

/** Bag: a satchel with a flap and a buckle. */
const bag = icon('ui.icon_bag', [
  '...bccb...',
  '..b....b..',
  '.ddddddcc.',
  'ddccccccbb',
  'dcccccccbb',
  'dccccccbbb',
  '.bbbJIbbb.',
  'dccbHHbbbo',
  'dccccbbbbo',
  '.bbbbbbbo.',
]);

/** Winded: out of breath, a puff and the streaks behind it. */
const winded = icon('ui.status_winded', [
  '..........',
  '..........',
  '..www.....',
  '.wwwwM.mmm',
  'wwwwwMM...',
  'wwwwwMM.mm',
  '.wwwMM....',
  '..MMM..mmm',
  '..........',
  '..........',
]);

/** Burning: a flame, a point on top and a bright core. */
const burning = icon('ui.status_burning', [
  '....F.....',
  '....FF....',
  '...fFF..f.',
  '..fFFFf.F.',
  '.fFFyFFFF.',
  '.fFyyyFFF.',
  'fFFywyFFFf',
  'fFyywwyFFf',
  '.fFywwyFf.',
  '..ffFFff..',
]);

/** Wet: a drop, a point on top over a round belly. */
const wet = icon('ui.status_wet', [
  '....t.....',
  '....ts....',
  '...tss....',
  '...tssr...',
  '..ttsssr..',
  '.twtsssrr.',
  '.twssssrr.',
  '.ttsssrrq.',
  '..sssrrq..',
  '...rrqq...',
]);

/** Chilled: a six armed snowflake. */
const chilled = icon('ui.status_chilled', [
  '....tt....',
  '.t..tt..t.',
  '..t.ww.t..',
  '...twwt...',
  'ttwwttwwtt',
  'sswwttwwss',
  '...twwt...',
  '..t.ww.t..',
  '.s..tt..s.',
  '....ss....',
]);

/** Staggered: a lightning crack. */
const staggered = icon('ui.status_staggered', [
  '.....JJJJ.',
  '....JJJI..',
  '...JJJI...',
  '..JJJIII..',
  '.JJJJJJI..',
  '....JJI...',
  '...JJI....',
  '..JJI.....',
  '..JI......',
  '.JI.......',
]);

/** Poisoned: three bubbles of different sizes rising. */
const poisoned = icon('ui.status_poisoned', [
  '........jj',
  '........ih',
  '....jj....',
  '...jwih...',
  '...jiih.jh',
  '.jj.hh..hh',
  'jwjii.....',
  'jjiiih....',
  'iiiihh....',
  '.ihhh.....',
]);

/** Bleeding (POW-M8-09 part B): a large falling drop between two small. */
const bleeding = icon('ui.status_bleeding', [
  '...f......',
  '...ff.....',
  '..fFff....',
  '..fFff..f.',
  '.fyFffe.ff',
  '.fFFffe.Fe',
  '.fFfffe.e.',
  '..fffe....',
  '...ee.....',
  '..........',
]);

/** Hexed: an eye with a slit pupil. */
const hexed = icon('ui.status_hexed', [
  '..........',
  '...XXXX...',
  '.XXwwwwxx.',
  'XwwxUUxwwx',
  'XwwUuuUwwU',
  'XwwUuuUwwU',
  'xwwxUUxwwU',
  '.xxwwwwUU.',
  '...UUUU...',
  '..........',
]);

/** Rooted: a trunk that splits into roots gripping the ground. */
const rooted = icon('ui.status_rooted', [
  '....dc....',
  '....dc....',
  '....dcb...',
  '...ddcb...',
  '..dccbbb..',
  '.dc.cb.bb.',
  'dc.dcb..bb',
  'c..cb.b..b',
  '..cb...b..',
  '..b....b..',
]);

/** Dazed: stars circling an empty middle. */
const dazed = icon('ui.status_dazed', [
  '....J.....',
  '....J....J',
  '...JwJ....',
  'JJJwwwJJI.',
  '.JwwwwJI..',
  '..JwwwI...',
  '..JwIwI...',
  '.JII.III..',
  '.II...II.J',
  'J.........',
]);

/** Warded: a shield with a cross. */
const warded = icon('ui.status_warded', [
  'wwwwwwwwwM',
  'wmmmwwmmmn',
  'wmmmwwmmmn',
  'wmwwwwwwmn',
  'wmwwwwwwmn',
  'wmmmwwmmmn',
  'wmmmwwmmmn',
  '.mmmwwmmn.',
  '..mmwwmn..',
  '...mmnn...',
]);

/** Elixir at work: a leaning vial with a bubble over it. */
const elixirStatus = icon('ui.status_elixir', [
  '.....ww.J.',
  '......wJJJ',
  '....ww.wJ.',
  '....wmmw..',
  '...wmmw...',
  '...wJIw...',
  '..wJIIw...',
  '.wJIIIHw..',
  '.wIIIHHw..',
  '..wwwww...',
]);

/** Blinded: an eye with a bar of sand across it. */
const blinded = icon('ui.status_blinded', [
  '..........',
  '..wwwwww..',
  '.wM....Mw.',
  'wM..mm..Mw',
  'JJJJJJJJJJ',
  'IJIJJIJJIJ',
  'wM..mm..Mw',
  '.wM....Mw.',
  '..wwwwww..',
  '..........',
]);

/** Hushed: a speech bubble with a line through it. */
const hushed = icon('ui.status_hushed', [
  '.wwwwwww.H',
  'wmmmmmmMH.',
  'wm....mHw.',
  'wm...mH.w.',
  'wm..mHm.w.',
  'wm.mH.m.w.',
  'wmmHmmmMw.',
  '.wHwwwww..',
  '.Hww......',
  'H.w.......',
]);

/** Rank 75: a star over a level line. */
const mastery = icon('ui.icon_mastery', [
  '....JJ....',
  '....JJ....',
  '...JwwJ...',
  'JJJJwwJJJJ',
  '.JwwwwwwI.',
  '..JwwwwI..',
  '..JwwwwI..',
  '.JwII.IwI.',
  '.JI....II.',
  '..........',
]);

/** Rested: a crescent moon. */
const rested = icon('ui.status_rested', [
  '...JJJ....',
  '..JJI.....',
  '.JJI......',
  'JJJI......',
  'JJJI......',
  'JJJII.....',
  'JJJJII...J',
  '.JJJIIIII.',
  '..JIIIIH..',
  '...HHHH...',
]);

/** Shaken: a plate cracked through, so it reads as a shape and not a color. */
const shaken = icon('ui.status_shaken', [
  '...wwkM...',
  '.wwMMkmmm.',
  '.wMMkmmmm.',
  'wMMkmmmmmn',
  'wMMMkkmmmn',
  'wMMmmmkmmn',
  'MMmmmkmmmn',
  '.MmmmkmmN.',
  '.mmmmmknN.',
  '...nnkn...',
]);

/** Buy: a coin purse, a round pouch cinched at the neck with a coin on it. */
const buy = icon('ui.icon_buy', [
  '..dd..dd..',
  '...dccb...',
  '..JIIIIH..',
  '...dccb...',
  '..dccccbb.',
  '.dcJJIccbb',
  '.dcJwIHcbb',
  '.dcIIIHcbo',
  '.dccHHccbo',
  '..bbbbbbo.',
]);

/** Haggle: two arrows passing each other, an offer and a counter. */
const haggle = icon('ui.icon_haggle', [
  '......J...',
  '......JJ..',
  'JJJJJJJJJ.',
  'IIIIIIIIII',
  '......II..',
  '...w..I...',
  '..ww......',
  'wwwwwwwwww',
  '.MMMMMMMMM',
  '..MM......',
]);

/** Slam: a hammer head coming down on the ground. */
const slam = icon('ui.icon_slam', [
  '.wwwwwwwM.',
  '.wMMMMMmn.',
  '.MMMMMmmn.',
  '.mmmmmnnn.',
  '...ddcb...',
  '...ddcb...',
  '...ddcb...',
  'w..ddcb..w',
  '.w......w.',
  'wwwMMMMwww',
]);

/** Whirl: a circle of motion, a ring broken at one side with an arrow head. */
const whirl = icon('ui.icon_whirl', [
  '...wwww...',
  '..wMMMMw..',
  '.wM....Mw.',
  'wM......wM',
  'wM....MwwM',
  'wM.....MM.',
  'wM........',
  '.wM....wM.',
  '..wMMMMM..',
  '...wwww...',
]);

/** Arrow: a shaft with a head and fletching, pointing up and right. */
const arrow = icon('ui.icon_arrow', [
  '.....wwwwM',
  '......wMMm',
  '......dMMm',
  '.....dcwMm',
  '....dc..mm',
  '...dc.....',
  'M.dc......',
  'wMc.......',
  'wwMM......',
  '.wwMM.....',
]);

/** Palm: an open hand with four fingers and a thumb. */
const palm = icon('ui.icon_palm', [
  '...d.d....',
  '.d.d.d.d..',
  '.d.d.d.d..',
  '.d.d.d.d..',
  '.d.d.d.d.d',
  '.ddddddd.d',
  '.dddddddcd',
  '.dddddddc.',
  '..dddddcc.',
  '...ccccc..',
]);

/** Gust: three curling streaks of wind. */
const gust = icon('ui.icon_gust', [
  '.....ww...',
  '.......w..',
  '.......wM.',
  'wwwwwwwM..',
  '..........',
  'MMMMMMMMw.',
  '.........w',
  'wwwwww..ww',
  '......w...',
  '.....ww...',
]);

/** Splash: a wave curling over, with spray. */
const splash = icon('ui.icon_splash', [
  '....www..t',
  '..wwttsw..',
  '.wttss.sw.',
  '.tss....t.',
  'ttss......',
  'tsssr...w.',
  'tssssr.wtw',
  'sssssssssr',
  'rsssrrsssr',
  'rrrrrrrrrr',
]);

/** Stone: a jagged boulder. */
const stone = icon('ui.icon_stone', [
  '...zzz....',
  '..zzZZZ...',
  '.zwzZZZT..',
  '.zzZZZTTT.',
  'zZZZZTZTTT',
  'zZZTZZTTTS',
  'zZZZTZTTTS',
  'ZZZZZTTTSS',
  '.ZZTTTTSS.',
  '..TTTSSS..',
]);

/** Heart: Mending. */
const heart = icon('ui.icon_heart', [
  '..........',
  '.FFF.FFFf.',
  'FyyFFFFFff',
  'FywFFFFFff',
  'FyFFFFFFff',
  'FFFFFFFfff',
  '.FFFFFFff.',
  '..FFFFff..',
  '...FFff...',
  '....ff....',
]);

/** Hide: a hooded figure, a dark shape with two small eyes. */
const hide = icon('ui.icon_hide', [
  '...mmmn...',
  '..mmnnnn..',
  '.mmnnnnnN.',
  '.mnSSSSnN.',
  '.mSwSSwSN.',
  '.mSSSSSSN.',
  '..nSSSSN..',
  '.mmnSSnNN.',
  'mmmnnnnnNN',
  'mmnnnnnNNN',
]);

/** Note: a pair of beamed eighth notes. */
const note = icon('ui.icon_note', [
  '...wwwwwww',
  '...wMMMMMw',
  '...w.....w',
  '...w.....w',
  '...w.....w',
  '...w.....w',
  '.www...www',
  'wwwM..wwwM',
  'wwMM..wwMM',
  '.MM....MM.',
]);

/** Icons for the techniques that share art with a sibling. */
const VARIANTS: readonly SpriteDef[] = [
  variant('ui.icon_crosscut', 'ui.icon_attack', 0),
  variant('ui.icon_ambush', 'ui.icon_attack', 2),
  variant('ui.icon_thrust', 'ui.icon_lunge', 1),
  variant('ui.icon_sweep', 'ui.icon_whirl', 1),
  variant('ui.icon_scatter', 'ui.icon_arrow', 1),
  variant('ui.icon_flurry', 'ui.icon_palm', 1),
  variant('ui.icon_bash', 'ui.icon_guard', 1),
  variant('ui.icon_bulwark', 'ui.status_warded', 1),
  variant('ui.icon_ward', 'ui.status_warded', 2),
  variant('ui.icon_shadowstep', 'ui.icon_dodge', 1),
  variant('ui.icon_flame_ring', 'ui.icon_ember', 1),
  variant('ui.icon_undertow', 'ui.icon_splash', 1),
  variant('ui.icon_tailwind', 'ui.icon_gust', 1),
  variant('ui.icon_earth_wall', 'ui.icon_stone', 1),
  variant('ui.icon_drain', 'ui.status_hexed', 1),
  variant('ui.icon_lullaby', 'ui.icon_note', 1),
  // The third band, rank 30 (POW-M8-09 part B): the family's art with a ring badge.
  variant('ui.icon_rend', 'ui.icon_attack', 3),
  variant('ui.icon_quake', 'ui.icon_slam', 3),
  variant('ui.icon_vault', 'ui.icon_lunge', 3),
  variant('ui.icon_pinning', 'ui.icon_arrow', 3),
  variant('ui.icon_counter_grip', 'ui.icon_palm', 3),
  variant('ui.icon_reflect', 'ui.icon_guard', 3),
  variant('ui.icon_riposte', 'ui.icon_dodge', 3),
  variant('ui.icon_fire_field', 'ui.icon_ember', 3),
  variant('ui.icon_bubble', 'ui.icon_splash', 3),
  variant('ui.icon_cyclone', 'ui.icon_gust', 3),
  variant('ui.icon_stoneskin', 'ui.icon_stone', 3),
  variant('ui.icon_cleanse', 'ui.icon_heart', 3),
  variant('ui.icon_echo', 'ui.status_hexed', 3),
  variant('ui.icon_pickpocket', 'ui.icon_hide', 3),
  variant('ui.icon_rally', 'ui.icon_note', 3),
  // Rank 75 (POW-M9-10B): the family's art with a gold badge.
  variant('ui.icon_thousand_cuts', 'ui.icon_attack', 4),
  variant('ui.icon_fault_line', 'ui.icon_slam', 4),
  variant('ui.icon_hold_the_line', 'ui.icon_lunge', 4),
  variant('ui.icon_arrowfall', 'ui.icon_arrow', 4),
  variant('ui.icon_open_hand', 'ui.icon_palm', 4),
  variant('ui.icon_gatehouse', 'ui.icon_guard', 4),
  variant('ui.icon_afterimage', 'ui.icon_dodge', 4),
  variant('ui.icon_falling_star', 'ui.icon_ember', 4),
  variant('ui.icon_spring_tide', 'ui.icon_splash', 4),
  variant('ui.icon_skystep', 'ui.icon_gust', 4),
  variant('ui.icon_standing_stones', 'ui.icon_stone', 4),
  variant('ui.icon_second_breath', 'ui.icon_heart', 4),
  variant('ui.icon_borrowed_shadow', 'ui.status_hexed', 4),
  variant('ui.icon_vanish', 'ui.icon_hide', 4),
  variant('ui.icon_whole_room', 'ui.icon_note', 4),
];

export const UI_ICONS: readonly SpriteDef[] = [
  attack,
  lunge,
  ember,
  orb,
  quickfire,
  siphon,
  dodge,
  guard,
  context,
  menu,
  bag,
  winded,
  burning,
  wet,
  chilled,
  staggered,
  poisoned,
  bleeding,
  hexed,
  rooted,
  dazed,
  warded,
  elixirStatus,
  blinded,
  hushed,
  mastery,
  rested,
  shaken,
  buy,
  haggle,
  slam,
  whirl,
  arrow,
  palm,
  gust,
  splash,
  stone,
  heart,
  hide,
  note,
  ...VARIANTS,
];

/** Icon sprite id for each on-screen button. Technique buttons take their icon from the technique. */
export const BUTTON_ICONS: Readonly<Record<string, string>> = {
  attack: 'ui.icon_attack',
  dodge: 'ui.icon_dodge',
  guard: 'ui.icon_guard',
  context: 'ui.icon_context',
  menu: 'ui.icon_menu',
  bag: 'ui.icon_bag',
  swap: 'ui.icon_haggle',
};
