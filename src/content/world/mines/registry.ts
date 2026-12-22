import type { FixtureDef, RoomDef } from '../fixtures';
import { IRONVALE_MINE_FIXTURES, IRONVALE_MINES } from './ironvale';

/**
 * Every mine (POW-M8-07 part C). Mines are not dungeons: no boss and no pacing line. The first entry
 * of each room pays a little Delving XP (`MINES_BALANCE.shaftRoomXp`, owner's yes on 2026-12-22).
 */
export const MINES = IRONVALE_MINES;
export const MINE_FIXTURES: readonly FixtureDef[] = IRONVALE_MINE_FIXTURES;

/** A region's mines. */
export function minesOf(region: string): readonly (typeof MINES)[number][] {
  return region === 'ironvale' ? IRONVALE_MINES : [];
}

/** A room of a mine. */
export type MineRoom = RoomDef & { mine: string; level: number };

const ROOMS: Record<string, readonly MineRoom[]> = {};

/** Every mine room of a region. */
export function mineRoomsOf(region: string): readonly MineRoom[] {
  return (ROOMS[region] ??= minesOf(region).flatMap((m) =>
    m.rooms().filter((r): r is MineRoom => r.mine !== undefined && r.level !== undefined),
  ));
}

/** A ladder or lift end, in region tiles: the level it stands on, and where it goes (0 is outside). */
export interface MineWay {
  room: string;
  kind: 'ladder' | 'lift';
  x: number;
  y: number;
  to: number;
}

/** The ladders and lifts that stand on a level of a mine. */
export function mineWays(region: string, mine: string, level: number): MineWay[] {
  const m = minesOf(region).find((x) => x.mine === mine);
  if (!m) return [];
  const levelOf = (room: string): number => m.def.rooms.find((r) => r.id === room)?.level ?? 0;
  const out: MineWay[] = [];
  for (const e of m.def.edges) {
    if (!e.via) continue;
    for (const [room, tile, other] of [
      [e.from, e.at, e.to],
      [e.to, e.arrive, e.from],
    ] as const)
      if (levelOf(room) === level)
        out.push({
          room: m.roomId(room),
          kind: e.via,
          ...m.regionTile(room, tile),
          to: levelOf(other),
        });
  }
  const { entrance } = m.def;
  if (levelOf(entrance) === level)
    out.push({
      room: m.roomId(entrance),
      kind: 'ladder',
      ...m.regionTile(entrance, m.spec.mouth.exit),
      to: 0,
    });
  return out;
}
