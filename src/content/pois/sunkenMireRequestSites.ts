import type { FixtureDef } from '../world/fixtures';
import { BOG_COURT_BUILT, WEIR_BUILT } from '../world/dungeons/sunkenMire';

/**
 * Places Sunken Mire's requests and quest lines send people to (POW-M9-03 part B). Region tiles.
 * Most are `site` fixtures read by the requests' `use` step, which counts each spot once and, where
 * the job asks for it, spends what is brought. Each kind's step text is `<kind>.step` in
 * `strings/requests.ts`.
 */
export const SM_REQUEST_FLAGS = {
  // r4: over the eel shallows, up on stilts.
  crossing: 'request.sm_stilt_crossing',
} as const;

export const SM_SITES = {
  lamp: 'fixture.sm_req_lamp',
  stake: 'fixture.sm_req_stake',
  gauge: 'fixture.sm_req_gauge',
  hexcap: 'fixture.sm_req_hexcap',
  stack: 'fixture.sm_req_peat_stack',
  sick: 'fixture.sm_req_sick_traveler',
  mark: 'fixture.sm_req_court_mark',
  figure: 'fixture.sm_req_peat_figure',
  records: 'fixture.sm_req_court_records',
  gate: 'fixture.sm_req_jammed_gate',
  gap: 'fixture.sm_req_plank_gap',
} as const;

/** The three water posts south of Stiltwater (The Water Climbs), read by a `read` step. */
export const SM_WATER_POSTS = [
  'fixture.sm_water_post_1',
  'fixture.sm_water_post_2',
  'fixture.sm_water_post_3',
] as const;

const all = (kind: string, spots: readonly (readonly [number, number])[]) =>
  spots.map(([x, y]) => ({ kind, x, y }));

export const SM_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The Duckwalk's lamps nearest the town (r1): one spot beside each. Ten of the thirteen will do.
  ...all(SM_SITES.lamp, [
    [139, 113],
    [163, 115],
    [176, 112],
    [200, 115],
    [224, 112],
    [244, 110],
    [117, 124],
    [114, 144],
    [110, 167],
    [109, 186],
    [171, 240],
    [187, 239],
    [211, 240],
  ]),
  // Round the bad ground in the drowned wood, east of the town (r5).
  ...all(SM_SITES.stake, [
    [246, 143],
    [264, 147],
    [259, 165],
    [270, 176],
    [244, 156],
    [292, 146],
  ]),
  // The tide table's three gauges (r6): by the Weir's steps, at Lowlight's jetty, on Halfway's deck.
  ...all(SM_SITES.gauge, [
    [182, 47],
    [272, 241],
    [246, 305],
  ]),
  // A Hexcap asleep in the open, north of the drowned wood (r9).
  ...all(SM_SITES.hexcap, [[261, 116]]),
  // Peatcut's stacks, from the side the wind comes from (r12).
  ...all(SM_SITES.stack, [
    [40, 180],
    [43, 180],
    [46, 180],
    [55, 180],
    [40, 183],
    [43, 183],
    [46, 183],
    [52, 183],
  ]),
  // Off the road in the reeds, east of the town (r19).
  ...all(SM_SITES.sick, [[276, 195]]),
  // The clerks' chambers of the Bog Court (r20), and its record room (What the Peat Kept).
  { kind: SM_SITES.mark, ...BOG_COURT_BUILT.regionTile('c7', { x: 7, y: 3 }) },
  { kind: SM_SITES.records, ...BOG_COURT_BUILT.regionTile('c3', { x: 11, y: 9 }) },
  // In the cutting south of Peatcut (What the Peat Kept).
  ...all(SM_SITES.figure, [[46, 222]]),
  // The Weir's drained race (The Water Climbs).
  { kind: SM_SITES.gate, ...WEIR_BUILT.regionTile('w4', { x: 9, y: 4 }) },
  // South from Peatcut over the quaking bog (Planks to the Last Posts), the last two on the old line.
  ...all(SM_SITES.gap, [
    [62, 262],
    [60, 274],
    [60, 286],
    [57, 298],
    [56, 310],
    [54, 320],
    [46, 337],
    [36, 337],
  ]),
  { kind: SM_WATER_POSTS[0], x: 180, y: 232 },
  { kind: SM_WATER_POSTS[1], x: 176, y: 262 },
  { kind: SM_WATER_POSTS[2], x: 170, y: 290 },
  // Knee-deep, out in the eel shallows (r4).
  { kind: 'fixture.sm_req_crossing', x: 330, y: 130 },
];

const site = (kind: string, sprite?: string, size = 8): FixtureDef => ({
  kind,
  type: 'site',
  ...(sprite ? { sprite, size } : {}),
});

export const SM_REQUEST_FIXTURES: readonly FixtureDef[] = [
  // The lamp and the peat stack are tiles of the stamps they stand by; the spot itself has no picture.
  site(SM_SITES.lamp),
  site(SM_SITES.stack),
  site(SM_SITES.stake, 'prop.sm_stake'),
  site(SM_SITES.gauge, 'prop.sm_gauge'),
  site(SM_SITES.hexcap, 'prop.sm_hexcap_asleep', 10),
  site(SM_SITES.sick, 'prop.sm_sick_traveler', 12),
  site(SM_SITES.mark, 'prop.tablet', 12),
  site(SM_SITES.records, 'prop.tablet', 12),
  site(SM_SITES.figure, 'prop.sm_peat_figure', 12),
  site(SM_SITES.gate, 'prop.sm_jammed_gate', 14),
  site(SM_SITES.gap, 'prop.sm_plank_gap'),
  ...SM_WATER_POSTS.map((kind): FixtureDef => ({
    kind,
    type: 'tablet',
    sprite: 'prop.sm_gauge',
    size: 8,
  })),
  {
    kind: 'fixture.sm_req_crossing',
    type: 'vigil',
    secret: { radius: 72, flag: SM_REQUEST_FLAGS.crossing, stilts: true },
  },
];
