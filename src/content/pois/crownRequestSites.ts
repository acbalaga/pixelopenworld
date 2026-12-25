import type { FixtureDef } from '../world/fixtures';

/**
 * Places the Crown's requests and quest lines send people to (POW-M9-08, regions/08-the-crown). Region
 * tiles. Each is a `site` fixture read by the requests' `use` step, which counts each spot once and,
 * where the job asks for it, spends what is brought. Each kind's step text is `<kind>.step` in the
 * region's request strings.
 */
export const CR_SITES = {
  gateLamp: 'fixture.cr_req_gate_lamp',
  mark: 'fixture.cr_req_landing_mark',
  kite: 'fixture.cr_req_kite_post',
  sapling: 'fixture.cr_req_sapling_bed',
  pack: 'fixture.cr_req_lost_pack',
  ledge: 'fixture.cr_req_ledge_post',
  kettle: 'fixture.cr_req_camp_pot',
  bedding: 'fixture.cr_req_camp_bed',
  timber: 'fixture.cr_req_camp_bench',
  supper: 'fixture.cr_req_camp_supper',
  roster: 'fixture.cr_req_roster',
  desk: 'fixture.cr_req_order_desk',
  post: 'fixture.cr_req_gate_post',
  chalk: 'fixture.cr_req_chalk_mark',
  anchor: 'fixture.cr_req_anchor',
  sack: 'fixture.cr_req_mail_sack',
} as const;

const all = (kind: string, spots: readonly (readonly [number, number])[]) =>
  spots.map(([x, y]) => ({ kind, x, y }));

export const CR_REQUEST_SITES: readonly { kind: string; x: number; y: number }[] = [
  // The four lamps of the western gate, a step below each (r1).
  ...all(CR_SITES.gateLamp, [
    [14, 205],
    [14, 213],
    [20, 205],
    [20, 213],
  ]),
  // What the ferrymen cut into the edge at each landing (r5). Four of the six will do.
  ...all(CR_SITES.mark, [
    [95, 123],
    [127, 71],
    [288, 67],
    [288, 134],
    [150, 192],
    [208, 192],
  ]),
  // Posts in the open wind (r7). Three of the five will do.
  ...all(CR_SITES.kite, [
    [49, 77],
    [38, 238],
    [335, 67],
    [266, 176],
    [209, 346],
  ]),
  // The clearing by the lodge (r10).
  ...all(CR_SITES.sapling, [
    [334, 284],
    [336, 285],
    [338, 283],
    [340, 285],
    [342, 284],
  ]),
  // Packs put down in the streets below, and never picked up (r14). Four of the six will do.
  ...all(CR_SITES.pack, [
    [114, 405],
    [133, 405],
    [171, 440],
    [209, 405],
    [247, 440],
    [266, 405],
  ]),
  // The caravan ledge, on its open side (r15). Five of the six will do.
  ...all(CR_SITES.ledge, [
    [6, 301],
    [17, 307],
    [20, 301],
    [27, 301],
    [34, 301],
    [10, 307],
  ]),
  // The Fire in the Middle: where each piece of the camp is to go, round the Cold Forge.
  ...all(CR_SITES.kettle, [[191, 247]]),
  ...all(CR_SITES.bedding, [
    [182, 248],
    [185, 249],
  ]),
  ...all(CR_SITES.timber, [
    [199, 249],
    [202, 250],
    [204, 248],
  ]),
  ...all(CR_SITES.supper, [[196, 245]]),
  // Off Duty: the boards the garrison was posted from, the desk it was all signed at, and the post.
  ...all(CR_SITES.roster, [
    [107, 296],
    [137, 231],
    [67, 294],
  ]),
  ...all(CR_SITES.desk, [[190, 405]]),
  ...all(CR_SITES.post, [[19, 211]]),
  // The Same Stone: chalk on the shore, a line of it for every year, and what the stone hung from.
  ...all(CR_SITES.chalk, [
    [260, 195],
    [266, 195],
    [260, 198],
  ]),
  ...all(CR_SITES.anchor, [[233, 421]]),
  // Eleven Home: the bag of letters that never went down the hill.
  ...all(CR_SITES.sack, [[152, 440]]),
];

const site = (kind: string, sprite?: string, size = 8): FixtureDef => ({
  kind,
  type: 'site',
  ...(sprite ? { sprite, size } : {}),
});

/** Where a piece of the camp will stand, drawn on the ground until it does. */
const outline = (kind: string, request: string): FixtureDef => ({
  ...site(kind, 'prop.cr_camp_outline', 10),
  present: { undone: request },
});

export const CR_REQUEST_FIXTURES: readonly FixtureDef[] = [
  // The gate's lamps and its post are drawn by the ground they stand on.
  site(CR_SITES.gateLamp),
  site(CR_SITES.post),
  site(CR_SITES.mark, 'prop.cr_landing_mark'),
  site(CR_SITES.kite, 'prop.cr_kite_post'),
  site(CR_SITES.sapling, 'prop.cr_sapling_bed'),
  site(CR_SITES.pack, 'prop.cr_lost_pack'),
  site(CR_SITES.ledge, 'prop.cr_ledge_post'),
  outline(CR_SITES.kettle, 'request.cr_fire_pot'),
  outline(CR_SITES.bedding, 'request.cr_fire_bed'),
  outline(CR_SITES.timber, 'request.cr_fire_bench'),
  site(CR_SITES.supper),
  site(CR_SITES.roster, 'prop.cr_roster', 10),
  site(CR_SITES.desk, 'prop.cr_order_desk', 12),
  site(CR_SITES.chalk, 'prop.cr_chalk_mark'),
  site(CR_SITES.anchor, 'prop.cr_anchor', 12),
  site(CR_SITES.sack, 'prop.cr_mail_sack'),
];
