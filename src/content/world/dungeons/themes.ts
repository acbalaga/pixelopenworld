/**
 * What each dungeon is made of (POW-M8-12). A theme names a floor, a wall and their tones, the
 * props its puzzles wear, and the light in its rooms. The sprite generators draw a tile set from it
 * and the dungeon builder lays the rooms with that set, so no two dungeons share a wall.
 */
import type { Tones4 } from '../../sprites/gen/img';

/** How a floor is laid. */
export type FloorStyle =
  | 'earth'
  | 'moss'
  | 'leaf'
  | 'sand'
  | 'crust'
  | 'flag'
  | 'slab'
  | 'cobble'
  | 'boards'
  | 'rings'
  | 'mosaic'
  | 'comb'
  | 'brick'
  | 'grate'
  | 'puddle'
  | 'bone'
  | 'web'
  | 'steps'
  /** Trodden coal dust with iron tram plates laid down it (Number Nine). */
  | 'tramway'
  /** Riveted iron plate over ballast (the Switchyard). */
  | 'ballast'
  /** Fire brick in a running bond, worn hollow, splashed with slag (the Forge of Ash). */
  | 'firebrick'
  /** Dressed granite slabs with an iron drain grate between them (the Highgate). */
  | 'granite'
  /** Snow trodden hard, with old prints in it (Frostspine). */
  | 'packed'
  /** Clear blue ice over rock, frosted at the seams (Frostspine). */
  | 'rime'
  /** Flagstones with sand blown into their joints and over their corners (the Glass Desert). */
  | 'sanded'
  /** Panes of dark glass in a thin frame, with the light sliding across them (the Mirror Stair). */
  | 'panes'
  /** A plain gray floor with a line at every tile's edge, as nobody would build it (POW-M10-07). */
  | 'grid'
  /** Short carpet, in squares, worn between two desks (POW-M10-07). */
  | 'carpet';

/** What a wall is made of. */
export type WallStyle =
  | 'rock'
  | 'roots'
  | 'burrow'
  | 'brick'
  | 'ashlar'
  | 'planks'
  | 'hull'
  | 'bark'
  | 'thorn'
  | 'webbed'
  | 'coral'
  | 'basalt'
  | 'scales'
  | 'comb'
  | 'megalith'
  | 'fungus'
  | 'crystal'
  | 'kelp'
  | 'panel'
  | 'copper'
  | 'plaster'
  /** Dark shale held up by timber sets, a post either side and a cap across (Number Nine). */
  | 'timber'
  /** Brick arches on iron ribs (the Switchyard). */
  | 'arches'
  /** Black slag in rough courses with an iron band, the run glowing in its cracks (the Forge of Ash). */
  | 'slag'
  /** Dressed granite courses with an iron gear wheel set in some (the Highgate). */
  | 'gearwork'
  /** Glacier: ice in slanting bands, with air caught in it (the Blue Stair). */
  | 'glacier'
  /** A house wall under the snow: boards above, a drift heaped against them (Undersnow). */
  | 'buried'
  /** Round logs, chinked with moss, their ends showing (Highhearth's sheds). */
  | 'logs'
  /** Iron ribs with a round lens set between them (the Burning Glass). */
  | 'lenswork'
  /** Tall mirrors side by side in narrow frames (the Mirror Stair). */
  | 'mirrors'
  /** Red rock laid down in bands by an old wind (the Glass Desert's canyons). */
  | 'strata'
  /** Flat gray, and a line round it (POW-M10-07). */
  | 'blank'
  /** A painted wall with a rail along it, and a socket (POW-M10-07). */
  | 'drywall';

/** The looks of a dungeon's working parts. Each names a sprite `prop.dg_<part>_<look>`. */
export interface ThemeKit {
  gate:
    | 'iron'
    | 'root'
    | 'sluice'
    | 'thorn'
    | 'web'
    | 'plank'
    | 'slab'
    | 'bone'
    | 'copper'
    | 'net'
    | 'wax'
    | 'scale';
  plate: 'stone' | 'wood' | 'iron' | 'shell' | 'root' | 'gold';
  block:
    | 'stump'
    | 'crate'
    | 'stone'
    | 'ice'
    | 'barrel'
    | 'millstone'
    | 'log'
    | 'coffin'
    | 'cargo'
    | 'salt'
    | 'pot'
    | 'wax'
    | 'sack'
    | 'idol'
    | 'cart';
  /** The lever a switch wears. */
  lever: 'wheel' | 'arm' | 'chain' | 'knot';
}

export interface DungeonTheme {
  id: string;
  floor: FloorStyle;
  floorTones: Tones4;
  /** A second material in the floor: moss in the joints, rust, bone, petals. */
  accent: Tones4;
  wall: WallStyle;
  wallTones: Tones4;
  /** What grows, hangs or shines on the wall. */
  trim: Tones4;
  kit: ThemeKit;
  /** Loose things on the floor and against the walls, by object tile id, laid by a seeded scatter. */
  litter: readonly string[];
  /** The room light: a palette index laid over the room by `multiply`, and how strongly. */
  mood: { color: number; alpha: number };
}

const STONE: Tones4 = [16, 17, 18, 19];
const WOOD: Tones4 = [4, 5, 6, 7];
const LEAF: Tones4 = [8, 9, 10, 11];
const WATER: Tones4 = [12, 13, 14, 15];
const FIRE: Tones4 = [20, 21, 22, 23];
const VIOLET: Tones4 = [24, 25, 26, 27];
const METAL: Tones4 = [28, 29, 30, 31];
const ROSE: Tones4 = [40, 41, 42, 43];
const OCHRE: Tones4 = [44, 45, 46, 47];
const BONE: Tones4 = [1, 2, 19, 3];
const PEAT: Tones4 = [0, 32, 33, 34];
const FEN: Tones4 = [0, 8, 28, 29];
const DUSK: Tones4 = [0, 16, 24, 25];
const TEAL: Tones4 = [0, 8, 29, 30];

const kit = (
  gate: ThemeKit['gate'],
  plate: ThemeKit['plate'],
  block: ThemeKit['block'],
  lever: ThemeKit['lever'],
): ThemeKit => ({ gate, plate, block, lever });

type Row = readonly [
  id: string,
  floor: FloorStyle,
  floorTones: Tones4,
  accent: Tones4,
  wall: WallStyle,
  wallTones: Tones4,
  trim: Tones4,
  kit: ThemeKit,
  litter: readonly string[],
  mood: number,
  alpha: number,
];

const ROWS: readonly Row[] = [
  // Dawnmeadow's four.
  [
    'rootway',
    'earth',
    PEAT,
    LEAF,
    'roots',
    WOOD,
    LEAF,
    kit('root', 'root', 'stump', 'knot'),
    ['glowcap', 'rootlet', 'pebble'],
    6,
    0.18,
  ],
  [
    'undermill',
    'boards',
    [32, 33, 5, 6],
    METAL,
    'brick',
    [32, 20, 5, 37],
    LEAF,
    kit('sluice', 'iron', 'millstone', 'wheel'),
    ['grain', 'sack', 'puddle'],
    14,
    0.2,
  ],
  [
    'deeps',
    'slab',
    [28, 16, 17, 18],
    OCHRE,
    'ashlar',
    [16, 17, 18, 19],
    OCHRE,
    kit('iron', 'iron', 'cart', 'arm'),
    ['ore', 'rubble', 'chain'],
    18,
    0.2,
  ],
  [
    'thornwall',
    'cobble',
    [8, 16, 17, 18],
    LEAF,
    'thorn',
    LEAF,
    ROSE,
    kit('thorn', 'stone', 'log', 'chain'),
    ['petal', 'rubble', 'weed'],
    11,
    0.16,
  ],
  // Whisperwood's four.
  [
    'wending',
    'moss',
    FEN,
    WATER,
    'rock',
    [28, 29, 30, 31],
    TEAL,
    kit('slab', 'stone', 'stone', 'chain'),
    ['fern', 'mistcap', 'pebble'],
    15,
    0.3,
  ],
  [
    'spinners',
    'web',
    DUSK,
    BONE,
    'webbed',
    [0, 24, 25, 26],
    BONE,
    kit('web', 'stone', 'sack', 'knot'),
    ['cocoon', 'silk', 'bones'],
    26,
    0.26,
  ],
  [
    'hollowoak',
    'rings',
    [4, 34, 35, 7],
    OCHRE,
    'bark',
    [32, 5, 6, 35],
    OCHRE,
    kit('plank', 'wood', 'log', 'arm'),
    ['leafpile', 'acorn', 'shaving'],
    47,
    0.14,
  ],
  [
    'greywater',
    'cobble',
    [16, 17, 18, 19],
    WATER,
    'ashlar',
    [28, 17, 29, 30],
    LEAF,
    kit('iron', 'stone', 'stone', 'chain'),
    ['reed', 'puddle', 'rubble'],
    14,
    0.32,
  ],
  // Saltreach's four.
  [
    'tidewell',
    'sand',
    [33, 44, 34, 35],
    WATER,
    'coral',
    [36, 37, 38, 39],
    ROSE,
    kit('sluice', 'shell', 'salt', 'wheel'),
    ['shell', 'starfish', 'kelp'],
    15,
    0.24,
  ],
  [
    'merrow',
    'boards',
    [28, 1, 2, 19],
    METAL,
    'hull',
    [32, 33, 34, 6],
    METAL,
    kit('net', 'wood', 'cargo', 'wheel'),
    ['rope', 'barnacle', 'coin'],
    29,
    0.26,
  ],
  [
    'stacks',
    'slab',
    [17, 18, 2, 19],
    BONE,
    'basalt',
    [16, 28, 29, 18],
    BONE,
    kit('plank', 'stone', 'stone', 'arm'),
    ['feather', 'nest', 'pebble'],
    31,
    0.12,
  ],
  [
    'wyrmstair',
    'steps',
    [12, 28, 29, 30],
    OCHRE,
    'scales',
    [8, 29, 14, 46],
    OCHRE,
    kit('scale', 'gold', 'idol', 'chain'),
    ['coin', 'shell', 'puddle'],
    14,
    0.24,
  ],
  // Dawnmeadow's small ones.
  [
    'm1',
    'flag',
    [32, 33, 34, 35],
    WOOD,
    'brick',
    [4, 33, 34, 7],
    BONE,
    kit('plank', 'wood', 'barrel', 'arm'),
    ['straw', 'bottle', 'sack'],
    22,
    0.18,
  ],
  [
    'm2',
    'earth',
    [0, 4, 5, 6],
    BONE,
    'burrow',
    [32, 33, 5, 6],
    WOOD,
    kit('root', 'root', 'log', 'knot'),
    ['bones', 'rootlet', 'straw'],
    35,
    0.2,
  ],
  [
    'm3',
    'boards',
    [4, 5, 6, 7],
    STONE,
    'ashlar',
    [16, 17, 18, 19],
    FIRE,
    kit('iron', 'iron', 'crate', 'chain'),
    ['bolt', 'straw', 'rubble'],
    7,
    0.12,
  ],
  [
    'm4',
    'sand',
    [44, 34, 35, 7],
    WATER,
    'rock',
    [16, 17, 18, 2],
    TEAL,
    kit('net', 'shell', 'crate', 'wheel'),
    ['kelp', 'shell', 'rope'],
    14,
    0.22,
  ],
  [
    'm5',
    'mosaic',
    [16, 28, 17, 30],
    VIOLET,
    'ashlar',
    [0, 16, 25, 18],
    VIOLET,
    kit('bone', 'stone', 'coffin', 'chain'),
    ['candle', 'bones', 'petal'],
    25,
    0.28,
  ],
  [
    'm6',
    'leaf',
    [32, 33, 5, 22],
    FIRE,
    'roots',
    [32, 5, 6, 22],
    FIRE,
    kit('root', 'root', 'stump', 'knot'),
    ['leafpile', 'feather', 'acorn'],
    22,
    0.16,
  ],
  [
    'm7',
    'crust',
    [17, 2, 19, 3],
    WATER,
    'rock',
    [1, 17, 2, 19],
    LEAF,
    kit('slab', 'stone', 'stone', 'arm'),
    ['pebble', 'fern', 'puddle'],
    31,
    0.14,
  ],
  [
    'm8',
    'brick',
    [20, 33, 5, 21],
    FIRE,
    'brick',
    [0, 20, 21, 22],
    FIRE,
    kit('iron', 'iron', 'pot', 'arm'),
    ['ash', 'shard', 'ember'],
    22,
    0.24,
  ],
  [
    'm9',
    'cobble',
    [8, 28, 29, 30],
    LEAF,
    'megalith',
    [8, 17, 29, 18],
    LEAF,
    kit('slab', 'stone', 'stone', 'chain'),
    ['page', 'fern', 'puddle'],
    30,
    0.24,
  ],
  [
    'm10',
    'bone',
    [32, 33, 34, 2],
    BONE,
    'megalith',
    [16, 1, 2, 19],
    OCHRE,
    kit('slab', 'gold', 'coffin', 'chain'),
    ['bones', 'urnlet', 'candle'],
    35,
    0.26,
  ],
  [
    'm11',
    'comb',
    [4, 44, 45, 46],
    OCHRE,
    'comb',
    [44, 45, 46, 47],
    OCHRE,
    kit('wax', 'gold', 'wax', 'knot'),
    ['honey', 'petal', 'wing'],
    46,
    0.12,
  ],
  [
    'm12',
    'mosaic',
    [12, 28, 13, 14],
    OCHRE,
    'plaster',
    [29, 30, 19, 3],
    WATER,
    kit('copper', 'gold', 'crate', 'wheel'),
    ['glass', 'oil', 'page'],
    23,
    0.1,
  ],
  // Whisperwood's small ones.
  [
    'wm1',
    'boards',
    [32, 4, 33, 34],
    LEAF,
    'roots',
    [32, 33, 34, 35],
    LEAF,
    kit('root', 'wood', 'barrel', 'knot'),
    ['acorn', 'bottle', 'straw'],
    47,
    0.14,
  ],
  [
    'wm2',
    'earth',
    [4, 34, 35, 7],
    WOOD,
    'planks',
    [4, 5, 6, 7],
    METAL,
    kit('plank', 'wood', 'log', 'arm'),
    ['shaving', 'nailbox', 'rubble'],
    7,
    0.14,
  ],
  [
    'wm3',
    'boards',
    [1, 32, 1, 2],
    BONE,
    'ashlar',
    [8, 28, 17, 18],
    LEAF,
    kit('plank', 'wood', 'crate', 'chain'),
    ['feather', 'nest', 'pellet'],
    13,
    0.26,
  ],
  [
    'wm4',
    'boards',
    [28, 29, 30, 31],
    WATER,
    'planks',
    [28, 28, 29, 30],
    LEAF,
    kit('sluice', 'wood', 'cargo', 'wheel'),
    ['rope', 'reed', 'puddle'],
    14,
    0.24,
  ],
  [
    'wm5',
    'moss',
    [24, 40, 25, 26],
    ROSE,
    'fungus',
    [40, 41, 42, 43],
    VIOLET,
    kit('root', 'root', 'pot', 'knot'),
    ['sporecap', 'rootlet', 'puddle'],
    26,
    0.22,
  ],
  [
    'wm6',
    'earth',
    [0, 28, 16, 17],
    TEAL,
    'burrow',
    [0, 28, 29, 30],
    OCHRE,
    kit('wax', 'root', 'log', 'knot'),
    ['sap', 'wing', 'rootlet'],
    14,
    0.24,
  ],
  [
    'wm7',
    'leaf',
    [8, 9, 44, 45],
    LEAF,
    'burrow',
    [32, 44, 34, 35],
    LEAF,
    kit('root', 'root', 'stump', 'knot'),
    ['leafpile', 'fern', 'tuft'],
    10,
    0.18,
  ],
  [
    'wm8',
    'steps',
    [16, 17, 18, 19],
    WATER,
    'rock',
    [12, 28, 13, 30],
    WATER,
    kit('net', 'stone', 'crate', 'wheel'),
    ['rope', 'bottle', 'kelp'],
    13,
    0.28,
  ],
  [
    'wm9',
    'rings',
    [32, 33, 34, 35],
    ROSE,
    'bark',
    [0, 32, 33, 34],
    ROSE,
    kit('plank', 'wood', 'pot', 'arm'),
    ['bottle', 'page', 'mistcap'],
    42,
    0.16,
  ],
  [
    'wm10',
    'puddle',
    [0, 8, 28, 29],
    LEAF,
    'megalith',
    [0, 8, 9, 29],
    VIOLET,
    kit('slab', 'stone', 'coffin', 'chain'),
    ['bones', 'reed', 'candle'],
    9,
    0.34,
  ],
  [
    'wm11',
    'bone',
    [28, 16, 17, 18],
    BONE,
    'rock',
    [0, 16, 28, 29],
    BONE,
    kit('bone', 'stone', 'stone', 'chain'),
    ['bones', 'tuft', 'pebble'],
    13,
    0.36,
  ],
  [
    'wm12',
    'rings',
    [44, 44, 34, 35],
    LEAF,
    'bark',
    [8, 44, 45, 46],
    LEAF,
    kit('plank', 'wood', 'crate', 'arm'),
    ['shaving', 'tuft', 'acorn'],
    47,
    0.1,
  ],
  // Saltreach's small ones.
  [
    'sm1',
    'flag',
    [13, 14, 30, 31],
    WATER,
    'plaster',
    [30, 31, 31, 3],
    WATER,
    kit('iron', 'iron', 'ice', 'arm'),
    ['ice', 'fishbone', 'straw'],
    15,
    0.26,
  ],
  [
    'sm2',
    'boards',
    [44, 34, 35, 39],
    WATER,
    'hull',
    [44, 45, 35, 7],
    OCHRE,
    kit('net', 'wood', 'cargo', 'wheel'),
    ['rope', 'sail', 'nailbox'],
    7,
    0.12,
  ],
  [
    'sm3',
    'crust',
    [36, 38, 39, 3],
    ROSE,
    'crystal',
    [41, 42, 43, 3],
    ROSE,
    kit('slab', 'stone', 'salt', 'arm'),
    ['saltlump', 'shard', 'puddle'],
    43,
    0.2,
  ],
  [
    'sm4',
    'sand',
    [32, 33, 44, 34],
    WOOD,
    'planks',
    [32, 33, 34, 35],
    METAL,
    kit('plank', 'wood', 'crate', 'chain'),
    ['bottle', 'rope', 'coin'],
    33,
    0.26,
  ],
  [
    'sm5',
    'boards',
    [36, 37, 38, 39],
    BONE,
    'plaster',
    [2, 19, 3, 3],
    ROSE,
    kit('plank', 'wood', 'crate', 'arm'),
    ['feather', 'nest', 'fishbone'],
    38,
    0.12,
  ],
  [
    'sm6',
    'sand',
    [12, 8, 28, 29],
    LEAF,
    'kelp',
    [8, 9, 29, 10],
    OCHRE,
    kit('net', 'shell', 'stone', 'wheel'),
    ['kelp', 'starfish', 'shell'],
    13,
    0.32,
  ],
  [
    'sm7',
    'mosaic',
    [28, 28, 29, 30],
    ROSE,
    'ashlar',
    [12, 28, 30, 31],
    ROSE,
    kit('scale', 'gold', 'stone', 'chain'),
    ['barnacle', 'candle', 'puddle'],
    13,
    0.26,
  ],
  [
    'sm8',
    'sand',
    [33, 36, 37, 38],
    FIRE,
    'coral',
    [20, 21, 22, 39],
    BONE,
    kit('scale', 'shell', 'salt', 'knot'),
    ['shell', 'fishbone', 'pebble'],
    38,
    0.16,
  ],
  [
    'sm9',
    'mosaic',
    [0, 16, 1, 2],
    OCHRE,
    'panel',
    [0, 4, 5, 6],
    OCHRE,
    kit('iron', 'gold', 'crate', 'wheel'),
    ['page', 'coin', 'ink'],
    47,
    0.14,
  ],
  [
    'sm10',
    'grate',
    [28, 29, 30, 31],
    TEAL,
    'copper',
    [8, 9, 30, 15],
    FIRE,
    kit('copper', 'iron', 'barrel', 'wheel'),
    ['barnacle', 'chain', 'puddle'],
    14,
    0.3,
  ],
  [
    'sm11',
    'crust',
    [16, 13, 17, 14],
    TEAL,
    'coral',
    [12, 13, 14, 15],
    BONE,
    kit('net', 'shell', 'crate', 'arm'),
    ['page', 'shell', 'candle'],
    14,
    0.24,
  ],
  [
    'sm12',
    'cobble',
    [44, 34, 2, 19],
    LEAF,
    'megalith',
    [33, 2, 19, 3],
    OCHRE,
    kit('plank', 'stone', 'stone', 'arm'),
    ['tuft', 'straw', 'pebble'],
    46,
    0.1,
  ],
  // Ironvale (POW-M8-08 part B1). Number Nine: timber and soot, and no light of its own.
  [
    'nine',
    'tramway',
    [0, 1, 16, 17],
    METAL,
    'timber',
    [0, 1, 16, 4],
    FIRE,
    kit('plank', 'wood', 'cart', 'arm'),
    ['ash', 'rubble', 'candle'],
    1,
    0.3,
  ],
  // The Switchyard: iron and brick, lit by its signal lamps.
  [
    'switchyard',
    'ballast',
    [28, 29, 30, 17],
    STONE,
    'arches',
    [32, 33, 34, 35],
    METAL,
    kit('iron', 'iron', 'cart', 'arm'),
    ['bolt', 'chain', 'oil'],
    33,
    0.15,
  ],
  // The Forge of Ash (POW-M8-08 part B2a): brick and slag, lit by its own running metal.
  [
    'forge',
    'firebrick',
    [32, 33, 34, 35],
    FIRE,
    'slag',
    [0, 1, 16, 17],
    FIRE,
    kit('iron', 'iron', 'cart', 'arm'),
    ['ash', 'rubble', 'bolt'],
    21,
    0.22,
  ],
  // The Highgate (POW-M8-08 part B2b): dressed granite and iron gear wheels, lamps in iron cages.
  [
    'highgate',
    'granite',
    [16, 17, 18, 19],
    METAL,
    'gearwork',
    [0, 16, 17, 18],
    METAL,
    kit('iron', 'iron', 'stone', 'arm'),
    ['bolt', 'chain', 'pebble'],
    29,
    0.16,
  ],
  // Ironvale's mini-dungeons (POW-M8-08 part B2c), one look each.
  // im1 the Broken Pick's cellar: ale-stained boards, brick vaults, barrel blocks.
  [
    'im1',
    'boards',
    [4, 5, 32, 33],
    OCHRE,
    'brick',
    [32, 33, 20, 37],
    WOOD,
    kit('plank', 'wood', 'barrel', 'wheel'),
    ['grain', 'bottle', 'puddle'],
    5,
    0.22,
  ],
  // im2 Copperbottom Shaft 2: wet tram plates in timbered shale, copper green in the seams.
  [
    'im2',
    'tramway',
    [0, 1, 28, 29],
    TEAL,
    'timber',
    [0, 1, 16, 4],
    TEAL,
    kit('sluice', 'iron', 'cart', 'wheel'),
    ['ore', 'puddle', 'rope'],
    13,
    0.3,
  ],
  // im3 the Stamp Mill: iron grates over the race, ashlar and iron.
  [
    'im3',
    'grate',
    [16, 28, 29, 30],
    WATER,
    'ashlar',
    [16, 17, 18, 29],
    METAL,
    kit('iron', 'iron', 'crate', 'arm'),
    ['ore', 'bolt', 'chain'],
    29,
    0.16,
  ],
  // im4 Ashhawk Spire: quarried steps in pale stone, feathers and ash.
  [
    'im4',
    'steps',
    [17, 18, 19, 3],
    FIRE,
    'megalith',
    [16, 17, 18, 19],
    OCHRE,
    kit('slab', 'stone', 'stone', 'chain'),
    ['feather', 'ash', 'nest'],
    19,
    0.1,
  ],
  // im5 the Glowworm Grotto: damp earth, crystal walls, the grubs' green light.
  [
    'im5',
    'earth',
    PEAT,
    LEAF,
    'crystal',
    [0, 24, 8, 9],
    LEAF,
    kit('root', 'stone', 'stone', 'knot'),
    ['glowcap', 'pebble', 'puddle'],
    9,
    0.32,
  ],
  // im6 the Smelter Ruin: cracked crust over the old flues, copper pipes, sulfur yellow.
  [
    'im6',
    'crust',
    [32, 33, 20, 44],
    OCHRE,
    'copper',
    [8, 9, 30, 15],
    FIRE,
    kit('copper', 'iron', 'pot', 'wheel'),
    ['ash', 'ember', 'oil'],
    45,
    0.24,
  ],
  // im7 the Old Works Hall: worn slab and plaster, cold and grey.
  [
    'im7',
    'slab',
    [16, 17, 18, 28],
    DUSK,
    'plaster',
    [16, 17, 18, 19],
    BONE,
    kit('iron', 'stone', 'idol', 'arm'),
    ['rubble', 'page', 'chain'],
    24,
    0.2,
  ],
  // im8 the Bear Cave: trodden earth and bone, raw rock, a smell of honey.
  [
    'im8',
    'bone',
    [0, 32, 33, 1],
    OCHRE,
    'rock',
    [0, 16, 17, 32],
    WOOD,
    kit('bone', 'stone', 'log', 'knot'),
    ['bones', 'honey', 'leafpile'],
    33,
    0.24,
  ],
  // im9 the Assay Vault: a mosaic floor of grade marks, panelled walls, brass.
  [
    'im9',
    'mosaic',
    [16, 44, 45, 46],
    METAL,
    'panel',
    [4, 5, 44, 6],
    OCHRE,
    kit('copper', 'gold', 'crate', 'arm'),
    ['page', 'coin', 'ink'],
    46,
    0.14,
  ],
  // im10 the Gorge Bridge: planking over the drop, cut rock, rope.
  [
    'im10',
    'boards',
    [4, 5, 6, 17],
    STONE,
    'basalt',
    [0, 16, 17, 28],
    WOOD,
    kit('plank', 'wood', 'log', 'knot'),
    ['rope', 'shaving', 'pebble'],
    17,
    0.12,
  ],
  // im11 the Cart Graveyard: riveted plate and ballast, rust in the joints.
  [
    'im11',
    'ballast',
    [28, 29, 32, 33],
    ROSE,
    'arches',
    [0, 32, 33, 28],
    METAL,
    kit('iron', 'iron', 'cart', 'arm'),
    ['bolt', 'nailbox', 'oil'],
    32,
    0.18,
  ],
  // im12 the Pass Shelter: frozen flags, rough stone, straw on the floor.
  [
    'im12',
    'flag',
    [16, 17, 18, 3],
    WATER,
    'rock',
    [16, 17, 18, 19],
    BONE,
    kit('plank', 'stone', 'crate', 'knot'),
    ['straw', 'ice', 'rope'],
    3,
    0.16,
  ],
  // the Still: copper pipe over tarred brick, a floor that never quite dried.
  [
    'still',
    'puddle',
    [0, 4, 32, 33],
    [8, 9, 10, 47],
    'copper',
    [0, 4, 32, 21],
    [8, 9, 10, 11],
    kit('copper', 'iron', 'barrel', 'wheel'),
    ['bottle', 'puddle', 'glass', 'weed'],
    10,
    0.2,
  ],
  // the Bog Court: a mosaic floor gone brown under peat, panelled walls.
  [
    'court',
    'mosaic',
    [0, 32, 33, 6],
    BONE,
    'panel',
    [0, 4, 32, 33],
    OCHRE,
    kit('slab', 'stone', 'idol', 'arm'),
    ['page', 'ink', 'candle', 'rootlet'],
    33,
    0.26,
  ],
  // the Quiet Rows: pale slab laid dead straight, cabinets, iron.
  [
    'rows',
    'slab',
    [28, 16, 17, 18],
    DUSK,
    'megalith',
    [16, 17, 28, 29],
    METAL,
    kit('iron', 'iron', 'stone', 'chain'),
    ['pebble', 'chain', 'shard'],
    28,
    0.24,
  ],
  // the Weir: wet granite with drains in it, and water behind every wall.
  [
    'weir',
    'granite',
    [0, 28, 29, 30],
    TEAL,
    'ashlar',
    [0, 28, 17, 29],
    WATER,
    kit('sluice', 'iron', 'cargo', 'wheel'),
    ['puddle', 'weed', 'reed', 'fishbone'],
    13,
    0.22,
  ],
  // mm1 the Dry Boot Cellar: a flooded beer cellar under the inn.
  [
    'mm1',
    'puddle',
    [4, 32, 33, 34],
    WATER,
    'planks',
    [0, 4, 5, 32],
    FEN,
    kit('plank', 'wood', 'barrel', 'knot'),
    ['straw', 'bottle', 'puddle'],
    5,
    0.2,
  ],
  // mm2 the Sunk Punt: the ribs of a barge, upside down.
  [
    'mm2',
    'boards',
    [0, 4, 5, 32],
    TEAL,
    'hull',
    [0, 1, 4, 5],
    FEN,
    kit('net', 'wood', 'crate', 'knot'),
    ['rope', 'weed', 'fishbone'],
    13,
    0.26,
  ],
  // mm3 the Peat Kiln: fired brick and peat ash.
  [
    'mm3',
    'firebrick',
    [0, 32, 4, 33],
    FIRE,
    'brick',
    [0, 1, 32, 4],
    PEAT,
    kit('iron', 'iron', 'pot', 'arm'),
    ['ash', 'ember', 'rubble'],
    21,
    0.18,
  ],
  // mm4 the Crane Loft: a rotten mill, all droppings and down.
  [
    'mm4',
    'boards',
    [5, 32, 33, 18],
    BONE,
    'planks',
    [4, 32, 33, 17],
    LEAF,
    kit('plank', 'wood', 'log', 'knot'),
    ['feather', 'nest', 'pellet'],
    7,
    0.12,
  ],
  // mm5 the Bell Tower Stair: drowned steps, dressed stone gone green.
  [
    'mm5',
    'steps',
    [16, 28, 29, 30],
    LEAF,
    'ashlar',
    [8, 28, 29, 17],
    FEN,
    kit('slab', 'stone', 'stone', 'chain'),
    ['weed', 'puddle', 'shell'],
    14,
    0.26,
  ],
  // mm6 Hexcap Hollow: moss and violet caps in the roots.
  [
    'mm6',
    'moss',
    [0, 24, 8, 9],
    VIOLET,
    'fungus',
    [0, 24, 25, 8],
    VIOLET,
    kit('root', 'root', 'stump', 'knot'),
    ['sporecap', 'mistcap', 'rootlet'],
    25,
    0.28,
  ],
  // mm7 the Toad Hole: slick mud, a burrow in the bank.
  [
    'mm7',
    'earth',
    [0, 8, 32, 33],
    [8, 9, 46, 47],
    'burrow',
    [0, 8, 9, 32],
    OCHRE,
    kit('root', 'root', 'log', 'knot'),
    ['puddle', 'weed', 'bones'],
    9,
    0.24,
  ],
  // mm8 the Eel Works: wet flags and smoke-black boards.
  [
    'mm8',
    'flag',
    [0, 1, 28, 29],
    WATER,
    'kelp',
    [0, 8, 28, 29],
    WOOD,
    kit('sluice', 'wood', 'barrel', 'wheel'),
    ['fishbone', 'rope', 'puddle'],
    15,
    0.18,
  ],
  // mm9 the Long Barrow: a low passage of turf and standing stone.
  [
    'mm9',
    'bone',
    [0, 4, 32, 5],
    PEAT,
    'megalith',
    [0, 4, 16, 17],
    PEAT,
    kit('bone', 'stone', 'coffin', 'chain'),
    ['bones', 'urnlet', 'rootlet'],
    32,
    0.3,
  ],
  // mm10 the Smugglers' Float: pilings over the tide.
  [
    'mm10',
    'boards',
    [4, 32, 5, 33],
    ROSE,
    'hull',
    [4, 5, 32, 33],
    OCHRE,
    kit('net', 'wood', 'cargo', 'arm'),
    ['rope', 'coin', 'sail'],
    45,
    0.18,
  ],
  // mm11 the One Straight Room: the rows' stone again, a little warmer.
  [
    'mm11',
    'slab',
    [16, 17, 44, 18],
    OCHRE,
    'ashlar',
    [16, 44, 17, 18],
    OCHRE,
    kit('iron', 'stone', 'stone', 'chain'),
    ['pebble', 'page'],
    44,
    0.2,
  ],
  // mm12 Crake's Attic: a hermit's boards, swept.
  [
    'mm12',
    'boards',
    [5, 6, 33, 7],
    ROSE,
    'plaster',
    [4, 5, 6, 7],
    ROSE,
    kit('plank', 'wood', 'crate', 'arm'),
    ['page', 'straw', 'candle'],
    41,
    0.1,
  ],
  // Frostspine's four (POW-M9-05 part A). The Blue Stair: blue ice, and light coming through it.
  [
    'bluestair',
    'rime',
    [12, 13, 14, 15],
    [29, 30, 31, 3],
    'glacier',
    [12, 13, 14, 15],
    [30, 31, 15, 3],
    kit('slab', 'iron', 'ice', 'chain'),
    ['ice', 'pebble', 'glass'],
    15,
    0.14,
  ],
  // Undersnow: boards and plaster with the snow pressing in at every window.
  [
    'undersnow',
    'boards',
    [32, 4, 33, 34],
    [29, 30, 31, 3],
    'buried',
    [4, 32, 33, 34],
    [30, 31, 15, 3],
    kit('plank', 'wood', 'sack', 'arm'),
    ['ice', 'straw', 'candle'],
    14,
    0.24,
  ],
  // The Thousand Steps: a stair cut in the rock, worn hollow by feet and wind.
  [
    'thousand',
    'steps',
    [16, 17, 18, 2],
    [29, 30, 31, 3],
    'megalith',
    [28, 16, 17, 18],
    [29, 30, 31, 3],
    kit('iron', 'stone', 'stone', 'chain'),
    ['pebble', 'feather', 'ice'],
    30,
    0.12,
  ],
  // The Pilgrims' Way: the monks' pale stone, smoked by a great many small flames.
  [
    'pilgrims',
    'flag',
    [28, 16, 17, 18],
    OCHRE,
    'ashlar',
    [28, 17, 18, 2],
    FIRE,
    kit('iron', 'gold', 'idol', 'chain'),
    ['candle', 'ash', 'rubble'],
    12,
    0.28,
  ],
  // fm1 the Guesthouse Cellar: straw, casks and a great deal of cheese.
  [
    'fm1',
    'flag',
    [32, 33, 34, 35],
    OCHRE,
    'logs',
    [4, 5, 6, 7],
    LEAF,
    kit('plank', 'wood', 'barrel', 'arm'),
    ['straw', 'sack', 'bottle'],
    46,
    0.14,
  ],
  // fm2 the Woolshed: fleece on the boards and daylight in the slats.
  [
    'fm2',
    'boards',
    [4, 33, 34, 7],
    BONE,
    'planks',
    [32, 33, 34, 35],
    BONE,
    kit('plank', 'wood', 'sack', 'knot'),
    ['silk', 'straw', 'rope'],
    3,
    0.06,
  ],
  // fm3 the Marten Tree: heartwood and old nests.
  [
    'fm3',
    'rings',
    [32, 33, 6, 7],
    LEAF,
    'bark',
    [0, 32, 33, 34],
    [29, 30, 31, 3],
    kit('root', 'wood', 'log', 'knot'),
    ['nest', 'feather', 'shaving'],
    34,
    0.18,
  ],
  // fm4 the Blue Crack: a split in the ice an arm and a half wide.
  [
    'fm4',
    'rime',
    [8, 28, 29, 30],
    WATER,
    'glacier',
    [8, 28, 13, 14],
    [29, 30, 31, 3],
    kit('slab', 'iron', 'ice', 'chain'),
    ['ice', 'glass'],
    13,
    0.26,
  ],
  // fm5 the Lost Hut: snow up to the sills, and in under the door.
  [
    'fm5',
    'boards',
    [4, 5, 33, 6],
    [29, 30, 31, 3],
    'buried',
    [32, 4, 5, 33],
    [29, 30, 31, 3],
    kit('plank', 'wood', 'crate', 'arm'),
    ['ice', 'straw', 'rope'],
    28,
    0.24,
  ],
  // fm6 the Ape Baths: warm wet stone with steam on it.
  [
    'fm6',
    'flag',
    [28, 17, 18, 2],
    LEAF,
    'rock',
    [28, 29, 17, 18],
    LEAF,
    kit('net', 'stone', 'stone', 'wheel'),
    ['puddle', 'fern', 'pebble'],
    31,
    0.1,
  ],
  // fm7 Cairn Hollow: snow over stones over stones.
  [
    'fm7',
    'packed',
    [29, 30, 31, 3],
    STONE,
    'megalith',
    [0, 16, 17, 30],
    [29, 30, 31, 3],
    kit('slab', 'stone', 'stone', 'chain'),
    ['rubble', 'pebble', 'ice'],
    30,
    0.12,
  ],
  // fm8 the Frozen Falls: green rock, wet by day and glazed by night.
  [
    'fm8',
    'cobble',
    [8, 28, 29, 30],
    WATER,
    'rock',
    [0, 8, 28, 29],
    [14, 15, 31, 3],
    kit('sluice', 'stone', 'ice', 'wheel'),
    ['ice', 'puddle', 'weed'],
    29,
    0.2,
  ],
  // fm9 the Ninth Rope: a bell loft over a very long drop.
  [
    'fm9',
    'boards',
    [33, 34, 6, 35],
    OCHRE,
    'ashlar',
    [16, 17, 18, 2],
    OCHRE,
    kit('iron', 'wood', 'stone', 'knot'),
    ['rope', 'feather', 'candle'],
    47,
    0.1,
  ],
  // fm10 Sledmaker's Folly: a barn with a floor flooded on purpose.
  [
    'fm10',
    'packed',
    [14, 30, 31, 3],
    WOOD,
    'logs',
    [32, 33, 34, 35],
    [29, 30, 31, 3],
    kit('plank', 'wood', 'crate', 'wheel'),
    ['shaving', 'nailbox', 'ice'],
    31,
    0.1,
  ],
  // fm11 the Quiet Cell: scrubbed stone, one lamp.
  [
    'fm11',
    'slab',
    [17, 18, 2, 19],
    BONE,
    'plaster',
    [17, 18, 2, 19],
    BONE,
    kit('iron', 'stone', 'stone', 'chain'),
    ['candle', 'page'],
    44,
    0.16,
  ],
  // fm12 the Beacon Stair: soot, ice, and a stair going round.
  [
    'fm12',
    'steps',
    [0, 1, 28, 29],
    FIRE,
    'ashlar',
    [0, 28, 29, 30],
    FIRE,
    kit('iron', 'iron', 'stone', 'chain'),
    ['ash', 'ice', 'ember'],
    13,
    0.26,
  ],
  // The Glass Desert's four (POW-M9-07 part A). The Burning Glass: iron, brass and lenses, all of it warm.
  [
    'burnglass',
    'grate',
    [28, 44, 29, 45],
    OCHRE,
    'lenswork',
    [0, 28, 29, 30],
    [45, 46, 47, 3],
    kit('copper', 'gold', 'idol', 'wheel'),
    ['glass', 'shard', 'ash'],
    46,
    0.12,
  ],
  // The House of Rules: a pale office, every slab square to every other.
  [
    'rules',
    'slab',
    [18, 2, 19, 3],
    OCHRE,
    'plaster',
    [1, 2, 19, 3],
    OCHRE,
    kit('iron', 'gold', 'idol', 'chain'),
    ['page', 'ink', 'page'],
    3,
    0.05,
  ],
  // The Hourglass: salt blocks, and sand in everything.
  [
    'hourglass',
    'sanded',
    [34, 18, 2, 19],
    [34, 35, 7, 39],
    'ashlar',
    [17, 18, 19, 3],
    [34, 35, 7, 39],
    kit('slab', 'stone', 'salt', 'wheel'),
    ['grain', 'saltlump', 'pebble'],
    7,
    0.12,
  ],
  // The Mirror Stair: dark panes underfoot, and yourself on every wall.
  [
    'mirrorstair',
    'panes',
    [24, 16, 17, 18],
    [30, 31, 3, 3],
    'mirrors',
    [16, 29, 30, 31],
    [46, 47, 31, 3],
    kit('iron', 'gold', 'stone', 'arm'),
    ['glass', 'shard', 'coin'],
    25,
    0.12,
  ],
  // gm1 the Dry Cistern: brick, and a line where the water used to be.
  [
    'gm1',
    'brick',
    [33, 34, 35, 7],
    WATER,
    'ashlar',
    [33, 34, 35, 7],
    WATER,
    kit('sluice', 'stone', 'pot', 'wheel'),
    ['puddle', 'weed', 'shell'],
    14,
    0.14,
  ],
  // gm2 Jackal Den: a dry burrow, and what they have brought home to it.
  [
    'gm2',
    'bone',
    [33, 34, 35, 7],
    BONE,
    'burrow',
    [32, 33, 34, 35],
    BONE,
    kit('bone', 'stone', 'stone', 'knot'),
    ['bones', 'feather', 'coin'],
    33,
    0.2,
  ],
  // gm3 the Antlion Farm: fenced sand, and a row of buckets.
  [
    'gm3',
    'sand',
    [34, 35, 7, 39],
    OCHRE,
    'planks',
    [4, 33, 34, 35],
    OCHRE,
    kit('plank', 'wood', 'crate', 'arm'),
    ['straw', 'rope', 'shell'],
    35,
    0.08,
  ],
  // gm4 the Potter's Cellar: red clay, red dust, red thumbprints.
  [
    'gm4',
    'earth',
    [32, 33, 5, 37],
    [33, 5, 37, 38],
    'brick',
    [32, 33, 5, 37],
    BONE,
    kit('slab', 'stone', 'pot', 'arm'),
    ['urnlet', 'rubble', 'urnlet'],
    37,
    0.14,
  ],
  // gm5 the Long Queue: a waiting room. The floor is worn in a line.
  [
    'gm5',
    'flag',
    [17, 18, 2, 19],
    ROSE,
    'panel',
    [4, 33, 34, 35],
    ROSE,
    kit('iron', 'iron', 'crate', 'arm'),
    ['page', 'coin', 'page'],
    41,
    0.06,
  ],
  // gm6 Whispering Slot: red rock, polished to the height of a shoulder.
  [
    'gm6',
    'crust',
    [33, 5, 37, 6],
    OCHRE,
    'strata',
    [32, 33, 5, 6],
    [45, 46, 38, 39],
    kit('slab', 'stone', 'stone', 'chain'),
    ['pebble', 'feather', 'bones'],
    5,
    0.12,
  ],
  // gm7 Vulture's Table: ledges with the sky on them.
  [
    'gm7',
    'sand',
    [5, 6, 38, 39],
    BONE,
    'strata',
    [33, 5, 6, 38],
    [46, 47, 39, 3],
    kit('bone', 'stone', 'stone', 'knot'),
    ['bones', 'feather', 'pebble'],
    47,
    0.06,
  ],
  // gm8 the Salt Maze: white on white.
  [
    'gm8',
    'slab',
    [18, 19, 31, 3],
    [29, 30, 31, 3],
    'crystal',
    [18, 19, 31, 3],
    [30, 31, 3, 3],
    kit('slab', 'stone', 'salt', 'wheel'),
    ['saltlump', 'saltlump', 'pebble'],
    31,
    0.08,
  ],
  // gm9 the Glassblower's Shop: soot, brick and a lot of beads.
  [
    'gm9',
    'firebrick',
    [32, 20, 33, 5],
    FIRE,
    'brick',
    [0, 32, 33, 5],
    [22, 23, 27, 31],
    kit('copper', 'iron', 'pot', 'chain'),
    ['glass', 'ember', 'shard'],
    21,
    0.18,
  ],
  // gm10 the Singing Floor: one great sheet of glass, and pictures under it.
  [
    'gm10',
    'mosaic',
    [28, 29, 30, 31],
    VIOLET,
    'crystal',
    [28, 29, 30, 31],
    VIOLET,
    kit('iron', 'gold', 'stone', 'knot'),
    ['glass', 'shard', 'bolt'],
    15,
    0.1,
  ],
  // gm11 A Wagon Gone Missing: a good wagon, on its side, half full of desert.
  [
    'gm11',
    'boards',
    [4, 5, 34, 35],
    [34, 35, 7, 39],
    'planks',
    [4, 5, 6, 7],
    ROSE,
    kit('plank', 'wood', 'crate', 'knot'),
    ['grain', 'rope', 'sack'],
    45,
    0.16,
  ],
  // gm12 the Night School: a schoolroom lit from inside.
  [
    'gm12',
    'boards',
    [32, 33, 34, 35],
    OCHRE,
    'plaster',
    [12, 16, 17, 18],
    OCHRE,
    kit('plank', 'wood', 'crate', 'arm'),
    ['page', 'candle', 'feather'],
    12,
    0.18,
  ],
  // The Keep in Pieces: pale dressed stone, broken off clean, with the sky in its joints.
  [
    'keep',
    'granite',
    [16, 17, 18, 19],
    WATER,
    'ashlar',
    [17, 18, 19, 3],
    [12, 13, 14, 15],
    kit('iron', 'iron', 'crate', 'chain'),
    ['rubble', 'chain', 'feather'],
    14,
    0.1,
  ],
  // The Empty Garrison: a scrubbed barracks floor, and red cloth on the walls.
  [
    'garrison',
    'slab',
    [33, 34, 35, 7],
    ROSE,
    'ashlar',
    [32, 33, 34, 35],
    [40, 41, 42, 47],
    kit('iron', 'iron', 'idol', 'arm'),
    ['bolt', 'straw', 'pebble'],
    5,
    0.14,
  ],
  // The Long Evening: a parquet nobody has ever finished dancing on.
  [
    'evening',
    'rings',
    [32, 4, 5, 6],
    OCHRE,
    'panel',
    [24, 40, 41, 42],
    OCHRE,
    kit('plank', 'gold', 'crate', 'chain'),
    ['petal', 'candle', 'page'],
    40,
    0.12,
  ],
  // The High Seat: white and gold, and a crack through all of it.
  [
    'highseat',
    'mosaic',
    [18, 19, 31, 3],
    OCHRE,
    'gearwork',
    [18, 19, 31, 3],
    OCHRE,
    kit('iron', 'gold', 'idol', 'arm'),
    ['petal', 'shard', 'feather'],
    47,
    0.08,
  ],
  // cm1 the Pantry: a cold larder, whitewashed.
  [
    'cm1',
    'cobble',
    [33, 34, 35, 19],
    WATER,
    'plaster',
    [34, 35, 19, 3],
    WOOD,
    kit('plank', 'wood', 'barrel', 'knot'),
    ['grain', 'sack', 'puddle'],
    13,
    0.12,
  ],
  // cm2 the Clockless Tower: brass teeth on every wall.
  [
    'cm2',
    'grate',
    [16, 17, 29, 30],
    OCHRE,
    'gearwork',
    [16, 28, 29, 30],
    OCHRE,
    kit('copper', 'gold', 'stone', 'wheel'),
    ['bolt', 'chain', 'oil'],
    44,
    0.16,
  ],
  // cm3 the Royal Kennels: straw, and names over the stalls.
  [
    'cm3',
    'earth',
    [32, 33, 34, 35],
    [6, 7, 39, 47],
    'planks',
    [4, 5, 6, 7],
    ROSE,
    kit('plank', 'wood', 'crate', 'knot'),
    ['straw', 'straw', 'bones'],
    6,
    0.12,
  ],
  // cm4 the Hedge Maze: a lawn that has had its own way.
  [
    'cm4',
    'moss',
    [8, 9, 10, 11],
    ROSE,
    'thorn',
    [0, 8, 9, 10],
    [9, 10, 11, 43],
    kit('thorn', 'root', 'stump', 'knot'),
    ['leafpile', 'petal', 'tuft'],
    10,
    0.12,
  ],
  // cm5 the Seed Vault: cold drawers, all labelled.
  [
    'cm5',
    'slab',
    [28, 29, 30, 31],
    LEAF,
    'panel',
    [8, 28, 29, 30],
    LEAF,
    kit('copper', 'stone', 'pot', 'wheel'),
    ['acorn', 'rootlet', 'page'],
    29,
    0.12,
  ],
  // cm6 the Hollow Trunk: white wood, wet with sap.
  [
    'cm6',
    'rings',
    [34, 35, 19, 3],
    OCHRE,
    'bark',
    [17, 18, 19, 3],
    OCHRE,
    kit('root', 'root', 'log', 'knot'),
    ['sap', 'shaving', 'leafpile'],
    39,
    0.12,
  ],
  // cm7 the Charcoal Pit: everything black, and one thing red.
  [
    'cm7',
    'earth',
    [0, 1, 32, 33],
    FIRE,
    'logs',
    [0, 1, 32, 33],
    FIRE,
    kit('plank', 'iron', 'log', 'knot'),
    ['ash', 'ember', 'ash'],
    20,
    0.22,
  ],
  // cm8 One Room, Adrift: four doorways and the sky between them.
  [
    'cm8',
    'flag',
    [17, 18, 19, 3],
    WATER,
    'brick',
    [16, 17, 18, 19],
    WATER,
    kit('slab', 'stone', 'stone', 'chain'),
    ['rubble', 'feather', 'tuft'],
    15,
    0.12,
  ],
  // cm9 the Lost Stair: violet dusk, and steps when they feel like it.
  [
    'cm9',
    'steps',
    [24, 16, 17, 18],
    VIOLET,
    'megalith',
    [24, 16, 17, 18],
    VIOLET,
    kit('slab', 'stone', 'stone', 'knot'),
    ['pebble', 'feather', 'shard'],
    25,
    0.18,
  ],
  // cm10 the Rod and the Kite: storm rock, scorched.
  [
    'cm10',
    'crust',
    [16, 28, 17, 29],
    [14, 15, 31, 3],
    'copper',
    [16, 28, 29, 30],
    [14, 15, 31, 3],
    kit('copper', 'iron', 'stone', 'arm'),
    ['bolt', 'glass', 'rope'],
    13,
    0.18,
  ],
  // cm11 the Wet Streets: cobbles under water, and shutters up.
  [
    'cm11',
    'puddle',
    [0, 28, 29, 30],
    WATER,
    'arches',
    [1, 32, 33, 34],
    WATER,
    kit('sluice', 'stone', 'cargo', 'wheel'),
    ['puddle', 'weed', 'bottle'],
    12,
    0.24,
  ],
  // cm12 the Mint: iron, and a very little gold in the cracks.
  [
    'cm12',
    'brick',
    [16, 17, 18, 19],
    OCHRE,
    'ashlar',
    [16, 17, 28, 29],
    OCHRE,
    kit('iron', 'gold', 'crate', 'wheel'),
    ['coin', 'nailbox', 'coin'],
    45,
    0.1,
  ],
  // The Undercroft (POW-M9-09). uc1 the Cellars: brick vaults, and other people's barrels.
  [
    'uc1',
    'cobble',
    [0, 1, 32, 33],
    PEAT,
    'arches',
    [32, 33, 5, 34],
    OCHRE,
    kit('iron', 'stone', 'barrel', 'wheel'),
    ['pebble', 'straw', 'bottle'],
    34,
    0.12,
  ],
  // uc2 the Taproots: earth, and roots as thick as houses.
  [
    'uc2',
    'earth',
    [0, 32, 33, 34],
    LEAF,
    'roots',
    [32, 4, 5, 6],
    LEAF,
    kit('root', 'root', 'stump', 'knot'),
    ['rootlet', 'pebble', 'mistcap'],
    9,
    0.14,
  ],
  // uc3 the Old Diggings: timbers over blue rock.
  [
    'uc3',
    'tramway',
    [0, 16, 28, 17],
    WOOD,
    'timber',
    [0, 16, 17, 18],
    WOOD,
    kit('plank', 'iron', 'cart', 'wheel'),
    ['ore', 'rope', 'nailbox'],
    16,
    0.18,
  ],
  // uc4 the Underlake: black water, wet slate, and a little green light.
  [
    'uc4',
    'puddle',
    [0, 28, 16, 29],
    TEAL,
    'rock',
    [0, 28, 16, 29],
    TEAL,
    kit('sluice', 'shell', 'stone', 'chain'),
    ['fishbone', 'shell', 'puddle'],
    8,
    0.24,
  ],
  // uc5 the Halfway Houses: pale street, house fronts cut in the rock.
  [
    'uc5',
    'flag',
    [16, 17, 18, 19],
    STONE,
    'plaster',
    [17, 18, 2, 19],
    WOOD,
    kit('plank', 'wood', 'crate', 'chain'),
    ['pebble', 'candle', 'page'],
    16,
    0.16,
  ],
  // uc6 the Lodestone Halls: black iron, plate on plate, and filings that all lie one way.
  [
    'uc6',
    'grate',
    [0, 28, 16, 29],
    ROSE,
    'gearwork',
    [0, 28, 29, 16],
    METAL,
    kit('iron', 'iron', 'cart', 'wheel'),
    ['nailbox', 'ore', 'rubble'],
    28,
    0.2,
  ],
  // uc7 the Listening Dark: bare rock that rings. What anybody sees of it is what they hear.
  [
    'uc7',
    'rings',
    [16, 17, 24, 18],
    VIOLET,
    'crystal',
    [16, 24, 25, 17],
    VIOLET,
    kit('slab', 'stone', 'stone', 'chain'),
    ['shell', 'pebble', 'bones'],
    24,
    0.2,
  ],
  // uc8 the Weighing Rooms: pale stone, squared, and everything hung from chains.
  [
    'uc8',
    'slab',
    [17, 18, 2, 19],
    OCHRE,
    'ashlar',
    [17, 18, 2, 19],
    OCHRE,
    kit('iron', 'stone', 'stone', 'chain'),
    ['pebble', 'coin', 'rubble'],
    18,
    0.12,
  ],
  // uc9 the Long Straight: a corridor. Boards, paper, and nothing on the floor.
  [
    'uc9',
    'boards',
    [32, 33, 5, 34],
    LEAF,
    'panel',
    [8, 9, 10, 33],
    WOOD,
    kit('plank', 'wood', 'crate', 'arm'),
    ['page', 'candle', 'page'],
    33,
    0.16,
  ],
  // uc10 the Bottom: the first stone there was, and somebody's blanket over it.
  [
    'uc10',
    'flag',
    [0, 16, 24, 17],
    VIOLET,
    'megalith',
    [0, 16, 24, 25],
    DUSK,
    kit('slab', 'stone', 'stone', 'chain'),
    ['feather', 'pebble', 'feather'],
    24,
    0.26,
  ],
  // Behind two of the shut doors (POW-M10-07). blockout: gray, and measured.
  [
    'blockout',
    'grid',
    [28, 29, 30, 31],
    OCHRE,
    'blank',
    [28, 29, 30, 31],
    OCHRE,
    kit('iron', 'iron', 'crate', 'wheel'),
    ['pebble'],
    19,
    0,
  ],
  // office: carpet, paint, and a light that has been on for a long time.
  [
    'office',
    'carpet',
    [16, 17, 18, 19],
    WATER,
    'drywall',
    [1, 2, 19, 3],
    WATER,
    kit('iron', 'iron', 'crate', 'wheel'),
    ['page'],
    19,
    0.04,
  ],
];

export const DUNGEON_THEMES: readonly DungeonTheme[] = ROWS.map(
  ([id, floor, floorTones, accent, wall, wallTones, trim, k, litter, color, alpha]) => ({
    id,
    floor,
    floorTones,
    accent,
    wall,
    wallTones,
    trim,
    kit: k,
    litter,
    mood: { color, alpha },
  }),
);

export const THEME_BY_ID: ReadonlyMap<string, DungeonTheme> = new Map(
  DUNGEON_THEMES.map((t) => [t.id, t]),
);

/** The terrain id of a theme's floor. Append only, like every terrain id: chunks store it. */
export const FLOOR_TERRAIN_BASE = 64;
export const floorTerrain = (theme: string): number => {
  const i = DUNGEON_THEMES.findIndex((t) => t.id === theme);
  if (i < 0) throw new Error(`no dungeon theme ${theme}`);
  return FLOOR_TERRAIN_BASE + i;
};

/** Sprite and tile names of a theme's set. */
export const FLOOR_FRAMES = 4;
export const FACE_VARIANTS = 3;
export const floorTile = (theme: string, v: number): string => `tile.dg_${theme}_floor_${v}`;
/** The floor frames as a terrain draws them: mostly plain, the marked ones now and then. */
export const floorBases = (theme: string): string[] =>
  [0, 0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3].map((v) => floorTile(theme, v));
export const wallTop = (theme: string, mask: number): string => `tile.dg_${theme}_top_${mask}`;
export const wallFace = (theme: string, v: number): string => `tile.dg_${theme}_face_${v}`;
export const themeDoor = (theme: string, side: 'n' | 'e' | 's' | 'w'): string =>
  `tile.dg_${theme}_door_${side}`;
export const themePillar = (theme: string): string => `tile.dg_${theme}_pillar`;

/** Every tile id a theme adds to the tile set, in a fixed order. */
export const themeTiles = (theme: string): string[] => [
  ...Array.from({ length: 8 }, (_, m) => wallTop(theme, m)),
  ...Array.from({ length: FACE_VARIANTS }, (_, v) => wallFace(theme, v)),
  ...(['n', 'e', 's', 'w'] as const).map((s) => themeDoor(theme, s)),
  themePillar(theme),
];
