import { T75 } from '../content/balance/techniques75';
import { mastered } from './combat/knowledge';
import { ITEMS_BALANCE as B } from '../content/balance/items';
import { entityFlooded, tideState } from './tide';
import { recordManual } from './automation/rate';
import { ITEMS } from '../content/items';
import { NODES } from '../content/items/recipes';
import type { NodeDef, SweepDef, YieldDef } from '../content/items/types';
import { getComp, setComp, type EntityId } from './kernel/entities';
import { dirStep, SUBPX } from './kernel/fixed';
import { blocks } from './systems/collision';
import { emit } from './kernel/events';
import { int, weighted } from './kernel/rng';
import { FISHING as FISH } from '../content/balance/fishing';
import { bite, castWait, hook, land, lose, newFight, reelStep } from './fishing';
import { give, useTool } from './items';
import { gatherBonus } from './taming';
import { pointsOf } from './skills';
import { activeMods, modAdd, pathMods, statusMods, wornMods } from './mods';
import type { Inventory, SimState } from './state';
import { currentWeather, dayPhase, seasonOf } from './time';

/** The best tool of `kind` in the bag, without equipping it: the highest tier, the first slot on a tie. */
export function bestTool(inv: Inventory, kind: string): { slot: number; tier: number } | null {
  let best: { slot: number; tier: number } | null = null;
  inv.slots.forEach((s, slot) => {
    const t = s ? ITEMS[s.item]?.tool : undefined;
    if (t && t.kind === kind && (!best || t.tier > best.tier)) best = { slot, tier: t.tier };
  });
  return best;
}

/** The tool this node cannot be worked without, when the bag has none. Null when it can be worked. */
export function toolMissing(def: NodeDef, inv: Inventory): string | null {
  return def.needsTool && def.tool && !bestTool(inv, def.tool) ? def.tool : null;
}

/** The base sweep for a node, before any tool: the default with the node's own overrides. */
export function baseSweep(def: NodeDef): SweepDef {
  const g = B.gather;
  return {
    ticks: g.sweepTicks,
    sweetFrom: g.sweetFrom,
    sweetTo: g.sweetTo,
    baseMin: g.baseMin,
    baseMax: g.baseMax,
    sweetBonus: g.sweetBonus,
    swings: g.swings,
    ...def.sweep,
  };
}

/**
 * The sweep a tool of `toolTier` (0 for none) gives on `def`. A tool below the node's tier, or
 * none, slows the sweep and costs 1 yield. A tier above widens the sweet window. A node that
 * needs no tool is never changed.
 */
export function sweepFor(def: NodeDef, toolTier: number): { sweep: SweepDef; penalty: number } {
  const sweep = baseSweep(def);
  if (!def.tool) return { sweep, penalty: 0 };
  if (toolTier < def.tier) {
    sweep.ticks = Math.ceil((sweep.ticks * (100 + B.gather.toolSlowPct)) / 100);
    return { sweep, penalty: 1 };
  }
  sweep.sweetTo = Math.min(
    sweep.ticks - 1,
    sweep.sweetTo + (toolTier - def.tier) * B.gather.toolWindowTicks,
  );
  return { sweep, penalty: 0 };
}

/**
 * What a node can give right now: its yields that hold in this day phase, season and weather.
 * If none do, the yields with no condition at all, so a node never runs dry.
 */
export function yieldsFor(def: NodeDef, state: SimState): readonly YieldDef[] {
  const phase = dayPhase(state.worldTick);
  const season = seasonOf(state.worldTick);
  const weather = currentWeather(state);
  const tide = tideState(state.worldTick);
  const open = def.yields.filter(
    (y) =>
      (!y.phases || y.phases.includes(phase)) &&
      (!y.seasons || y.seasons.includes(season)) &&
      (!y.weather || y.weather.includes(weather)) &&
      (!y.tide || y.tide === tide),
  );
  if (open.length > 0) return open;
  return def.yields.filter((y) => !y.phases && !y.seasons && !y.weather && !y.tide);
}

/** Read the Water (POW-M9-10B): what bites at a fishing spot now, the likeliest first. */
export function bitingAt(state: SimState, who: EntityId, node: EntityId): string[] {
  const def = NODES[getComp(state.entities, node, 'node')?.kind ?? ''];
  if (!def?.fishing || !mastered(state, who, 'skill.fishing') || !nodeReady(state, node)) return [];
  return [...yieldsFor(def, state)].sort((a, b) => b.weight - a.weight).map((y) => y.item);
}

/** True when the node is ready to work. Respawn counts in world ticks, so it runs while closed. */
export function nodeReady(state: SimState, id: EntityId): boolean {
  const n = getComp(state.entities, id, 'node');
  // A node on a tile under the tide cannot be worked until the tile dries (POW-M8-04 part C).
  return !!n && state.worldTick >= n.readyAt && !entityFlooded(state, id);
}

/** The sweep and yield penalty of a gather in progress, from the node and the tool it picked. */
export function gatherSweep(
  state: SimState,
  who: EntityId,
): { sweep: SweepDef; penalty: number; def: NodeDef } | null {
  const g = getComp(state.entities, who, 'gather');
  const node = g ? getComp(state.entities, g.node, 'node') : null;
  const def = node ? NODES[node.kind] : undefined;
  if (!g || !def) return null;
  const inv = getComp(state.entities, who, 'inventory');
  const stack = g.tool >= 0 ? inv?.slots[g.tool] : null;
  const tier = (stack ? ITEMS[stack.item]?.tool?.tier : undefined) ?? 0;
  const out = sweepFor(def, tier);
  // Hand Miner widens the sweet window on veins (POW-M8-09 part D), never past the sweep's end.
  // Steady Hands (POW-M9-10A) does it on every node.
  const wider = modAdd(
    [...pathMods(state, who), ...statusMods(state, who), ...wornMods(state, who)],
    'sweetWindowTicks',
    def.tag,
  );
  if (wider > 0) out.sweep.sweetTo = Math.min(out.sweep.ticks - 1, out.sweep.sweetTo + wider);
  return { ...out, def };
}

/**
 * Steps the avatar sideways so it stands square in front of the node it works. The press reaches
 * a little to either side of the line ahead, so without this the avatar can end up half a tile
 * off to one side of a shrub, a haystack or a trunk. Cardinal facings only, and never into a
 * blocked tile.
 */
function centerOn(state: SimState, who: EntityId, target: EntityId): void {
  const a = getComp(state.entities, who, 'avatar');
  const p = getComp(state.entities, who, 'pos');
  const q = getComp(state.entities, target, 'pos');
  if (!a || !p || !q) return;
  const f = dirStep(a.facing);
  if (f.x !== 0 && f.y !== 0) return;
  const nx = f.x === 0 ? q.x : p.x;
  const ny = f.y === 0 ? q.y : p.y;
  if (nx === p.x && ny === p.y) return;
  const tile = (v: number): number => Math.floor(v / SUBPX / 16);
  if (state.world && blocks(state.world.solidAt(tile(nx), tile(ny - SUBPX)))) return;
  p.x = nx;
  p.y = ny;
}

/** Starts working a ready node. Picks the best tool in the bag and, for a rod, casts. */
export function startGather(state: SimState, who: EntityId, target: EntityId): boolean {
  const node = getComp(state.entities, target, 'node');
  const def = node ? NODES[node.kind] : undefined;
  const inv = getComp(state.entities, who, 'inventory');
  if (!node || !def || !inv || !nodeReady(state, target)) return false;
  const missing = toolMissing(def, inv);
  if (missing) {
    emit(state.events, { type: 'gatherRefused', id: who, node: target, tool: missing });
    return false;
  }
  const tool = def.tool ? bestTool(inv, def.tool) : null;
  if (!def.fishing) centerOn(state, who, target);
  // A cast waits for a bite, with a minnow on the hook if there is one (M6-05).
  const cast = def.fishing ? castWait(state, who, def.water) : null;
  setComp(state.entities, who, 'gather', {
    node: target,
    t: 0,
    swing: 0,
    hits: 0,
    tool: tool?.slot ?? -1,
    wait: cast?.wait ?? 0,
    ...(cast ? { fish: newFight(cast.bait) } : {}),
  });
  emit(state.events, { type: 'gatherStarted', id: who, node: target });
  return true;
}

/** The second press of the context button: lands a sweep or taps the bite. */
export function pressGather(state: SimState, who: EntityId): void {
  const g = getComp(state.entities, who, 'gather');
  const s = gatherSweep(state, who);
  if (!g || !s) return;
  if (s.def.fishing) {
    // Before the bite a press does nothing. On the bite it hooks the fish; the fight is held, not tapped.
    hook(state, who, g);
    return;
  }
  finishSweep(state, who, g.t >= s.sweep.sweetFrom && g.t <= s.sweep.sweetTo);
}

/** One tick of a gather in progress. Runs the sweep out, or the wait for a bite. */
export function tickGather(state: SimState, who: EntityId): void {
  const g = getComp(state.entities, who, 'gather');
  const s = gatherSweep(state, who);
  if (!g || !s) return;
  if (s.def.fishing) {
    // A cast saved before the minigame has no fight: it starts again as a plain wait.
    const f = (g.fish ??= newFight(false));
    if (f.phase === 'reel') {
      const r = reelStep(state, f);
      if (r === 'landed') land(state, who, g, s.def);
      else if (r === 'lost') lose(state, who, g.node, 'tired');
      return;
    }
    g.t++;
    if (f.phase === 'wait' && g.t >= g.wait) bite(state, who, g, s.def, yieldsFor(s.def, state));
    // A bite not answered in time lets go.
    else if (f.phase === 'bite' && g.t >= g.wait + FISH.biteTicks) lose(state, who, g.node, 'slow');
    return;
  }
  g.t++;
  // Running out the sweep still yields, with no bonus.
  if (g.t >= s.sweep.ticks) finishSweep(state, who, false);
}

/** Ends one sweep. A node with more sweeps starts the next, and the last one pays out. */
function finishSweep(state: SimState, who: EntityId, sweet: boolean): void {
  const g = getComp(state.entities, who, 'gather');
  const s = gatherSweep(state, who);
  if (!g || !s) return;
  // One Stroke (POW-M9-10B): a clean strike on a kind of tree felled before does all the rest.
  if (
    sweet &&
    s.def.tag === 'logging' &&
    g.swing + 1 < s.sweep.swings &&
    mastered(state, who, 'skill.logging') &&
    s.def.yields.some((y) => (state.ledger.itemsMade.gather?.[y.item] ?? 0) > 0)
  )
    return resolveGather(state, who, g.hits + s.sweep.swings - g.swing);
  if (g.swing + 1 < s.sweep.swings) {
    g.hits += sweet ? 1 : 0;
    g.swing++;
    g.t = 0;
    emit(state.events, { type: 'gatherSwing', id: who, node: g.node, sweet });
    return;
  }
  resolveGather(state, who, g.hits + (sweet ? 1 : 0));
}

/** Ends a gather: picks the yield, pays it, wears the tool, and starts the node's respawn. */
export function resolveGather(state: SimState, who: EntityId, hits: number): void {
  const g = getComp(state.entities, who, 'gather');
  const s = gatherSweep(state, who);
  const node = g ? getComp(state.entities, g.node, 'node') : null;
  state.entities.comps.gather[who] = null;
  if (!g || !s || !node) return;
  const { def, sweep, penalty } = s;
  const item = weighted(
    state.rng.loot,
    yieldsFor(def, state).map((y) => [y.item, y.weight] as const),
  );
  const base = Math.max(1, int(state.rng.loot, sweep.baseMin, sweep.baseMax) - penalty);
  // Forager: a sweet hit gives more at its nodes. The mod's `arg` is the node's tag.
  const qty =
    base +
    hits * sweep.sweetBonus +
    (hits > 0 ? modAdd(activeMods(state, who), 'gatherYield', def.tag) : 0) +
    // A gathering companion standing near the node lends a hand (M6-06).
    gatherBonus(state, g.node, def.tag, (pct) => int(state.rng.loot, 0, 99) < pct);
  // A sweet hit can lift the catch to Fine, more often with skill.
  let q: 0 | 1 = 0;
  if (hits > 0 && ITEMS[item]?.quality) {
    const pct = Math.min(100, pointsOf(state, who, `skill.${def.tag}`) * B.gather.finePctPerPoint);
    if (pct > 0 && int(state.rng.loot, 0, 99) < pct) q = 1;
  }
  node.readyAt = state.worldTick + def.respawn;
  // Second Bloom: one plant in five stands ready again at once. Deep Ring: a clean strike sets the
  // veins glinting (POW-M9-10B).
  if (
    def.tag === 'foraging' &&
    mastered(state, who, 'skill.foraging') &&
    int(state.rng.loot, 0, 99) < T75.secondBloomPct
  )
    node.readyAt = state.worldTick;
  if (hits > 0 && def.tag === 'mining' && mastered(state, who, 'skill.mining'))
    state.ring = state.tick + T75.deepRing.ticks;
  emit(state.events, { type: 'gatherResolved', id: who, node: g.node, sweet: hits > 0, item, qty });
  give(state, who, item, qty, 'gather', q ? { q } : {});
  recordManual(state, who, `gather:${node.kind}`, { units: qty, q });
  if (g.tool >= 0) useTool(state, who, g.tool, def.tag);
  emit(state.events, { type: 'gathered', id: who, tag: def.tag, item, tier: def.tier, qty });
}
