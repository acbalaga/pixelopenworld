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
  'ember|creature.hollowhorn':
    'Ember Bolt lands from outside its reach now that a cast is never lost (POW-M8-21): about 53 s against a 60 to 90 s band, as with a bow.',
  'stone|creature.hollowhorn':
    'Stone Fist staggers it on nearly every cast now that a cast is never lost (POW-M8-21): about 56 s against a 60 to 90 s band, level with the maul.',
  'unarmed|creature.veiled_stag':
    'About 171 s against a 180 to 300 s band. A perfect dodge pays its Stamina back (POW-M8-23), and the wraps spend all of it on blows.',
  'unarmed|creature.bramble_boar':
    'A boar gives ground before it charges (POW-M8-22) and wraps reach only a step, so part of the fight is spent closing in: about 9.0 s against a 4 to 8 s band.',
  'archery|creature.razorbeak':
    'A Razorbeak swoops through and wheels round (POW-M8-22), so an arrow aimed where it was can miss: about 9.1 s against a 4 to 8 s band.',
  'ember|creature.cinderback_boar':
    'A boar gives ground before it charges (POW-M8-22), out of the reach of Flame Ring: about 8.9 s against a 4 to 8 s band.',
  'heavy|creature.hollowhorn':
    'The maul is the fastest melee family against Hollowhorn (about 55 s). A gap between builds, which is accepted (owner decision, see the report notes).',
  'archery|creature.old_bramblehide':
    'A bow stands off a boss whose reach is short, so its damage is not interrupted. Fighting from a distance is what the family is for.',
  'unarmed|creature.old_bramblehide':
    'Wraps give breath back on every hit, so an Unarmed fight is either a clean run (about 50 s) or a long one (over 100 s). The median sits under the band and the spread over it.',
  'archery|creature.burrow_mole':
    'A Burrow Mole dives between strikes and an arrow cannot reach a diving target, so a bow spends most of the fight waiting for it to surface. Melee and spells punish the surface window.',
  'unarmed|creature.fox':
    'Less knockback (knockPct 45): a Fox is skittish and wraps reach only a step, so the fight turns into a chase. Median 9.2 s against a 4 to 8 s band (6.3 s at full knockback).',
  // Whisperwood's roster (POW-M8-03).
  'stone|creature.root_weasel':
    'Stone Fist is a point-blank burst on a fixed cadence, so a creature this small dies to the same number of casts whatever its Health within a few points (3.2 s, just under the band). A gap between builds, accepted (owner decision, see the report notes).',
  'archery|creature.rootling':
    'A Rootling burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground, so a bow spends much of the fight waiting for it to surface. Melee and spells punish the surface window.',
  'archery|creature.greymaw':
    'A bow stands off a field boss whose reach is short, so its damage is not interrupted (about 45 s against a 60 to 90 s band), as with Hollowhorn. Fighting from a distance is what the family is for.',
  // Whisperwood's dungeon bosses (POW-M8-03 part B). A bow
  // keeps a chaser or a flyer that dives at the archer at arm's length, as with Greymaw.
  'archery|creature.mother_gloom':
    'A bow kites a chaser whose reach is short, so its damage is not interrupted (about 42 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.',
  'archery|creature.canopy_talon':
    'A bow shoots the Talon on every dive and is never under it (about 45 s against a 60 to 90 s band), as with Greymaw. Fighting from a distance is what the family is for.',
  'polearms|creature.mother_gloom':
    'The spear outreaches a chaser this low to the ground: about 58 s, a second under the band. Raising her Health to lift it pushes the maul and Stone over. A gap between builds, accepted as the others are.',
  'heavy|creature.canopy_talon':
    "The maul swings late at a diving flyer: about 91 s, a quarter second past the give on a 60 to 90 s band. Lowering the Talon's Health to bring it in drops the spear under. A gap between builds, accepted as the others are.",
  'polearms|creature.veiled_stag':
    'Open: at par the spear build loses the Veiled Stag in most seeds. The fight runs past three minutes on six bread, and the charge outranges the poke. Raised as a design query in POW-M8-03B. The stag can also be calmed without a fight.',
  ...saltreachDeviations(),
  ...tideDeviations(),
};

/**
 * Tide pushes and soaks more than it hurts (design/04), so it is the slowest school on a single
 * target even after POW-M8-22 raised Splash and Undertow. These sit just past the give. Anything
 * more would pull its other cells under.
 */
function tideDeviations(): Record<string, string> {
  const slow =
    'Tide controls more than it hurts, so it is the slowest school on one target: just past the band. Raising it further pulls its other fights under.';
  return Object.fromEntries(
    [
      'thornling',
      'cinderback_boar',
      'mire_toad',
      'briar_lynx',
      'canopy_talon',
      'coilback',
      'shore_otter',
      'cliff_goat',
    ].map((c) => [`tide|creature.${c}`, slow]),
  );
}

/**
 * Saltreach's roster (POW-M8-05 part C and POW-M8-06 part A). They are tier 3 creatures, checked by
 * the simulator against a tier 2 build because it has no tier 3 build (precedent: the Mireling), so
 * the numbers show the shape of each fight and not a final tuning. A bow or a spear outranges a short-reach chaser and a swimmer, as with Greymaw.
 */
function saltreachDeviations(): Record<string, string> {
  const out: Record<string, string> = {};
  out['polearms|creature.kingclaw'] =
    'The spear outreaches the claws: about 55 s, just under the band, as with Mother Gloom. Raising its Health to lift it pushes the other builds over.';
  // The dungeon bosses (POW-M8-06 part B1), tier 3 against a tier 2 build.
  out['archery|creature.sea_hags_crab'] =
    'A bow stands off a chaser with a short reach, and the crab walks slowly on dry sand: about 42 s against a 60 to 90 s band, as with Greymaw. Fighting from a distance is what the family is for.';
  out['archery|creature.drowned_captain'] =
    'A bow stands off a swordsman whose deck slides him about: about 40 s against a 60 to 90 s band, as with Greymaw. Fighting from a distance is what the family is for.';
  out['polearms|creature.razorbeak_queen'] =
    'The spear outreaches a diver and strikes at the top of every stoop: about 58 s, just under a 60 to 90 s band. Raising her Health to lift it pushes Tide and the maul over.';
  out['archery|creature.old_coil'] =
    'A bow stands off a serpent that fights from the pool and is never in reach between strikes: about 150 s against a 180 to 300 s band. Fighting from a distance is what the family is for, as with the Veiled Stag.';
  out['unarmed|creature.old_coil'] =
    'Wraps give breath back on every hit, so an Unarmed fight runs short: about 158 s against a 180 to 300 s band, as with the Veiled Stag.';
  out['heavy|creature.coilback'] =
    'The maul swings late at a fast serpent: about 43 s against a 20 to 40 s band.';
  out['polearms|creature.reef_shark'] =
    'The spear outreaches a circling skirmisher that closes to bite: about 17.6 s against a 20 to 40 s band.';
  out['archery|creature.reef_shark'] =
    'A bow shoots a skirmisher on every pass: about 15 s against a 20 to 40 s band, as with Greymaw.';
  out['archery|creature.coral_crawler'] =
    'A Coral Crawler burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground: about 12 s against a 4 to 8 s band.';
  out['stone|creature.cave_shrieker'] =
    'Stone Fist is point-blank on a fixed cadence, so a creature this small dies to the same number of casts: about 3.2 s, just under the band.';
  return out;
}
