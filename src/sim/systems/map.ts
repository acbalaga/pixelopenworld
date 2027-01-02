import { modAdd, pathMods } from '../mods';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { findMapRumor } from '../../content/registry';
import { currentRegion } from '../region';
/**
 * The map (POW-M4-06). Each tick the avatar uncovers the fog around it, by a radius that grows
 * with Cartography, and Cartography earns XP for every block uncovered for the first time (once
 * `MAP_BALANCE.awakenBlocks` have been uncovered, see `revealPay`). The
 * Menu's map and the minimap only read what this keeps.
 *
 * Fog is kept per region. A chunk the region does not have is never marked, so the avatar at the
 * edge does not fill the saved fog with ground that is not there.
 */
import { MAP_BALANCE } from '../../content/balance/map';
import { cleanNoteText } from '../kernel/commands';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { isAwake, pointsOf } from '../skills';
import type { SimState } from '../state';
import {
  blockOf,
  countRevealed,
  countRevealedIn,
  revealDisc,
  revealRadius,
  revealRect,
  type Fog,
} from '../world/fog';
import { CHUNK_TILES, tileIndex } from '../world/chunk';
import { builtDungeonsOf } from '../../content/world/dungeons/loaded';
import { mastered } from '../combat/knowledge';
import { mineRoomsOf, type MineRoom } from '../../content/world/mines/registry';
import { isCanopyTile } from '../../content/world/tileset';

const TILE = 16;

/** The fog of the region being played. Made on first use. */
export function regionFog(state: SimState, region: string = currentRegion(state)): Fog {
  return (state.map.fog[region] ??= {});
}

/** The last place each state revealed from, so a still avatar costs one comparison a tick. */
const last = new WeakMap<object, { bx: number; by: number; r: number; region: string }>();

/** True if the tile has the forest canopy overhead, in the chunks the stream holds. */
export function underCanopy(state: SimState, tx: number, ty: number): boolean {
  const c = state.stream?.source.chunk(Math.floor(tx / CHUNK_TILES), Math.floor(ty / CHUNK_TILES));
  if (!c) return false;
  return isCanopyTile(c.overhead[tileIndex(tx - c.cx * CHUNK_TILES, ty - c.cy * CHUNK_TILES)] ?? 0);
}

const MINE_BLOCKS: Record<string, { rooms: readonly MineRoom[]; blocks: Set<string> } | null> = {};

/** A region's mine rooms and the fog blocks they cover, or undefined for a region with no mines. */
function mineBlocks(
  region: string,
): { rooms: readonly MineRoom[]; blocks: Set<string> } | undefined {
  const cached = MINE_BLOCKS[region];
  if (cached !== undefined) return cached ?? undefined;
  const rooms = mineRoomsOf(region);
  const blocks = new Set<string>();
  for (const r of rooms)
    for (let y = blockOf(r.y0); y <= blockOf(r.y1 - 1); y++)
      for (let x = blockOf(r.x0); x <= blockOf(r.x1 - 1); x++) blocks.add(`${x},${y}`);
  return (MINE_BLOCKS[region] = rooms.length > 0 ? { rooms, blocks } : null) ?? undefined;
}

/**
 * Room Sense (POW-M9-10B): in a dungeon, the rooms the one underfoot leads to are uncovered too. It
 * teaches Cartography nothing: that comes from ground walked.
 */
function senseRooms(
  state: SimState,
  who: EntityId,
  region: string,
  tx: number,
  ty: number,
  exists?: (cx: number, cy: number) => boolean,
): void {
  const d = builtDungeonsOf(region).find((x) =>
    x.rooms().some((r) => tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1),
  );
  if (!d || !mastered(state, who, 'skill.delving')) return;
  const rooms = d.rooms();
  const here = rooms.find((r) => tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1);
  const idOf = (room: string): string => d.roomId(room);
  for (const e of d.def.edges) {
    const next =
      idOf(e.from) === here?.id ? idOf(e.to) : idOf(e.to) === here?.id ? idOf(e.from) : null;
    const r = next === null ? undefined : rooms.find((x) => x.id === next);
    if (r) revealRect(regionFog(state, region), r, exists);
  }
}

/**
 * The chunks of the Unwritten that were walked lately. No map is kept of it (POW-M11-06), so this forgets
 * them when the game is closed, and then the oldest: Cartography is paid for ground, not for a list of it.
 */
const walked = new WeakMap<object, Set<string>>();
const WALKED_MOST = 4096;

/** Whether this chunk is new, as far as anybody remembers. */
function walkedNew(state: SimState, chunk: string): boolean {
  let had = walked.get(state.map);
  if (!had) walked.set(state.map, (had = new Set()));
  if (had.has(chunk)) return false;
  had.add(chunk);
  if (had.size > WALKED_MOST) for (const old of had) if (had.delete(old)) break;
  return true;
}

/** Uncovers the map around every avatar. */
export function mapSystem(state: SimState): void {
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const pos = getComp(state.entities, who, 'pos');
    const f = getComp(state.entities, who, 'fighter');
    if (!pos || f?.state === 'dead') continue;
    const region = currentRegion(state);
    if (region === UNWRITTEN) {
      const chunk = `${Math.floor(pos.x / SUBPX / TILE / CHUNK_TILES)},${Math.floor(pos.y / SUBPX / TILE / CHUNK_TILES)}`;
      if (walkedNew(state, chunk))
        emit(state.events, { type: 'revealed', who, blocks: MAP_BALANCE.farBlocks });
      continue;
    }
    const bx = blockOf(Math.floor(pos.x / SUBPX / TILE));
    const by = blockOf(Math.floor((pos.y / SUBPX - 1) / TILE));
    const tx = Math.floor(pos.x / SUBPX / TILE);
    const ty = Math.floor((pos.y / SUBPX - 1) / TILE);
    const full =
      revealRadius(pointsOf(state, who, 'skill.cartography')) +
      modAdd(pathMods(state, who), 'revealBlocks');
    // Fogwalker: the canopy no longer shortens the map's reach (POW-M8-09 part D).
    const clear = modAdd(pathMods(state, who), 'canopyReveal') > 0;
    const r =
      !clear && underCanopy(state, tx, ty) ? Math.max(1, full - MAP_BALANCE.canopyRadiusCut) : full;
    const was = last.get(state);
    if (was && was.bx === bx && was.by === by && was.r === r && was.region === region) continue;
    last.set(state, { bx, by, r, region });
    const stream = state.stream;
    const exists = stream ? (cx: number, cy: number) => !!stream.source.chunk(cx, cy) : undefined;
    // In a mine the map uncovers the room the avatar is in, whole, and no other (POW-M8-07 part C).
    const mines = mineBlocks(region);
    const room = mines?.rooms.find((m) => tx >= m.x0 && tx < m.x1 && ty >= m.y0 && ty < m.y1);
    const fog = regionFog(state, region);
    const fresh = room
      ? revealRect(fog, room, exists)
      : revealDisc(fog, bx, by, r, exists, mines && ((x, y) => mines.blocks.has(`${x},${y}`)));
    // A chunk that had not arrived yet is not marked. Forget the spot so the next tick tries again
    // while any wanted chunk is still missing.
    if (stream?.pending) last.delete(state);
    if (fresh > 0) emit(state.events, { type: 'revealed', who, blocks: fresh });
    senseRooms(state, who, region, tx, ty, exists);
  }
}

/**
 * How many blocks of a region can be walked to and are not on the map yet, or null while another
 * region is being played: only the one underfoot has its ground at hand.
 */
export function groundLeft(state: SimState, region: string): number | null {
  const land = state.stream?.land;
  if (!land || currentRegion(state) !== region) return null;
  return countRevealed(land) - countRevealedIn(state.map.fog[region] ?? {}, land);
}

/** Every block uncovered, in every region. */
export function totalRevealed(state: SimState): number {
  let n = 0;
  for (const fog of Object.values(state.map.fog)) n += countRevealed(fog);
  return n;
}

/**
 * How many blocks a reveal of `fresh` new blocks pays Cartography for. While Cartography sleeps,
 * nothing, until `MAP_BALANCE.awakenBlocks` have been uncovered in all. The reveal that reaches it
 * pays for every block so far, so the skill wakes with XP equal to the ground it has covered.
 */
export function revealPay(state: SimState, who: EntityId, fresh: number): number {
  const s = getComp(state.entities, who, 'skills');
  if (!s || isAwake(s, 'skill.cartography')) return fresh;
  const total = totalRevealed(state);
  return total >= MAP_BALANCE.awakenBlocks ? total : 0;
}

/** Adds a note at world tile (x, y). Returns its id, or null if the text is empty or the page is full. */
export function addNote(state: SimState, x: number, y: number, raw: string): number | null {
  const text = cleanNoteText(raw);
  const m = state.map;
  if (text === null || m.notes.length >= MAP_BALANCE.notes.max) return null;
  // There is no map to write on out there (POW-M11-06).
  if (state.region === UNWRITTEN) return null;
  const id = m.nextNote++;
  const region = currentRegion(state);
  m.notes.push(region === 'dawnmeadow' ? { id, x, y, text } : { id, x, y, text, region });
  return id;
}

/** Removes a note. Returns whether it existed. */
export function removeNote(state: SimState, id: number): boolean {
  const i = state.map.notes.findIndex((n) => n.id === id);
  if (i < 0) return false;
  state.map.notes.splice(i, 1);
  return true;
}

/** Records a rumor the avatar was told. Unknown ids and repeats change nothing. */
export function hearRumor(state: SimState, who: EntityId, id: string): boolean {
  if (!findMapRumor(id) || state.map.rumors.includes(id)) return false;
  state.map.rumors.push(id);
  emit(state.events, { type: 'rumorHeard', who, rumor: id });
  return true;
}
