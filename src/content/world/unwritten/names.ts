/**
 * What outposts are called (POW-M11-06): two words, picked by where it lies, so it has the same name for
 * everybody. They are names people gave a place they were glad to reach.
 */
const FIRST =
  'Cold Last Lone Low High Old Long Half Dry Warm Blind Quiet Broken Kind Far Second Spare Slow Early Late Bare Open Red Pale Black Small Wide Lost Good Third';
const SECOND =
  'Kettle Lantern Boot Spoon Stile Hearth Bell Post Blanket Candle Bucket Chimney Ladle Halt Hook Shelf Rest Gate Lamp Bench Cup Rope Table Pillow Corner Crossing Stool Window Ember Porch';
export const OUTPOST_NAMES = { first: FIRST.split(' '), second: SECOND.split(' ') } as const;
/** The four that stand at the ends of the old tracks. */
export const TRACK_OUTPOSTS = {
  peatcut: 'Boards End',
  last_posts: 'Post Forty',
  salt_pan: 'Water Halfway',
  the_white: 'Northmost',
} as const;
