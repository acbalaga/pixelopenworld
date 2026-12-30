import { UNWRITTEN_CREATURES } from '../../src/content/regions/unwritten/creatures';
import { IRONVALE_BOSS_CREATURES } from '../../src/content/regions/ironvale/bosses';
import { IRONVALE_CREATURES } from '../../src/content/regions/ironvale/creatures';
import { MIRE_BOSS_CREATURES } from '../../src/content/regions/sunken_mire/bosses';
import { DESERT_BOSS_CREATURES } from '../../src/content/regions/glass_desert/bosses';
import { CROWN_BOSS_CREATURES } from '../../src/content/regions/crown/bosses';
import { CROWN_CREATURES } from '../../src/content/regions/crown/creatures';
import { DESERT_CREATURES } from '../../src/content/regions/glass_desert/creatures';
import { FROST_BOSS_CREATURES } from '../../src/content/regions/frostspine/bosses';
import { FROST_CREATURES } from '../../src/content/regions/frostspine/creatures';
import { MIRE_CREATURES } from '../../src/content/regions/sunken_mire/creatures';
import { CREATURES } from '../../tests/support/content';
import { UNDERCROFT_BOSS_CREATURES } from '../../src/content/regions/undercroft/bosses';
import { UNDERCROFT_CREATURES } from '../../src/content/regions/undercroft/creatures';
import { ROSTERS } from '../../src/content/world/rosters';
import { ROLES, type Role } from '../../src/content/creatures/roles';

export { ROLES, type Role };

/**
 * Time-to-kill targets at par, in seconds (design/04): common enemy 4 to 8, elite 20 to 40,
 * miniboss 60 to 90, regional boss 180 to 300. A creature's role is data, so a new creature
 * is checked as soon as it is given one. Roles are content (`content/creatures/roles.ts`, POW-M7-06).
 */
export const BANDS: Record<Role, [number, number]> = {
  /** One-hit swarm and flock creatures (hare, sparrow, rat, wasp, wisp). Not in design/04: see the M4-05 PR. */
  critter: [1, 4],
  common: [4, 8],
  elite: [20, 40],
  miniboss: [60, 90],
  boss: [180, 300],
};

/**
 * The step a creature is met at: the harshest of the zones it spawns in (a zone's roster names its
 * step in `content/world/rosters.ts`). Creatures with no zone are met at their data values.
 */
export const STEP_OF: Readonly<Record<string, 'a' | 'b' | 'c'>> = (() => {
  const rank = { a: 0, b: 1, c: 2 } as const;
  const out: Record<string, 'a' | 'b' | 'c'> = {};
  for (const r of Object.values(ROSTERS))
    if (r.step)
      for (const c of [...r.creatures, ...(r.night ?? [])]) {
        const had = out[c];
        if (!had || rank[r.step] > rank[had]) out[c] = r.step;
      }
  return out;
})();

/**
 * The tier of build a creature is checked against at par. A creature is met at its own tier, and
 * the cave miniboss is the gate out of the first map, so it is met by a character who has done
 * what the first map asks: rank 15 and tier 2 gear.
 */
export const PAR_TIER: Readonly<Record<string, 1 | 2>> = {
  'creature.old_bramblehide': 2,
};

/**
 * Ironvale's roster (POW-M8-08 part A) is met at tier 4 par: rank 30 in tier 4 gear. The main report
 * has no build that high, so these are measured by `--tier34` (`tier34.ts`) and left out here.
 */
export const TIER4_PAR: ReadonlySet<string> = new Set([
  ...Object.keys(IRONVALE_CREATURES),
  ...Object.keys(IRONVALE_BOSS_CREATURES),
]);

/**
 * Sunken Mire's roster (POW-M9-02) is met at tier 5 par: rank 40 in tier 5 gear, where `--tier56`
 * measures it, and its dungeons' bosses (POW-M9-03 part A) phase by phase.
 */
export const TIER5_PAR: ReadonlySet<string> = new Set([
  ...Object.keys(MIRE_CREATURES),
  ...Object.keys(MIRE_BOSS_CREATURES),
]);

/**
 * Frostspine's roster (POW-M9-04) is met at tier 6 par: rank 50 in tier 6 gear, where `--tier56`
 * measures it, and its dungeons' bosses (POW-M9-05 part A) phase by phase.
 */
export const TIER6_PAR: ReadonlySet<string> = new Set([
  ...Object.keys(FROST_CREATURES),
  ...Object.keys(FROST_BOSS_CREATURES),
]);

/**
 * The Glass Desert's roster (POW-M9-06) is met at tier 7 par: rank 60 in tier 7 gear, where `--tier78`
 * measures it, and its dungeons' bosses (POW-M9-07 part A) phase by phase. The Stone Herald is a tier 8 visitor from the Crown, and tougher than the rest.
 */
export const TIER7_PAR: ReadonlySet<string> = new Set([
  ...Object.keys(DESERT_CREATURES),
  ...Object.keys(DESERT_BOSS_CREATURES),
]);

/**
 * The Crown's roster (POW-M9-08) is met at tier 8 par: rank 70 in tier 8 gear, in `--tier78` too, and its
 * dungeons' bosses phase by phase.
 */
export const TIER8_PAR: ReadonlySet<string> = new Set([
  ...Object.keys(CROWN_CREATURES),
  ...Object.keys(CROWN_BOSS_CREATURES),
]);

/**
 * The Undercroft's (POW-M9-09) go down a tier or so with each depth, so each is met at the par of its own tier,
 * in `--undercroft`. Its cat never wants a fight.
 */
export const UNDERCROFT_PAR: ReadonlySet<string> = new Set([
  ...Object.keys(UNDERCROFT_CREATURES),
  ...Object.keys(UNDERCROFT_BOSS_CREATURES),
]);

/** The Unwritten's own (POW-M11-03) are met past every par, in `--unwritten`. */
export const UNWRITTEN_OWN: ReadonlySet<string> = new Set(Object.keys(UNWRITTEN_CREATURES));

/**
 * The tier 3 bosses tuned at the end of M8 (POW-M8-10 part C) are met at tier 3 par: rank 22 in tier
 * 3 gear, where `--tier34` measures them. Against the tier 2 build of the main report they run long
 * on purpose, so they are left out here as Ironvale's roster is.
 */
export const TIER3_PAR: ReadonlySet<string> = new Set([
  'creature.sea_hags_crab',
  'creature.drowned_captain',
  'creature.razorbeak_queen',
  'creature.old_coil',
  'creature.kingclaw',
]);

/** The creatures the simulator fights: every one with a role, in the content's order. */
export const TARGETS: string[] = Object.keys(CREATURES).filter((id) => ROLES[id]);
