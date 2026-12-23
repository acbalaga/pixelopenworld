import type { TilePoint } from '../regions/types';

/**
 * A region's rail network (POW-M8-07 part D): nodes joined by lengths of track. A station has a
 * board and a cart, a stop has a cart, a junction has a lever, and a buffer is a dead end. A bend is
 * a corner where two lengths meet with nothing waiting there (the Switchyard's rings). A tunnel
 * node is one mouth of a tunnel; its partner is the node at the other end of a `tunnel` track.
 */
export interface RailNode {
  id: string;
  kind: 'station' | 'stop' | 'junction' | 'buffer' | 'tunnel' | 'bend';
  x: number;
  y: number;
  /** A station's board, on its platform. */
  board?: TilePoint;
  /** Where the waiting cart stands, beside the line, at a station or a stop. */
  cart?: TilePoint;
  /** The walkable tile a save made aboard resumes on, at a station or a stop. */
  stand?: TilePoint;
  /** A junction's lever. */
  lever?: TilePoint;
  /**
   * A junction's three ways, as the nodes they lead to: the two straight ones, then the branch.
   * Set straight, a cart runs from one straight way to the other, and off the branch to the second.
   * Thrown, a cart from either straight way takes the branch, and one off the branch the first.
   */
  arms?: readonly [string, string, string];
}

export interface RailTrack {
  a: string;
  b: string;
  /** Corners between the two. Every stretch runs along one axis. */
  via?: readonly TilePoint[];
  /** The dark between two tunnel mouths: no tiles of its own. */
  tunnel?: true;
}

export interface RailSpec {
  nodes: readonly RailNode[];
  tracks: readonly RailTrack[];
}
