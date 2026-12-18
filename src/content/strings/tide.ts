/** Strings for the tide (POW-M8-04 part C). The bells and the board say words, not tide numbers. */
export const TIDE_STRINGS = {
  /** The harbor bell, at every turn of the tide. */
  harborBell: {
    low: 'The harbor bell rings. The tide has turned and the water is going out.',
    high: 'The harbor bell rings. The tide has turned and the water is coming in.',
  },
  /** Lampwick's bell: an hour before the causeway floods, and at the flood. */
  lampwickBell: {
    warn: "Lampwick's bell rings across the flats. The causeway will be under water within the hour.",
    flood: "Lampwick's bell tolls. The causeway is under water.",
  },
  /** The avatar is moved out of a flooding tile. */
  stranded: 'The water rises round your feet and carries you back to dry ground. You are winded.',
  /** Out of breath in the shallows: carried to the nearest dry ground. */
  washedAshore: 'You tire in the water and the swell carries you to the shore. You are winded.',
  /** The tide board in Harbor Square: the next two turns. */
  board: {
    title: 'Tide board',
    low: 'Low water at {time}.',
    high: 'High water at {time}.',
  },
} as const;
