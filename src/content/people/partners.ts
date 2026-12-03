/**
 * What a partner says when asked to share a home, moves in, goes, and in the mornings (POW-M6-09,
 * design/13 section 7). Wholesome and optional: warmth, nothing more. Ending it is kind and loses
 * nothing. Only people flagged `partner` in `FRIEND_DEFS` have lines. No em dashes.
 */
export interface PartnerLines {
  /** Asked, with no house to share. They say they would like one, and wait. */
  wait: string;
  /** Asked, with a house. They move in. */
  moved: string;
  /** The player ends it. */
  parted: string;
  /** The morning gift, a few words with it (Rested). */
  gift: string;
  /** Six morning lines, one a day in turn. */
  says: readonly [string, string, string, string, string, string];
}

export const PARTNER_LINES: Readonly<Record<string, PartnerLines>> = {
  'npc.carpenter': {
    wait: 'I would like a home with you in it. When you have one, ask me again. I will be at the bench, whatever you say.',
    moved:
      'Then it is settled. I will bring my best chair, and the second best, and a plane that is not nearly as old as it looks.',
    parted:
      'I understand. It was good, all of it. The bench is still here, and so am I, as a friend.',
    gift: 'I left you a warm cup and a clean bench in the corner. Rest well.',
    says: [
      'Morning. The kettle is hot. The garden has had its water.',
      'I fixed the squeak on the door. You are welcome. It was nothing.',
      'There is a draught by the window. I will see to it after work.',
      'I dreamed about oak last night. Do not ask. It was a good dream.',
      'Off to the bench. Do not let the fire go low, will you?',
      'I like this house. It smells like something is always about to be made.',
    ],
  },
  'npc.tinker': {
    wait: 'I would love a home with you in it. When you have one, ask me again. The shed will keep until then. Probably.',
    moved:
      'Moved in! Well, my boxes did. I will follow with the kettle and the springs and at least three mistakes.',
    parted:
      'I understand. It was a lovely, noisy stretch. The shed is open, always, for tea and a bad idea.',
    gift: 'I built you a warm patch by the fire. It is not on purpose. It just works.',
    says: [
      'Morning! I watered the garden. Mostly the garden. A little of the floor.',
      'I made the latch faster. It might also now be slower. We will find out.',
      'Do you think a house hums, or is that me?',
      'I am off to the shed. If something goes bang, it was not me. It was someone I know.',
      'I left you a tiny invention on the sill. Do not touch the lever.',
      'The kettle sings in B flat. I tested it. You are welcome.',
    ],
  },
};
