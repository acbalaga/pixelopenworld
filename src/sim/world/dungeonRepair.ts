/**
 * Fits a save to the dungeons as this build draws them (POW-M8-12). A room that is redrawn moves its
 * chests, gates and doorways, and the save remembers them by kind and tile, so a save made in the
 * old room would keep ghosts of the old pieces and could leave the avatar inside a new wall.
 *
 * The host runs it once on a loaded save, after its world is in and before the first tick. It
 * changes nothing in a save that already fits, and running it twice is the same as running it once.
 * The saved shape is unchanged.
 *
 * What it keeps: a chest that was opened stays opened, a door, a puzzle's gate, a thrown lever and a
 * broken wall stay as they were, wherever the new room has them, and a mined vein goes on growing
 * back. What it lets go: where blocks were pushed to, and pieces the new room no longer has. Whoever
 * was in a redrawn room stands at its way in, with whatever lay on its floor.
 */
import { derived } from '../../content/registry';
import { builtDungeonsOf } from '../../content/world/dungeons/loaded';
import { FIXTURES, type FixtureDef } from '../../content/world/fixtures';
import { tilesetId } from '../../content/world/tileset';
import { countItem } from '../items';
import { destroy, getComp, query, type EntityId } from '../kernel/entities';
import { px, type Vec } from '../kernel/fixed';
import { currentRegion } from '../region';
import { arriveAt } from '../doorstep';
import type { Fixture, SimState } from '../state';
import { chunkKeyOfTile, objectKey, pristine, tileOf, type ObjectDelta } from './deltas';
import { CHUNK_TILES } from './chunk';
import { dematerialize } from './stream';
import { footTile } from './foot';

const TILE = 16;
type Built = ReturnType<typeof builtDungeonsOf>[number];

interface Room {
  dungeon: string;
  /** The rock cell the room is cut in, in region tiles. No other room is ever drawn in it. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Where whoever comes into the room stands, in sub-pixel units. */
  landing: Vec;
  /** The dungeon's own way in, for one with a drop in any of its rooms. */
  mouth?: Vec;
}

interface Layout {
  rooms: Room[];
  /** Objects by chunk: what the build places there, by object key. */
  chunks: Map<string, Set<string>>;
  /** Every tile a fixture kind stands on, by dungeon and kind. */
  places: Map<string, { tx: number; ty: number }[]>;
  /** Locked doors and the chest of the same dungeon that holds the key. */
  locks: { dungeon: string; door: string; chest: string; key: string }[];
}

/** Every drop has an edge along its top, so a room with one has this tile. */
const LIP = tilesetId('tile.dg_chasm_lip');

const layouts = derived(() => new Map<string, Layout>());

/** A region's dungeons as this build draws them. Content only, so it is worked out once. */
function layoutOf(region: string): Layout {
  const known = layouts().get(region);
  if (known) return known;
  const out: Layout = { rooms: [], chunks: new Map(), places: new Map(), locks: [] };
  for (const d of builtDungeonsOf(region)) addDungeon(out, d);
  layouts().set(region, out);
  return out;
}

function addDungeon(out: Layout, d: Built): void {
  const id = d.def.id;
  const cell = d.spec.cell ?? CHUNK_TILES;
  const portals = d.fixtures();
  const first = out.rooms.length;
  d.spec.rooms.forEach((r, i) => {
    const o = d.roomOrigin(r.id);
    // Rooms are drawn two tiles into their cell.
    const x0 = o.x - 2;
    const y0 = o.y - 2;
    // The way in: the far end of the first way that leads here, or the mouth's own door.
    const way = d.spec.edges.findIndex((e) => e.to === r.id);
    const kind =
      r.id === d.def.entrance || way < 0
        ? d.spec.mouth.exitKind
        : `fixture.${d.spec.prefix}_e${way}b`;
    const p = portals.find((f) => f.kind === kind);
    const [ax, ay] = p?.arrive ?? [0, 0];
    const at = p?.at ?? o;
    out.rooms.push({
      dungeon: id,
      x0,
      y0,
      x1: x0 + cell,
      y1: y0 + cell,
      landing: { x: px(at.x * TILE + 8 + ax), y: px(at.y * TILE + TILE / 2 + ay) },
    });
    for (let cy = Math.floor(y0 / CHUNK_TILES); cy * CHUNK_TILES < y0 + cell; cy++)
      for (let cx = Math.floor(x0 / CHUNK_TILES); cx * CHUNK_TILES < x0 + cell; cx++) {
        const key = chunkKeyOfTile(cx * CHUNK_TILES, cy * CHUNK_TILES);
        if (!out.chunks.has(key)) out.chunks.set(key, new Set());
      }
    for (const q of d.stamps[i]?.objects ?? []) {
      const tx = o.x + q.x;
      const ty = o.y + q.y;
      out.chunks.get(chunkKeyOfTile(tx, ty))?.add(objectKey(q.kind, tx, ty));
      const place = `${id} ${q.kind}`;
      out.places.set(place, [...(out.places.get(place) ?? []), { tx, ty }]);
    }
  });
  if (d.stamps.some((s) => Object.values(s.legend).some((c) => c.detail === LIP))) {
    const mouth = out.rooms[first + d.spec.rooms.findIndex((r) => r.id === d.def.entrance)];
    if (mouth) for (const r of out.rooms.slice(first)) r.mouth = mouth.landing;
  }
  const kinds = [...out.places.keys()].filter((k) => k.startsWith(`${id} `));
  for (const k of kinds) {
    const door = k.slice(id.length + 1);
    const key = FIXTURES[door]?.type === 'door' ? FIXTURES[door].key : undefined;
    if (!key) continue;
    const chest = kinds
      .map((c) => c.slice(id.length + 1))
      .find((c) => FIXTURES[c]?.loot?.items?.some((l) => l.item === key));
    if (chest) out.locks.push({ dungeon: id, door, chest, key });
  }
}

const roomAtTile = (l: Layout, tx: number, ty: number): Room | undefined =>
  l.rooms.find((r) => tx >= r.x0 && tx < r.x1 && ty >= r.y0 && ty < r.y1);

/**
 * For a save from when the drops could be walked over (POW-M12-36): whoever is in a dungeon that has one
 * wakes at its way in, once, with their companion and what lay round them. They may stand on a drop, or
 * past one with no way back, and nobody can travel out of a dungeon. Everything opened stays open.
 *
 * The host runs it before the ground is streamed in, so the ground it loads is where they wake.
 */
export function offTheDrops(state: SimState): void {
  if (!state.overDrops) return;
  state.overDrops = undefined;
  const c = state.entities.comps;
  const l = layoutOf(currentRegion(state));
  const roomOf = (p: Vec): Room | undefined => {
    const { tx, ty } = footTile(p);
    return roomAtTile(l, tx, ty);
  };
  const me = query(state.entities, 'avatar', 'pos')[0];
  if (me === undefined) return;
  // Where they last rested can be past one too.
  const rest = roomOf(c.avatar[me]!.respawn)?.mouth;
  if (rest) c.avatar[me]!.respawn = { ...rest };
  const room = roomOf(c.pos[me]!);
  if (!room?.mouth) return;
  for (const id of query(state.entities, 'pos')) {
    const p = c.pos[id]!;
    const at = roomOf(p);
    if (at?.dungeon !== room.dungeon) continue;
    const mine = id === me || c.interactable[id]?.kind.startsWith('companion:');
    if (mine || (at === room && (c.pickup[id] || c.echo[id]))) {
      p.x = room.mouth.x;
      p.y = room.mouth.y;
    } else if (c.ai[id]) {
      // Back where it lives, which is never over a drop.
      p.x = c.ai[id].home.x;
      p.y = c.ai[id].home.y;
    }
  }
  arriveAt(state, me, true);
}

/** True for a piece whose open state is something the player did, and that stays done. */
function lasting(def: FixtureDef | undefined): boolean {
  if (!def) return false;
  switch (def.type) {
    case 'chest':
    case 'door':
    case 'breakable':
    case 'torch':
    case 'arena':
      return true;
    case 'element':
      return !def.regrows;
    case 'switch':
      return def.latch === true && !def.bell;
    case 'gate':
      // Gates that follow the water, the tide, the wind or a flag see to themselves.
      return !(
        def.holdTicks ||
        def.water ||
        def.tide ||
        def.tideGate ||
        def.stormGate ||
        def.flagGate
      );
    default:
      return false;
  }
}

/** What a piece looks like once it is open, as a change to a fresh one. */
function openedAt(kind: string, tx: number, ty: number): ObjectDelta {
  const fresh = pristine('fixture', kind, tx, ty) as unknown as {
    fixture: Fixture;
    body: { solid: boolean } | null;
  };
  const type = FIXTURES[kind]?.type;
  return {
    fixture: {
      ...fresh.fixture,
      open: true,
      ...(fresh.fixture.arena ? { arena: { state: 'done', wave: 0, foes: [] } } : {}),
    },
    ...(fresh.body &&
    (type === 'gate' || type === 'door' || type === 'breakable' || type === 'element')
      ? { body: { ...fresh.body, solid: false } }
      : {}),
  };
}

const wasOpen = (d: ObjectDelta): boolean => {
  const f = d.fixture as { open?: boolean; arena?: { state: string } } | null | undefined;
  return f?.open === true && (!f.arena || f.arena.state === 'done');
};

/** Fixtures of the save that stand in dungeon chunks, by chunk. */
function liveIn(state: SimState, l: Layout): Map<string, { id: EntityId; key: string }[]> {
  const out = new Map<string, { id: EntityId; key: string }[]>();
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture')!;
    if (f.temp) continue;
    const { tx, ty } = tileOf('fixture', f.home);
    const chunk = chunkKeyOfTile(tx, ty);
    if (!l.chunks.has(chunk)) continue;
    out.set(chunk, [...(out.get(chunk) ?? []), { id, key: objectKey(f.kind, tx, ty) }]);
  }
  return out;
}

/**
 * Fits the save to the dungeons. A chunk that does not fit is put away into the deltas, as when the
 * avatar walks out of reach, so it is placed afresh from the map. Returns true if the save did not fit.
 */
export function fitDungeons(state: SimState): boolean {
  const l = layoutOf(currentRegion(state));
  const stale = new Set<string>();

  // Live chunks whose fixtures are not the ones the map has now.
  const live = liveIn(state, l);
  for (const [chunk, objects] of live) {
    const want = l.chunks.get(chunk)!;
    const have = new Set(objects.map((o) => o.key));
    const missing = [...want].some((k) => k.startsWith('fixture.') && !have.has(k));
    if (missing || objects.some((o) => !want.has(o.key))) stale.add(chunk);
  }
  for (const chunk of stale)
    for (const o of live.get(chunk) ?? [])
      if (!FIXTURES[getComp(state.entities, o.id, 'fixture')!.kind]) destroy(state.entities, o.id);
  dematerialize(state, stale);

  // Saved changes to pieces that are not there any more: what lasts moves to where the piece is now.
  for (const [chunk, want] of l.chunks) {
    const saved = state.deltas[chunk];
    if (!saved) continue;
    const [cx, cy] = chunk.split(',').map(Number) as [number, number];
    for (const [key, delta] of Object.entries(saved.objects)) {
      // A block pushed about an old room could stand in a new wall, and a fight in it is off.
      const kind = key.slice(0, key.indexOf('@'));
      const type = FIXTURES[kind]?.type;
      const unsettled = type === 'block' || (type === 'arena' && !wasOpen(delta));
      if (want.has(key) && !(stale.has(chunk) && unsettled)) continue;
      const [lx, ly] = key
        .slice(key.indexOf('@') + 1)
        .split(',')
        .map(Number) as [number, number];
      const room = roomAtTile(l, cx * CHUNK_TILES + lx, cy * CHUNK_TILES + ly);
      if (kind.startsWith('node.')) {
        if (room && delta.node) {
          delete saved.objects[key];
          restNode(state, l.places.get(`${room.dungeon} ${kind}`) ?? [], kind, delta.node);
        }
        continue;
      }
      delete saved.objects[key];
      stale.add(chunk);
      if (!lasting(FIXTURES[kind]) || !wasOpen(delta)) continue;
      for (const { tx, ty } of l.places.get(`${room?.dungeon} ${kind}`) ?? [])
        (state.deltas[chunkKeyOfTile(tx, ty)] ??= { objects: {} }).objects[
          objectKey(kind, tx, ty)
        ] ??= openedAt(kind, tx, ty);
    }
    if (Object.keys(saved.objects).length === 0) delete state.deltas[chunk];
  }

  moveOut(state, l, stale);
  unlock(state, l);
  return stale.size > 0;
}

/** A vein or patch that was still growing back does so where the new room has one of its kind. */
function restNode(
  state: SimState,
  places: readonly { tx: number; ty: number }[],
  kind: string,
  node: NonNullable<ObjectDelta['node']>,
): void {
  for (const { tx, ty } of places) {
    const objects = (state.deltas[chunkKeyOfTile(tx, ty)] ??= { objects: {} }).objects;
    const key = objectKey(kind, tx, ty);
    if (objects[key]) continue;
    objects[key] = { node: { ...node } };
    return;
  }
}

/** Whoever and whatever is in a redrawn room goes to its way in. */
function moveOut(state: SimState, l: Layout, stale: ReadonlySet<string>): void {
  const inOld = (p: Vec): Room | undefined => {
    const { tx, ty } = footTile(p);
    const room = roomAtTile(l, tx, ty);
    if (!room) return undefined;
    return stale.has(chunkKeyOfTile(tx, ty)) || state.world?.solidAt(tx, ty) === 1
      ? room
      : undefined;
  };
  for (const id of query(state.entities, 'pos')) {
    const p = getComp(state.entities, id, 'pos')!;
    const room = inOld(p);
    if (!room || getComp(state.entities, id, 'fixture')) continue;
    // Its creatures went with their spawners. A summoned one has nowhere to stand either.
    if (getComp(state.entities, id, 'ai')) destroy(state.entities, id);
    else {
      p.x = room.landing.x;
      p.y = room.landing.y;
      arriveAt(state, id, true);
    }
  }
  // A rest point someone wakes at may have moved too.
  for (const id of query(state.entities, 'avatar')) {
    const a = getComp(state.entities, id, 'avatar')!;
    const { tx, ty } = footTile(a.respawn);
    const room = roomAtTile(l, tx, ty);
    if (!room) continue;
    const rests = l.places.get(`${room.dungeon} fixture.rest_point`) ?? [];
    if (rests.some((r) => Math.abs(r.tx - tx) <= 1 && Math.abs(r.ty - ty) <= 1)) continue;
    a.respawn = { ...room.landing };
  }
}

/** A door whose key was in a chest that is empty now, and that nobody holds, stands open. */
function unlock(state: SimState, l: Layout): void {
  const opened = (kind: string, dungeon: string): boolean =>
    (l.places.get(`${dungeon} ${kind}`) ?? []).some(({ tx, ty }) => {
      const d = state.deltas[chunkKeyOfTile(tx, ty)]?.objects[objectKey(kind, tx, ty)];
      if (d) return wasOpen(d);
      return query(state.entities, 'fixture').some((id) => {
        const f = getComp(state.entities, id, 'fixture')!;
        return f.kind === kind && f.open;
      });
    });
  for (const lock of l.locks) {
    if (!opened(lock.chest, lock.dungeon) || opened(lock.door, lock.dungeon)) continue;
    if (
      query(state.entities, 'avatar').some((id) => {
        const inv = getComp(state.entities, id, 'inventory');
        return inv !== undefined && countItem(inv, lock.key) > 0;
      })
    )
      continue;
    for (const { tx, ty } of l.places.get(`${lock.dungeon} ${lock.door}`) ?? []) {
      const live = query(state.entities, 'fixture').find((id) => {
        const f = getComp(state.entities, id, 'fixture')!;
        return f.kind === lock.door;
      });
      if (live !== undefined) {
        getComp(state.entities, live, 'fixture')!.open = true;
        const body = getComp(state.entities, live, 'body');
        if (body) body.solid = false;
      } else
        (state.deltas[chunkKeyOfTile(tx, ty)] ??= { objects: {} }).objects[
          objectKey(lock.door, tx, ty)
        ] = openedAt(lock.door, tx, ty);
    }
  }
}
