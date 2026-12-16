/**
 * Whisperwood's four dungeons (POW-M8-03 part B, regions/02-whisperwood section 8), on the M4-08
 * framework and built with `defineDungeon` as Dawnmeadow's are. Their rooms sit in the rock under
 * the region, in chunk rows 12 to 15, on 32 tile cells. Each teaches one idea, twists it, tests it
 * at the boss, and keeps one secret for a return visit.
 *
 * - The Wending: finding the way. Rooms loop on each other, and the fog lifts and falls on the
 *   tide's clock (`balance/dungeons` TIDE): passages that show while it is lifted, others while it
 *   is down, and a room that is there only while it is down. Boss: the Mothwife, in the dark.
 * - Spinner's Deep: sticking and cutting. Webs are cut (heavy) or burnt (Ember), or crept past
 *   (Stealth). Harvesting the right strands (Foraging 20) lets a rope down. Boss: Mother Gloom.
 * - The Hollow Oak: height and aim. Targets shot with an arrow or any bolt lower bridges and
 *   ladders. A fall drops one floor. Boss: the Canopy Talon, grounded by shooting its perch posts.
 * - The Greywater Causeway (the pass): fog and sound. Dark gatehouses, where only telegraphs show.
 *   Boss: the Veiled Stag. The other way: the six Warden's Lanterns lit in the song's order, then a
 *   Fine moss cake and Taming 30 at its resting stone.
 *
 * Ideas the framework has no rule for yet (a hung lantern marking a room as known, a Cartography
 * map of true links, webs that carry a tremor, the stag's hoofprints and its blinding fog) are
 * built as far as the rules reach. The PR lists them as follow-ups.
 */
import type { FixtureDef } from '../fixtures';
import { defineDungeon, type RoomSpec } from './build';
import type { DungeonEdge } from './types';

/** The six Warden's Lanterns of the causeway, in the order the Wardens' old song names them. */
export const LANTERN_ORDER: readonly number[] = [4, 1, 6, 2, 5, 3];

/** Where each dungeon's grid starts: chunk rows 12 and 13 for three, 14 and 15 for the pass. */
export const WENDING_ORIGIN = { x: 0, y: 12 * 32 } as const;
export const SPINNERS_ORIGIN = { x: 4 * 32, y: 12 * 32 } as const;
export const HOLLOW_OAK_ORIGIN = { x: 7 * 32, y: 12 * 32 } as const;
export const GREYWATER_ORIGIN = { x: 0, y: 14 * 32 } as const;

/** Mouths in the open world, region tiles of the portal, and the stamp that marks each. */
export const WW_DUNGEON_MOUTHS = {
  // Under the Wending's wood, north of Mossgate.
  wending: { stamp: 'dg_mouth_arch', x: 220, y: 99 },
  // Under the Hollow Oak's south roots.
  spinners: { stamp: 'dg_mouth_arch', x: 289, y: 226 },
} as const;
/**
 * The causeway's way in: midway along its stones, where they go down into a drowned gatehouse.
 * A portal on the causeway itself, with no stamp of its own (the causeway's stamp is there).
 */
export const GREYWATER_DOOR = { x: 45, y: 268 } as const;
/** The Hollow Oak's way in is the hollow at the foot of its trunk (the `hollow_oak` stamp's dirt). */
export const HOLLOW_OAK_DOOR = { x: 299, y: 211 } as const;
/** Where the causeway's way out comes into the landing yard, and the Reedwalk's door to the toll room. */
export const GREYWATER_YARD = { x: 10, y: 266 } as const;
export const TOLL_DOOR = { x: 46, y: 289 } as const;

const column = (x: number, y0: number, y1: number, gaps: readonly number[] = []) =>
  Array.from({ length: y1 - y0 + 1 }, (_v, i): [number, number] => [x, y0 + i]).filter(
    ([, y]) => !gaps.includes(y),
  );
const row = (y: number, x0: number, x1: number, gaps: readonly number[] = []) =>
  Array.from({ length: x1 - x0 + 1 }, (_v, i): [number, number] => [x0 + i, y]).filter(
    ([x]) => !gaps.includes(x),
  );

const open = (
  from: string,
  to: string,
  at: [number, number],
  arrive: [number, number],
  extra: Partial<DungeonEdge> = {},
): DungeonEdge => ({
  from,
  to,
  kind: 'open',
  at: { x: at[0], y: at[1] },
  arrive: { x: arrive[0], y: arrive[1] },
  ...extra,
});

const chest = (
  dungeon: string,
  kind: string,
  loot: NonNullable<FixtureDef['loot']>,
  extra: Partial<FixtureDef> = {},
): FixtureDef => ({
  kind,
  type: 'chest',
  dungeon,
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...extra,
});

const gate = (kind: string, more: Partial<FixtureDef>): FixtureDef => ({
  kind,
  type: 'gate',
  sprite: 'prop.gate',
  size: 16,
  ...more,
});

// ---------------------------------------------------------------------------------------------
// The Wending
// ---------------------------------------------------------------------------------------------

const WD = 'dungeon.wending';

const WENDING_ROOMS: readonly RoomSpec[] = [
  {
    id: 'w1',
    col: 0,
    row: 0,
    w: 18,
    h: 12,
    objects: [
      { x: 4, y: 3, kind: 'spawner.wdg_rootling' },
      { x: 13, y: 3, kind: 'spawner.wdg_rootling' },
      { x: 3, y: 9, kind: 'fixture.rest_point' },
    ],
    extra: { start: { x: 9, y: 8 } },
  },
  {
    // The first fog room: dark, and it leads both on and back round.
    id: 'w2',
    col: 1,
    row: 0,
    w: 20,
    h: 14,
    walls: [...row(7, 4, 15, [9, 10])],
    objects: [
      { x: 5, y: 3, kind: 'spawner.wdg_hush_bat' },
      { x: 7, y: 4, kind: 'spawner.wdg_hush_bat' },
      { x: 14, y: 10, kind: 'spawner.wdg_rootling' },
    ],
    extra: { dark: true },
  },
  {
    // The fog wall: a wall of stone with two ways through, one open while the fog is lifted and
    // one while it is down, and in the north-east corner a closet that opens only while it is down.
    id: 'w3',
    col: 2,
    row: 0,
    w: 20,
    h: 14,
    walls: [...column(12, 1, 12, [3, 10]), ...row(4, 13, 18, [16])],
    objects: [
      { x: 12, y: 3, kind: 'fixture.wd_fog_low' },
      { x: 12, y: 10, kind: 'fixture.wd_fog_high' },
      { x: 16, y: 4, kind: 'fixture.wd_fog_high' },
      { x: 5, y: 5, kind: 'spawner.wdg_hush_bat' },
      { x: 7, y: 6, kind: 'spawner.wdg_hush_bat' },
      { x: 15, y: 9, kind: 'spawner.wdg_rootling' },
    ],
    extra: { dark: true },
  },
  {
    // The fog hall, where the loop closes: back to the first fog room or on to the wall.
    id: 'w4',
    col: 1,
    row: 1,
    w: 20,
    h: 14,
    objects: [
      { x: 6, y: 4, kind: 'spawner.wdg_rootling' },
      { x: 13, y: 9, kind: 'spawner.wdg_rootling' },
      { x: 10, y: 6, kind: 'fixture.rest_point' },
      { x: 3, y: 11, kind: 'fixture.wd_chest_hall' },
    ],
  },
  {
    // The Mothwife's hollow: dark, with four braziers that Ember lights to burn the fog off her.
    id: 'w5',
    col: 2,
    row: 1,
    w: 22,
    h: 16,
    objects: [
      { x: 11, y: 6, kind: 'spawner.wd_mothwife' },
      { x: 3, y: 3, kind: 'fixture.wd_brazier' },
      { x: 18, y: 3, kind: 'fixture.wd_brazier' },
      { x: 3, y: 12, kind: 'fixture.wd_brazier' },
      { x: 18, y: 12, kind: 'fixture.wd_brazier' },
      { x: 11, y: 13, kind: 'fixture.wd_chest_boss' },
    ],
    extra: { dark: true },
  },
  {
    // The room that is there only while the fog is down (the return secret).
    id: 'w6',
    col: 3,
    row: 0,
    w: 14,
    h: 10,
    objects: [
      { x: 7, y: 3, kind: 'fixture.wd_chest_secret' },
      // A fragment slot, empty (WW-F05). Lore arrives in M10.
      { x: 11, y: 5, kind: 'marker.fragment.ww_f05' },
    ],
  },
];

const WENDING_EDGES: readonly DungeonEdge[] = [
  open('w1', 'w2', [16, 5], [1, 5]),
  open('w2', 'w3', [18, 4], [1, 4]),
  open('w2', 'w4', [10, 12], [10, 1]),
  // The loop: the hall comes out on the near side of the fog wall.
  open('w3', 'w4', [5, 12], [18, 6]),
  // Past the fog wall to the Mothwife.
  open('w3', 'w5', [18, 7], [1, 7]),
  // Through the closet, while the fog is down.
  open('w3', 'w6', [17, 1], [7, 8]),
];

const WENDING_PARTS: FixtureDef[] = [
  gate('fixture.wd_fog_low', { tide: 'low' }),
  gate('fixture.wd_fog_high', { tide: 'high' }),
  {
    kind: 'fixture.wd_brazier',
    type: 'torch',
    sprite: 'prop.torch',
    size: 8,
    onElement: { ember: 'open' },
  },
  chest(WD, 'fixture.wd_chest_hall', {
    items: [{ item: 'item.lantern_oil', qty: 2 }],
    coin: 60,
  }),
  chest(
    WD,
    'fixture.wd_chest_boss',
    {
      items: [
        { item: 'item.silk_floss', qty: 4 },
        { item: 'item.spark_dust', qty: 2 },
      ],
      coin: 160,
    },
    { needsFlag: 'cleared:boss.mothwife' },
  ),
  chest(WD, 'fixture.wd_chest_secret', {
    items: [{ item: 'item.potion_focus', qty: 2 }],
    coin: 90,
  }),
];

export const WENDING_BUILT = defineDungeon({
  id: WD,
  prefix: 'wd',
  origin: WENDING_ORIGIN,
  rooms: WENDING_ROOMS,
  edges: WENDING_EDGES,
  mouth: {
    at: { x: WW_DUNGEON_MOUTHS.wending.x + 1, y: WW_DUNGEON_MOUTHS.wending.y + 1 },
    exit: { x: 9, y: 9 },
    kind: 'fixture.wd_mouth',
    exitKind: 'fixture.wd_exit',
  },
  def: {
    skills: [],
    entrance: 'w1',
    boss: 'boss.mothwife',
    region: 'whisperwood',
    estMinutes: 30,
  },
  parts: WENDING_PARTS,
});

// ---------------------------------------------------------------------------------------------
// Spinner's Deep
// ---------------------------------------------------------------------------------------------

const SP = 'dungeon.spinners_deep';

const SPINNERS_ROOMS: readonly RoomSpec[] = [
  {
    id: 's1',
    col: 0,
    row: 0,
    w: 18,
    h: 12,
    objects: [
      { x: 4, y: 4, kind: 'spawner.wdg_gloom_spider' },
      { x: 13, y: 4, kind: 'spawner.wdg_gloom_spider' },
    ],
    extra: { start: { x: 9, y: 8 } },
  },
  {
    // The web hall: a curtain of web across the way, cut or burnt.
    id: 's2',
    col: 1,
    row: 0,
    w: 20,
    h: 14,
    walls: column(10, 1, 12, [5, 6, 7]),
    objects: [
      { x: 10, y: 5, kind: 'fixture.sp_web' },
      { x: 10, y: 6, kind: 'fixture.sp_web' },
      { x: 10, y: 7, kind: 'fixture.sp_web' },
      { x: 5, y: 3, kind: 'spawner.wdg_gloom_spider' },
      { x: 15, y: 10, kind: 'spawner.wdg_gloom_spider' },
    ],
    extra: { dark: true },
  },
  {
    // The silk gallery: strands to harvest (Foraging 20) let a rope down to the lower gallery.
    id: 's3',
    col: 2,
    row: 0,
    w: 20,
    h: 14,
    walls: row(9, 13, 18, [15]),
    objects: [
      { x: 10, y: 3, kind: 'fixture.sp_silk' },
      { x: 15, y: 9, kind: 'fixture.sp_rope' },
      { x: 5, y: 6, kind: 'spawner.wdg_gloom_spider' },
      { x: 4, y: 11, kind: 'fixture.rest_point' },
    ],
  },
  {
    // The lower gallery, down the rope.
    id: 's4',
    col: 2,
    row: 1,
    w: 16,
    h: 10,
    objects: [
      { x: 8, y: 3, kind: 'fixture.sp_chest_gallery' },
      { x: 4, y: 5, kind: 'spawner.wdg_gloom_spider' },
    ],
  },
  {
    // Mother Gloom's web: she hangs from the roof on two anchor strands.
    id: 's5',
    col: 0,
    row: 1,
    w: 22,
    h: 16,
    objects: [
      { x: 11, y: 6, kind: 'spawner.sp_gloom' },
      { x: 3, y: 3, kind: 'fixture.sp_anchor_a' },
      { x: 18, y: 3, kind: 'fixture.sp_anchor_b' },
      { x: 4, y: 13, kind: 'fixture.sp_chest_boss' },
    ],
  },
  {
    // The silk vault behind a sealed cocoon (Tailoring 25 unwinds it). The return secret.
    id: 's6',
    col: 1,
    row: 1,
    w: 12,
    h: 8,
    walls: row(4, 1, 10, [5]),
    objects: [
      { x: 5, y: 4, kind: 'fixture.sp_cocoon_gate' },
      { x: 9, y: 5, kind: 'fixture.sp_cocoon' },
      { x: 5, y: 2, kind: 'fixture.sp_chest_vault' },
      { x: 8, y: 2, kind: 'marker.fragment.ww_f06' },
    ],
  },
];

const SPINNERS_EDGES: readonly DungeonEdge[] = [
  open('s1', 's2', [16, 5], [1, 6]),
  // Past the web: cut, burnt, or (the edge below) crept round under Stealth.
  open('s2', 's3', [18, 6], [1, 6]),
  open('s1', 's3', [9, 1], [10, 12], { skill: 'skill.stealth' }),
  // The rope, once the strands are harvested.
  open('s3', 's4', [16, 12], [8, 1]),
  open('s3', 's5', [18, 4], [20, 8]),
  open('s5', 's6', [11, 14], [6, 6]),
];

const SPINNERS_PARTS: FixtureDef[] = [
  {
    kind: 'fixture.sp_web',
    type: 'breakable',
    sprite: 'prop.brush_wall',
    size: 16,
    breaksBy: ['heavy', 'ember'],
  },
  {
    kind: 'fixture.sp_anchor_a',
    type: 'breakable',
    sprite: 'prop.brush_wall',
    size: 16,
    breaksBy: ['heavy', 'ember', 'shot'],
  },
  {
    kind: 'fixture.sp_anchor_b',
    type: 'breakable',
    sprite: 'prop.brush_wall',
    size: 16,
    breaksBy: ['heavy', 'ember', 'shot'],
  },
  {
    kind: 'fixture.sp_silk',
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    latch: true,
    needs: { skill: 'skill.foraging', points: 20 },
  },
  gate('fixture.sp_rope', { plate: 'fixture.sp_silk' }),
  {
    kind: 'fixture.sp_cocoon',
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    latch: true,
    needs: { skill: 'skill.tailoring', points: 25 },
  },
  gate('fixture.sp_cocoon_gate', { plate: 'fixture.sp_cocoon' }),
  chest(SP, 'fixture.sp_chest_gallery', {
    items: [{ item: 'item.silk_floss', qty: 6 }],
    coin: 70,
  }),
  chest(
    SP,
    'fixture.sp_chest_boss',
    {
      items: [
        { item: 'item.silk_floss', qty: 5 },
        { item: 'item.nightshade', qty: 2 },
      ],
      coin: 160,
    },
    { needsFlag: 'cleared:boss.mother_gloom' },
  ),
  chest(SP, 'fixture.sp_chest_vault', {
    items: [{ item: 'item.silk_floss', qty: 10 }],
    coin: 120,
  }),
];

export const SPINNERS_BUILT = defineDungeon({
  id: SP,
  prefix: 'sp',
  origin: SPINNERS_ORIGIN,
  rooms: SPINNERS_ROOMS,
  edges: SPINNERS_EDGES,
  mouth: {
    at: { x: WW_DUNGEON_MOUTHS.spinners.x + 1, y: WW_DUNGEON_MOUTHS.spinners.y + 1 },
    exit: { x: 9, y: 9 },
    kind: 'fixture.sp_mouth',
    exitKind: 'fixture.sp_exit',
  },
  def: {
    // Webs are cut or burnt, or crept past.
    skills: ['skill.heavy_arms', 'skill.stealth'],
    entrance: 's1',
    boss: 'boss.mother_gloom',
    region: 'whisperwood',
    estMinutes: 30,
  },
  parts: SPINNERS_PARTS,
});

// ---------------------------------------------------------------------------------------------
// The Hollow Oak
// ---------------------------------------------------------------------------------------------

const HO = 'dungeon.hollow_oak';

const HOLLOW_OAK_ROOMS: readonly RoomSpec[] = [
  {
    id: 'h1',
    col: 0,
    row: 0,
    w: 18,
    h: 12,
    objects: [
      { x: 4, y: 4, kind: 'spawner.wdg_rootling' },
      { x: 13, y: 4, kind: 'spawner.wdg_rootling' },
    ],
    extra: { start: { x: 9, y: 8 } },
  },
  {
    // The first ring: a gap across the floor and a bridge drawn up. The target beside it lowers it.
    id: 'h2',
    col: 1,
    row: 0,
    w: 20,
    h: 14,
    walls: column(10, 1, 12, [6]),
    objects: [
      { x: 10, y: 6, kind: 'fixture.ho_bridge_a' },
      { x: 6, y: 2, kind: 'fixture.ho_target_a' },
      { x: 15, y: 4, kind: 'spawner.wdg_hollow_owl' },
    ],
  },
  {
    // The second ring: a ladder drawn up across the room. Its target lowers it.
    id: 'h3',
    col: 2,
    row: 0,
    w: 20,
    h: 14,
    walls: row(7, 1, 18, [9]),
    objects: [
      { x: 9, y: 7, kind: 'fixture.ho_ladder_b' },
      { x: 14, y: 10, kind: 'fixture.ho_target_b' },
      { x: 5, y: 3, kind: 'spawner.wdg_hollow_owl' },
      { x: 3, y: 11, kind: 'fixture.rest_point' },
    ],
  },
  {
    // The crown: the Canopy Talon and its two perch posts. In the north, behind a lip only
    // Athletics 25 climbs, the drop down the trunk's centre.
    id: 'h4',
    col: 1,
    row: 1,
    w: 22,
    h: 16,
    walls: [
      [10, 1],
      [12, 1],
      [10, 2],
      [12, 2],
    ],
    objects: [
      { x: 11, y: 7, kind: 'spawner.ho_talon' },
      { x: 4, y: 4, kind: 'fixture.ho_perch' },
      { x: 17, y: 4, kind: 'fixture.ho_perch' },
      { x: 11, y: 2, kind: 'fixture.ho_lip' },
      { x: 18, y: 13, kind: 'fixture.ho_chest_boss' },
    ],
  },
  {
    // The heartwood room at the base of the trunk (the return secret).
    id: 'h5',
    col: 2,
    row: 1,
    w: 14,
    h: 10,
    objects: [
      { x: 7, y: 3, kind: 'fixture.ho_chest_heart' },
      // A fragment slot, empty (WW-F08). Lore arrives in M10.
      { x: 11, y: 5, kind: 'marker.fragment.ww_f08' },
    ],
  },
];

const HOLLOW_OAK_EDGES: readonly DungeonEdge[] = [
  open('h1', 'h2', [9, 1], [9, 12]),
  // Over the bridge, up to the second ring.
  open('h2', 'h3', [18, 6], [9, 12]),
  // A fall from the second ring drops one floor, never more.
  open('h3', 'h2', [1, 3], [14, 1], { kind: 'oneWay' }),
  // Up the ladder to the crown.
  open('h3', 'h4', [9, 1], [11, 14]),
  // Down the trunk's centre from the crown, with Athletics (or Gale's slow fall).
  open('h4', 'h5', [11, 1], [7, 1], { kind: 'oneWay', skill: 'skill.athletics' }),
  // A door at the foot of the heartwood, out to the base.
  open('h5', 'h1', [1, 5], [16, 5], { kind: 'shortcut' }),
];

const target = (kind: string): FixtureDef => ({
  kind,
  type: 'breakable',
  sprite: 'prop.target',
  size: 12,
  breaksBy: ['shot'],
});

const HOLLOW_OAK_PARTS: FixtureDef[] = [
  target('fixture.ho_target_a'),
  target('fixture.ho_target_b'),
  gate('fixture.ho_bridge_a', { plate: 'fixture.ho_target_a' }),
  gate('fixture.ho_ladder_b', { plate: 'fixture.ho_target_b' }),
  {
    kind: 'fixture.ho_perch',
    type: 'breakable',
    sprite: 'prop.perch',
    size: 14,
    breaksBy: ['shot'],
  },
  {
    kind: 'fixture.ho_lip',
    type: 'ledge',
    sprite: 'prop.block',
    size: 12,
    climb: { skill: 'skill.athletics', points: 25, stamina: 30 },
  },
  chest(
    HO,
    'fixture.ho_chest_boss',
    {
      items: [
        { item: 'item.crow_feather', qty: 4 },
        { item: 'item.essence_gale', qty: 2 },
      ],
      coin: 160,
    },
    { needsFlag: 'cleared:boss.canopy_talon' },
  ),
  chest(HO, 'fixture.ho_chest_heart', {
    items: [{ item: 'item.essence_gale', qty: 3 }],
    coin: 120,
  }),
];

export const HOLLOW_OAK_BUILT = defineDungeon({
  id: HO,
  prefix: 'ho',
  origin: HOLLOW_OAK_ORIGIN,
  rooms: HOLLOW_OAK_ROOMS,
  edges: HOLLOW_OAK_EDGES,
  mouth: {
    at: HOLLOW_OAK_DOOR,
    exit: { x: 9, y: 9 },
    kind: 'fixture.ho_mouth',
    exitKind: 'fixture.ho_exit',
  },
  def: {
    // Targets answer to any shot, arrow or bolt. The heartwood drop is Athletics.
    skills: ['skill.archery', 'skill.athletics'],
    entrance: 'h1',
    boss: 'boss.canopy_talon',
    region: 'whisperwood',
    estMinutes: 30,
  },
  parts: HOLLOW_OAK_PARTS,
});

// ---------------------------------------------------------------------------------------------
// The Greywater Causeway (the pass)
// ---------------------------------------------------------------------------------------------

const GC = 'dungeon.greywater';

/** A drowned gatehouse: dark, its lamp post, and what lives there. */
const gatehouse = (
  n: number,
  col: number,
  spawns: readonly { x: number; y: number; kind: string }[],
  more: Partial<RoomSpec> = {},
): RoomSpec => ({
  id: `g${n}`,
  col,
  row: 0,
  w: 20,
  h: 12,
  objects: [{ x: 10, y: 3, kind: `fixture.gc_lantern_${n}` }, ...spawns],
  extra: { dark: true },
  ...more,
});

const GREYWATER_ROOMS: readonly RoomSpec[] = [
  gatehouse(
    1,
    0,
    [
      { x: 4, y: 6, kind: 'spawner.wdg_sinkfly' },
      { x: 6, y: 7, kind: 'spawner.wdg_sinkfly' },
    ],
    {
      extra: { dark: true, start: { x: 10, y: 8 } },
    },
  ),
  gatehouse(2, 1, [
    { x: 5, y: 7, kind: 'spawner.wdg_mire_toad' },
    { x: 15, y: 7, kind: 'spawner.wdg_mire_toad' },
  ]),
  gatehouse(3, 2, [
    { x: 6, y: 8, kind: 'spawner.wdg_fog_wolf' },
    { x: 3, y: 9, kind: 'fixture.rest_point' },
  ]),
  gatehouse(4, 3, [
    { x: 14, y: 7, kind: 'spawner.wdg_sinkfly' },
    { x: 16, y: 8, kind: 'spawner.wdg_sinkfly' },
  ]),
  gatehouse(5, 4, [
    { x: 5, y: 7, kind: 'spawner.wdg_fog_wolf' },
    { x: 15, y: 7, kind: 'spawner.wdg_mire_toad' },
  ]),
  gatehouse(6, 5, [
    { x: 6, y: 8, kind: 'spawner.wdg_fog_wolf' },
    { x: 16, y: 9, kind: 'fixture.rest_point' },
  ]),
  {
    // The stag's ground, round its resting stone. Not dark: the fog here is the stag's own.
    id: 'g7',
    col: 6,
    row: 0,
    w: 24,
    h: 18,
    objects: [
      { x: 12, y: 7, kind: 'spawner.gc_stag' },
      { x: 12, y: 3, kind: 'fixture.gc_stone' },
      { x: 20, y: 15, kind: 'fixture.gc_chest_boss' },
    ],
  },
  {
    // The way out to the landing yard: shut behind a slab until the stag is down or calmed.
    id: 'g8',
    col: 5,
    row: 1,
    w: 12,
    h: 8,
  },
  {
    // The toll-keeper's room in the last gatehouse, reached by the Reedwalk from outside only.
    id: 'g9',
    col: 6,
    row: 1,
    w: 12,
    h: 8,
    objects: [
      { x: 6, y: 3, kind: 'fixture.gc_chest_toll' },
      { x: 9, y: 5, kind: 'marker.fragment.ww_f09' },
    ],
    extra: { outsideOnly: true },
  },
];

const GREYWATER_EDGES: readonly DungeonEdge[] = [
  open('g1', 'g2', [18, 6], [1, 6]),
  open('g2', 'g3', [18, 6], [1, 6]),
  open('g3', 'g4', [18, 6], [1, 6]),
  open('g4', 'g5', [18, 6], [1, 6]),
  open('g5', 'g6', [18, 6], [1, 6]),
  open('g6', 'g7', [18, 6], [1, 9]),
  open('g7', 'g8', [12, 16], [6, 1]),
];

const GREYWATER_PARTS: FixtureDef[] = [
  ...[1, 2, 3, 4, 5, 6].map((n): FixtureDef => ({
    kind: `fixture.gc_lantern_${n}`,
    type: 'switch',
    sprite: 'prop.lamp_post',
    size: 12,
    bell: { group: 'greywater', order: LANTERN_ORDER.indexOf(n) + 1 },
  })),
  // The stag's resting stone: Taming 30 calms it there.
  {
    kind: 'fixture.gc_stone',
    type: 'switch',
    sprite: 'prop.plate',
    size: 12,
    latch: true,
    needs: { skill: 'skill.taming', points: 30 },
  },
  chest(
    GC,
    'fixture.gc_chest_boss',
    {
      items: [
        { item: 'item.hide_rough', qty: 3 },
        { item: 'item.essence_gale', qty: 2 },
      ],
      coin: 260,
    },
    { needsFlag: 'cleared:boss.veiled_stag' },
  ),
  chest(GC, 'fixture.gc_chest_toll', {
    items: [{ item: 'item.potion_health_m', qty: 2 }],
    coin: 180,
  }),
];

export const GREYWATER_BUILT = defineDungeon({
  id: GC,
  prefix: 'gc',
  origin: GREYWATER_ORIGIN,
  rooms: GREYWATER_ROOMS,
  edges: GREYWATER_EDGES,
  mouth: {
    at: GREYWATER_DOOR,
    exit: { x: 10, y: 9 },
    kind: 'fixture.gc_mouth',
    exitKind: 'fixture.gc_exit',
  },
  def: {
    skills: [],
    entrance: 'g1',
    boss: 'boss.veiled_stag',
    region: 'whisperwood',
    estMinutes: 35,
  },
  doors: [
    {
      // The way out, west, into the landing yard: shut until the stag is down or calmed.
      room: 'g8',
      tile: { x: 6, y: 4 },
      at: GREYWATER_YARD,
      kind: 'fixture.gc_out',
      outKind: 'fixture.gc_yard',
      unlockedBy: 'creature.veiled_stag',
    },
    {
      // From the Reedwalk into the toll-keeper's room.
      room: 'g9',
      tile: { x: 1, y: 4 },
      at: TOLL_DOOR,
      kind: 'fixture.gc_toll',
      outKind: 'fixture.reed_toll',
    },
  ],
  parts: GREYWATER_PARTS,
});

/** Whisperwood's four dungeons. */
export const WHISPERWOOD_MAIN_DUNGEONS = [
  WENDING_BUILT,
  SPINNERS_BUILT,
  HOLLOW_OAK_BUILT,
  GREYWATER_BUILT,
] as const;
