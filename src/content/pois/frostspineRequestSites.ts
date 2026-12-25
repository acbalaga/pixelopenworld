import type { FixtureDef } from '../world/fixtures';
import { UNDERSNOW_BUILT } from '../world/dungeons/frostspine';
import { flameBowl, shrine } from '../world/dungeons/parts';

/**
 * Places Frostspine's requests and quest lines send people to (POW-M9-05 part B). Region tiles. Most
 * are `site` fixtures read by the requests' `use` step, which counts each spot once and, where the job
 * asks for it, spends what is brought. Each kind's step text is `<kind>.step` in the region's request
 * strings.
 */
export const FS_REQUEST_FLAGS = {
  /** The Great Hearth was given a flame carried down from the summit. */
  hearth: 'request.fs_new_flame',
} as const;

export const FS_SITES = {
  trap: 'fixture.fs_req_trap',
  shelf: 'fixture.fs_req_hut_shelf',
  climber: 'fixture.fs_req_climber',
  brazier: 'fixture.fs_req_brazier',
  beam: 'fixture.fs_req_bell_beam',
  lamb: 'fixture.fs_req_lamb',
  comb: 'fixture.fs_req_comb',
  view: 'fixture.fs_req_view',
  flag: 'fixture.fs_req_flag',
  camp1: 'fixture.fs_req_camp_1',
  camp2: 'fixture.fs_req_camp_2',
  camp3: 'fixture.fs_req_camp_3',
  top: 'fixture.fs_req_summit_book',
  doorName: 'fixture.fs_req_door_name',
  wall: 'fixture.fs_req_name_wall',
  hut1: 'fixture.fs_req_hut_1',
  hut2: 'fixture.fs_req_hut_2',
  hut3: 'fixture.fs_req_hut_3',
  hut4: 'fixture.fs_req_hut_4',
} as const;

/** The flame that burns on the summit, and the bowl of the Great Hearth it is carried to. */
export const FS_SUMMIT_FIRE = 'fixture.fs_summit_fire';
export const FS_HEARTH_BOWL = 'fixture.fs_hearth_bowl';

const all = (kind: string, spots: readonly (readonly [number, number])[]) =>
  spots.map(([x, y]) => ({ kind, x, y }));

export const FS_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The guesthouse yard, round the cellar hatch (r2).
  ...all(FS_SITES.trap, [
    [239, 238],
    [244, 239],
    [235, 240],
  ]),
  // The third hut, on the Ledgewalk (r5).
  ...all(FS_SITES.shelf, [[304, 140]]),
  // Out on the White, a long way from the rope (r6).
  ...all(FS_SITES.climber, [[178, 43]]),
  // Beside the Lantern Road's braziers nearest the town (r8). Six of the nine will do.
  ...all(FS_SITES.brazier, [
    [195, 299],
    [207, 292],
    [211, 268],
    [152, 204],
    [139, 195],
    [116, 182],
    [148, 194],
    [151, 170],
    [268, 212],
  ]),
  // The old warning bell above the crags (r9): up the wall, and on its beam.
  ...all(FS_SITES.beam, [[53, 84]]),
  // In the pines and the pasture round Snowline (r10). Five of the six will do.
  ...all(FS_SITES.lamb, [
    [120, 262],
    [138, 258],
    [75, 296],
    [106, 297],
    [56, 306],
    [142, 298],
  ]),
  // In the pens at Snowline (r11).
  ...all(FS_SITES.comb, [
    [120, 335],
    [122, 333],
    [121, 338],
    [118, 336],
    [123, 336],
  ]),
  // Three high ledges of the Ledgewalk (r18).
  ...all(FS_SITES.view, [
    [321, 99],
    [334, 133],
    [329, 152],
  ]),
  // Up the Guides' Wall, ledge by ledge (r20).
  ...all(FS_SITES.flag, [
    [156, 142],
    [155, 133],
    [155, 125],
    [150, 117],
    [156, 115],
  ]),
  // First Up: at the foot of the Guides' Wall, over its top, and under the last climb.
  ...all(FS_SITES.camp1, [[156, 148]]),
  ...all(FS_SITES.camp2, [[153, 113]]),
  ...all(FS_SITES.camp3, [[144, 96]]),
  ...all(FS_SITES.top, [[145, 74]]),
  // Names Under Snow: beside four doors of the buried village, and a wall of the cloister.
  ...(
    [
      ['u1', 4, 6],
      ['u3', 5, 8],
      ['u4', 5, 3],
      ['u5', 4, 10],
    ] as const
  ).map(([room, x, y]) => ({
    kind: FS_SITES.doorName,
    ...UNDERSNOW_BUILT.regionTile(room, { x, y }),
  })),
  ...all(FS_SITES.wall, [
    [212, 192],
    [214, 192],
    [216, 192],
    [218, 192],
  ]),
  // The Winter Road: the huts from the south road to the pass.
  ...all(FS_SITES.hut1, [[240, 340]]),
  ...all(FS_SITES.hut2, [[66, 302]]),
  ...all(FS_SITES.hut3, [[78, 212]]),
  ...all(FS_SITES.hut4, [[44, 146]]),
  // The Fire That Never Went Out.
  { kind: FS_SUMMIT_FIRE, x: 143, y: 75 },
  { kind: FS_HEARTH_BOWL, x: 217, y: 207 },
];

const site = (kind: string, sprite?: string, size = 8): FixtureDef => ({
  kind,
  type: 'site',
  ...(sprite ? { sprite, size } : {}),
});

export const FS_REQUEST_FIXTURES: readonly FixtureDef[] = [
  // The road's braziers, the pens' animals and the cloister wall are drawn already.
  site(FS_SITES.brazier),
  site(FS_SITES.trap, 'prop.fs_trap'),
  site(FS_SITES.shelf, 'prop.fs_stores', 12),
  site(FS_SITES.climber, 'prop.fs_climber', 12),
  site(FS_SITES.beam, 'prop.fs_bell_beam', 12),
  site(FS_SITES.lamb, 'prop.fs_lamb', 10),
  site(FS_SITES.comb, 'prop.fs_combed', 12),
  site(FS_SITES.view, 'prop.fs_easel', 10),
  site(FS_SITES.flag, 'prop.fs_flag_hole'),
  site(FS_SITES.camp1, 'prop.fs_camp_mark'),
  site(FS_SITES.camp2, 'prop.fs_camp_mark'),
  site(FS_SITES.camp3, 'prop.fs_camp_mark'),
  site(FS_SITES.top, 'prop.tablet', 10),
  site(FS_SITES.doorName, 'prop.tablet', 10),
  site(FS_SITES.wall, 'prop.fs_name_wall', 12),
  site(FS_SITES.hut1, 'prop.fs_stores', 12),
  site(FS_SITES.hut2, 'prop.fs_stores', 12),
  site(FS_SITES.hut3, 'prop.fs_stores', 12),
  site(FS_SITES.hut4, 'prop.fs_stores', 12),
  shrine('fs_summit_fire'),
  // The bowl before the Great Hearth remembers the flame that was carried down to it.
  flameBowl('fs_hearth_bowl', { runs: 5 * 1800, setsFlag: FS_REQUEST_FLAGS.hearth }),
];
