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
  'ember|creature.veiled_stag':
    'About 178 s against a 180 to 300 s band, a second past the give. Ember lands every bolt since POW-M8-21.',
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
  'unarmed|creature.veiled_stag':
    'Wraps give breath back on every hit, so an Unarmed fight runs short: about 171 s against a 180 to 300 s band, as with Old Bramblehide.',
  'polearms|creature.veiled_stag':
    'Open: at par the spear build loses the Veiled Stag in most seeds. The fight runs past three minutes on six bread, and the charge outranges the poke. Raised as a design query in POW-M8-03B. The stag can also be calmed without a fight.',
  ...saltreachDeviations(),
  ...tideDeviations(),
};

/**
 * Tide, once its casts land (POW-M8-21). Before, most casts were dropped mid-swing and these numbers
 * were a sword's. Splash and Undertow do less than a free sword swing, so a Tide fight runs 10 to
 * 30% past its band. The controls ticket changes no spell. POW-M8-22 raises both and clears this list.
 */
function tideDeviations(): Record<string, string> {
  const slow =
    'Splash and Undertow do less than a free sword swing, so casting them slows the fight: 10 to 30% past the band. Raised in POW-M8-22.';
  return Object.fromEntries(
    [
      'downs_ram',
      'rubblet',
      'thornling_scout',
      'thornling',
      'cinderback_boar',
      'nutcache_squirrel',
      'mire_toad',
      'briar_lynx',
      'drowned_captain',
      'mother_gloom',
      'canopy_talon',
      'reef_eel',
      'coilback',
      'shore_otter',
      'shellback_tortoise',
      'dune_jackal',
      'saltcrab',
      'cliff_goat',
      'kelp_lurker',
      'drowned_sailor',
      'barnacle_brute',
      'slagback',
      'coral_crawler',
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
