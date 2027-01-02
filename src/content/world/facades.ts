import { TILESET } from './tileset';

/**
 * How the rows of a house front differ (POW-M12-31). The map stores a front as the same wall on every
 * row, with the door and the windows on the lowest. The picture is chosen here when a chunk is drawn,
 * so no map changes: the row under the roof lies in its shade and has windows over the ones below.
 */
export interface FrontStyle {
  /** The plain wall, and the openings that may stand in its lowest row. */
  wall: string;
  openings: readonly string[];
  /** Openings with another window over them. */
  lit: readonly string[];
  /** Sprite of the pictures for the row under the roof, the one over the door, and any between. */
  rows?: string;
  /** Upper windows, one picked for each. */
  window: readonly (readonly [string, string])[];
}

/** A wall with its own row pictures (`sprites/gen/facades.ts`). */
const dressed = (
  key: string,
  wall: string,
  openings: readonly string[],
  lit: readonly string[],
): FrontStyle => ({
  wall,
  openings,
  lit,
  rows: `tile.front_${key}`,
  window: [0, 1].map((v) => [`tile.front_${key}`, `window_${v}`] as const),
});
/** A wall whose courses already run on from row to row: only its windows are added. */
const stone = (id: string, extra: readonly string[] = []): FrontStyle => ({
  wall: `tile.wall_${id}`,
  openings: [`tile.wall_${id}_window`, `tile.wall_${id}_door`, ...extra],
  lit: [`tile.wall_${id}_window`],
  window: [[`tile.wall_${id}_window`, 'base']],
});

export const FRONTS: readonly FrontStyle[] = [
  dressed(
    'plaster',
    'tile.wall_plaster',
    ['tile.wall_window', 'tile.wall_door', 'tile.wall_shop'],
    ['tile.wall_window'],
  ),
  dressed(
    'timber',
    'tile.wall_timber',
    ['tile.wall_timber_window', 'tile.wall_timber_door'],
    ['tile.wall_timber_window'],
  ),
  dressed(
    'lime',
    'tile.wall_lime',
    ['tile.wall_lime_window', 'tile.wall_lime_door'],
    ['tile.wall_lime_window'],
  ),
  stone('bark'),
  stone('dressed', ['tile.wall_dressed_counter', 'tile.wall_dressed_shut']),
  stone('tar', ['tile.wall_tar_counter']),
  stone('abbey', ['tile.wall_abbey_counter']),
  stone('salt'),
  stone('crown'),
];

/** Which style a tile belongs to, by tile number, and what it is in it. */
type Part = { style: FrontStyle; part: 'wall' | 'lit' | 'opening' };
const PARTS: ReadonlyMap<number, Part> = new Map(
  FRONTS.flatMap((style) =>
    [style.wall, ...style.openings].map((id) => {
      const n = TILESET.indexOf(id) + 1;
      if (n === 0) throw new Error(`house front: no tile ${id}`);
      const part = id === style.wall ? 'wall' : style.lit.includes(id) ? 'lit' : 'opening';
      return [n, { style, part }] as const;
    }),
  ),
);

/** How a front reads the map: the object tile of a place, and whether a roof lies over it. */
export interface FrontMap {
  object(tx: number, ty: number): number;
  roofed(tx: number, ty: number): boolean;
}

/** The tallest front looked through, in rows. */
const TALLEST = 8;

/** The picture of a wall tile that is not on the lowest row of its front, or null to draw it as it is. */
export function frontAt(map: FrontMap, tx: number, ty: number): readonly [string, string] | null {
  const here = PARTS.get(map.object(tx, ty));
  if (!here || here.part !== 'wall' || map.roofed(tx, ty)) return null;
  const { style } = here;
  const partAt = (y: number): Part['part'] | null => {
    const p = PARTS.get(map.object(tx, y));
    return p?.style === style ? p.part : null;
  };
  if (partAt(ty + 1) === null) return null;
  let low = ty + 1;
  while (low - ty < TALLEST && partAt(low + 1) !== null) low++;
  // Walls with no roof on them are a room seen from above, or a house half built: left as they are.
  let up = ty - 1;
  while (ty - up < TALLEST && !map.roofed(tx, up) && partAt(up) !== null) up--;
  if (!map.roofed(tx, up)) return null;
  const top = up === ty - 1;
  // An upper window needs a floor between it and the one below.
  if (top && low - ty >= 2 && partAt(low) === 'lit') {
    const pick = (Math.imul(tx, 7919) ^ Math.imul(low, 104729)) >>> 3;
    return style.window[pick % style.window.length] as readonly [string, string];
  }
  if (!style.rows) return null;
  return [style.rows, top ? 'eave' : low - ty === 1 ? 'floor' : 'mid'];
}
