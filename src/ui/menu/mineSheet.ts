/**
 * The mine map (POW-M8-07 part C). Underground, the map shows the current level as its own sheet:
 * the rooms of that level the player has entered, with their ladders, lifts and rails. It reads the
 * region's map fog over the rock rows, where a mine room is uncovered whole on entry, so nothing
 * new is saved. No DOM.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { MINE_STRINGS as S } from '../../content/strings/mines';
import { fill } from '../../content/strings/skills';
import {
  mineRoomsOf,
  mineWays,
  type MineRoom,
  type MineWay,
} from '../../content/world/mines/registry';
import { railsOf } from '../../content/world/rails/network';
import type { TilePoint } from '../../content/world/regions/types';
import { blockOf, isRevealed, type Fog } from '../../sim/world/fog';

export interface MineSheet {
  mine: string;
  level: number;
  /** "Copperbottom shaft 1, level 2". */
  label: string;
  /** The entered rooms of the level. */
  rooms: MineRoom[];
  /** Ladders and lifts in those rooms, with their text. */
  ways: (MineWay & { text: string })[];
  /** Cart track in those rooms, each a run of tiles (part D). */
  rails: TilePoint[][];
}

const inRoom = (r: MineRoom, tx: number, ty: number): boolean =>
  tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1;

/** The sheet for a tile in a mine, or null anywhere else. */
export function mineSheet(region: string, fog: Fog, tx: number, ty: number): MineSheet | null {
  const all = mineRoomsOf(region);
  const here = all.find((r) => inRoom(r, tx, ty));
  if (!here) return null;
  const { mine, level } = here;
  const rooms = all.filter(
    (r) =>
      r.mine === mine &&
      r.level === level &&
      (r === here || isRevealed(fog, blockOf(r.x0), blockOf(r.y0))),
  );
  const ways = mineWays(region, mine, level)
    .filter((w) => rooms.some((r) => r.id === w.room))
    .map((w) => ({
      ...w,
      text:
        w.to === 0
          ? S.way.ladderOut
          : fill(w.kind === 'lift' ? S.way.lift : S.way.ladder, { level: String(w.to) }),
    }));
  return {
    mine,
    level,
    label: fill(S.level, { mine: S.names[mine] ?? mine, level: String(level) }),
    rooms,
    ways,
    rails: (railsOf(region)?.tracks ?? []).flatMap((t) => {
      const run = t.tunnel ? [] : t.tiles.filter((p) => rooms.some((r) => inRoom(r, p.x, p.y)));
      return run.length > 1 ? [run] : [];
    }),
  };
}

/**
 * Which map cells may be painted: on a sheet, its rooms alone; above ground, everything but the
 * mines' rooms. Undefined for a region with no mines.
 */
export function mapMask(
  region: string,
  sheet: MineSheet | null,
): ((x: number, y: number) => boolean) | undefined {
  const all = mineRoomsOf(region);
  if (all.length === 0) return undefined;
  const n = MAP_BALANCE.cellTiles;
  const within = (list: readonly MineRoom[]) => (x: number, y: number) =>
    list.some((r) => inRoom(r, x * n, y * n));
  if (sheet) return within(sheet.rooms);
  const mines = within(all);
  return (x, y) => !mines(x, y);
}
