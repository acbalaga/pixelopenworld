import { COMBAT } from '../../src/content/balance/combat';
import { ATTACKS, WEAPONS } from '../../src/content/combat/attacks';
import { ITEMS } from '../../src/content/items';
import { AFFIXES } from '../../src/content/items/affixes';
import { RECIPES } from '../../src/content/items/recipes';
import type { EquipSlot } from '../../src/content/items/types';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { spawnBoss } from '../../src/sim/systems/boss';
import { query } from '../../src/sim/kernel/entities';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { applyStep } from '../../src/sim/systems/spawner';
import { techniqueCost } from '../../src/sim/combat/magic';
import { assign, learnTechnique } from '../../src/sim/combat/techniques';
import { equip, give, mealWait, recomputeGear } from '../../src/sim/items';
import { giveAmmo } from '../../src/sim/quiver';
import type { Command } from '../../src/sim/kernel/commands';
import type { Direction } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { recomputePools } from '../../src/sim/skills';
import { stepWorld } from '../../src/sim/step';
import { applyStatus } from '../../src/sim/statuses';
import type { TacticRule } from '../../src/sim/automationState';
import { decide, newTacticsMemory } from '../../src/sim/tactics/decide';
import { CREATURES } from '../../tests/support/content';
import type { FarTwist } from '../../src/content/world/unwritten/twists';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { FAR_SIM } from '../../src/sim/far';
import { bringFarSim } from '../../src/sim/far/hook';
import type { CreatureDef, Temperament } from '../../src/content/creatures/types';
import { ARMOR, type Build, type SimTier } from './builds';

/**
 * How a fight begins. `engaged` is the par measure: the creatures are already on the avatar, so
 * the numbers compare builds. A temperament name starts the fight from that nature instead: the
 * creature is unprovoked and the avatar comes to it, so a hostile one chases, a territorial one
 * warns first, a defensive, passive or curious one waits to be hit, and a skittish one runs.
 */
export type FightStart = 'engaged' | Temperament;

export const TPS = 30;
const OPEN = {
  solidAt: (tx: number, ty: number): number => (tx < 0 || ty < 0 || tx > 90 || ty > 90 ? 1 : 0),
};
/** Facing east. */
const E = 2;

/** One fight, as numbers. */
export interface FightResult {
  /** Seconds from the first tick to the creature's death. Null when it was not down in time. */
  ttk: number | null;
  /** Health the avatar lost. */
  damage: number;
  /** Stamina and Focus spent, in whole points (the pools are in tenths). */
  staSpent: number;
  focSpent: number;
  /** The avatar fell before the creature did. */
  died: boolean;
  /** Pieces of bread eaten. */
  eaten: number;
  /** Skill XP the avatar was paid over the fight, every skill together. */
  xp: number;
  /** The same by skill (POW-M12-03). */
  bySkill: Readonly<Record<string, number>>;
}

/** The longest a fight may last, in seconds, before it counts as not won. */
export const MAX_SECONDS = 240;

/** Dresses the avatar for a build at a tier's par rank. */
export function dress(
  s: SimState,
  me: number,
  build: Build,
  tier: SimTier,
  rank: number,
): string[] {
  const sk = s.entities.comps.skills[me]!;
  sk.points[build.skill] = rank;
  const weapon = build.weapon?.[tier];
  if (weapon) {
    give(s, me, weapon, 1, 'start');
    const inv = s.entities.comps.inventory[me]!;
    equip(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === weapon),
    );
    // A full quiver of plain arrows (POW-M6-32): the bands measure the bow's damage, not how many
    // arrows a first bow brings. A player who fletches has the same.
    if (weapon.startsWith('item.bow')) giveAmmo(s, me, 'item.arrow_t0', COMBAT.quiver.cap, 'start');
  }
  for (const piece of build.armor?.[tier] ?? ARMOR[tier]) {
    give(s, me, piece, 1, 'start');
    const inv = s.entities.comps.inventory[me]!;
    equip(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === piece),
    );
  }
  const spells = build.spells?.[tier] ?? build.spells?.[2] ?? [];
  spells.forEach((id, i) => {
    const t = TECHNIQUES[id]!;
    if (t.band <= rank) {
      learnTechnique(s, me, id);
      assign(s, me, i + 1, id);
    }
  });
  // A character at par has learned the passives its rank reaches, bar those a Trial gives by itself.
  for (const t of Object.values(TECHNIQUES))
    if (t.skill === build.skill && t.kind === 'passive' && t.band <= rank && t.source !== 'trial')
      learnTechnique(s, me, t.id);
  recomputePools(s, me);
  const pools = s.entities.comps.pools[me]!;
  pools.hp = pools.hpMax;
  pools.sta = pools.staMax;
  pools.foc = pools.focMax;
  return spells.filter((id) => TECHNIQUES[id]!.band <= rank);
}

/**
 * One headless fight on the real sim: the avatar at (30, 30) facing east, `count` creatures
 * standing a tile or so away in a column. The policy is the plain one a player learns first: lock
 * the nearest, close in, swing, cast the best affordable spell, eat when hurt, and dodge a blow
 * as its telegraph runs out (the avatar is invulnerable for the last frames of a dodge). It is the
 * same for every build, so the numbers compare builds, not policies.
 */
export function fight(
  build: Build,
  tier: SimTier,
  rank: number,
  creature: string,
  seed: number,
  count = 1,
  start: FightStart = 'engaged',
  step?: 'a' | 'b' | 'c',
  tactics?: readonly TacticRule[],
): FightResult {
  const all = CREATURES as Record<string, CreatureDef>;
  const real = all[creature] as CreatureDef;
  if (start !== 'engaged') {
    const rest: Record<string, unknown> = { ...real };
    delete rest.night;
    all[creature] = {
      ...(rest as unknown as CreatureDef),
      temperament: start,
      approach: real.approach ?? 40,
      fleeHpPct: real.fleeHpPct ?? 20,
    };
  }
  try {
    return fightOnce(build, tier, rank, creature, seed, count, start, step, tactics);
  } finally {
    all[creature] = real;
  }
}

function fightOnce(
  build: Build,
  tier: SimTier,
  rank: number,
  creature: string,
  seed: number,
  count: number,
  start: FightStart,
  step?: 'a' | 'b' | 'c',
  tactics?: readonly TacticRule[],
): FightResult {
  return runScript({
    build,
    tier,
    rank,
    seed,
    start,
    encounters: [{ creature, count, ...(step ? { step } : {}) }],
    ...(tactics ? { tactics } : {}),
  });
}

/** One thing to fight in a script: `count` of a creature, or a boss, at a zone step. */
export interface Encounter {
  creature: string;
  count: number;
  step?: 'a' | 'b' | 'c';
  /** A boss id (`creatures/bosses`): the fight uses its phases, and the boss is the one to bring down. */
  boss?: string;
  /** A creature of the Unwritten: the tier the land has raised it to, and its twists (POW-M11-03). */
  far?: { tier: number; twists: readonly FarTwist[] };
  /** Before this encounter the avatar rests at a rest point: Health, Stamina and Focus back to full. */
  restBefore?: boolean;
}

/** What a script starts with. `bare` is the kit a new character wakes with. */
export interface ScriptOptions {
  build: Build;
  tier: SimTier;
  rank: number;
  seed: number;
  start: FightStart;
  encounters: Encounter[];
  /** `bare`: the wooden dagger, ragged clothes and one bread, and rank 0. Default `build`. */
  kit?: 'build' | 'bare';
  /** Pieces of bread carried (default 6). */
  food?: number;
  /** Armor worn over the build's own (the tier 1 gear a character has crafted). */
  armor?: string[];
  /**
   * A tactics set (POW-M7-05): the avatar is driven by its rules (`sim/tactics/decide`) instead
   * of the scripted policy, as a player with Assist on and no hand on the controls.
   */
  tactics?: readonly TacticRule[];
  /** The best runes up to the tier on every piece worn, one of a kind (POW-M9-22): see `runesFor`. */
  runed?: boolean;
  /** A poison kept on the weapon all through (POW-M12-20): an item id. */
  coat?: string;
  /** The first button too (POW-M9-19): the weapon's signature move goes whenever it can. */
  signature?: boolean;
  /** Fixtures that stand on through the fight, some tiles off its middle: a boss's own lamps, kept alight. */
  lit?: readonly { kind: string; x: number; y: number }[];
  /** The longest it may last, seconds (default `MAX_SECONDS`). */
  seconds?: number;
}

/** A script's outcome: how far it got, and the cost. `ttk` is the seconds of the whole script. */
export interface ScriptResult extends FightResult {
  /** Encounters brought down. */
  won: number;
  /** Seconds each took, in order. */
  seconds: number[];
}

/** What a build looks for in runes, best first. */
const WANTED = {
  magic: { main: ['spellPct', 'power', 'focMax'], worn: ['defense', 'focMax', 'hpMax'] },
  weapon: { main: ['power', 'critPct'], worn: ['defense', 'staMax', 'hpMax'] },
} as const;

/**
 * The runes a build puts on a piece, one of a kind: for each stat it wants, the highest tier the
 * rune stone can make for the slot, up to the gear's tier. Read from the recipes, so new runes
 * count as soon as they exist.
 */
export function runesFor(slot: EquipSlot, build: Build, tier: number): string[] {
  const made = Object.values(RECIPES).flatMap((r) => (r.enchant ? [AFFIXES[r.enchant]!] : []));
  const fits = made.filter((a) => a.slots.includes(slot) && a.tier <= tier);
  return WANTED[build.kind][slot === 'main' ? 'main' : 'worn'].flatMap((stat) => {
    const of = fits.filter((a) => a.mods.some((m) => m.stat === stat));
    of.sort((a, b) => b.tier - a.tier);
    return of[0] ? [of[0].id] : [];
  });
}

/**
 * Runs encounters one after another in one fight: Health, food and the avatar's place carry over,
 * and the next encounter begins once the last one is down. The single fight above is the one
 * encounter case.
 */
export function runScript(o: ScriptOptions): ScriptResult {
  const { build, tier, rank, seed, start, encounters } = o;
  let creature = encounters[0]!.creature;
  const s = createDemoState(seed, 0, 'slice');
  // Time-to-kill targets are for clear weather. Weather has its own tests (M4-09).
  s.weatherOverride = 'clear';
  s.world = OPEN;
  // The rules of the Unwritten run only out there.
  if (encounters.some((e) => e.far)) {
    bringFarSim(FAR_SIM);
    s.region = UNWRITTEN;
  }
  const f = feetAt(30, 30);
  const me = createAvatar(s, f.x, f.y, 'Sim_1');
  let xp = 0;
  const bySkill: Record<string, number> = {};
  const lamps = (o.lit ?? []).map((l) => spawnFixture(s, l.kind, 30 + l.x, 30 + l.y));
  const tick = (...cmds: Command[]): void => {
    for (const id of lamps) s.entities.comps.fixture[id]!.open = true;
    stepWorld(s, me, { commands: cmds, worldTick: s.tick + 1 });
    for (const e of s.events.list)
      if (e.type === 'skillXp' && e.id === me) {
        xp += e.amount;
        bySkill[e.skill] = (bySkill[e.skill] ?? 0) + e.amount;
      }
  };
  tick({ type: 'scheme', scheme: 'classic' });
  tick({ type: 'move', dir: E });
  tick({ type: 'move', dir: null });
  const bare = o.kit === 'bare';
  const spells = bare ? [] : dress(s, me, build, tier, rank);
  for (const piece of o.armor ?? []) {
    give(s, me, piece, 1, 'start');
    const inv = s.entities.comps.inventory[me]!;
    equip(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === piece),
    );
  }
  if (o.runed) {
    const worn = s.entities.comps.inventory[me]!.equipment;
    for (const stack of Object.values(worn)) {
      const def = stack && ITEMS[stack.item];
      if (def) stack.affixes = runesFor(def.equip!.slot, build, tier).slice(0, def.affixSlots ?? 0);
    }
    recomputeGear(s, me);
  }
  if (o.armor || o.runed) {
    recomputePools(s, me);
    const p = s.entities.comps.pools[me]!;
    p.hp = p.hpMax;
  }
  if (o.coat) applyStatus(s, me, 'envenomed', me, { ticks: MAX_SECONDS * TPS, item: o.coat });
  // The bare kit keeps the one bread a new character carries.
  // The bare kit is a new character's.
  const dish = dishOf(tier);
  if (!bare) give(s, me, dish, o.food ?? 6, 'start');
  const potion = bare ? undefined : (build.potion?.[tier] ?? build.potion?.[2]);
  if (potion) give(s, me, potion, 6, 'start');
  // The seed varies how the fight starts: how far the creatures stand (14 to 22 px) and how long
  // the player waits before the first swing (0 to 9 ticks), so a run is a spread, not one number.
  const j = Math.imul(seed ^ 0x9e3779b9, 2654435761) >>> 0;
  const gap = 14 + (j % 9);
  const wait = (j >>> 8) % 10;
  const here = (id: number): { x: number; y: number } => {
    const p = s.entities.comps.pos[id]!;
    return { x: p.x / 256, y: p.y / 256 };
  };
  let foes: number[] = [];
  let enc = 0;
  const seconds: number[] = [];
  let encStart = 0;
  /** Puts the next encounter's creatures a little way east of the avatar. */
  const spawnWave = (e: Encounter): void => {
    creature = e.creature;
    foes = [];
    // The first stands where it always has; later ones come at the avatar from where it is.
    const at = enc === 0 ? { x: 30 * 16 + 8, y: 30 * 16 + 14 } : here(me);
    for (let k = 0; k < e.count; k++) {
      const dy = (k - (e.count - 1) / 2) * 20;
      const x = Math.round(at.x) + gap + (k % 2) * 10;
      const y = Math.round(at.y) + dy;
      const id = e.boss ? spawnBoss(s, e.boss, x, y) : spawnCreature(s, e.creature, x, y, -1);
      if (e.step) applyStep(s, id, e.step);
      if (e.far) FAR_SIM.dress(s, id, e.far);
      foes.push(id);
      // Engaged: already on the avatar, as the par numbers assume.
      const brain = s.entities.comps.ai[id];
      if (start === 'engaged' && brain) {
        brain.provoked = true;
        brain.target = me;
      }
    }
    encStart = s.tick;
  };
  spawnWave(encounters[0]!);
  for (let i = 0; i < wait; i++) tick();
  const pools = s.entities.comps.pools[me]!;
  const startHp = pools.hp;
  let sta = pools.sta;
  let foc = pools.foc;
  let staSpent = 0;
  let focSpent = 0;
  const t0 = s.tick;
  const cd = new Map<string, number>();
  const weapon = WEAPONS[s.entities.comps.combatant[me]!.weapon];
  // How close the policy stands: a melee weapon at its reach, a bow from a distance, and a spell
  // from inside the reach of its projectile (a stone flies only a few tiles) or of its shape (a
  // splash is a short cone: from further off the caster would wait for a target that never comes).
  const reachOf = (id: string): number => {
    const a = ATTACKS[TECHNIQUES[id]?.attack ?? ''];
    if (a?.projectile) return a.projectile.speed * a.projectile.ttl;
    if (!a) return 90;
    return a.shape.kind === 'circle' ? a.shape.radius : a.shape.reach;
  };
  // How far a spell can touch: a projectile's flight, or the reach of its shape around the avatar.
  const spellReach = (id: string): number => {
    const a = ATTACKS[TECHNIQUES[id]?.attack ?? ''];
    if (a?.projectile) return a.projectile.speed * a.projectile.ttl;
    const shape = a?.shape as { reach?: number } | undefined;
    return (shape?.reach ?? 24) + 16;
  };
  // Where a blow lands, and where a spell is cast from. A mage closes to the spell's distance
  // while a spell is ready and affordable, and to the blade's reach when it is not.
  const meleeEngage = Math.min(90, weapon?.reach ?? 20) * 0.85;
  const spellEngage = Math.min(90, Math.min(...spells.map(reachOf), 90) * 0.7);
  const memory = newTacticsMemory(seed);
  // A weapon's own move is learned by using it, so a build at its par rank has it.
  if (o.signature && weapon?.signature) learnTechnique(s, me, weapon.signature);
  const sig = o.signature ? TECHNIQUES[s.entities.comps.fighter[me]!.slots[0] ?? ''] : undefined;
  let ttk: number | null = null;
  let died = false;
  let eaten = 0;
  const max = (o.seconds ?? MAX_SECONDS) * TPS;
  const hostile = (): number[] =>
    query(s.entities, 'fighter', 'combatant', 'pos', 'ai').filter(
      (id) =>
        s.entities.alive[id] === true &&
        s.entities.comps.fighter[id]?.team === 1 &&
        s.entities.comps.fighter[id]?.state !== 'dead',
    );
  // An id can be reused by a drop once a creature is gone, so it must still be that creature.
  const alive = (id: number): boolean =>
    s.entities.alive[id] === true &&
    s.entities.comps.combatant[id]?.kind === creature &&
    s.entities.comps.fighter[id]?.state !== 'dead';
  for (let i = 0; i < max; i++) {
    const live = foes.filter(alive);
    if (live.length === 0) {
      seconds.push((s.tick - encStart) / TPS);
      enc++;
      if (enc >= encounters.length) {
        ttk = (s.tick - t0) / TPS;
        break;
      }
      const next = encounters[enc]!;
      if (next.restBefore) {
        pools.hp = pools.hpMax;
        pools.sta = pools.staMax;
        pools.foc = pools.focMax;
      }
      spawnWave(next);
      continue;
    }
    if (s.entities.comps.fighter[me]?.state === 'dead') {
      died = true;
      break;
    }
    if (o.tactics) {
      const cmds = decide(s, me, o.tactics, memory);
      eaten += cmds.filter((c) => c.type === 'use').length;
      tick(...cmds);
      if (pools.sta < sta) staSpent += sta - pools.sta;
      if (pools.foc < foc) focSpent += foc - pools.foc;
      sta = pools.sta;
      foc = pools.foc;
      continue;
    }
    const cmds: Command[] = [];
    const mp = here(me);
    // The nearest creature is the one fought: whatever hostile stands near, a boss's young too.
    const near = hostile();
    const targets = near.length > 0 ? near : live;
    let foe = targets[0] as number;
    let best = Infinity;
    for (const id of targets) {
      const p = here(id);
      const d = Math.hypot(p.x - mp.x, p.y - mp.y);
      if (d < best) {
        best = d;
        foe = id;
      }
    }
    const fp = here(foe);
    const dx = fp.x - mp.x;
    const dy = fp.y - mp.y;
    const dist = best;
    if (i % 15 === 0 || s.entities.comps.fighter[me]?.lock !== foe)
      cmds.push({ type: 'lock', x: Math.round(fp.x), y: Math.round(fp.y - 6) });
    // Drink a Focus potion when a spell is wanted and Focus has run out, as a mage does.
    // Food and potions share one wait in a fight (`COMBAT.mealGap`), and bread comes first when hurt.
    const hungry = pools.hp < (tier < 3 ? 40 : (pools.hpMax * HUNGRY_PCT) / 100);
    const canEat = mealWait(s, me) === 0;
    if (
      potion &&
      canEat &&
      !hungry &&
      i % 20 === 0 &&
      pools.foc < Math.min(...spells.map((id) => techniqueCost(s, me, TECHNIQUES[id]!)))
    ) {
      const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === potion);
      if (slot >= 0) {
        cmds.push({ type: 'use', slot });
        eaten++;
      }
    }
    // Eat when hurt, the way a player does, from a pack of bread.
    if (hungry && canEat) {
      const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === dish);
      if (slot >= 0) {
        cmds.push({ type: 'use', slot });
        eaten++;
      }
    }
    const toward = dirToward(dx, dy);
    // Read the nearest creature's telegraph, as a player watches the one in front. The dodge
    // starts a little early or late: a player's reaction is not exact. The avatar is invulnerable
    // for the first frames of a dodge, so one begun inside the last 5 ticks of the wind-up avoids
    // the blow, and one begun earlier or after it does not.
    let dodge = false;
    {
      const fi = s.entities.comps.fighter[foe];
      const def = fi?.atk ? ATTACKS[fi.atk] : undefined;
      if (fi && fi.state === 'attack' && def && dist <= 130) {
        const left = def.windup - fi.t;
        const started = s.tick - fi.t;
        const noise = (Math.imul((seed * 31 + foe) ^ started, 2654435761) >>> 0) % 10;
        const threshold = 3 + noise - 4;
        if (left >= 0 && left <= threshold) dodge = true;
      }
    }
    if (dodge) {
      // Sideways to the line of the blow, so a charge goes past.
      cmds.push({ type: 'dodge', dir: ((toward + 2) % 8) as Direction });
    } else {
      const ready = spells.some((id) => {
        const t = TECHNIQUES[id]!;
        return (
          (cd.get(id) ?? 0) <= s.tick &&
          t.cost?.pool === 'foc' &&
          pools.foc >= techniqueCost(s, me, t)
        );
      });
      const engage = build.kind === 'magic' && ready ? spellEngage : meleeEngage;
      cmds.push({ type: 'move', dir: dist > engage ? toward : null });
      // A spell is cast only when it is ready, affordable and can reach the creature.
      const cast = spells.find((id) => {
        const t = TECHNIQUES[id]!;
        return (
          (cd.get(id) ?? 0) <= s.tick &&
          t.cost?.pool === 'foc' &&
          pools.foc >= techniqueCost(s, me, t) &&
          dist <= spellReach(id)
        );
      });
      if (cast && dist <= engage + 20) {
        cmds.push({
          type: 'technique',
          slot: spells.indexOf(cast) + 1,
          phase: 'press',
          aim: toward,
        });
        cd.set(cast, s.tick + (TECHNIQUES[cast]!.cooldown ?? 0));
      } else if (
        sig?.cost &&
        (cd.get(sig.id) ?? 0) <= s.tick &&
        pools[sig.cost.pool] >= techniqueCost(s, me, sig) &&
        dist <= Math.max(meleeEngage + 14, spellReach(sig.id))
      ) {
        // Techniques that charge (the bow's) are let go at once by a second press of the button.
        cmds.push({ type: 'technique', slot: 0, phase: 'press', aim: toward });
        cmds.push({ type: 'technique', slot: 0, phase: 'release', aim: toward });
        cd.set(sig.id, s.tick + (sig.cooldown ?? 0));
      } else if (dist <= meleeEngage + 14) {
        cmds.push({ type: 'attack' });
      }
    }
    tick(...cmds);
    if (pools.sta < sta) staSpent += sta - pools.sta;
    if (pools.foc < foc) focSpent += foc - pools.foc;
    sta = pools.sta;
    foc = pools.foc;
  }
  return {
    ttk,
    damage: Math.max(0, startHp - pools.hp),
    staSpent: Math.round(staSpent / 10),
    focSpent: Math.round(focSpent / 10),
    died,
    eaten,
    xp,
    bySkill,
    won: enc,
    seconds,
  };
}

/** From tier 3 on the policy eats under this share of its Health. Before that, under 40. */
const HUNGRY_PCT = 35;

/**
 * The dish the policy carries: a pack of bread, and from tier 3 on the heartiest plain dish of its
 * tier. Bread gives back 8 Health whatever the tier, so the policy used to fall in long late fights
 * that anyone with a hot meal wins (POW-M12-23).
 */
function dishOf(tier: number): string {
  if (tier < 3) return 'item.dish_bread';
  const dishes = Object.values(ITEMS).filter((i) => i.tier === tier && i.food?.fed && !i.food.raw);
  return dishes.sort((a, b) => (b.food?.hp ?? 0) - (a.food?.hp ?? 0) || (a.id < b.id ? -1 : 1))[0]!
    .id;
}

/** The nearest of the eight directions toward a vector. */
function dirToward(dx: number, dy: number): Direction {
  const a = Math.atan2(dx, -dy);
  return (((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8) as Direction;
}
