/**
 * The pictures of the crafting steps (POW-M9-12), drawn from data like every other. One letter a
 * pixel, looked up in `INKS`; a dot is clear.
 */
const art = (s: string): readonly string[] => s.trim().split(/\s+/);

/** Palette indices by letter. */
export const INKS: Readonly<Record<string, number>> = {
  k: 0,
  g: 1,
  l: 2,
  w: 3,
  d: 4,
  b: 5,
  t: 6,
  s: 7,
  n: 28,
  m: 29,
  i: 30,
  h: 31,
  r: 21,
  o: 22,
  y: 23,
};

export const CRAFT_ART = {
  hammer: art(`
    .....bb.....
    .....tb.....
    .....tb.....
    .....tb.....
    .....tb.....
    .nnnnnnnnnn.
    nhhiiiiiimmn
    nhiiiiiimmmn
    niiiiiimmmmn
    nmmmmmmmmmmn
    .nnnnnnnnnn.`),
  anvil: art(`
    nnnnnnnnnnnnnnnnnnnnnnnnnnnn
    .nimmmmmmmmmmmmmmmmmmmmmmmn.
    ..nnnmmmmmmmmmmmmmmmmmnnn...
    ......nnmmmmmmmmmmmmnn......
    .......nmmmmmmmmmmmmn.......
    ......nmmmmmmmmmmmmmmn......
    ....nnnnnnnnnnnnnnnnnnnn....`),
  saw: art(`
    ............................kkkk
    kkkkkkkkkkkkkkkkkkkkkkkkkkkktbbk
    khhhhhhhhhhhhhhhhhhhhhhhhiikt.bk
    kiiiiiiiiiiiiiiiiiiiiiiiiimktbbk
    k.k.k.k.k.k.k.k.k.k.k.k.k.k.kkk.`),
  pot: art(`
    kkkkkkkkkkkkkkkkkkkkkk
    kiiiiiiiiiiiiiiiiiimmk
    .kmmmmmmmmmmmmmmmmmnk.
    .kmimmmmmmmmmmmmmmnnk.
    .kmimmmmmmmmmmmmmmnnk.
    .kmmmmmmmmmmmmmmmnnnk.
    ..kmmmmmmmmmmmmmnnnk..
    ...kknnnnnnnnnnnnkk...
    .....kkkkkkkkkkkk.....`),
  flask: art(`
    .....kkkkk.....
    .....kh.ik.....
    ......k.k......
    ......k.k......
    .....kh..k.....
    ....kh....k....
    ...kh......k...
    ..kh........k..
    .kh..........k.
    .kh..........k.
    .k...........k.
    ..kkkkkkkkkkk..`),
  bellows: art(`
    ...........kkk....
    ......kkkkktbk....
    ..kkkktttttbbkkk..
    kkttttbbbbbbbknnkk
    kbkkkkkkkkkkkknnkk
    kbbbbbbbbbbbbkkk..
    ..kkkkkbbbbbbk....
    .......kkkkkk.....`),
  needle: art(`
    ......kk
    .....khk
    ....khk.
    ...khk..
    ..khk...
    .khk....
    khk.....
    kk......`),
  /** Bread in the oven: `#` is the crust, which the scene colours by how far it has baked. */
  loaf: art(`
    ......kkkkkkkkkkkk......
    ...kkk############kkk...
    ..k######k####k######k..
    .k######k####k####k###k.
    .k#####k####k####k####k.
    k######################k
    k######################k
    .kkkkkkkkkkkkkkkkkkkkkk.`),
} as const;

/** The parts of the tinker bench, 11 x 11, told apart by shape alone. */
export const PART_ART: readonly (readonly string[])[] = [
  art(`
    ........... .#########. .#########. .#########. .#########. .#########.
    .#########. .#########. .#########. .#########. ...........`),
  art(`
    ....###.... ..#######.. .#########. .#########. ########### ###########
    ########### .#########. .#########. ..#######.. ....###....`),
  art(`
    ...#####... ...#####... ...#####... ########### ########### ###########
    ########### ########### ...#####... ...#####... ...#####...`),
  art(`
    .....#..... ....###.... ....###.... ...#####... ...#####... ..#######..
    ..#######.. .#########. .#########. ########### ###########`),
];
