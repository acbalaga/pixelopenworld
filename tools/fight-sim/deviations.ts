/**
 * Time-to-kill deviations at par that are accepted, each with a reason (POW-M3-12). The key is
 * `<build id>|<creature id>`. An entry here means the number is out of its band on purpose.
 */
export const DEVIATIONS: Readonly<Record<string, string>> = {
  'archery|creature.hollowhorn':
    'A bow stands off a field boss whose melee reach is short, so its damage is not interrupted (about 50 s against a 60 to 90 s band). Fighting from a distance is what the family is for.',
  'unarmed|creature.veiled_stag':
    'About 171 s against a 180 to 300 s band. A perfect dodge pays its Stamina back (POW-M8-23), and the wraps spend all of it on blows.',
  'unarmed|creature.bramble_boar':
    'A boar gives ground before it charges (POW-M8-22) and wraps reach only a step, so part of the fight is spent closing in: about 9.0 s against a 4 to 8 s band.',
  'archery|creature.razorbeak':
    'A Razorbeak swoops through and wheels round (POW-M8-22), so an arrow aimed where it was can miss: about 9.1 s against a 4 to 8 s band.',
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
  // The heavier swords and mauls of POW-M9-22.
  'blades|creature.old_bramblehide':
    'A clean run ends in about 56 s against a 60 to 90 s band, a rough one in about 88 s. The median sits just under and the spread fills the band, level with the wraps and the earth mage.',
  'heavy|creature.old_bramblehide':
    'A clean run ends in about 58 s against a 60 to 90 s band, a rough one in about 97 s, level with the sword and the wraps. The maul took over 80 s before it hit harder.',
  'heavy|creature.moss_deer':
    'A deer falls to two blows of a maul: about 2.9 s against a 4 to 8 s band. The same maul is level with the other weapons against everything that fights back.',
  'heavy|creature.veiled_stag':
    'About 175 s against a 180 to 300 s band, level with the wraps. One won fight in ten runs past 220 s.',
  'polearms|creature.veiled_stag':
    'Open: at par the spear build loses the Veiled Stag in most seeds. The fight runs past three minutes on six bread, and the charge outranges the poke. Raised as a design query in POW-M8-03B. The stag can also be calmed without a fight.',
  ...saltreachDeviations(),
  ...mageDeviations(),
};

/**
 * Mages since POW-M9-18: a staff (Ember) and a wand (Tide) strike from a distance, so their fights
 * are shaped like the bow's above. Against a boss whose reach is short nothing interrupts them, and
 * a bolt cannot reach what is under the ground or has already wheeled away.
 */
function mageDeviations(): Record<string, string> {
  const far =
    'A bolt strikes from outside its reach, so nothing interrupts it: about 40 to 58 s against a 60 to 90 s band, level with a bow. Fighting from a distance is what a wand and a staff are for.';
  const under =
    'It burrows between strikes, and a bolt cannot reach it underground, as an arrow cannot: about 10 to 13 s against a 4 to 8 s band. A spell rod or a spear punishes the surface window.';
  const stag =
    'The simulator has no arena walls: dodging the charges drifts past the leash and the stag heals to full. The blows a mage lands in four minutes come to about its whole Health, no more, and free bolts do not change that. A mage in cloth also falls more often than a fighter in iron. The stag can be calmed without a fight.';
  const on = (build: string, creatures: readonly string[], why: string): [string, string][] =>
    creatures.map((c) => [`${build}|creature.${c}`, why]);
  return Object.fromEntries([
    ...on(
      'ember',
      ['hollowhorn', 'old_bramblehide', 'greymaw', 'mother_gloom', 'canopy_talon'],
      far,
    ),
    ...on(
      'tide',
      ['hollowhorn', 'old_bramblehide', 'greymaw', 'mother_gloom', 'canopy_talon'],
      far,
    ),
    ...on('ember', ['burrow_mole', 'rootling', 'coral_crawler'], under),
    ...on('tide', ['burrow_mole', 'coral_crawler'], under),
    // Ember won one run in twenty while bolts were free (POW-M9-19), and lands as much without that.
    ...on('ember', ['veiled_stag'], stag),
    ...on('tide', ['veiled_stag'], stag),
    ...on('stone', ['veiled_stag'], stag),
    [
      'ember|creature.thornling_scout',
      'A staff opens on it before it closes, and it is the frailest of its kind: about 3.2 s against a 4 to 8 s band.',
    ],
    [
      'tide|creature.thornling_scout',
      'Splash and a bolt open on it before it closes, and it is the frailest of its kind: about 3.0 s against a 4 to 8 s band, as with a staff.',
    ],
    [
      'ember|creature.reef_shark',
      'A staff strikes it on every pass: about 17 s against a 20 to 40 s band, as with a bow.',
    ],
    [
      'tide|creature.razorbeak',
      'A Razorbeak wheels round after each swoop, so a bolt aimed where it was can miss: about 9.7 s against a 4 to 8 s band, as with a bow.',
    ],
    [
      'stone|creature.old_bramblehide',
      'Stone Fist staggers it on nearly every cast, and the rod keeps the Focus for the next: about 57 s against a 60 to 90 s band, level with the maul.',
    ],
  ]);
}

/**
 * Saltreach's roster (POW-M8-05 part C and POW-M8-06 part A). They are tier 3 creatures, checked by
 * the simulator against a tier 2 build because it has no tier 3 build (precedent: the Mireling), so
 * the numbers show the shape of each fight and not a final tuning. A bow or a spear outranges a short-reach chaser and a swimmer, as with Greymaw.
 */
function saltreachDeviations(): Record<string, string> {
  const out: Record<string, string> = {};
  out['polearms|creature.reef_shark'] =
    'The spear outreaches a circling skirmisher that closes to bite: about 17.6 s against a 20 to 40 s band.';
  out['archery|creature.reef_shark'] =
    'A bow shoots a skirmisher on every pass: about 15 s against a 20 to 40 s band, as with Greymaw.';
  out['archery|creature.coral_crawler'] =
    'A Coral Crawler burrows between strikes, as a Burrow Mole does, and an arrow cannot reach it underground: about 12 s against a 4 to 8 s band.';
  return out;
}
