import type { FixtureDef } from '../world/fixtures';

/**
 * Places Whisperwood's requests and Threads send people to (POW-M8-03C2): the carvings on the white
 * stones of the Fog Ring, the walk along Mossgate's crown for Nightjar's wager, and the old yew in
 * the old wood with the stave it gives. POW-M8-03C3 adds the Mapmaker's Road: the lost Warden's
 * camp, the marks on the old road and its end on the Fern ledge. Region tiles. The flags are read by the requests' `flag`
 * steps.
 */
export const WW_REQUEST_FLAGS = {
  crown: 'request.ww_crown',
  yew: 'request.ww_yew',
  stave: 'request.ww_stave',
  // The Mapmaker's Road (t4, POW-M8-03C3).
  mapCamp: 'request.ww_map_camp',
  roadEnd: 'request.ww_road_end',
} as const;

export const WW_RING_CARVINGS = ['a', 'b', 'c', 'd'].map((k) => `fixture.ww_ring_carving_${k}`);

/** The marks the lost Warden cut along the old road (t4): by the fallen giant, the stump of names, the stag stone and the deer stones. */
export const WW_ROAD_MARKS = ['a', 'b', 'c', 'd'].map((k) => `fixture.ww_road_mark_${k}`);

export const WW_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // Round the Fog Ring's Waystone (278, 48).
  { kind: 'fixture.ww_ring_carving_a', x: 274, y: 45 },
  { kind: 'fixture.ww_ring_carving_b', x: 282, y: 45 },
  { kind: 'fixture.ww_ring_carving_c', x: 274, y: 51 },
  { kind: 'fixture.ww_ring_carving_d', x: 282, y: 51 },
  // On the crown walk over the square, off the standing spots.
  { kind: 'fixture.ww_req_crown', x: 221, y: 202 },
  // The old yew in the old wood, and the side of it a stave can be cut from.
  { kind: 'fixture.ww_req_yew', x: 146, y: 78 },
  { kind: 'fixture.ww_req_stave', x: 148, y: 78 },
  // The Mapmaker's Road (t4): the lost Warden's camp, the four marks on the old road, its end.
  { kind: 'fixture.ww_req_map_camp', x: 43, y: 78 },
  { kind: 'fixture.ww_road_mark_a', x: 263, y: 60 },
  { kind: 'fixture.ww_road_mark_b', x: 240, y: 111 },
  { kind: 'fixture.ww_road_mark_c', x: 302, y: 139 },
  { kind: 'fixture.ww_road_mark_d', x: 338, y: 141 },
  { kind: 'fixture.ww_req_road_end', x: 350, y: 73 },
];

export const WW_REQUEST_FIXTURES: readonly FixtureDef[] = [
  ...[...WW_RING_CARVINGS, ...WW_ROAD_MARKS].map((kind): FixtureDef => ({
    kind,
    type: 'tablet',
    sprite: 'prop.tablet',
    size: 12,
  })),
  // Across the crown after dark without being seen: it takes a Stealth that is past its first steps.
  {
    kind: 'fixture.ww_req_crown',
    type: 'vigil',
    secret: {
      radius: 40,
      flag: WW_REQUEST_FLAGS.crown,
      phases: ['night'],
      need: { skill: 'skill.stealth', points: 15 },
      unseen: true,
    },
  },
  // Standing under the yew is finding it.
  { kind: 'fixture.ww_req_yew', type: 'vigil', secret: { radius: 40, flag: WW_REQUEST_FLAGS.yew } },
  // A stave cut from a living yew without killing it: a woodcutter's hand.
  {
    kind: 'fixture.ww_req_stave',
    type: 'vigil',
    secret: {
      radius: 24,
      flag: WW_REQUEST_FLAGS.stave,
      need: { skill: 'skill.logging', points: 20 },
    },
  },
  // The lost Warden's camp: standing in it is finding what she left.
  {
    kind: 'fixture.ww_req_map_camp',
    type: 'vigil',
    secret: { radius: 40, flag: WW_REQUEST_FLAGS.mapCamp },
  },
  // The road's end on the Fern ledge: knowing it for the end takes a mapmaker's eye.
  {
    kind: 'fixture.ww_req_road_end',
    type: 'vigil',
    secret: {
      radius: 40,
      flag: WW_REQUEST_FLAGS.roadEnd,
      need: { skill: 'skill.cartography', points: 20 },
    },
  },
];
