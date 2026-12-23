/**
 * Ironvale's rails (POW-M8-07 part D, regions/04-ironvale section 2): from the yards west to the
 * junction, on to the Quarry Cut, Copperbottom, the mine heads and the sealed iron door, and north to
 * Cinderwell. Three spurs run down into the shafts' cart levels. The track lies in the corridors part
 * A kept clear and the ground part B left in the yards.
 */
import type { FixtureDef } from '../fixtures';
import { SY_TRACK, switchyardTile } from '../dungeons/switchyard';
import { IRONVALE_MINES } from '../mines/ironvale';
import type { TilePoint } from '../regions/types';
import type { RailNode, RailSpec } from './types';

/** A tile of a shaft's room, in region tiles. */
const below = (mine: string, room: string, x: number, y: number): TilePoint =>
  (IRONVALE_MINES.find((m) => m.mine === mine) as (typeof IRONVALE_MINES)[number]).regionTile(
    room,
    { x, y },
  );
const COPPER = (x: number, y: number): TilePoint => below('copperbottom_1', 'l2b', x, y);
const HEADS = (x: number, y: number): TilePoint => below('mine_head_1', 'l2a', x, y);
const QUARRY = (x: number, y: number): TilePoint => below('quarry_cut', 'l1b', x, y);

/** A tile of the Switchyard's track (POW-M8-08 part B1), in region tiles. */
const SY = (k: keyof typeof SY_TRACK): TilePoint => switchyardTile(SY_TRACK[k]);

/**
 * The Switchyard's own lines (POW-M8-08 part B1): joined to each other by the lost line's tunnel
 * and to nothing outside, so no board lists them. Riders and Clatterjaw are made on the track.
 */
const SWITCHYARD_NODES: readonly RailNode[] = [
  {
    id: 'sy_platform',
    kind: 'stop',
    ...SY('platformStop'),
    cart: SY('platformCart'),
    stand: SY('platformStand'),
  },
  { id: 'sy_platform_end', kind: 'buffer', ...SY('platformEnd') },
  { id: 'sy_far_top', kind: 'buffer', ...SY('farTop') },
  { id: 'sy_far_end', kind: 'buffer', ...SY('farEnd') },
  { id: 'sy_fan', kind: 'stop', ...SY('fanStop'), cart: SY('fanCart'), stand: SY('fanStand') },
  {
    id: 'sy_fan_1',
    kind: 'junction',
    ...SY('fan1'),
    lever: SY('fan1Lever'),
    arms: ['sy_fan', 'sy_fan_2', 'sy_fan_north'],
  },
  { id: 'sy_fan_north', kind: 'buffer', ...SY('fanNorth') },
  {
    id: 'sy_fan_2',
    kind: 'junction',
    ...SY('fan2'),
    lever: SY('fan2Lever'),
    arms: ['sy_fan_1', 'sy_fan_east', 'sy_lost_mouth'],
  },
  { id: 'sy_fan_east', kind: 'buffer', ...SY('fanEast') },
  { id: 'sy_lost_mouth', kind: 'tunnel', ...SY('fanMouth') },
  { id: 'sy_term_mouth', kind: 'tunnel', ...SY('termMouth') },
  {
    id: 'sy_terminus',
    kind: 'stop',
    ...SY('termStop'),
    cart: SY('termCart'),
    stand: SY('termStand'),
  },
  // The loop: riders go round until the lever sends one down the spur.
  {
    id: 'sy_loop_nw',
    kind: 'junction',
    ...SY('loopNw'),
    lever: SY('loopLever'),
    arms: ['sy_loop_sw', 'sy_loop_ne', 'sy_loop_spur'],
  },
  { id: 'sy_loop_ne', kind: 'bend', ...SY('loopNe') },
  { id: 'sy_loop_se', kind: 'bend', ...SY('loopSe') },
  { id: 'sy_loop_sw', kind: 'bend', ...SY('loopSw') },
  { id: 'sy_loop_spur', kind: 'buffer', ...SY('loopSpur') },
  // The yard: the same ring with a spur off two corners.
  {
    id: 'sy_yard_nw',
    kind: 'junction',
    ...SY('yardNw'),
    lever: SY('yardLeverNw'),
    arms: ['sy_yard_sw', 'sy_yard_ne', 'sy_yard_spur_n'],
  },
  { id: 'sy_yard_ne', kind: 'bend', ...SY('yardNe') },
  {
    id: 'sy_yard_se',
    kind: 'junction',
    ...SY('yardSe'),
    lever: SY('yardLeverSe'),
    arms: ['sy_yard_ne', 'sy_yard_sw', 'sy_yard_spur_s'],
  },
  { id: 'sy_yard_sw', kind: 'bend', ...SY('yardSw') },
  { id: 'sy_yard_spur_n', kind: 'buffer', ...SY('yardSpurN') },
  { id: 'sy_yard_spur_s', kind: 'buffer', ...SY('yardSpurS') },
];

const SWITCHYARD_TRACKS: RailSpec['tracks'] = [
  { a: 'sy_platform', b: 'sy_platform_end' },
  { a: 'sy_far_top', b: 'sy_far_end' },
  { a: 'sy_fan', b: 'sy_fan_1' },
  { a: 'sy_fan_1', b: 'sy_fan_north' },
  { a: 'sy_fan_1', b: 'sy_fan_2' },
  { a: 'sy_fan_2', b: 'sy_fan_east' },
  { a: 'sy_fan_2', b: 'sy_lost_mouth' },
  { a: 'sy_lost_mouth', b: 'sy_term_mouth', tunnel: true },
  { a: 'sy_term_mouth', b: 'sy_terminus' },
  { a: 'sy_loop_nw', b: 'sy_loop_ne' },
  { a: 'sy_loop_ne', b: 'sy_loop_se' },
  { a: 'sy_loop_se', b: 'sy_loop_sw' },
  { a: 'sy_loop_sw', b: 'sy_loop_nw' },
  { a: 'sy_loop_nw', b: 'sy_loop_spur' },
  { a: 'sy_yard_nw', b: 'sy_yard_ne' },
  { a: 'sy_yard_ne', b: 'sy_yard_se' },
  { a: 'sy_yard_se', b: 'sy_yard_sw' },
  { a: 'sy_yard_sw', b: 'sy_yard_nw' },
  { a: 'sy_yard_nw', b: 'sy_yard_spur_n' },
  { a: 'sy_yard_se', b: 'sy_yard_spur_s' },
];

const nodes: readonly RailNode[] = [
  {
    id: 'yards_south',
    kind: 'station',
    x: 240,
    y: 209,
    board: { x: 244, y: 209 },
    cart: { x: 242, y: 211 },
    stand: { x: 243, y: 210 },
  },
  {
    id: 'yards_north',
    kind: 'station',
    x: 304,
    y: 187,
    board: { x: 300, y: 187 },
    cart: { x: 302, y: 189 },
    stand: { x: 301, y: 188 },
  },
  {
    id: 'cinderwell',
    kind: 'station',
    x: 304,
    y: 131,
    board: { x: 302, y: 132 },
    cart: { x: 306, y: 132 },
    stand: { x: 302, y: 133 },
  },
  {
    id: 'junction_halt',
    kind: 'stop',
    x: 116,
    y: 197,
    cart: { x: 118, y: 197 },
    stand: { x: 117, y: 198 },
  },
  {
    id: 'main_junction',
    kind: 'junction',
    x: 116,
    y: 186,
    lever: { x: 118, y: 187 },
    arms: ['junction_halt', 'quarry_junction', 'copper_junction'],
  },
  {
    id: 'quarry_junction',
    kind: 'junction',
    x: 116,
    y: 140,
    lever: { x: 114, y: 141 },
    arms: ['main_junction', 'quarry_cut', 'quarry_mouth'],
  },
  {
    id: 'quarry_cut',
    kind: 'station',
    x: 116,
    y: 122,
    board: { x: 114, y: 123 },
    cart: { x: 118, y: 123 },
    stand: { x: 114, y: 124 },
  },
  {
    id: 'copper_junction',
    kind: 'junction',
    x: 104,
    y: 186,
    lever: { x: 106, y: 188 },
    arms: ['main_junction', 'copperbottom', 'copper_mouth'],
  },
  {
    id: 'copperbottom',
    kind: 'station',
    x: 88,
    y: 186,
    board: { x: 87, y: 188 },
    cart: { x: 89, y: 188 },
    stand: { x: 87, y: 189 },
  },
  {
    id: 'heads_junction',
    kind: 'junction',
    x: 56,
    y: 186,
    lever: { x: 58, y: 188 },
    arms: ['copperbottom', 'mine_heads', 'heads_mouth'],
  },
  {
    id: 'mine_heads',
    kind: 'station',
    x: 48,
    y: 186,
    board: { x: 47, y: 188 },
    cart: { x: 49, y: 188 },
    stand: { x: 47, y: 189 },
  },
  // Short of the door, so its step can be walked to.
  { id: 'iron_door', kind: 'buffer', x: 25, y: 186 },
  // The spurs' mouths, and the arches they come out of in the shafts' cart levels.
  { id: 'copper_mouth', kind: 'tunnel', x: 104, y: 188 },
  { id: 'heads_mouth', kind: 'tunnel', x: 56, y: 188 },
  { id: 'quarry_mouth', kind: 'tunnel', x: 118, y: 140 },
  { id: 'copper_arch', kind: 'tunnel', ...COPPER(17, 1) },
  { id: 'heads_arch', kind: 'tunnel', ...HEADS(17, 1) },
  { id: 'quarry_arch', kind: 'tunnel', ...QUARRY(5, 1) },
  {
    id: 'copper_level',
    kind: 'stop',
    ...COPPER(5, 6),
    cart: COPPER(6, 8),
    stand: COPPER(5, 7),
  },
  { id: 'heads_level', kind: 'stop', ...HEADS(5, 6), cart: HEADS(6, 8), stand: HEADS(5, 7) },
  { id: 'quarry_level', kind: 'stop', ...QUARRY(5, 7), cart: QUARRY(3, 7), stand: QUARRY(4, 6) },
  ...SWITCHYARD_NODES,
];

export const IRONVALE_RAILS: RailSpec = {
  nodes,
  tracks: [
    {
      a: 'yards_south',
      b: 'yards_north',
      via: [
        { x: 240, y: 198 },
        { x: 304, y: 198 },
      ],
    },
    { a: 'yards_north', b: 'cinderwell' },
    {
      a: 'yards_south',
      b: 'junction_halt',
      via: [
        { x: 240, y: 240 },
        { x: 116, y: 240 },
      ],
    },
    { a: 'junction_halt', b: 'main_junction' },
    { a: 'main_junction', b: 'quarry_junction' },
    { a: 'quarry_junction', b: 'quarry_cut' },
    { a: 'main_junction', b: 'copper_junction' },
    { a: 'copper_junction', b: 'copperbottom' },
    { a: 'copperbottom', b: 'heads_junction' },
    { a: 'heads_junction', b: 'mine_heads' },
    { a: 'mine_heads', b: 'iron_door' },
    { a: 'copper_junction', b: 'copper_mouth' },
    { a: 'heads_junction', b: 'heads_mouth' },
    { a: 'quarry_junction', b: 'quarry_mouth' },
    { a: 'copper_mouth', b: 'copper_arch', tunnel: true },
    { a: 'heads_mouth', b: 'heads_arch', tunnel: true },
    { a: 'quarry_mouth', b: 'quarry_arch', tunnel: true },
    { a: 'copper_arch', b: 'copper_level', via: [COPPER(17, 6)] },
    { a: 'heads_arch', b: 'heads_level', via: [HEADS(17, 6)] },
    { a: 'quarry_arch', b: 'quarry_level' },
    ...SWITCHYARD_TRACKS,
  ],
};

export const railBoard = (id: string): string => `fixture.rail_board_${id}`;
export const railCart = (id: string): string => `fixture.rail_cart_${id}`;
export const railLever = (id: string): string => `fixture.rail_lever_${id}`;

/**
 * Jory's timetable (POW-M8-08 part C2, request r10): each junction's lever, thrown to its branch
 * (true) or left on the through line (false).
 */
export const IV_TIMETABLE: Readonly<Record<string, boolean>> = {
  main_junction: true,
  copper_junction: true,
  quarry_junction: false,
  heads_junction: false,
};

/** A board at each station, a cart at each station and stop, a lever at each junction. */
export const IRONVALE_RAIL_FIXTURES: readonly FixtureDef[] = nodes.flatMap((n): FixtureDef[] => [
  ...(n.board
    ? [
        {
          kind: railBoard(n.id),
          type: 'railboard' as const,
          rail: n.id,
          sprite: 'prop.rail_board',
          size: 10,
        },
      ]
    : []),
  ...(n.cart
    ? [
        {
          kind: railCart(n.id),
          type: 'railcart' as const,
          rail: n.id,
          sprite: 'prop.rail_cart',
          size: 14,
        },
      ]
    : []),
  ...(n.lever
    ? [
        {
          kind: railLever(n.id),
          type: 'raillever' as const,
          rail: n.id,
          sprite: 'prop.rail_lever',
          size: 10,
        },
      ]
    : []),
]);

/** Where those stand, for the region spec. */
export const IRONVALE_RAIL_PLACEMENTS = nodes.flatMap((n) => [
  ...(n.board ? [{ kind: railBoard(n.id), ...n.board }] : []),
  ...(n.cart ? [{ kind: railCart(n.id), ...n.cart }] : []),
  ...(n.lever ? [{ kind: railLever(n.id), ...n.lever }] : []),
]);
