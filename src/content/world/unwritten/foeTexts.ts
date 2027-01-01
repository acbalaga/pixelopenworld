import { FOE_LANDS, FAR_FOES } from './foes';
import { FAR_LANDS, type FarLand } from './lands';

/** What the page and the messages call a great foe, and what its signs say (POW-M11-08). */
export interface FoeText {
  land: string;
  name: string;
  /** Three to a foe. One or two of them say what else it might want than a fight. */
  signs: readonly [string, string, string];
}

const WORDS: Readonly<Record<FarLand, readonly [string, string, string, string]>> = {
  grey_marsh: [
    'Old Sump',
    'Webbed prints as wide as a cart, full of water. Between them lie fish bones, licked clean.',
    'The reeds are pressed flat in one broad line. Somebody has dropped an empty fish basket here and run.',
    'A wide belly was dragged through here. A board is pushed into the mud: FEED IT AND IT LETS YOU BY. ANY FISH. IT COUNTS TO FIVE.',
  ],
  white_fells: [
    'Hoarmane',
    'Paw prints as big as plates, one set, alone. Here it sat down for a good while, facing the moon.',
    'White hair is caught on the rock, high up. Whatever it was went round and round in the snow, as if it was waiting for an answer.',
    'Scratched on the stone: It howls, and nothing howls back. Our piper played it one tune to the end and it let us all go home.',
  ],
  red_waste: [
    'Noontide',
    'Something long lay here in the sun until the sand under it turned to glass. Lizard prints run up to it. The ones that ran did not run back.',
    'A tail has swept the sand for twenty steps. In the middle of it stands one pair of boot prints, side by side, and they walk away again.',
    'Cut in the rock: IT SEES WHAT MOVES. STAND IN FRONT OF IT AND COUNT SLOWLY. DO NOT SCRATCH YOUR NOSE.',
  ],
  long_grass: [
    'Swathe',
    'The grass is laid flat in rings, one inside the other. It has been chasing its own tail.',
    'Long leaps, and then the same leaps back. Nothing was caught here, and by the look of it nothing was meant to be.',
    'Written on a rag: I ran and it ran. I put my sword away and it was only playing. It wore itself out before I did, but it was close.',
  ],
  stone_wood: [
    'The Last Step',
    'Holes in the ground, in pairs, where roots have been pulled up and put down again. Each is a long way from the one before.',
    'A ring of bare ground with a few green leaves laid out on it, very carefully, in a row.',
    'On a slate: It is a tree, and it misses being green. We left it five green things out of our packs, and it went and stood with its back to us.',
  ],
  warm_ground: [
    'Kettleback',
    'Round holes in the crust, in two rows, and a groove where something heavy was let down. The ground beside it is cold.',
    'A plate of black shell with frost on it, out here where nothing is ever cold.',
    'Chalked on the rock: It walked off its own vent and can not find it. Get it to follow you over one that is blowing, and mind your own feet.',
  ],
};

export const FOE_TEXTS = Object.fromEntries(
  FOE_LANDS.map((land) => {
    const [name, ...signs] = WORDS[land];
    return [land, { land: FAR_LANDS[land].name, name, signs }];
  }),
) as unknown as Readonly<Record<FarLand, FoeText>>;

/** The name of what one leaves the first time. */
export const foePiece = (land: FarLand): string => FAR_FOES[land].piece;
