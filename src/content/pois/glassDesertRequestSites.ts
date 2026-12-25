import type { FixtureDef } from '../world/fixtures';

/**
 * Places the Glass Desert's requests and quest lines send people to (POW-M9-07 part B). Region tiles.
 * Most are `site` fixtures read by the requests' `use` step, which counts each spot once and, where the
 * job asks for it, spends what is brought. Each kind's step text is `<kind>.step` in the region's
 * request strings.
 */
export const GD_SITES = {
  pole: 'fixture.gd_req_pole',
  wheel: 'fixture.gd_req_wheel',
  wall: 'fixture.gd_req_wall',
  bed: 'fixture.gd_req_bed',
  lamp: 'fixture.gd_req_lamp',
  track: 'fixture.gd_req_track',
  marker: 'fixture.gd_req_marker',
  gauge: 'fixture.gd_req_gauge',
  dig: 'fixture.gd_req_dig',
  names1: 'fixture.gd_req_names_west',
  names2: 'fixture.gd_req_names_east',
  fallen: 'fixture.gd_req_fallen_stone',
  gate: 'fixture.gd_req_name_gate',
  tip: 'fixture.gd_req_wagon_tip',
  side: 'fixture.gd_req_wagon_side',
  board: 'fixture.gd_req_wagon_board',
  check: 'fixture.gd_req_map_check',
  spring: 'fixture.gd_req_spring',
  table: 'fixture.gd_req_table',
} as const;

/** The well nobody had drawn: it is there once it has been dug (quest line The Fourth Well). */
export const GD_FOURTH_WELL = 'fixture.gd_fourth_well';
/** The request that digs it. */
export const GD_WELL_REQUEST = 'request.well_dig';

/** The six stones of the old city that Idris's Trial reads (`skills/glassDesertTrials`). */
export const GD_CITY_STONES = [
  'fixture.gd_city_stone_1',
  'fixture.gd_city_stone_2',
  'fixture.gd_city_stone_3',
  'fixture.gd_city_stone_4',
  'fixture.gd_city_stone_5',
  'fixture.gd_city_stone_6',
] as const;

const all = (kind: string, spots: readonly (readonly [number, number])[]) =>
  spots.map(([x, y]) => ({ kind, x, y }));

export const GD_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // Bare poles along the Drover's Line (r3). Five of the six will do.
  ...all(GD_SITES.pole, [
    [212, 277],
    [262, 276],
    [138, 222],
    [152, 152],
    [236, 139],
    [290, 150],
  ]),
  // The wheels of a wagon up to its axles, south of West Well (r8).
  ...all(GD_SITES.wheel, [
    [147, 283],
    [153, 283],
    [147, 286],
    [153, 286],
  ]),
  // Carved walls in the buried city (r13). Four of the six will do.
  ...all(GD_SITES.wall, [
    [176, 173],
    [210, 173],
    [244, 180],
    [244, 207],
    [176, 233],
    [210, 237],
  ]),
  // The seedling beds of the oasis gardens (r15).
  ...all(GD_SITES.bed, [
    [209, 315],
    [212, 315],
    [215, 315],
    [218, 315],
    [211, 318],
  ]),
  // The lamps of Lantern Steps, a step below each (r18). Six of the seven will do.
  ...all(GD_SITES.lamp, [
    [325, 235],
    [331, 235],
    [338, 235],
    [344, 235],
    [326, 243],
    [333, 243],
    [341, 243],
  ]),
  // Tracks in the dunes west of the shade cliffs (r21). Four of the six will do.
  ...all(GD_SITES.track, [
    [304, 228],
    [286, 248],
    [280, 226],
    [302, 216],
    [268, 240],
    [284, 206],
  ]),
  // Where the Society's survey pegs go, round its hall (r25).
  ...all(GD_SITES.marker, [
    [54, 90],
    [96, 62],
    [92, 112],
    [58, 126],
  ]),
  // The Fourth Well: the gauge stone at each well, and the place that is on no map.
  ...all(GD_SITES.gauge, [
    [178, 338],
    [114, 276],
    [210, 116],
  ]),
  ...all(GD_SITES.dig, [[44, 78]]),
  { kind: GD_FOURTH_WELL, x: 44, y: 76 },
  // Forty Names: the stones on each side of the city's gate, the one that fell, and the gate itself.
  ...all(GD_SITES.names1, [
    [199, 218],
    [202, 218],
    [199, 221],
    [202, 221],
  ]),
  ...all(GD_SITES.names2, [
    [214, 218],
    [217, 218],
    [214, 221],
    [217, 221],
  ]),
  ...all(GD_SITES.fallen, [[190, 252]]),
  ...all(GD_SITES.gate, [[208, 220]]),
  // What the Storm Took: a wagon under a dune, a little more of it each time.
  ...all(GD_SITES.tip, [[100, 164]]),
  ...all(GD_SITES.side, [[103, 166]]),
  ...all(GD_SITES.board, [[100, 168]]),
  // A Corrected Map: three things the sheet is sure of, and one it leaves out.
  ...all(GD_SITES.check, [
    [214, 88],
    [120, 132],
    [100, 226],
  ]),
  ...all(GD_SITES.spring, [[134, 60]]),
  // Bread by Lamplight: two ends of one table, on the road under Lantern Steps.
  ...all(GD_SITES.table, [
    [305, 262],
    [309, 262],
  ]),
  // The old city's stones (Idris's Trial).
  { kind: GD_CITY_STONES[0], x: 186, y: 182 },
  { kind: GD_CITY_STONES[1], x: 228, y: 184 },
  { kind: GD_CITY_STONES[2], x: 162, y: 206 },
  { kind: GD_CITY_STONES[3], x: 252, y: 214 },
  { kind: GD_CITY_STONES[4], x: 194, y: 238 },
  { kind: GD_CITY_STONES[5], x: 226, y: 248 },
];

const site = (kind: string, sprite?: string, size = 8): FixtureDef => ({
  kind,
  type: 'site',
  ...(sprite ? { sprite, size } : {}),
});

export const GD_REQUEST_FIXTURES: readonly FixtureDef[] = [
  // The lamps, the garden beds and the city's gate are drawn by the ground they stand on.
  site(GD_SITES.lamp),
  site(GD_SITES.bed),
  site(GD_SITES.gate),
  site(GD_SITES.pole, 'prop.gd_bare_pole'),
  site(GD_SITES.wheel, 'prop.gd_stuck_wheel'),
  site(GD_SITES.wall, 'prop.gd_carved_wall', 12),
  site(GD_SITES.track, 'prop.gd_prints'),
  site(GD_SITES.marker, 'prop.gd_peg_hole'),
  site(GD_SITES.gauge, 'prop.gd_gauge', 8),
  site(GD_SITES.dig, 'prop.gd_damp_sand'),
  site(GD_SITES.names1, 'prop.gd_name_stone', 10),
  site(GD_SITES.names2, 'prop.gd_name_stone', 10),
  site(GD_SITES.fallen, 'prop.gd_name_stone', 10),
  site(GD_SITES.tip, 'prop.gd_wagon_tip'),
  site(GD_SITES.side, 'prop.gd_wagon_side', 12),
  site(GD_SITES.board, 'prop.gd_wagon_board', 10),
  site(GD_SITES.check, 'prop.gd_map_mark'),
  site(GD_SITES.spring, 'prop.gd_spring', 10),
  site(GD_SITES.table, 'prop.gd_low_table', 12),
  // It cools and fills a skin like any well, once it has been dug.
  {
    kind: GD_FOURTH_WELL,
    type: 'well',
    sprite: 'prop.gd_well',
    size: 0,
    present: { request: GD_WELL_REQUEST },
  },
  ...GD_CITY_STONES.map((kind): FixtureDef => ({
    kind,
    type: 'tablet',
    sprite: 'prop.tablet',
    size: 12,
  })),
];
