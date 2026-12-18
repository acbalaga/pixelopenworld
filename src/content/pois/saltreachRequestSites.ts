import type { FixtureDef } from '../world/fixtures';

/**
 * Places Saltreach's requests and Threads send people to (POW-M8-06 part C2): the end of the long
 * pier, where the keepers' shanty is sung at dusk (r25). Region tiles. The flags are read by the
 * requests' `flag` steps.
 */
export const SR_REQUEST_FLAGS = {
  pierSong: 'request.sr_pier_song',
  // Thread t1: the maiden run ends at the Twins' beach.
  maiden: 'request.sr_maiden_run',
  // Thread t5: a verse of the keepers' shanty cut in a stone on each island.
  verseTwins: 'request.sr_verse_twins',
  verseLampwick: 'request.sr_verse_lampwick',
  verseWreck: 'request.sr_verse_wreck',
  verseGannet: 'request.sr_verse_gannet',
} as const;

export const SR_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // On the long pier, past the standing spots of the people there.
  { kind: 'fixture.sr_req_pier_song', x: 241, y: 153 },
  // The Twins' beach (the maiden run), and a verse stone on each of four islands, a step inland of
  // the landing where a boat puts in.
  { kind: 'fixture.sr_req_maiden', x: 333, y: 145 },
  { kind: 'fixture.sr_verse_twins', x: 332, y: 144 },
  { kind: 'fixture.sr_verse_lampwick', x: 216, y: 253 },
  { kind: 'fixture.sr_verse_wreck', x: 310, y: 211 },
  { kind: 'fixture.sr_verse_gannet', x: 272, y: 275 },
];

const VERSES: readonly [string, string][] = [
  ['fixture.sr_verse_twins', SR_REQUEST_FLAGS.verseTwins],
  ['fixture.sr_verse_lampwick', SR_REQUEST_FLAGS.verseLampwick],
  ['fixture.sr_verse_wreck', SR_REQUEST_FLAGS.verseWreck],
  ['fixture.sr_verse_gannet', SR_REQUEST_FLAGS.verseGannet],
];

export const SR_REQUEST_FIXTURES: readonly FixtureDef[] = [
  // Landing at the Twins' beach is the end of a first boat's maiden run.
  {
    kind: 'fixture.sr_req_maiden',
    type: 'vigil',
    secret: { radius: 40, flag: SR_REQUEST_FLAGS.maiden },
  },
  // A verse is read off the stone by standing at it.
  ...VERSES.map(([kind, flag]): FixtureDef => ({
    kind,
    type: 'vigil',
    secret: { radius: 24, flag },
  })),
  // The song is a Performance of rank 30 sung at dusk on the planks.
  {
    kind: 'fixture.sr_req_pier_song',
    type: 'vigil',
    secret: {
      radius: 40,
      flag: SR_REQUEST_FLAGS.pierSong,
      phases: ['dusk'],
      need: { skill: 'skill.performance', points: 30 },
    },
  },
];
