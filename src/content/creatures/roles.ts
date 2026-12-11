/**
 * What part a creature plays in a fight (design/04): a one-hit critter, a common enemy, an elite, a
 * miniboss or a region boss. The fight simulator checks each against its time-to-kill band, and
 * Patrol (POW-M7-06) fights only critters and commons. Data only.
 */
export type Role = 'critter' | 'common' | 'elite' | 'miniboss' | 'boss';

export const ROLES: Readonly<Record<string, Role>> = {
  'creature.mossling': 'common',
  'creature.spitbloom': 'common',
  'creature.bramble_boar': 'common',
  'creature.old_bramblehide': 'miniboss',
  'creature.thornling': 'common',
  'creature.fogcap': 'common',
  'creature.cinderback_boar': 'common',
  // Dawnmeadow's roster (M4-05). Every one is a common enemy at its zone's step.
  'creature.meadow_hare': 'critter',
  'creature.hedge_sparrow': 'critter',
  'creature.moor_wisp': 'critter',
  'creature.downs_ram': 'common',
  'creature.grain_rat': 'critter',
  'creature.fox': 'common',
  'creature.strawman': 'common',
  'creature.burrow_mole': 'common',
  'creature.thistle_wasp': 'critter',
  'creature.barrow_bones': 'common',
  'creature.reed_crab': 'common',
  'creature.marsh_leech': 'common',
  'creature.rubblet': 'common',
  'creature.crag_hawk': 'common',
  'creature.moorhound': 'common',
  'creature.thornling_scout': 'common',
  'creature.hollowhorn': 'miniboss',
};


/** A creature's role, or undefined for one that has none yet. */
export const roleOf = (id: string): Role | undefined => ROLES[id];
