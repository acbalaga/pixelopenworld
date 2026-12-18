/**
 * Time-to-kill deviations at par that are accepted, each with a reason (POW-M3-12). The key is
 * `<build id>|<creature id>`. An entry here means the number is out of its band on purpose.
 */
export const DEVIATIONS: Readonly<Record<string, string>> = {
  'stone|creature.fox':
    'Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).',
  'stone|creature.marsh_leech':
    'Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).',
  'stone|creature.crag_hawk':
    'Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).',
  'archery|creature.hollowhorn':
    'A bow stands off a field boss whose melee reach is short, so its damage is not interrupted (about 50 s against a 60 to 90 s band). Fighting from a distance is what the family is for.',
  'heavy|creature.hollowhorn':
    'The maul is the fastest melee family against Hollowhorn (about 55 s). A gap between builds, which is accepted (owner decision, see the report notes).',
  'archery|creature.old_bramblehide':
    'A bow stands off a boss whose reach is short, so its damage is not interrupted. Fighting from a distance is what the family is for.',
  'unarmed|creature.old_bramblehide':
    'Wraps give breath back on every hit, so an Unarmed fight is either a clean run (about 50 s) or a long one (over 100 s). The median sits under the band and the spread over it.',
  'archery|creature.burrow_mole':
    'A Burrow Mole dives between strikes and an arrow cannot reach a diving target, so a bow spends most of the fight waiting for it to surface. Melee and spells punish the surface window.',
  // Strikes push at `knockPct` 45 since the G6a playtest (PR #195), so a creature a caster hits is
  // no longer shoved back out of reach. It closes, and every blow it lands stops the cast for
  // `hurtTicks`. Damage is not where the time goes: Flame Ring at +44% moves the Scout cell by
  // about a second. Owner decision: list these and retune casters with Whisperwood.
  'ember|creature.thornling_scout':
    'Less knockback (knockPct 45) lets the Scout reach the caster, and Flame Ring buys little room: median 11.2 s at tier 2 against a 4 to 8 s band (Ember Bolt alone is 7.0 s). A tier 2 creature met early on purpose. Retune casters with Whisperwood.',
  'ember|creature.thornling':
    'Less knockback (knockPct 45) lets it reach the caster: median 9.3 s at tier 2 against a 4 to 8 s band. Whisperwood has no map yet. Retune casters with it.',
  'ember|creature.cinderback_boar':
    'Less knockback (knockPct 45) lets it reach the caster: median 9.9 s at tier 2 against a 4 to 8 s band. Whisperwood has no map yet. Retune casters with it.',
  'tide|creature.thornling_scout':
    'Less knockback (knockPct 45), and Splash is a short arc, so the caster stands where the Scout can reach: median 9.6 s at tier 2 against a 4 to 8 s band. A tier 2 creature met early on purpose. Retune casters with Whisperwood.',
  'tide|creature.thornling':
    'Less knockback (knockPct 45) lets it reach the caster: median 9.4 s at tier 2 against a 4 to 8 s band. Whisperwood has no map yet. Retune casters with it.',
  'tide|creature.downs_ram':
    'Less knockback (knockPct 45) lets the Ram reach the caster between Splashes: median 8.8 s against a 4 to 8 s band, 0.05 s past the tolerance.',
  'unarmed|creature.fox':
    'Less knockback (knockPct 45): a Fox is skittish and wraps reach only a step, so the fight turns into a chase. Median 9.2 s against a 4 to 8 s band (6.3 s at full knockback).',
  // Whisperwood's roster (POW-M8-03).
  'stone|creature.root_weasel':
    'Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).',
  'archery|creature.rootling':
    'A Rootling burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground, so a bow spends much of the fight waiting for it to surface. Melee and spells punish the surface window.',
  'archery|creature.greymaw':
    'A bow stands off a field boss whose reach is short, so its damage is not interrupted (about 45 s against a 60 to 90 s band), as with Hollowhorn. Fighting from a distance is what the family is for.',
  'ember|creature.briar_lynx':
    'Less knockback (knockPct 45) lets the Lynx reach the caster: median about 11 s at step c against a 4 to 8 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'tide|creature.briar_lynx':
    'Less knockback (knockPct 45) lets the Lynx reach the caster: median about 9 s at step c against a 4 to 8 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  // Whisperwood's dungeon bosses (POW-M8-03 part B). The casters are the open retune above. A bow
  // keeps a chaser or a flyer that dives at the archer at arm's length, as with Greymaw.
  'ember|creature.mothwife':
    'Less knockback (knockPct 45) lets the Mothwife reach the caster: median about 104 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'tide|creature.mothwife':
    'Less knockback (knockPct 45) lets the Mothwife reach the caster: median about 111 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'ember|creature.mother_gloom':
    'Less knockback (knockPct 45) lets Mother Gloom reach the caster: median about 103 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'tide|creature.mother_gloom':
    'Less knockback (knockPct 45) lets Mother Gloom reach the caster: median about 107 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'ember|creature.canopy_talon':
    'Less knockback (knockPct 45) lets the Talon reach the caster: median about 97 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'tide|creature.canopy_talon':
    'Less knockback (knockPct 45) lets the Talon reach the caster: median about 98 s against a 60 to 90 s band. The same case as the Thornling. Retune casters (owner decision, still open).',
  'archery|creature.mother_gloom':
    'A bow kites a chaser whose reach is short, so its damage is not interrupted (about 42 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.',
  'archery|creature.canopy_talon':
    'A bow shoots the Talon on every dive and is never under it (about 45 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.',
  'polearms|creature.mother_gloom':
    'The spear outreaches a chaser this low to the ground: about 58 s, a second under the band. Raising her Health to lift it pushes the maul and Stone over. A gap between builds, accepted as the others are.',
  'stone|creature.canopy_talon':
    'Stone Fist is point-blank and the Talon spends its dives out of reach, so the median sits just over the band (about 94 s) and the spread is wide. A gap between builds, accepted as the others are.',
  'heavy|creature.canopy_talon':
    "The maul swings late at a diving flyer: about 91 s, a quarter second past the give on a 60 to 90 s band. Lowering the Talon's Health to bring it in drops the spear under. A gap between builds, accepted as the others are.",
  'unarmed|creature.veiled_stag':
    'Wraps give breath back on every hit, so an Unarmed fight runs short: about 171 s against a 180 to 300 s band, as with Old Bramblehide.',
  'polearms|creature.veiled_stag':
    'Open: at par the spear build loses the Veiled Stag in most seeds. The fight runs past three minutes on six bread, and the charge outranges the poke. Raised as a design query in POW-M8-03B. The stag can also be calmed without a fight.',
  ...saltreachDeviations(),
};

/**
 * Saltreach's roster (POW-M8-05 part C and POW-M8-06 part A). They are tier 3 creatures, checked by
 * the simulator against a tier 2 build because it has no tier 3 build (precedent: the Mireling), so
 * the numbers show the shape of each fight and not a final tuning. The casters are the open retune
 * above (knockPct 45). A bow or a spear outranges a short-reach chaser and a swimmer, as with Greymaw.
 */
function saltreachDeviations(): Record<string, string> {
  const caster =
    'Less knockback (knockPct 45) lets it reach the caster: median 8 to 12 s against a 4 to 8 s band at step b or c. The same case as the Thornling. Retune casters (open, see above).';
  const out: Record<string, string> = {};
  for (const c of [
    'reef_eel',
    'shore_otter',
    'shellback_tortoise',
    'brine_slug',
    'barnacle_brute',
    'coral_crawler',
  ])
    out[`tide|creature.${c}`] = caster;
  out['tide|creature.kingclaw'] =
    'Splash cannot reach a crab that digs in and erupts, and less knockback lets it close on the caster: about 165 s against a 60 to 90 s band. The same case as the Mothwife. Retune casters (open).';
  out['ember|creature.kingclaw'] =
    'Less knockback lets Kingclaw reach the caster and its burrowing phase is out of reach of a bolt: about 104 s against a 60 to 90 s band. The same case as the Mothwife.';
  out['polearms|creature.kingclaw'] =
    'The spear outreaches the claws: about 55 s, just under the band, as with Mother Gloom. Raising its Health to lift it pushes the other builds over.';
  // The dungeon bosses (POW-M8-06 part B1), tier 3 against a tier 2 build.
  out['archery|creature.sea_hags_crab'] =
    'A bow stands off a chaser with a short reach, and the crab walks slowly on dry sand: about 42 s against a 60 to 90 s band, as with Greymaw. Fighting from a distance is what the family is for.';
  out['archery|creature.drowned_captain'] =
    'A bow stands off a swordsman whose deck slides him about: about 40 s against a 60 to 90 s band, as with Greymaw. Fighting from a distance is what the family is for.';
  out['tide|creature.drowned_captain'] =
    'Splash is a short arc and the captain closes on the caster between tips: about 93 s against a 60 to 90 s band, 3 s past the give. The same case as the Thornling. Retune casters (open).';
  out['polearms|creature.razorbeak_queen'] =
    'The spear outreaches a diver and strikes at the top of every stoop: about 58 s, just under a 60 to 90 s band. Raising her Health to lift it pushes Tide and the maul over.';
  out['archery|creature.razorbeak_queen'] =
    'A bow shoots a flyer on every dive and is never under it: about 59 s, just under the band, as with the Canopy Talon.';
  out['archery|creature.old_coil'] =
    'A bow stands off a serpent that fights from the pool and is never in reach between strikes: about 150 s against a 180 to 300 s band. Fighting from a distance is what the family is for, as with the Veiled Stag.';
  out['unarmed|creature.old_coil'] =
    'Wraps give breath back on every hit, so an Unarmed fight runs short: about 158 s against a 180 to 300 s band, as with the Veiled Stag.';
  out['tide|creature.razorbeak_queen'] =
    'Splash is a short arc and a diver is out of reach between stoops, and less knockback lets her close: about 101 s against a 60 to 90 s band. Retune casters (open).';
  out['ember|creature.coilback'] =
    'Less knockback lets the Coilback reach the caster: about 53 s against a 20 to 40 s band. The same case as the Thornling.';
  out['heavy|creature.coilback'] =
    'The maul swings late at a fast serpent: about 43 s against a 20 to 40 s band.';
  out['polearms|creature.reef_shark'] =
    'The spear outreaches a circling skirmisher that closes to bite: about 17.6 s against a 20 to 40 s band.';
  out['archery|creature.reef_shark'] =
    'A bow shoots a skirmisher on every pass: about 15 s against a 20 to 40 s band, as with Greymaw.';
  out['archery|creature.coral_crawler'] =
    'A Coral Crawler burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground: about 12 s against a 4 to 8 s band.';
  out['ember|creature.shore_otter'] =
    'Less knockback (knockPct 45) lets a curious skirmisher reach the caster: about 4.8 s against a 1 to 4 s critter band.';
  out['stone|creature.cave_shrieker'] =
    'Stone Fist is point-blank on a fixed cadence, so a creature this small dies to the same number of casts: about 3.2 s, just under the band.';
  return out;
}
