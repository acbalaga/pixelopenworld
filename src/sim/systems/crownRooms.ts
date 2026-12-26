/**
 * The rules of the Crown's dungeon rooms (POW-M9-08, regions/08-the-crown): gates that mind a winch or an
 * order board, doors that open for a part of the evening, one that counts what is carried, hedges that grow
 * back, and steps that are only there while somebody is moving. The floors that hang on winches and the
 * statues under orders are in `mover`.
 */
import { CROWN } from '../../content/balance/crown';
import { FIXTURES, type FixtureDef } from '../../content/world/fixtures';
import { roomAt } from '../../content/world/rooms';
import { arriveAt } from '../doorstep';
import { partAt, partNow } from '../evening';
import { countItem } from '../items';
import { getComp, query, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import type { SimState } from '../state';
import { tapOpen } from '../taps';
import { feetTile } from '../tide';
import { setGate, signGates } from './desertRooms';
import { leaving } from './dungeon';

const TILE = 16 * SUBPX;
/** Tiles from which a counting door is heard. */
const HEARD = 16;

/** True for an avatar on their feet and up. */
const walkers = (state: SimState): EntityId[] =>
  query(state.entities, 'avatar', 'pos').filter(
    (a) => getComp(state.entities, a, 'fighter')?.state !== 'dead',
  );

/** A cut hedge begins to grow back the tick after it is cut, sooner the more of them are cut. */
function grow(state: SimState, id: EntityId, def: FixtureDef): void {
  const f = getComp(state.entities, id, 'fixture');
  const g = def.grows;
  if (!f?.open || f.until !== undefined || !g) return;
  const cut = query(state.entities, 'fixture').filter((o) => {
    const h = getComp(state.entities, o, 'fixture');
    return h?.kind === f.kind && h.open;
  }).length;
  f.until = state.worldTick + Math.max(g.least, g.ticks - g.each * (cut - 1));
}

/** The Lost Stair: whoever stops on a step finds that there isn't one. */
function step(state: SimState, id: EntityId, def: FixtureDef, on: Set<EntityId>): void {
  const f = getComp(state.entities, id, 'fixture');
  const body = getComp(state.entities, id, 'body');
  const p = getComp(state.entities, id, 'pos');
  const s = def.fleeting;
  const size = def.flood;
  if (!f || !p || !s || !size) return;
  if (!f.open) {
    f.open = true;
    if (body) body.solid = false;
  }
  const x0 = p.x - (size.w * TILE) / 2;
  const y0 = p.y - size.h * TILE;
  for (const who of walkers(state)) {
    const q = getComp(state.entities, who, 'pos')!;
    const [x, y] = [q.x, q.y - SUBPX];
    if (x < x0 || x >= x0 + size.w * TILE || y < y0 || y >= p.y) continue;
    on.add(who);
    const v = getComp(state.entities, who, 'vel');
    const still = !v || (v.x === 0 && v.y === 0);
    const stood = still ? (state.stoodOn?.[who] ?? 0) + 1 : 0;
    (state.stoodOn ??= {})[who] = stood;
    if (stood < s.ticks) continue;
    state.stoodOn[who] = 0;
    q.x = x0 + s.back[0] * TILE + TILE / 2;
    q.y = y0 + s.back[1] * TILE + TILE - 2 * SUBPX;
    arriveAt(state, who);
    const pools = getComp(state.entities, who, 'pools');
    const amount = pools
      ? Math.max(0, Math.min(pools.hp - 1, Math.ceil((pools.hpMax * CROWN.drift.fallPct) / 100)))
      : 0;
    if (pools) pools.hp -= amount;
    emit(state.events, { type: 'stepGone', who, amount });
  }
}

/** Runs after the fixtures and the movers, before the bosses. */
export function crownRoomsSystem(state: SimState): void {
  if (state.region !== 'crown') return;
  signGates(state);
  const part = partNow(state);
  // The clock strikes for whoever is in the house. Its doors open and shut without another word.
  if (part !== partAt(state.worldTick - 1))
    for (const who of walkers(state)) {
      const t = feetTile(getComp(state.entities, who, 'pos')!);
      if (roomAt(t.x, t.y, state.region)?.id.startsWith('dungeon.long_evening'))
        emit(state.events, { type: 'evening', who, part });
    }
  const on = new Set<EntityId>();
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const def = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? ''];
    if (!def) continue;
    if (def.evening) {
      const { parts, bell, then } = def.evening;
      const now = then && bell && tapOpen(state, bell) ? then : parts;
      setGate(state, id, now.includes(part) || leaving(state, id), true);
    }
    if (def.empty !== undefined) {
      const item = def.empty;
      const gate = feetTile(getComp(state.entities, id, 'pos')!);
      const who = walkers(state);
      setGate(
        state,
        id,
        !who.some((a) => {
          const inv = getComp(state.entities, a, 'inventory');
          return inv !== undefined && countItem(inv, item) > 0;
        }),
        // Nobody is told of a door that swings open in a dungeon they are not in.
        !who.some((a) => {
          const t = feetTile(getComp(state.entities, a, 'pos')!);
          return Math.max(Math.abs(t.x - gate.x), Math.abs(t.y - gate.y)) < HEARD;
        }),
      );
    }
    if (def.grows) grow(state, id, def);
    if (def.fleeting) step(state, id, def, on);
  }
  if (on.size === 0) state.stoodOn = undefined;
}
