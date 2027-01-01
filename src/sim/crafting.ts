import { T75 } from '../content/balance/techniques75';
import { crowned, mastered } from './combat/knowledge';
import { CRAFTING as C } from '../content/balance/crafting';
import { recordManual } from './automation/rate';
import { SKILLS_BALANCE } from '../content/balance/skills';
import { ITEMS } from '../content/items';
import { RUNES } from '../content/balance/runes';
import { AFFIXES, affixKey, parseAffix, runeLine, type AffixDef } from '../content/items/affixes';
import { STATIONS, type StationDef, type StepKind } from '../content/items/stations';
import { pastBench } from './benchReach';
import { campMeal } from './cooking';
import {
  NEEDLE_STEPS,
  PRESS_STEPS,
  TAP_STEPS,
  stepView,
  stepWaits,
  type StepView,
} from './craftSteps';
import { RECIPES, expand, recipeFor } from '../content/items/recipes';
import type { Quality, RecipeDef } from '../content/items/types';
import { getComp, query, type EntityId } from './kernel/entities';
import { emit } from './kernel/events';
import { int, type Rng } from './kernel/rng';
import { addItem, countItem, give, learnRecipe, removeItem } from './items';
import { roomFor } from './quiver';
import { knowsRecipe } from './recipesKnown';
import { currentRegion } from './region';
import { recordCraft } from './ledger';
import { pointsOf } from './skills';
import { mixKey } from './tryOut';
import { activeMods, modAdd, pathMods } from './mods';
import type { CraftRun, CraftSession, Inventory, ItemStack, SimState } from './state';
import { contextTarget } from './systems/interact';

/** Who is acting. Only `manual` can roll Masterwork (M3 rule 9). M7 adds `routine`. */
export type ActingSource = 'manual' | 'routine';

/** The station the avatar is facing, or null. */
export function stationOf(state: SimState, who: EntityId): StationDef | null {
  const target = contextTarget(state, who);
  if (target === null) return null;
  const kind = getComp(state.entities, target, 'interactable')?.kind;
  return kind ? (STATIONS[kind] ?? null) : null;
}

/**
 * The manual step a recipe asks for at its station, or null: a thing with no quality has nothing
 * for a steady hand to better (POW-M9-12).
 */
export function stepOf(recipe: RecipeDef): StepKind | null {
  if (!recipe.enchant && !ITEMS[recipe.result]?.quality) return null;
  return STATIONS[recipe.station]?.step ?? null;
}

/** The recipe these units make at a station: its own first, then what it does for another. */
export function recipeAt(station: StationDef, units: readonly string[]): RecipeDef | undefined {
  for (const kind of station.serves) {
    const r = recipeFor(kind, units);
    if (r) return r;
  }
  return undefined;
}

/** The run a session belongs to, and whether this piece is one after the first. */
const runOf = (state: SimState, who: EntityId): CraftRun | undefined =>
  state.craftRun?.who === who ? state.craftRun : undefined;

/** The step under way: its kind, or null while a piece is only being worked. */
export function activeStep(state: SimState, who: EntityId): StepKind | null {
  const s = getComp(state.entities, who, 'craft');
  const recipe = s ? RECIPES[s.recipe] : undefined;
  if (!s || !recipe || runOf(state, who)?.working) return null;
  // The piece of furniture that stands in for a station plays its step.
  return stepOf(recipe) && (STATIONS[s.station]?.step ?? null);
}

/** What the meter shows: the step as it stands, or how far a piece being worked has come. */
export type CraftMeter =
  { step: StepView } | { work: { done: number; n: number; of: number } } | null;
export function craftMeter(state: SimState, who: EntityId): CraftMeter {
  const s = getComp(state.entities, who, 'craft');
  if (!s) return null;
  const t = state.tick - s.start;
  const kind = activeStep(state, who);
  if (kind) return { step: stepView(kind, s, stepWaits(s) ? 0 : t) };
  const run = runOf(state, who);
  const of = run?.of ?? 1;
  return { work: { done: Math.min(1, t / C.batch.eachTicks), n: of - (run?.left ?? 0), of } };
}

/**
 * The quality of a craft. `score = clamp(skillPts - parRank[tier], -15, 15) * 2 + materialAvg *
 * 10 + grade + roll(0..39)`. `matSum` and `matN` are the summed quality and the count of the
 * ingredient units that carry quality, kept whole so the average is exact. A `routine` source
 * never gets Masterwork: it stops at Superior.
 */
export function rollQuality(rng: Rng, o: QualityInput): Quality {
  return qualityOf(o, int(rng, 0, C.score.rollMax));
}

export interface QualityInput {
  skillPts: number;
  tier: number;
  matSum: number;
  matN: number;
  grade: number;
  source: ActingSource;
  /** Score added toward Fine only (Union Hand, POW-M8-09 part D). */
  fineScore?: number;
  /** A piece after the first of a run (POW-M9-12): it stops at Superior too. */
  following?: boolean;
}

function qualityOf(o: QualityInput, roll: number): Quality {
  const par = SKILLS_BALANCE.challenge.parRank[Math.min(Math.max(o.tier, 1), 8)] ?? 0;
  const gap = Math.min(C.score.parClamp, Math.max(-C.score.parClamp, o.skillPts - par));
  const material = o.matN > 0 ? Math.floor((o.matSum * C.score.perMaterial) / o.matN) : 0;
  const score = gap * C.score.perPoint + material + o.grade + roll;
  if (score >= C.thresholds.masterwork) return o.source === 'manual' && !o.following ? 3 : 2;
  if (score >= C.thresholds.superior) return 2;
  if (score + (o.fineScore ?? 0) >= C.thresholds.fine) return 1;
  return 0;
}

/** The chance of each quality, 0 to 1, for the panel: the same rule over every roll. */
export function qualityOdds(o: QualityInput): number[] {
  const n = [0, 0, 0, 0];
  for (let r = 0; r <= C.score.rollMax; r++) (n[qualityOf(o, r)] as number)++;
  return n.map((x) => x / (C.score.rollMax + 1));
}

/** What making `units` into `recipe` now would come to, with a hand worth `grade`. */
export function craftOdds(
  state: SimState,
  who: EntityId,
  recipe: RecipeDef,
  units: readonly string[],
  grade: number,
): number[] {
  const inv = getComp(state.entities, who, 'inventory');
  const odds = qualityOdds({
    skillPts: pointsOf(state, who, `skill.${recipe.craft}`),
    tier: recipe.tier,
    ...(inv ? worthOf(inv, units) : { matSum: 0, matN: 0 }),
    grade,
    source: 'manual',
    fineScore: recipe.enchant ? 0 : modAdd(pathMods(state, who), 'fineScore'),
  });
  // No Doorstops: what would have been plain is Fine.
  return recipe.craft === 'smithing' && crowned(state, who, 'skill.smithing')
    ? [0, (odds[0] ?? 0) + (odds[1] ?? 0), ...odds.slice(2)]
    : odds;
}

/** How many of a recipe the bag can make now, up to the most one run holds. */
export function craftable(inv: Inventory, units: readonly string[]): number {
  const need = new Map<string, number>();
  for (const u of units) need.set(u, (need.get(u) ?? 0) + 1);
  let n: number = need.size === 0 ? 0 : C.batch.max;
  for (const [i, k] of need) n = Math.min(n, Math.floor(countItem(inv, i) / k));
  return n;
}

/** Qualities of the `n` units of `item` a craft would take: lowest quality first, as removal does. */
function qualitiesOf(inv: Inventory, item: string, n: number): number[] {
  const stacks = inv.slots
    .map((s, i) => ({ s, i }))
    .filter((e) => e.s && e.s.item === item)
    .sort((a, b) => (a.s!.q ?? 0) - (b.s!.q ?? 0) || a.s!.qty - b.s!.qty || a.i - b.i);
  const out: number[] = [];
  for (const { s } of stacks)
    for (let k = 0; k < s!.qty && out.length < n; k++) out.push(s!.q ?? 0);
  return out;
}

/** What `units` are worth to the quality roll: the summed quality and the count of those that have one. */
function worthOf(inv: Inventory, units: readonly string[]): { matSum: number; matN: number } {
  const counts = new Map<string, number>();
  for (const u of units) counts.set(u, (counts.get(u) ?? 0) + 1);
  let matSum = 0;
  let matN = 0;
  for (const [item, n] of counts) {
    if (!ITEMS[item]?.quality) continue;
    for (const q of qualitiesOf(inv, item, n)) {
      matSum += q;
      matN++;
    }
  }
  return { matSum, matN };
}

/** True if the bag holds every unit. */
function holds(inv: Inventory, units: readonly string[]): boolean {
  const need = new Map<string, number>();
  for (const u of units) need.set(u, (need.get(u) ?? 0) + 1);
  for (const [i, n] of need) if (countItem(inv, i) < n) return false;
  return true;
}

/** A craft is under way: nothing else may start until it ends. */
export function crafting(state: SimState, who: EntityId): boolean {
  return !!getComp(state.entities, who, 'craft');
}

/**
 * Starts a craft at the station in front of `who` from up to four ingredient units. The
 * ingredients are taken now. A recipe not known yet is learned when the piece is done (POW-M12-15), and
 * a mix with no recipe is a failed try that takes nothing.
 * A recipe starts the manual step (`skipStep` runs it with no input, for bots and tests). `n` makes
 * that many in a run: the step is played for the first, and the rest follow by themselves, each
 * taking its own ingredients as it begins. Returns false, taking nothing, if there is no station,
 * the bag is short or the list is not 1 to 4 units (and the piece, at the rune stone).
 */
export function startCraft(
  state: SimState,
  who: EntityId,
  units: readonly string[],
  o: { source?: ActingSource; skipStep?: boolean; n?: number } = {},
): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const station = stationOf(state, who);
  if (!inv || !station || crafting(state, who)) return false;
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle') return false;
  // Enchanting: one of the units is the piece to enchant. It stays in the bag, and the rest are the recipe.
  const enchanting = station.craft === 'enchanting';
  const most = C.maxIngredients + (enchanting ? 1 : 0);
  if (units.length < 1 || units.length > most || !holds(inv, units)) return false;

  const at = enchanting ? units.findIndex((u) => ITEMS[u]?.affixSlots) : -1;
  if (enchanting && at < 0) return false;
  const rest = units.filter((_, i) => i !== at);

  const recipe = recipeAt(station, rest);
  // Past what the stations of this land can make (POW-M9-23): nothing is begun and nothing is spent.
  if (recipe && pastBench(currentRegion(state), recipe)) {
    emit(state.events, { type: 'denied', id: who, reason: 'bench' });
    return false;
  }
  // The piece must take the rune: nothing is begun and nothing spent when it can't.
  const target = recipe?.enchant ? enchantTarget(state, who, units[at]!, recipe.enchant) : -1;
  if (recipe?.enchant && target < 0) {
    emit(state.events, { type: 'denied', id: who, reason: 'requires' });
    return false;
  }
  // A mix that makes nothing costs nothing (POW-M12-15): everything stays in the bag.
  if (!recipe) {
    const mix = mixKey(station, rest);
    const tried = (state.tried ??= new Set());
    emit(state.events, { type: 'craftFailed', id: who, fresh: !tried.has(mix) });
    tried.add(mix);
    return true;
  }
  const source = o.source ?? 'manual';
  if (!beginPiece(state, who, station.kind, recipe, rest, source, target)) return false;
  // One of a thing not made before: a run is for what is known.
  const one = target >= 0 || !knowsRecipe(state, who, recipe.id);
  const n = one ? 1 : Math.min(C.batch.max, Math.max(1, Math.floor(o.n ?? 1)));
  state.craftRun =
    n > 1
      ? { who, units: [...rest], left: n - 1, of: n, made: [0, 0, 0, 0], grade: 0, working: false }
      : undefined;
  emit(state.events, { type: 'craftStarted', id: who, station: station.kind, recipe: recipe.id });
  if (o.skipStep) finishCraft(state, who);
  return true;
}

function takeUnits(inv: Inventory, units: readonly string[]): void {
  const counts = new Map<string, number>();
  for (const u of units) counts.set(u, (counts.get(u) ?? 0) + 1);
  for (const [item, n] of counts) removeItem(inv, item, n);
}

/** Takes one piece's ingredients and puts it on the station. False, taking nothing, when it cannot be. */
function beginPiece(
  state: SimState,
  who: EntityId,
  station: string,
  recipe: RecipeDef,
  units: readonly string[],
  source: ActingSource,
  target = -1,
): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  if (!inv || !holds(inv, units)) return false;
  // Arrows go to the quiver, and a full quiver refuses the batch before anything is spent.
  const ammo = recipe.result ? ITEMS[recipe.result]?.ammo : undefined;
  if (ammo && roomFor(state, who, ammo.tier) < ammo.per * recipe.qty) {
    emit(state.events, { type: 'denied', id: who, reason: 'locked' });
    return false;
  }
  // What the ingredients are worth, before they are used up.
  const worth = worthOf(inv, units);
  takeUnits(inv, units);
  state.entities.comps.craft[who] = {
    station,
    recipe: recipe.id,
    start: state.tick,
    taps: [],
    ...worth,
    source,
    ...(target >= 0 ? { target } : {}),
  };
  return true;
}

/**
 * The first press starts the step, whatever kind it is (POW-M12-15): its clock begins there, so nobody
 * loses a stroke finding their thumb. Nothing new is saved: the craft's start moves to that tick.
 */
function begin(state: SimState, s: CraftSession): void {
  if (stepWaits(s)) s.start = state.tick;
}

/** A tap of the manual step. Only the steps a tap plays count it, and one press is one tap. */
export function tapStep(state: SimState, who: EntityId): void {
  const s = getComp(state.entities, who, 'craft');
  const kind = activeStep(state, who);
  if (!s || !kind || !TAP_STEPS.has(kind)) return;
  const starts = stepWaits(s);
  begin(state, s);
  const since = state.tick - s.start;
  const last = s.taps[s.taps.length - 1];
  if (last !== undefined && since - last < C.step.debounce) return;
  s.taps.push(since);
  if (!starts) emit(state.events, { type: 'craftTap', id: who, n: s.taps.length - 1, step: kind });
}

/** One needle sample of a trace or a rune, in the 1000 by 1000 space. One per tick, only while the step runs. */
export function tracePoint(state: SimState, who: EntityId, x: number, y: number): void {
  const s = getComp(state.entities, who, 'craft');
  const kind = activeStep(state, who);
  if (!s || !kind || !NEEDLE_STEPS.has(kind)) return;
  begin(state, s);
  const since = state.tick - s.start;
  const samples = (s.samples ??= []);
  const window = kind === 'rune' ? C.step.rune.window : C.step.trace.window;
  // One sample a tick, never before the step began or after its window.
  if (since < 0 || since > window || samples.length / 2 > since) return;
  samples.push(
    Math.min(1000, Math.max(0, Math.round(x))),
    Math.min(1000, Math.max(0, Math.round(y))),
  );
}

/**
 * The pointer goes down or up. At the oven the first press and the first release count. The saw and
 * the flame take every press and release, in turn.
 */
export function holdStep(state: SimState, who: EntityId, on: boolean): void {
  const s = getComp(state.entities, who, 'craft');
  const kind = activeStep(state, who);
  if (!s || !kind || !PRESS_STEPS.has(kind)) return;
  if (on) begin(state, s);
  const since = state.tick - s.start;
  if (kind === 'hold') {
    if (on && s.holdFrom === undefined) s.holdFrom = since;
    else if (!on && s.holdFrom !== undefined && s.holdTo === undefined) s.holdTo = since;
  } else if (on === (s.taps.length % 2 === 0)) s.taps.push(since);
}

/**
 * Where a rune would go on a piece: over the one of its line, or -1 for a free slot. Null when the
 * piece can't take it (POW-M9-23): it must suit the slot, be no finer than the piece, and beat or
 * match what it replaces. One rune of a line: a second only takes the first one's place.
 */
export function runePlace(
  state: SimState,
  who: EntityId,
  stack: ItemStack,
  affix: AffixDef,
): number | null {
  const def = ITEMS[stack.item];
  if (!def?.affixSlots || !def.equip || !affix.slots.includes(def.equip.slot)) return null;
  if (affix.tier > Math.max(RUNES.anyTier, def.tier)) return null;
  const on = stack.affixes ?? [];
  const same = on.findIndex((k) => runeLine(parseAffix(k).id) === runeLine(affix.id));
  if (same >= 0) {
    const old = parseAffix(on[same]!);
    const best = old.id === affix.id && old.q === 3;
    return best || (AFFIXES[old.id]?.tier ?? 0) > affix.tier ? null : same;
  }
  return on.length < runeSlots(state, who, stack.item) ? -1 : null;
}

/** The bag slot of the first `piece` that takes the rune, one with room before one to replace, or -1. */
export function enchantTarget(
  state: SimState,
  who: EntityId,
  piece: string,
  enchant: string,
): number {
  const inv = getComp(state.entities, who, 'inventory');
  const affix = AFFIXES[enchant];
  if (!inv || !affix) return -1;
  const place = inv.slots.map((s) =>
    s && s.item === piece ? runePlace(state, who, s, affix) : null,
  );
  const free = place.indexOf(-1);
  return free >= 0 ? free : place.findIndex((p) => p !== null);
}

/** How many affixes Enchanting lets a piece carry: one at the start, two at 15 points. */
export function enchantRoom(state: SimState, who: EntityId): number {
  const pts = pointsOf(state, who, 'skill.enchanting');
  let n = 0;
  for (const [band, slots] of Object.entries(C.enchantSlots))
    if (pts >= Number(band)) n = Math.max(n, slots);
  return n;
}

/** Affixes a piece can hold: its own slots, and a third from tier 5 with Third Rune (POW-M9-10B). */
export function runeSlots(state: SimState, who: EntityId, item: string): number {
  const def = ITEMS[item];
  const own = Math.min(def?.affixSlots ?? 0, enchantRoom(state, who));
  return own === 2 &&
    (def?.tier ?? 0) >= T75.thirdRuneTier &&
    mastered(state, who, 'skill.enchanting')
    ? 3
    : own;
}

/** How far a step has come in strokes, for the sound and the word each one gets. */
function strokes(v: StepView): { n: number; how: 0 | 1 | 2 } {
  if (v.kind === 'rune') return { n: v.got + v.slips, how: v.hint === null ? 2 : 0 };
  return { n: v.marks.length, how: v.marks[v.marks.length - 1] ?? 0 };
}

/** Runs the step, or the work on a piece, and finishes what is done. */
export function craftSystem(state: SimState): void {
  const run = state.craftRun;
  if (run && !getComp(state.entities, run.who, 'craft')) state.craftRun = undefined;
  for (const who of query(state.entities, 'avatar', 'craft')) {
    const s = getComp(state.entities, who, 'craft');
    if (!s) continue;
    const t = state.tick - s.start;
    const kind = activeStep(state, who);
    if (kind === null) {
      // Walking off or being struck ends a run after the piece in hand. What is left stays in the bag.
      const mine = runOf(state, who);
      const busy =
        getComp(state.entities, who, 'avatar')?.intent != null ||
        getComp(state.entities, who, 'fighter')?.state !== 'idle';
      if (mine && busy) mine.left = 0;
      if (t >= C.batch.eachTicks) finishCraft(state, who);
      continue;
    }
    if (stepWaits(s)) {
      // Nobody came to it: the piece is made with no hand in it.
      if (t > C.step.wait) finishCraft(state, who);
      continue;
    }
    const view = stepView(kind, s, t);
    const was = strokes(stepView(kind, s, t - 1));
    const now = strokes(view);
    if (now.n > was.n) emit(state.events, { type: 'craftMark', id: who, step: kind, how: now.how });
    if (view.over) finishCraft(state, who);
  }
}

/** What is made once is known from then on. True if this was the first (POW-M12-15). */
function learnByMaking(state: SimState, who: EntityId, recipe: RecipeDef): boolean {
  const found = !knowsRecipe(state, who, recipe.id);
  // On the list as well when only the ledger knew of it, so the Chronicle shows it.
  if (learnRecipe(state, who, recipe.id) && found)
    emit(state.events, { type: 'recipeDiscovered', id: who, recipe: recipe.id });
  return found;
}

/** Pays the result of a finished piece: quality, maker's mark, ledger, events. Then the run's next one. */
export function finishCraft(state: SimState, who: EntityId): void {
  const s = getComp(state.entities, who, 'craft');
  const recipe: RecipeDef | undefined = s?.recipe ? RECIPES[s.recipe] : undefined;
  const station = s ? STATIONS[s.station] : undefined;
  const run = runOf(state, who);
  const following = run?.working === true;
  const kind = activeStep(state, who);
  const hand =
    s && kind && !stepWaits(s)
      ? stepView(kind, s, state.tick - s.start).grade
      : following
        ? run.grade
        : 0;
  state.entities.comps.craft[who] = null;
  const inv = getComp(state.entities, who, 'inventory');
  if (!s || !recipe || !station || !inv) return;
  // Sure Hand (POW-M9-10B): this one cannot go wrong, and the elixir is used up by it. The rest of a
  // run follow the hand that was played.
  const sure = modAdd(activeMods(state, who), 'sureCraft') > 0 && stepOf(recipe) !== null;
  if (sure)
    for (const st of getComp(state.entities, who, 'statuses') ?? [])
      if (st.id === 'elixir') st.until = state.tick;
  const grade = sure ? C.step.grade : hand;
  if (recipe.enchant) return finishEnchant(state, who, s, recipe, grade);
  const def = ITEMS[recipe.result];
  let q: Quality = def?.quality
    ? rollQuality(state.rng.craft, {
        skillPts: pointsOf(state, who, `skill.${recipe.craft}`),
        tier: recipe.tier,
        matSum: s.matSum,
        matN: s.matN,
        grade,
        source: s.source,
        fineScore: modAdd(pathMods(state, who), 'fineScore'),
        following,
      })
    : 0;
  // No Doorstops: nothing a master smith makes by hand is plain (POW-M9-10 part C).
  if (q === 0 && def?.quality && recipe.craft === 'smithing' && s.source === 'manual')
    if (crowned(state, who, 'skill.smithing')) q = 1;
  // Crafted gear and tools carry the maker's mark.
  const marked =
    def?.category === 'weapon' || def?.category === 'armor' || def?.category === 'tool';
  // Gear never stacks, so each piece is made and given on its own.
  const per = def && def.stack === 1 ? 1 : recipe.qty;
  for (let made = 0; made < recipe.qty; made += per)
    give(state, who, recipe.result, per, 'craft', {
      ...(q ? { q } : {}),
      ...(marked ? { mark: 1 as const } : {}),
    });
  // Nothing Wasted: one plank in four was not needed after all. It was never used, so nothing is made.
  if (recipe.craft === 'woodworking' && mastered(state, who, 'skill.woodworking'))
    for (const u of unitsOf(recipe))
      if (u.endsWith('_plank') && int(state.rng.craft, 0, 99) < T75.nothingWastedPct)
        if (addItem(inv, u, 1) === 0)
          emit(state.events, { type: 'itemGained', who, item: u, qty: 1 });
  const found = learnByMaking(state, who, recipe);
  recordCraft(state, recipe.id);
  if (s.source === 'manual')
    // One craft, however many it makes: that is the unit a Routine works in too.
    recordManual(state, who, `craft:${recipe.id}`, { units: 1, q, proof: false });
  if (q === 3) {
    const l = state.ledger.masterworks;
    l[recipe.result] = (l[recipe.result] ?? 0) + recipe.qty;
  }
  if (marked) {
    const l = state.ledger.marked;
    l[recipe.result] = (l[recipe.result] ?? 0) + recipe.qty;
  }
  // A dish cooked at the camp pot while in a party feeds the party (M6-04).
  if (station.kind === 'camp_pot' && recipe.craft === 'cooking')
    campMeal(state, who, recipe.result);
  if (run) {
    if (!following) run.grade = hand;
    run.made[q] = (run.made[q] ?? 0) + 1;
    run.working = true;
    if (run.left > 0 && beginPiece(state, who, station.kind, recipe, run.units, s.source))
      run.left--;
    else {
      run.left = 0;
      state.craftRun = undefined;
    }
  }
  emit(state.events, {
    type: 'crafted',
    id: who,
    tag: recipe.craft,
    recipe: recipe.id,
    tier: recipe.tier,
    item: recipe.result,
    qty: recipe.qty,
    quality: q,
    source: s.source,
    ...(found ? { found: true as const } : {}),
    ...(kind ? { grade } : {}),
    ...(run
      ? {
          run: {
            of: run.of,
            made: [...run.made],
            grade: run.grade,
            more: state.craftRun !== undefined,
          },
        }
      : {}),
  });
}

/**
 * Self-repair at the anvil: one material of the item's tier, and `repairPct` of its maximum
 * durability back. Smithing is paid on `repair`.
 */
export function repair(state: SimState, who: EntityId, slot: number): boolean {
  const inv = getComp(state.entities, who, 'inventory');
  const station = stationOf(state, who);
  const stack = inv?.slots[slot];
  const def = stack ? ITEMS[stack.item] : undefined;
  if (!inv || !stack || !def?.durability || station?.craft !== 'smithing') return false;
  if (getComp(state.entities, who, 'fighter')?.state !== 'idle' || crafting(state, who))
    return false;
  const max = def.durability;
  if ((stack.dur ?? max) >= max) return false;
  // Anvil Hand: the anvil takes no material.
  const free = modAdd(activeMods(state, who), 'repairMaterialFree') > 0;
  const material = C.repairMaterial[def.tier];
  if (!free && (!material || !removeItem(inv, material, 1))) return false;
  stack.dur = Math.min(max, (stack.dur ?? max) + Math.ceil((max * C.repairPct) / 100));
  emit(state.events, { type: 'repaired', id: who, item: stack.item, tier: def.tier });
  return true;
}

/** Every unit of a recipe, for the UI and tests. */
export function unitsOf(recipe: RecipeDef): string[] {
  return expand(recipe.ingredients);
}

/** Pays an enchant: the affix goes on the chosen piece, its strength rolled by the quality rule. */
function finishEnchant(
  state: SimState,
  who: EntityId,
  s: CraftSession,
  recipe: RecipeDef,
  grade: number,
): void {
  const inv = getComp(state.entities, who, 'inventory');
  const stack = inv && s.target !== undefined ? inv.slots[s.target] : null;
  const affix = recipe.enchant ? AFFIXES[recipe.enchant] : undefined;
  if (!inv || !stack || !affix)
    return void emit(state.events, { type: 'craftFailed', id: who, fresh: false });
  const place = runePlace(state, who, stack, affix);
  // The piece must still take it: if not, the materials are lost.
  if (place === null)
    return void emit(state.events, { type: 'craftFailed', id: who, fresh: false });
  const q = rollQuality(state.rng.craft, {
    skillPts: pointsOf(state, who, 'skill.enchanting'),
    tier: recipe.tier,
    matSum: s.matSum,
    matN: s.matN,
    grade,
    source: s.source,
  });
  const on = [...(stack.affixes ?? [])];
  const old = place >= 0 ? parseAffix(on[place]!) : null;
  // The same rune again never comes out worse than the one that was there.
  const key = affixKey(affix.id, old?.id === affix.id ? Math.max(old.q, q) : q);
  if (place >= 0) on[place] = key;
  else on.push(key);
  stack.affixes = on;
  const found = learnByMaking(state, who, recipe);
  recordCraft(state, recipe.id);
  emit(state.events, {
    type: 'crafted',
    id: who,
    tag: recipe.craft,
    recipe: recipe.id,
    tier: recipe.tier,
    item: stack.item,
    qty: 1,
    quality: q,
    source: s.source,
    grade,
    ...(found ? { found: true as const } : {}),
  });
}
