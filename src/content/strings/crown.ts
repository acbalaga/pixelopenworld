/** The Crown's drift, storms, ways and forge in words (POW-M9-08). */
export const CROWN_STRINGS = {
  jump: 'You step off the edge of the world, and it is a long way to the next one down.',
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
  // Its dungeons (POW-M9-08 part B).
  stepGone: 'You stop, and the step does not. That cost you {n} Health.',
  // The order boards, by what they are turned to, and the dinner clock.
  orders: ['At ease.', 'Forward.', 'Hold.'],
  yours: 'They are yours again.',
  evening: [
    'The clock says soup.',
    'The clock says dancing.',
    'The clock says toasts.',
    'The clock says coats.',
  ],
  channel: {
    'boss.gate_stone': {
      begun: 'It takes hold of the floor it stands by, and the cracks in it start to close.',
      stopped: 'The floor goes out from under it.',
      done: 'It stands up with fewer cracks in it.',
      last: '',
    },
    'boss.chamberlain': {
      begun: 'It opens its watch. Every clock in the room starts back toward the soup.',
      stopped: 'One clock is late, and the evening stumbles over it.',
      done: 'It is the soup again, and nobody has laid a hand on it.',
      last: 'The third clock is late. There will not be another soup.',
    },
  },
  drill: {
    taken: 'It gives an order, and one of your soldiers goes over to it.',
    back: 'All three are yours again, and there is nobody for it to stand behind.',
  },
  relieve: {
    begun: 'It hears the words, and lowers its sword. Stand at the post, and stay there.',
    skill: 'It hears the words, and lowers its sword. Stand at the post. It will be hard to stay.',
    pull: 'Something draws you off the post. Lean the other way.',
    lost: 'The post is empty. It takes up its sword again.',
    kept: 'The night is over. Somebody came.',
  },
} as const;
