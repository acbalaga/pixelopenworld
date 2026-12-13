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
};
