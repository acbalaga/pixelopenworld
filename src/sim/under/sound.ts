/**
 * The Listening Dark (POW-M9-09): nothing is seen there but what is heard. A step, a blow, a note or a chime is a
 * sound, `sounds` keeps the last of them, and the view draws the walls by them. A Listener has no eyes. It
 * goes to the loudest thing it heard lately, and has nothing against whoever keeps still.
 */
import { UNDERCROFT as UC } from '../../content/balance/undercroft';
import { MOVEMENT } from '../../content/balance/movement';
import { roomAt } from '../../content/world/rooms';
import { Terrain } from '../../content/world/tileset';
import { centerPx } from '../combat/center';
import { len } from '../combat/geometry';
import { getComp, query, type EntityId } from '../kernel/entities';
import type { Vec } from '../kernel/fixed';
import type { SimState } from '../state';
import { nudge } from '../systems/movement';
import { deepOf, heroes, rulesOf, type Sound } from './deep';

const TILE = 16;
const S = UC.sound;
const EARS: ReadonlySet<string> = new Set(['creature.listener', 'creature.chorister']);

/** Whether this is a room where no light burns. */
export const deafAt = (state: SimState, t: Vec): boolean =>
  roomAt(t.x, t.y, state.region!)?.deaf === true;

function noise(state: SimState, at: Vec, tiles: number, by?: EntityId): void {
  deepOf(state).sounds.push({
    x: Math.round(at.x),
    y: Math.round(at.y),
    r: tiles * TILE,
    at: state.tick,
    ...(by === undefined ? {} : { by }),
  });
}

/** How loud a step is: softly, at a walk, at a run, or on something that rings. */
function stepOf(state: SimState, id: EntityId, t: Vec): number {
  const a = getComp(state.entities, id, 'avatar')!;
  const soft = !a.full || getComp(state.entities, id, 'fighter')?.guard === true;
  if (soft) return S.soft;
  if (state.world?.terrainAt?.(t.x, t.y, 0) === Terrain.Glass) return S.glass;
  return a.sprinting ? S.run : S.walk;
}

/** What a Listener makes of it all: the loudest thing in reach of its ears, out of the last of them. */
export function heardBy(state: SimState, id: EntityId, within: number): Sound | null {
  const me = centerPx(state, id);
  if (!me) return null;
  let best: Sound | null = null;
  for (const s of state.deep?.sounds ?? []) {
    if (state.tick - s.at > within || s.by === id) continue;
    if (len({ x: s.x - me.x, y: s.y - me.y }) > s.r) continue;
    if (!best || s.r > best.r || (s.r === best.r && s.at > best.at)) best = s;
  }
  return best;
}

export const allEars = (creature: string): boolean => EARS.has(creature);

export function soundSystem(state: SimState): void {
  const dp = deepOf(state);
  dp.sounds = dp.sounds.filter((s) => state.tick - s.at < S.showTicks * 3);
  const here = heroes(state).filter((h) => deafAt(state, h.tile));
  if (here.length === 0) return;
  for (const h of here) {
    const v = getComp(state.entities, h.id, 'vel');
    const f = getComp(state.entities, h.id, 'fighter');
    const moves = v !== undefined && (v.x !== 0 || v.y !== 0);
    if (moves && state.tick - dp.step >= S.stepTicks) {
      dp.step = state.tick;
      noise(state, h.at, stepOf(state, h.id, h.tile), h.id);
    }
    if ((f?.state === 'attack' || f?.state === 'dodge') && f.t === 1)
      noise(state, h.at, S.blow, h.id);
    if (state.stage?.who === h.id && state.tick % 20 === 0) noise(state, h.at, S.note, h.id);
  }
  for (const { id, rule } of rulesOf(state, 'chime')) {
    if (!getComp(state.entities, id, 'fixture')!.open) continue;
    const p = getComp(state.entities, id, 'pos')!;
    if (state.tick % S.chimeTicks === 0)
      noise(state, { x: p.x / 256, y: p.y / 256 - TILE / 2 }, rule.tiles);
  }
  for (const id of query(state.entities, 'ai', 'pos')) {
    const ai = getComp(state.entities, id, 'ai')!;
    const me = centerPx(state, id);
    if (!me || !deafAt(state, { x: Math.floor(me.x / TILE), y: Math.floor(me.y / TILE) })) continue;
    if ((state.tick + id * 7) % 24 === 0 && ai.state !== 'idle') noise(state, me, S.soft, id);
    if (!EARS.has(ai.creature) || (ai.state !== 'idle' && ai.state !== 'wander')) continue;
    const s = heardBy(state, id, S.minds);
    if (!s || (s.by !== undefined && getComp(state.entities, s.by, 'ai'))) continue;
    const d = { x: s.x - me.x, y: s.y - me.y };
    const l = len(d);
    if (l < 14) continue;
    const n = (MOVEMENT.walkSpeed * 45) / 100;
    const f = getComp(state.entities, id, 'fighter');
    if (f) f.aim = d;
    nudge(state, id, Math.round((d.x / l) * n), Math.round((d.y / l) * n));
  }
}
