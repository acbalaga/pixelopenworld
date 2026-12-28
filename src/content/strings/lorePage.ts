import type { FragmentSource } from '../lore/fragments';

/** The page of old writing, its reading panel and the key (POW-M10-02, 03). Never says what any of it means. */
export const LORE_S = {
  /** What a piece is, by what it was found on. */
  on: {
    stone: 'Carved in stone',
    machine: 'On a dark glass',
    note: 'Written on paper',
    wall: 'Scratched on a wall',
    heard: 'Heard once',
    thing: 'Left behind',
  } satisfies Record<FragmentSource, string>,
  found: 'Found on {date}',
  close: 'Close',
  marks: 'The marks',
  marksHint: 'Tap a mark to write down what you take it for.',
  mark: 'Mark {n}',
  markSeen: 'Seen {n} times',
  markSeenOnce: 'Seen once',
  /** For a screen reader, one mark that cannot be read yet. */
  unread: 'mark {n}',
  readAs: 'Read as {c}',
  yours: 'You wrote {c}',
  notRead: 'Not read',
  pick: 'What do you take it for?',
  rubOut: 'Rub it out',
  shelf: 'What you have found, in the order you found it.',
} as const;

/** What a plain carved tablet says: nothing much. */
export const PLAIN_TABLETS: readonly string[] = [
  'mind the step',
  'well this way',
  'no fires here',
  'shut the gate',
  'turn back in snow',
  'two carts may pass',
  'rest here a while',
  'wet stone take care',
];
