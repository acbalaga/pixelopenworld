/**
 * What the Crown's dungeon rooms show (POW-M9-08): the setting a winch or an order board stands at, the part
 * of the evening the clock is at, the light of a boss that is mending or beginning again with the lever
 * that would stop it, and the post while somebody stands the Regent's watch. All of it is read from the
 * sim's state, so none of it is saved.
 */
import { findBoss } from '../content/registry';
import { FIXTURES } from '../content/world/fixtures';
import { UNDERCROFT } from '../content/world/undercroftStairs';
import { partNow } from '../sim/evening';
import { getComp, type EntityId } from '../sim/kernel/entities';
import { SUBPX } from '../sim/kernel/fixed';
import type { SimState } from '../sim/state';
import { channelSpot } from '../sim/systems/bossCrown';
import type { FxPen } from './dungeonFx';
import { Layer } from './renderer';

const TILE = 16;

/** The frame of a dial or of the clock in the hall, or `frame` for anything else. */
export function crownFrame(state: SimState, id: EntityId, frame: string): string {
  const f = getComp(state.entities, id, 'fixture');
  const def = f ? FIXTURES[f.kind] : undefined;
  if (!f || !def) return frame;
  if (def.sprite === 'prop.le_clock') {
    const part = partNow(state);
    return part === 0 ? 'base' : `part_${part}`;
  }
  if (!def.dial) return frame;
  const n = Math.max(0, def.dial.indexOf(f.fed?.[0] ?? (def.dial[0] as string)));
  if (def.callsBack) return n === 0 ? 'up' : 'theirs';
  // A board has a mark for each order. A wheel is only turned, and turned back.
  if (n === 2 && def.sprite?.startsWith('prop.eg_board')) return 'at_2';
  return n % 2 ? 'down' : 'up';
}

/** Over the floor of a boss's room: what it is doing, and where that can be stopped. */
export function drawCrownBoss(pen: FxPen, state: SimState, now: number): void {
  if (state.region !== 'crown' && state.region !== UNDERCROFT) return;
  const beat = 0.5 + 0.5 * Math.sin(now / 160);
  for (const [id, b] of state.entities.comps.boss.entries()) {
    const at = b ? getComp(state.entities, id, 'pos') : undefined;
    const def = b ? findBoss(b.id) : undefined;
    if (!b || !at || !def) continue;
    const x = Math.round(at.x / SUBPX);
    const y = Math.round(at.y / SUBPX);
    if (b.chanUntil !== undefined && def.channel) {
      pen.light(Layer.Overhead, x, y - 10, 46, '#ffd96a', 0.24 + 0.12 * beat);
      // The piece of floor under it, or every clock that is still on time.
      const spot = channelSpot(state, id, def);
      if (spot) {
        pen.light(Layer.Overhead, spot.at.x, spot.at.y, 40, '#fff2b8', 0.16 + 0.12 * beat);
        for (const [dx, dy, w, h] of [
          [-24, -24, 48, 1],
          [-24, 23, 48, 1],
          [-24, -24, 1, 48],
          [23, -24, 1, 48],
        ] as const)
          pen.rect(Layer.Detail, spot.at.x + dx, spot.at.y + dy, w, h, '#fff2b8', 0.4 + 0.5 * beat);
      }
      for (const [o, f] of state.entities.comps.fixture.entries()) {
        if (!f || f.open || !def.channel.taps.includes(f.kind)) continue;
        if (spot && spot.lever !== f.kind) continue;
        const p = getComp(state.entities, o, 'pos');
        if (p)
          pen.light(
            Layer.Overhead,
            Math.round(p.x / SUBPX),
            Math.round(p.y / SUBPX) - 14,
            22,
            '#ffe9a8',
            0.2 + 0.25 * beat,
          );
      }
    }
    const r = def.relieve;
    const home = getComp(state.entities, id, 'ai')?.home;
    if (!r || !b.watch || !home) continue;
    // The post: a ring on the floor to stay inside, and the night going by round it.
    const px = Math.round(home.x / SUBPX) + r.post[0] * TILE;
    const py = Math.round(home.y / SUBPX) + r.post[1] * TILE;
    const gone = Math.min(1, Math.max(0, (state.tick - b.watch.since - r.grace) / r.ticks));
    pen.light(Layer.Overhead, px, py - 8, r.px + 18, '#ffe9a8', 0.2 + 0.05 * beat);
    const DOTS = 28;
    for (let i = 0; i < DOTS; i++) {
      const a = (i / DOTS) * Math.PI * 2;
      const lit = i / DOTS < gone;
      pen.rect(
        Layer.Detail,
        Math.round(px + Math.sin(a) * r.px) - 1,
        Math.round(py - Math.cos(a) * r.px) - 1,
        2,
        2,
        lit ? '#fff2b8' : '#6b6f8c',
        lit ? 1 : 0.7,
      );
    }
  }
}
