import type { FixtureDef } from '../world/fixtures';

/**
 * Places Saltreach's requests and Threads send people to (POW-M8-06 part C2): the end of the long
 * pier, where the keepers' shanty is sung at dusk (r25). Region tiles. The flags are read by the
 * requests' `flag` steps.
 */
export const SR_REQUEST_FLAGS = {
  pierSong: 'request.sr_pier_song',
} as const;

export const SR_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // On the long pier, past the standing spots of the people there.
  { kind: 'fixture.sr_req_pier_song', x: 241, y: 153 },
];

export const SR_REQUEST_FIXTURES: readonly FixtureDef[] = [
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
