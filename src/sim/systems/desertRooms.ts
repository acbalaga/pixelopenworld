/**
 * The rules of the Glass Desert's dungeon rooms (POW-M9-07, regions/07-glass-desert): gates that mind the
 * sign on a hook, gates that open on an echo, and rooms where nothing stirs until somebody makes a noise.
 * The beams that burn are in `beams`, and the glass with another you in it is in `sim/mirrorRoom`.
 */
import { FIXTURES } from '../../content/world/fixtures';
import { roomAt } from '../../content/world/rooms';
import { getComp, query } from '../kernel/entities';
import { emit } from '../kernel/events';
import type { SimState } from '../state';
import { signOn } from '../slots';
import { feetTile } from '../tide';
import { someoneIn } from './dungeon';

/** The sign that hushes the room its hook is in. */
export const QUIET_SIGN = 'item.rule_quiet';

/** Opens or shuts a gate or a channel, never on top of anybody. A `quiet` one says nothing of it. */
export function setGate(state: SimState, id: number, on: boolean, quiet = false): void {
  const f = getComp(state.entities, id, 'fixture');
  const body = getComp(state.entities, id, 'body');
  if (!f || f.open === on || (!on && someoneIn(state, id))) return;
  f.open = on;
  if (body) body.solid = !on;
  if (!quiet) emit(state.events, { type: on ? 'gateOpened' : 'gateClosed', id });
}

/** Gates that mind a sign or a dial, and gates that open on an echo. */
export function signGates(state: SimState): void {
  const rung = new Set<string>();
  for (const e of state.events.list)
    if ((e.type === 'switchChanged' && e.on) || (e.type === 'plateChanged' && e.pressed)) {
      const kind = getComp(state.entities, e.id, 'fixture')?.kind;
      if (kind) rung.add(kind);
    }
  for (const id of query(state.entities, 'fixture', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const def = f ? FIXTURES[f.kind] : undefined;
    if (!f || !def) continue;
    if (def.ruled && def.type !== 'switch') setGate(state, id, signOn(state, def.ruled));
    if (!def.echo) continue;
    // The echo's own time runs in `until`: it opens for the last of it, and `elements` shuts it again.
    if (def.plate && rung.has(def.plate))
      f.until = state.worldTick + def.echo.after + def.echo.holds;
    if (f.until !== undefined && state.worldTick >= f.until - def.echo.holds)
      setGate(state, id, true);
  }
}

/** Which rooms are quiet now: those whose hook says so, and those asleep that nobody has woken. */
function hush(state: SimState): void {
  const left = state.events.list.flatMap((e) => (e.type === 'roomChanged' ? [e.from] : []));
  let woken = (state.woken ?? []).filter((r) => !left.includes(r));
  const hushed: string[] = [];
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const p = getComp(state.entities, who, 'pos');
    const t = p ? feetTile(p) : null;
    const room = t ? roomAt(t.x, t.y, state.region!) : null;
    if (!room || room.outdoors) continue;
    if (room.asleep) {
      const f = getComp(state.entities, who, 'fighter')?.state;
      const loud =
        getComp(state.entities, who, 'avatar')?.sprinting || f === 'dodge' || f === 'attack';
      if (loud && !woken.includes(room.id)) {
        woken = [...woken, room.id];
        emit(state.events, { type: 'wokeRoom', who, room: room.id });
      }
      if (!woken.includes(room.id)) hushed.push(room.id);
      continue;
    }
    for (const id of query(state.entities, 'fixture', 'pos')) {
      const f = getComp(state.entities, id, 'fixture');
      const q = getComp(state.entities, id, 'pos');
      if (f?.fed?.[0] !== QUIET_SIGN || !q) continue;
      const at = feetTile(q);
      if (at.x >= room.x0 && at.x < room.x1 && at.y >= room.y0 && at.y < room.y1)
        hushed.push(room.id);
    }
  }
  state.woken = woken.length > 0 ? woken : undefined;
  state.hushed = hushed.length > 0 ? hushed : undefined;
}

/** Runs after the fixtures, before the bosses. */
export function desertRoomsSystem(state: SimState): void {
  if (state.region !== 'glass_desert') return;
  signGates(state);
  hush(state);
}
