/**
 * Region spec format (POW-M4-02). A region is a grid of chunks described by coarse masks, a road
 * graph, river polylines, placements and spawn zones. `tools/bake-world` turns it into chunk files.
 * Coordinates are tiles from the region's top left unless a field says otherwise.
 */

import type { RailSpec } from '../rails/types';
import type { DungeonDef } from '../dungeons/types';

/** Ground a road lays down. */
export type RoadSurface = 'dirt' | 'cobble' | 'planks' | 'boards' | 'packed' | 'king';

export interface TilePoint {
  x: number;
  y: number;
}

/**
 * A placement. With `stamp` it places that stamp with its anchor on (x, y). Without it, it puts
 * one object of `kind` on that tile (a gathering node, a Waystone, a sign).
 */
export interface Placement {
  kind: string;
  x: number;
  y: number;
  stamp?: string;
  variant?: string;
  rotate?: 0 | 90 | 180 | 270 | 'mirror';
}

export interface RoadEdge {
  a: string;
  b: string;
  /** Tiles wide, 1 to 9. */
  width: number;
  surface: RoadSurface;
}

export interface River {
  id: string;
  points: readonly TilePoint[];
  /** Tiles wide, 1 to 9. */
  width: number;
}

/**
 * A run kept clear for rails (POW-M8-07): axis-aligned segments between points. The bake puts no
 * scatter or cliff on it, planks it over a river, and measures the spawn rule from it like a road.
 */
export interface RailCorridor {
  id: string;
  points: readonly TilePoint[];
  /** Tiles wide, 1 to 9. */
  width: number;
}

/** A spawn zone: a polygon in tiles, and the roster that spawns inside it (design/04). */
export interface SpawnZone {
  id: string;
  roster: string;
  polygon: readonly TilePoint[];
}

/** A dungeon or cellar. M4-08 adds its room graph. Until then it is one stamp. */
export interface InteriorSpec {
  id: string;
  stamp: string;
}

/** Marks a room as part of a mine (POW-M8-07 part C). Level 1 is the top one. */
export interface MineLevel {
  mine: string;
  level: number;
}

export interface NamedPoint extends TilePoint {
  id: string;
}

/**
 * A named part of a hub or settlement, in region tiles: what the bake checks read. A `square` may
 * hold civic things only (no station, bed or counter). A `street` must be at least 3 tiles wide
 * and clear of anything solid.
 */
export interface District {
  id: string;
  kind:
    | 'square'
    | 'street'
    | 'craft_row'
    | 'rune_house'
    | 'inn'
    | 'guard_yard'
    | 'market'
    | 'home'
    | 'gate'
    | 'hall';
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A point of interest, as the bake checks see it (POW-M4-11). */
export interface PoiPoint extends TilePoint {
  id: string;
}

export interface RegionSpec {
  id: string;
  /** Seeds every fill generator. */
  seed: number;
  /** Size in chunks. */
  chunks: { w: number; h: number };
  /** Biome character to biome id (see `FILL_BIOMES`). */
  biomeLegend: Readonly<Record<string, string>>;
  /**
   * Tiles a biome's edge may wander from the mask, 0 to 7 (POW-M9-02), so a coast is a shore and not
   * a stair of squares. Cliffs and walls stay as drawn.
   */
  wander?: number;
  /**
   * The same for the line between land and sea alone (POW-M8-35): coasts, lakes and ponds. Every
   * other edge stays as the mask draws it. Land that this would cut off by water is given to the sea.
   */
  coast?: number;
  /** One character per 8 x 8 tiles: `chunks.h * 4` rows of `chunks.w * 4` characters. */
  biomes: readonly string[];
  /** Same grid, digits 0 to 9. A drop between neighbors becomes a cliff. */
  elevation: readonly string[];
  /**
   * The tide mask (POW-M8-04 part C), the same grid, digits 0 to 9: 0 never floods, a band b from 1
   * to 9 floods while the tide height is at least b * 10. Absent for a region with no tide.
   */
  tide?: readonly string[];
  /**
   * The shallows mask (POW-M8-05 part A), the same grid: 1 turns the sea tiles of the cell into
   * Shallows (swimmable), anything else leaves them as sea. Absent for a region with no shallows.
   */
  shallows?: readonly string[];
  /** Road nodes that may stand on a tidal tile: the causeway's (the bake check allows only these). */
  tideCauseway?: readonly string[];
  /** Places routes arrive at (not wake points), for the bake checks that keep them dry. */
  arrivals?: readonly NamedPoint[];
  roads: {
    nodes: Readonly<Record<string, TilePoint>>;
    edges: readonly RoadEdge[];
  };
  rivers: readonly River[];
  /** Runs kept clear for a rail network (POW-M8-07). Absent for a region with no rails. */
  railCorridors?: readonly RailCorridor[];
  placements: readonly Placement[];
  zones: readonly SpawnZone[];
  interiors: readonly InteriorSpec[];
  /** The rail network (POW-M8-07 part D). The bake lays its track and checks it. */
  rails?: RailSpec;
  /**
   * Mines (POW-M8-07 part C): room graphs in the rock rows whose rooms carry a `mine` and a
   * `level`. The bake fails for a level that cannot be left upward from every room in it.
   */
  mines?: readonly DungeonDef[];
  landmarks: readonly NamedPoint[];
  wakePoints: readonly NamedPoint[];
  waystones: readonly NamedPoint[];
  /** Hub districts and streets, for the bake checks (optional). */
  districts?: readonly District[];
  /** Points of interest, for the discoverable checks (optional). */
  pois?: readonly PoiPoint[];
  /**
   * Land chunks, as `cx,cy`, that hold no discoverable yet. The bake fails for a chunk that has
   * none and is not listed, and for a listed chunk that has one, so the list only shrinks. It is
   * empty when POW-M4-11 is done.
   */
  pendingDiscoverables?: readonly string[];
  /**
   * Secrets, with the skill that reaches each if its route is a skill route. The bake fails if
   * fewer than a fifth of them list a non-combat skill (not an arms or magic skill).
   */
  secrets?: readonly { id: string; skill?: string }[];
  /** Landmarks tall enough to see from afar, with their height in tiles. Checked by the bake. */
  landmarkHeights?: Readonly<Record<string, number>>;
  /**
   * The map shows every road from the start, uncovered or not (POW-M8-02 part B: under
   * Whisperwood's canopy the Root Walk is always shown). The bake lists the road cells.
   */
  mapShowsRoads?: boolean;
  /**
   * The landmarks are drawn above the canopy (POW-M8-02 part B). The bake checks that every land
   * chunk has a landmark near it, in place of the height check. Named for the markers these
   * landmarks once had at the screen edge (turned off in POW-M8-37).
   */
  landmarkMarkers?: boolean;
  /**
   * Chunk rows of open world, from the top. Rows below are rock that holds dungeon rooms
   * (POW-M8-03): the landmark check leaves them out. All rows when absent.
   */
  surfaceRows?: number;
}
