import type { StampV2 } from '../../../sim/world/stamp';
import { StampBuilder } from './builder';

/*
 * Saltreach's places of interest (POW-M8-06 part C2c, regions/03-saltreach section 12): small
 * stamps the region spec drops on the map, built from tiles the coast already draws. They are
 * scenery and nothing here is solid but what is drawn as an object. Each 5 x 5 scene keeps its
 * middle tile open: that is where its point of interest stands (`SR_POI_STAMP_AT`).
 */

/** Objects of a scene as [x, y, tile], on its edges, never the middle. */
const scene = (id: string, objects: readonly (readonly [number, number, string])[]): StampV2 => {
  const b = new StampBuilder(5, 5);
  for (const [x, y, tile] of objects) b.object(x, y, tile);
  return b.toStamp(id);
};

const SCENES: Readonly<Record<string, readonly (readonly [number, number, string])[]>> = {
  // A pile of stones, or a ring of them.
  sr_poi_cairn: [
    [1, 1, 'tile.rock'],
    [3, 1, 'tile.rock'],
    [1, 3, 'tile.rock'],
    [3, 3, 'tile.rock'],
    [2, 0, 'tile.rock'],
  ],
  // An idol of the fishers: a post, a perch and a lantern.
  sr_poi_idol: [
    [2, 0, 'tile.gull_perch'],
    [0, 2, 'tile.lantern_post'],
    [4, 2, 'tile.lantern_post'],
    [0, 4, 'tile.lobster_pot'],
  ],
  // Something that rings or marks the water.
  sr_poi_bell: [
    [2, 0, 'tile.bollard'],
    [0, 3, 'tile.buoy'],
    [4, 3, 'tile.buoy'],
    [2, 4, 'tile.rock'],
  ],
  // Shells and stones in a ring.
  sr_poi_shells: [
    [0, 2, 'tile.rock'],
    [1, 0, 'tile.rock'],
    [3, 0, 'tile.rock'],
    [4, 2, 'tile.rock'],
    [1, 4, 'tile.rock'],
    [3, 4, 'tile.rock'],
  ],
  // A place to look out from: a rail of posts and a sign.
  sr_poi_vista: [
    [0, 0, 'tile.bollard'],
    [1, 0, 'tile.bollard'],
    [3, 0, 'tile.bollard'],
    [4, 0, 'tile.bollard'],
    [4, 4, 'tile.sign_post'],
  ],
  // What the sea left: driftwood and a barrel.
  sr_poi_wreck: [
    [0, 1, 'tile.driftwood'],
    [1, 0, 'tile.driftwood'],
    [4, 1, 'tile.driftwood'],
    [3, 4, 'tile.barrel'],
    [0, 4, 'tile.driftwood'],
  ],
  // A camp: crates, a barrel and a net.
  sr_poi_camp: [
    [0, 0, 'tile.crate'],
    [4, 0, 'tile.net_rack'],
    [0, 4, 'tile.barrel'],
    [4, 4, 'tile.crate'],
  ],
  // A hermit's yard: pots and racks of kelp.
  sr_poi_pots: [
    [0, 1, 'tile.lobster_pot'],
    [0, 3, 'tile.lobster_pot'],
    [1, 0, 'tile.kelp_rack'],
    [1, 4, 'tile.net_rack'],
  ],
  // A puzzle: posts and lanterns set out in an order.
  sr_poi_puzzle: [
    [0, 0, 'tile.lantern_post'],
    [2, 0, 'tile.bollard'],
    [4, 0, 'tile.lantern_post'],
    [0, 4, 'tile.sign_post'],
    [4, 4, 'tile.bollard'],
  ],
  // Something that should not be there.
  sr_poi_odd: [
    [1, 0, 'tile.buoy'],
    [3, 0, 'tile.gull_perch'],
    [0, 3, 'tile.rock'],
    [4, 4, 'tile.driftwood'],
  ],
};

export const SR_POI_STAMPS: readonly StampV2[] = Object.entries(SCENES).map(([id, o]) =>
  scene(id, o),
);

/** Where in each scene its point of interest stands: the open middle. */
export const SR_POI_STAMP_AT: Readonly<Record<string, { x: number; y: number }>> =
  Object.fromEntries(Object.keys(SCENES).map((id) => [id, { x: 2, y: 2 }]));

/**
 * The retired captain's house: a ring of stones round a small yard, shut by a door in the south
 * wall, with a chest inside. Offsets are in the stamp's own tiles (see `SR_CAPTAIN_AT`).
 */
export const SR_CAPTAIN_PARTS = {
  w: 7,
  h: 5,
  door: { x: 3, y: 4 },
  chest: { x: 3, y: 2 },
  fragment: { x: 4, y: 2 },
} as const;

function captainHouse(): StampV2 {
  const b = new StampBuilder(SR_CAPTAIN_PARTS.w, SR_CAPTAIN_PARTS.h);
  for (let x = 0; x < SR_CAPTAIN_PARTS.w; x++) {
    b.object(x, 0, 'tile.rock');
    if (x !== SR_CAPTAIN_PARTS.door.x) b.object(x, 4, 'tile.rock');
  }
  for (const y of [1, 2, 3]) {
    b.object(0, y, 'tile.rock');
    b.object(6, y, 'tile.rock');
  }
  return b.toStamp('sr_poi_captain_house');
}

export const SR_CAPTAIN_STAMP = captainHouse();
