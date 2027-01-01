import type { FoeText } from './foeTexts';
import type { FarLand } from './lands';

/**
 * What the handmade places are called, and what the clues of the eight trails say (POW-M11-04, design/17). A
 * clue is two lines at most, and it is counted from a Waystone or from something that can be seen from where
 * it is read, since no map will help. A step is a tile, which is what the map means by one.
 *
 * The trails tell small stories of their own and nothing about anything else.
 */
export interface Clue {
  /** Counted from the trail's Waystone, or from where the clue is read. */
  from: 'stone' | 'here';
  /** Which way: 0 north, and round by eighths, as facings are numbered. */
  dir: number;
  steps: number;
  /** Ten steps for each of these that stand round the clue: the character in its picture. */
  each?: string;
  /** `{stone}` is the Waystone's name and `{n}` the number of steps. */
  text: string;
}

export interface Trail {
  name: string;
  /** The outpost its clues are counted from, and what it is called. */
  stone: string;
  stoneName: string;
  /** What its three finds are called, and the place it ends in. */
  stops: readonly [string, string, string, string];
  clues: readonly [Clue, Clue, Clue];
  /** What is in the chest at the end. There is one of it. */
  piece: string;
}

export const ALONE_NAMES: readonly string[] = [
  'the Net Frames',
  'the Swinging Lamp',
  'the Late Window',
  'the Long Table',
  'the Cart Garden',
  'the Great Board',
  'the Stone People',
  'the Rope Walk',
];

export const FAR_TRAILS: readonly Trail[] = [
  {
    name: 'The Board Layers',
    ...{ stone: 'o.-1,1', stoneName: 'Boards End' },
    stops: ['the Last Boards', 'the Crate Camp', 'the Wet Boots', 'the Drying Lines'],
    clues: [
      {
        ...{ from: 'stone', dir: 0, steps: 70 },
        text: 'Out of boards. We camp {n} steps north of the Waystone at {stone}. Bring nails.',
      },
      {
        ...{ from: 'here', dir: 6, steps: 60, each: 'c' },
        text: 'Gone on toward the sunset. Ten steps for each crate we left here.',
      },
      {
        ...{ from: 'stone', dir: 5, steps: 90 },
        text: 'Boots full again. We dry them {n} steps south-west of {stone}. Last one there cooks.',
      },
    ],
    piece: 'item.boardmans_boots',
  },
  {
    name: 'The Man Who Counted Posts',
    ...{ stone: 'o.0,2', stoneName: 'Post Forty' },
    stops: ['the First Tally', 'the White Stones', 'the Quiet Fire', 'the Counting House'],
    clues: [
      {
        ...{ from: 'stone', dir: 2, steps: 85 },
        text: 'Forty posts, and nobody paid me for one. From {stone} I walked {n} steps toward the sunrise.',
      },
      {
        ...{ from: 'here', dir: 4, steps: 60, each: 'i' },
        text: 'I counted these white stones instead. Then I went south, ten steps for each.',
      },
      {
        ...{ from: 'stone', dir: 5, steps: 100 },
        text: 'My count was off by one. I start again where it is quiet, {n} steps south-west of {stone}.',
      },
    ],
    piece: 'item.counters_cap',
  },
  {
    name: 'The Lost Cook',
    ...{ stone: 'o.-1,0', stoneName: 'Water Halfway' },
    stops: ['the Dropped Pots', 'the Cold Kitchen', 'the Second Kitchen', 'the Big Table'],
    clues: [
      {
        ...{ from: 'stone', dir: 0, steps: 80 },
        text: 'Gone ahead with the pot. They will smell it from {stone}: {n} steps north.',
      },
      {
        ...{ from: 'here', dir: 6, steps: 60, each: 'j' },
        text: 'Nobody came. I took the pot toward the sunset, ten steps for each jar I left here.',
      },
      {
        ...{ from: 'stone', dir: 5, steps: 110 },
        text: 'Still nobody. The big table is {n} steps south-west of {stone}. Bring your own spoon.',
      },
    ],
    piece: 'item.cooks_apron',
  },
  {
    name: 'Three Trappers, One Mitten',
    ...{ stone: 'o.2,-1', stoneName: 'Northmost' },
    stops: ['the First Turn', 'the Second Turn', 'the Third Turn', 'the Warm Hands'],
    clues: [
      {
        ...{ from: 'stone', dir: 6, steps: 70 },
        text: 'My turn with the mitten is over. Per has it, {n} steps west of {stone}.',
      },
      {
        ...{ from: 'here', dir: 0, steps: 60, each: 'r' },
        text: 'Odd has the mitten. He went north, ten steps for each rack we built here.',
      },
      {
        ...{ from: 'stone', dir: 1, steps: 95 },
        text: 'We are fools. There is a fire {n} steps north-east of {stone}, and it warms both hands.',
      },
    ],
    piece: 'item.shared_mitten',
  },
  {
    name: 'The Grass Cutter',
    ...{ stone: 'o.1,-2', stoneName: 'Black Lantern' },
    stops: ['the First Cut', 'the Six Stacks', 'the Second Cut', 'the Clear Field'],
    clues: [
      {
        ...{ from: 'stone', dir: 2, steps: 65 },
        text: 'Somebody has to cut it. I went back to {stone} and began again {n} steps east.',
      },
      {
        ...{ from: 'here', dir: 4, steps: 60, each: 'h' },
        text: 'It grows behind me. I cut on south, ten steps for each stack you see here.',
      },
      {
        ...{ from: 'stone', dir: 7, steps: 100 },
        text: 'I can nearly see over it. Look for me {n} steps north-west of {stone}.',
      },
    ],
    piece: 'item.tall_hat',
  },
  {
    name: 'The Woodcutter',
    ...{ stone: 'o.-2,0', stoneName: 'Pale Bell' },
    stops: ['the First Tree', 'the Six Logs', 'the Cold Axe', 'the Only Bench'],
    clues: [
      {
        ...{ from: 'stone', dir: 6, steps: 70 },
        text: 'It is all stone. The trees {n} steps west of {stone} look softer.',
      },
      {
        ...{ from: 'here', dir: 0, steps: 60, each: 'l' },
        text: 'They were not softer. I try north now, ten steps for each log I did get.',
      },
      {
        ...{ from: 'stone', dir: 3, steps: 90 },
        text: 'I have decided to like it here. Come and sit, {n} steps south-east of {stone}.',
      },
    ],
    piece: 'item.stubborn_handle',
  },
  {
    name: 'The Bath Keepers',
    ...{ stone: 'o.-2,-1', stoneName: 'Spare Table' },
    stops: ['the Bath Sign', 'the Cold Bath', 'the Hot Bath', 'the Good Bath'],
    clues: [
      {
        ...{ from: 'stone', dir: 4, steps: 65 },
        text: 'Baths! The first is {n} steps south of {stone}. Towels are extra.',
      },
      {
        ...{ from: 'here', dir: 2, steps: 60, each: 'p' },
        text: 'Too cold? Try the next, toward the sunrise. Ten steps for each towel pole here.',
      },
      {
        ...{ from: 'stone', dir: 1, steps: 100 },
        text: 'Too hot? The good one is {n} steps north-east of {stone}. Shoes off.',
      },
    ],
    piece: 'item.dry_towel',
  },
  {
    name: 'One Letter, No Street',
    ...{ stone: 'o.-2,2', stoneName: 'Half Corner' },
    stops: ['the Sorting Wall', 'the Empty House', 'the Next House', 'the Right Address'],
    clues: [
      {
        ...{ from: 'stone', dir: 2, steps: 85 },
        text: 'One letter, no street. They told me {n} steps east of {stone}.',
      },
      {
        ...{ from: 'here', dir: 4, steps: 60, each: 'c' },
        text: 'Moved out. South, said the neighbor, ten steps for each crate they left.',
      },
      {
        ...{ from: 'stone', dir: 7, steps: 105 },
        text: 'Moved again. Try {n} steps north-west of {stone}. This time the lamp was on.',
      },
    ],
    piece: 'item.carriers_strap',
  },
];

/** What `content/late` brings in after the start: names, clues, and where the handmade places are. */
export interface FarTexts {
  alone: readonly string[];
  trails: readonly Trail[];
  clue(trail: number, n: number): string | null;
  at(place: string): { x: number; y: number } | null;
  /** The great foes, by their land (POW-M11-08). */
  foes: Readonly<Record<FarLand, FoeText>>;
  piece(land: FarLand): string;
  /** What a leaf says (POW-M11-05). */
  leaves: readonly string[];
}

/** A clue as it is read. */
export function clueText(trail: number, n: number): string {
  const t = FAR_TRAILS[trail] as Trail;
  const c = t.clues[n] as Clue;
  return c.text.replace('{stone}', t.stoneName).replace('{n}', String(c.steps));
}
