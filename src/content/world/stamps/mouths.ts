import type { StampV2 } from '../../../sim/world/stamp';
import { Terrain } from '../tileset';
import { StampBuilder } from './builder';

/*
 * The ways down into the smaller dungeons (POW-M4-11): a 3 by 2 stamp whose top row is the picture of
 * the way in and whose bottom middle tile is open ground, where the portal fixture stands. The region
 * spec places one at each mouth and puts the portal on `MOUTH_PORTAL` from its top left.
 *
 * Every dungeon has a picture of its own (POW-M9-35, `sprites/gen/entrances`). It is three tiles wide and
 * stands on the middle one; the tile on either side of it is solid and empty.
 */
export const MOUTH_PORTAL = { x: 1, y: 1 } as const;

/** The ground each way in stands on, by the dungeon's short name. */
const GROUND: readonly (readonly [floor: number, ways: readonly string[], rows?: number])[] = [
  [
    Terrain.Dirt,
    [
      'm2',
      'm6',
      'm7',
      'm10',
      'm4',
      'm8',
      'm9',
      'm11',
      'wm2',
      'wm4',
      'wm5',
      'wm6',
      'wm7',
      'wm8',
      'wm9',
      'wm10',
      'wm11',
      'sm4',
      'sm6',
      'sm7',
      'sm11',
      'im2',
      'im5',
      'im6',
      'im7',
      'im8',
      'im10',
      'im12',
      'mm2',
      'mm3',
      'mm6',
      'mm7',
      'mm9',
      'mm11',
      'mm12',
      'um',
      'sd',
      'tw',
      'wd',
      'sp',
    ],
  ],
  [Terrain.Cobble, ['m3', 'm12', 'wm3', 'wm12', 'sm2', 'sm5', 'sm9', 'sm12', 'im4', 'mm4', 'fm9']],
  [Terrain.Planks, ['m5', 'sm1', 'im11']],
  [Terrain.Snow, ['fm2', 'fm5', 'fm6', 'fm7', 'fm10', 'fm11']],
  [Terrain.Needles, ['fm3']],
  [Terrain.Ice, ['fm4', 'fm8']],
  [Terrain.Drove, ['gm1']],
  [Terrain.Dune, ['gm2', 'gm3']],
  [Terrain.OldPaving, ['gm4', 'gm5']],
  [Terrain.RedFloor, ['gm6', 'gm7', 'gm12']],
  [Terrain.SaltPan, ['gm8']],
  [Terrain.Glass, ['gm9', 'gm10']],
  // The Crown's (POW-M9-08 part B), with a step of clear ground in front: the grass there is thick, and
  // whoever comes out onto a tree is pushed straight back in.
  [Terrain.WhitePave, ['cm1', 'cm2', 'cm3', 'cm8', 'cm9'], 3],
  [Terrain.Grass, ['cm4', 'cm5', 'cm6', 'cm7'], 3],
  [Terrain.StormRock, ['cm10'], 3],
  [Terrain.GiltFloor, ['cm12'], 3],
];

function way(n: string, floor: number, rows: number): StampV2 {
  const b = new StampBuilder(3, rows);
  b.rect(0, 0, 3, rows, floor);
  b.object(0, 0, 'tile.way_side').object(1, 0, `tile.way_${n}`).object(2, 0, 'tile.way_side');
  return b.toStamp(`way_${n}`);
}

export const MOUTH_STAMPS: StampV2[] = GROUND.flatMap(([floor, ways, rows = 2]) =>
  ways.map((n) => way(n, floor, rows)),
);
