import type { FixtureDef } from '../world/fixtures';

/**
 * Places Ironvale's requests and Threads send people to (POW-M8-08 part C2). Region tiles. The flags
 * are read by the requests' `flag` steps; the signal flag is set by the rails, not a site
 * (`sim/systems/railSignals.ts`).
 */
export const IV_REQUEST_FLAGS = {
  // r10: the network's levers set as Jory's timetable has them.
  signals: 'request.iv_signals',
  // r14: the stray pony found in the quarries.
  pony: 'request.iv_stray_pony',
  // r25: a miners' song at the Broken Pick after the shift.
  innSong: 'request.iv_inn_song',
} as const;

/** The three rune stones on the Highgate approach (r21), read by the request's `read` step. */
export const IV_GATE_RUNES = [
  'fixture.iv_gate_rune_1',
  'fixture.iv_gate_rune_2',
  'fixture.iv_gate_rune_3',
] as const;

export const IV_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // In the quarries west of the Quarry Cut, where a pony that slipped its tether wanders.
  { kind: 'fixture.iv_req_stray_pony', x: 52, y: 80 },
  // The Broken Pick's common room, by the fire.
  { kind: 'fixture.iv_req_inn_song', x: 142, y: 185 },
  // The approach to the Highgate, one stone a turn of the road.
  { kind: IV_GATE_RUNES[0], x: 200, y: 70 },
  { kind: IV_GATE_RUNES[1], x: 188, y: 56 },
  { kind: IV_GATE_RUNES[2], x: 178, y: 42 },
];

export const IV_REQUEST_FIXTURES: readonly FixtureDef[] = [
  // Coming up on the pony is finding it.
  {
    kind: 'fixture.iv_req_stray_pony',
    type: 'vigil',
    secret: { radius: 40, flag: IV_REQUEST_FLAGS.pony },
  },
  // The song is a Performance of rank 30, sung at dusk when the shift comes up.
  {
    kind: 'fixture.iv_req_inn_song',
    type: 'vigil',
    secret: {
      radius: 40,
      flag: IV_REQUEST_FLAGS.innSong,
      phases: ['dusk'],
      need: { skill: 'skill.performance', points: 30 },
    },
  },
  ...IV_GATE_RUNES.map((kind): FixtureDef => ({
    kind,
    type: 'tablet',
    sprite: 'prop.tablet',
    size: 12,
  })),
];
