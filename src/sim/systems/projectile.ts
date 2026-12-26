import type { AttackDef } from '../../content/combat/attacks';
import { dealDamage, centerPx, foes, radiusOf } from '../combat/fighter';
import { elementHitsWorld } from '../elements';
import { hitFixtures } from './dungeon';
import { len } from '../combat/geometry';
import { gatehouseAt } from '../combat/masteryMarks';
import { blowSchool, magicRank, payBolt, rankFor, spellPower } from '../combat/magic';
import { chargePct } from '../combat/properties';
import { destroy, getComp, query, setComp, spawn, type EntityId } from '../kernel/entities';
import { emit } from '../kernel/events';
import { SUBPX } from '../kernel/fixed';
import { northTurns } from '../deepPieces';
import { takeArrows, tierDamagePct } from '../quiver';
import type { Projectile, SimState } from '../state';
import { FIXTURES } from '../../content/world/fixtures';
import { hasStatus } from '../mods';
import { MAGIC } from '../../content/balance/magic';

/** Bolt radius in px: how close to a body center counts as a hit. */
const HIT_RADIUS = 6;

/** Spawns a projectile from `owner` along its aim. */
export function launchProjectile(
  state: SimState,
  owner: EntityId,
  def: AttackDef,
  proj: NonNullable<AttackDef['projectile']>,
): void {
  const f = getComp(state.entities, owner, 'fighter');
  const cb = getComp(state.entities, owner, 'combatant');
  const p = getComp(state.entities, owner, 'pos');
  const b = getComp(state.entities, owner, 'body');
  if (!f || !cb || !p) return;
  const l = len(f.aim);
  // A volley fans out around the aim: arrows at even angles either side of it.
  let n = def.volley?.arrows ?? 1;
  // An archer's arrows come from the quiver: one each, and the tier sets the damage (POW-M6-32).
  let tierPct = 100;
  if (def.family === 'archery' && getComp(state.entities, owner, 'avatar')) {
    const spent = takeArrows(state, owner, n);
    if (spent.taken <= 0) return;
    n = spent.taken;
    tierPct = tierDamagePct(spent.tier);
  }
  // A wand's or staff's own bolt is of its holder's strongest school, and carries no element.
  const plain = def.family === 'magic' && proj.element === 'magic';
  const element = plain ? blowSchool(state, owner) : proj.element;
  // Its own bolts are paid for in Focus, as arrows are in arrows, and fly dim without it.
  const dim = def.drawsFocus === true && !payBolt(state, owner);
  const full = def.family === 'magic' ? spellPower(state, owner, cb.power) : cb.power;
  const power = dim ? Math.max(1, Math.floor((full * MAGIC.bolt.dimPct) / 100)) : full;
  for (let k = 0; k < n; k++) {
    const turn = n === 1 ? 0 : ((k - (n - 1) / 2) * (def.volley?.spreadDeg ?? 0) * Math.PI) / 180;
    const ax = (f.aim.x * Math.cos(turn) - f.aim.y * Math.sin(turn)) / l;
    const ay = (f.aim.x * Math.sin(turn) + f.aim.y * Math.cos(turn)) / l;
    const id = spawn(state.entities);
    setComp(state.entities, id, 'pos', { x: p.x, y: p.y - (b ? b.h >> 1 : 0) });
    setComp(state.entities, id, 'projectile', {
      owner,
      team: f.team,
      vx: Math.round(ax * proj.speed * SUBPX),
      vy: Math.round(ay * proj.speed * SUBPX),
      ttl: proj.ttl,
      power,
      mult:
        def.family === 'archery'
          ? Math.floor((Math.floor((def.mult * chargePct(f.still)) / 100) * tierPct) / 100)
          : def.mult,
      stagger: def.stagger,
      knock: def.knock,
      element,
      ...(plain ? { plain: true as const } : {}),
      ...(dim ? { dim: true as const } : {}),
      ...(proj.burst ? { burst: proj.burst } : {}),
      ...(def.applies ? { applies: true } : {}),
      ...(def.drain ? { drain: def.drain } : {}),
      ...(def.inflict ? { inflict: def.inflict } : {}),
    });
    emit(state.events, { type: 'projectileLaunched', id, owner });
  }
}

/** What stops a bolt thrower's bolt besides a wall. */
const STOPS_BOLT: ReadonlySet<string | undefined> = new Set(['wall', 'gate', 'door', 'block']);

/** True if the point is inside a solid temporary wall (Earth Wall), or, for a bolt, a gate or block. */
function blockedByWall(state: SimState, at: { x: number; y: number }, bolt: boolean): boolean {
  for (const id of query(state.entities, 'fixture', 'body', 'pos')) {
    const f = getComp(state.entities, id, 'fixture');
    const b = getComp(state.entities, id, 'body');
    const p = getComp(state.entities, id, 'pos');
    if (!f || !b || !p || !b.solid) continue;
    const type = FIXTURES[f.kind]?.type;
    if (type !== 'wall' && !(bolt && STOPS_BOLT.has(type))) continue;
    if (
      Math.abs(p.x / SUBPX - at.x) <= b.w / SUBPX / 2 &&
      at.y <= p.y / SUBPX &&
      at.y >= p.y / SUBPX - b.h / SUBPX
    )
      return true;
  }
  return false;
}

/** An Orb goes off: everything near but the one it struck takes its share. */
function burst(
  state: SimState,
  pr: Projectile,
  at: { x: number; y: number },
  struck: EntityId | null,
): void {
  const b = pr.burst;
  if (!b) return;
  emit(state.events, {
    type: 'magicBurst',
    who: pr.owner,
    x: at.x,
    y: at.y,
    radius: b.radius,
    school: pr.element,
  });
  for (const target of foes(state, pr.team)) {
    const c = centerPx(state, target);
    if (target === struck || !c) continue;
    if (len({ x: c.x - at.x, y: c.y - at.y }) > b.radius + radiusOf(state, target)) continue;
    dealDamage(state, target, {
      src: pr.owner,
      from: at,
      power: pr.power,
      rank: magicRank(state, pr.owner),
      mult: Math.floor((pr.mult * b.pct) / 100),
      stagger: Math.floor((pr.stagger * b.pct) / 100),
      knock: pr.knock,
      element: 100,
      heavy: false,
      tag: pr.element,
    });
  }
}

/** Moves projectiles, ends them on walls or range, and hits the first foe they reach. */
export function projectileSystem(state: SimState): void {
  for (const id of query(state.entities, 'projectile', 'pos')) {
    const pr = getComp(state.entities, id, 'projectile');
    const p = getComp(state.entities, id, 'pos');
    if (!pr || !p) continue;
    p.x += pr.vx;
    p.y += pr.vy;
    pr.ttl--;
    const tile = state.world?.solidAt(Math.floor(p.x / SUBPX / 16), Math.floor(p.y / SUBPX / 16));
    const here = { x: Math.round(p.x / SUBPX), y: Math.round(p.y / SUBPX) };
    if (pr.ttl <= 0 || (tile !== undefined && tile !== 0 && tile !== 3)) {
      burst(state, pr, here, null);
      destroy(state.entities, id);
      continue;
    }
    // A wall raised by a technique stops bolts.
    if (blockedByWall(state, here, pr.bolt === true)) {
      burst(state, pr, here, null);
      destroy(state.entities, id);
      continue;
    }
    // So does a Gatehouse, for what a creature sends (POW-M9-10B).
    if (pr.team === 1 && gatehouseAt(state, here)) {
      destroy(state.entities, id);
      continue;
    }
    // A bolt of an element that changes a fixture is spent on it, and so is any shot that breaks a
    // target (a fixture that breaks to `shot`). A creature's shot breaks nothing.
    if (
      (!pr.plain && elementHitsWorld(state, pr.element, here) > 0) ||
      (pr.team === 0 && hitFixtures(state, 'shot', here) > 0)
    ) {
      destroy(state.entities, id);
      continue;
    }
    for (const target of foes(state, pr.team)) {
      const c = centerPx(state, target);
      // A player's bolt of magic is met by the whole of a big body, not only its middle (POW-M9-18):
      // aimed at a boss on the move, it used to pass through its side.
      const reach =
        pr.team === 0 && pr.element !== 'archery'
          ? Math.max(HIT_RADIUS, radiusOf(state, target))
          : HIT_RADIUS;
      if (!c || len({ x: c.x - here.x, y: c.y - here.y }) > reach) continue;
      // Reflect (POW-M8-09B): a raised shield turns the bolt back at its source, now the shield's.
      if (hasStatus(state, target, 'reflecting') || northTurns(state, target)) {
        const tf = getComp(state.entities, target, 'fighter');
        pr.vx = -pr.vx;
        pr.vy = -pr.vy;
        pr.team = tf?.team ?? pr.team;
        pr.owner = target;
        pr.ttl = Math.max(pr.ttl, 12);
        emit(state.events, { type: 'reflected', who: target, id });
        break;
      }
      dealDamage(state, target, {
        src: pr.owner,
        from: here,
        power: pr.power,
        rank: pr.plain ? magicRank(state, pr.owner) : rankFor(state, pr.owner, pr.element),
        mult: pr.mult,
        stagger: pr.stagger,
        knock: pr.knock,
        element: 100,
        heavy: false,
        tag: pr.element,
        ...(pr.plain ? {} : { elem: pr.element }),
        applies: pr.applies === true,
        ...(pr.drain ? { drain: pr.drain } : {}),
        ...(pr.inflict ? { inflict: pr.inflict } : {}),
      });
      burst(state, pr, here, target);
      destroy(state.entities, id);
      break;
    }
  }
}
