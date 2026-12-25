/** The Crown's drift, storms, ways and forge in words (POW-M9-08). */
export const CROWN_STRINGS = {
  tumbled: 'You step off, and there is a great deal of air.',
  fell: 'You land in a street with no sky over it. That cost you {n} Health. A stair up is close by.',
  fellSoft: 'You land in a street with no sky over it, on your feet.',
  call: {
    ok: 'The stone in your hand pulls. Out over the drop, something turns round.',
    far: 'It pulls, and nothing answers. There is no stone near enough to hear it.',
    rest: 'It has only just stopped pulling. Give it a minute.',
  },
  shut: {
    climb: 'It goes up a long way, and the holds get small. Athletics 65 would do it.',
    read: 'There is a line cut round the gate. It opens to whoever can read it. Deciphering 60.',
    rope: 'The old line runs out over nothing. Athletics 60 would get you across.',
    tunnel: 'The roof is down a little way in. Delving 60 would find the way past.',
    soar: 'It is a very long way down. Gale 60 would hold you up, or a Skimmer.',
    iron: 'There is no handle on this side.',
    handle: 'The handle is as long as you are, and rusted solid. Tinkering 60 or Heavy Arms 65.',
  },
  ironDoor: 'It turns. Down the line, on the far side, something lets go.',
  forge: {
    wants: 'The forge is cold. It wants {list}.',
    lit: 'It catches at the back, and then all at once. The Cold Forge is burning.',
  },
  bolt: 'Your hair stands up.',
} as const;
