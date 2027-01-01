/**
 * Names and descriptions of the seven accessory kinds and the poisons for a weapon (POW-M12-20). Plain,
 * names under 20 characters, no lore, no em dashes. Spread into `ITEM_STRINGS`.
 */
const METAL_NAMES: Readonly<Record<string, string>> = {
  copper: 'Copper',
  iron: 'Iron',
  cobalt: 'Cobalt',
  deepiron: 'Deepiron',
  bog_iron: 'Bog Iron',
  froststeel: 'Frost',
  star_iron: 'Star Iron',
  skysteel: 'Skysteel',
};

/** A kind's name, and a line for each metal from copper to skysteel. */
const KINDS: Readonly<Record<string, readonly [name: string, lines: readonly string[]]>> = {
  clasp: [
    'Clasp',
    [
      'It pins a shield strap to your shoulder. A block tires you less.',
      'The strap sits still, and so do you.',
      'Made for decks that will not keep level.',
      'Heavy enough to lean a shield on.',
      'It will not rust, however long you stand there.',
      'Cold to touch. It keeps your arm steady.',
      'The shield feels lighter the harder it is hit.',
      'Stand all day behind a shield, and then stand tomorrow.',
    ],
  ],
  feather: [
    'Feather',
    [
      'A duck feather under copper. A clean dodge lifts the heart.',
      'Step aside at the last moment and breathe easier.',
      'It turns with the wind, a little before you do.',
      'The dark metal one. It weighs less than it looks.',
      'It floats. So will you, nearly.',
      'The near miss does you good.',
      'It hums when something just fails to hit you.',
    ],
  ],
  thorn: [
    'Thorn',
    [
      'Steeped in nightshade. What burns or bleeds goes on hurting.',
      'A small point with a long memory.',
      'Salt in it. Wounds do not like salt.',
      'It makes a fire bite deeper.',
      'Something from the bog got into the metal.',
      'The slow kind of cold.',
      'Scratch something and wait.',
      'Nothing you set going stops early.',
    ],
  ],
  bell: [
    'Bell',
    [
      'A clay clapper in a copper bell. Songs and mending go further.',
      'It gives you the note and then holds it.',
      'Sailors sing to one just like it.',
      'Low and warm. Good for the tired.',
      'It sounds as if it were under water.',
      'One clear note that takes its time.',
      'It rings by itself when somebody is mended.',
      'The song ends. The bell disagrees.',
    ],
  ],
  whistle: [
    'Whistle',
    [
      'Two notes. Your companion knows which one means now.',
      'Loud enough to be heard over a fight.',
      'It carries across a harbor.',
      'It answers itself down a mine.',
      'Frogs answer it too.',
      'Clear in thin air.',
      'You hear nothing. Your companion hears everything.',
      'One breath, and your companion is twice the size in its own mind.',
    ],
  ],
  veil: [
    'Veil Pin',
    [
      'It holds a scrap of linen just so. Creatures look past you.',
      'You seem to be part of the hedge.',
      'Gray as the sea on a dull day.',
      'Dark metal, darker cloth.',
      'You were a reed just now.',
      'Snow falls on it and nobody sees where.',
      'It bends the shimmer round you.',
      'The guard looks straight at you, and yawns.',
    ],
  ],
  loupe: [
    'Loupe',
    [
      'A quartz lens in a copper ring. You see where to cut.',
      'The right moment lasts a little longer.',
      'It shows the grain in a plank and the flaw in a pearl.',
      'Miners swear by it. Mostly they just swear.',
      'It does not fog up.',
      'Every crystal has a seam. There it is.',
      'The smallest mark looks like a road.',
      'With this you would notice if the work were perfect.',
    ],
  ],
};
const METALS = Object.keys(METAL_NAMES);

const VENOMS: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  venom_nightshade: [
    'Nightshade Oil',
    'For a blade, arrows or fists. Every blow poisons for a while.',
  ],
  venom_hexcap: ['Hexcap Oil', 'It clings to the edge and smells of wet cellars.'],
  venom_night_bloom: ['Night Bloom Oil', 'One drop opens like a flower. Keep it off your bread.'],
};

export const ITEM_ACCESSORY_STRINGS: Readonly<Record<string, string>> = Object.fromEntries([
  ...Object.entries(KINDS).flatMap(([kind, [name, lines]]) =>
    lines.flatMap((desc, i) => [
      [`item.${kind}_${METALS[i]}.name`, `${METAL_NAMES[METALS[i] as string]} ${name}`],
      [`item.${kind}_${METALS[i]}.desc`, desc],
    ]),
  ),
  ...Object.entries(VENOMS).flatMap(([id, [name, desc]]) => [
    [`item.${id}.name`, name],
    [`item.${id}.desc`, desc],
  ]),
]);
