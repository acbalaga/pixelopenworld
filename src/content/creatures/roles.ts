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
  // Whisperwood's roster (M8-03). The Mireling is a tier 3 visitor, an elite to a tier 2 build.
  'creature.nutcache_squirrel': 'critter',
  'creature.willow_wisp': 'critter',
  'creature.lantern_moth': 'critter',
  'creature.sporeling': 'critter',
  'creature.sinkfly': 'critter',
  'creature.driftgull': 'critter',
  'creature.hush_bat': 'critter',
  'creature.moss_deer': 'common',
  'creature.barkback_beetle': 'common',
  'creature.hollow_owl': 'common',
  'creature.root_weasel': 'common',
  'creature.mire_toad': 'common',
  'creature.pale_crayfish': 'common',
  'creature.stumpwalker': 'common',
  'creature.fog_wolf': 'common',
  'creature.briar_lynx': 'common',
  'creature.gloom_spider': 'common',
  'creature.rootling': 'common',
  'creature.mireling': 'elite',
  'creature.greymaw': 'miniboss',
  // Whisperwood's dungeon bosses (M8-03 part B): the three dungeon bosses are minibosses, as the
  // Rootway's is; the Veiled Stag is the region's boss. The Fog Image is a summon with no line.
  'creature.mothwife': 'miniboss',
  'creature.sea_hags_crab': 'miniboss',
  'creature.drowned_captain': 'miniboss',
  'creature.razorbeak_queen': 'miniboss',
  'creature.old_coil': 'boss',
  'creature.mother_gloom': 'miniboss',
  'creature.canopy_talon': 'miniboss',
  'creature.veiled_stag': 'boss',
  // Saltreach's land and shore roster (POW-M8-06 part A). The Slagback is a tier 4 visitor, an elite
  // to a tier 3 build. Kingclaw is the field boss, a miniboss as Greymaw is.
  'creature.sand_hopper': 'critter',
  'creature.shore_otter': 'critter',
  'creature.saltwisp': 'critter',
  'creature.gull_raider': 'critter',
  'creature.wreck_rat': 'critter',
  'creature.storm_petrel': 'critter',
  'creature.shellback_tortoise': 'common',
  'creature.dune_jackal': 'common',
  'creature.saltcrab': 'common',
  'creature.brine_slug': 'common',
  'creature.cliff_goat': 'common',
  'creature.kelp_lurker': 'common',
  'creature.drowned_sailor': 'common',
  'creature.barnacle_brute': 'common',
  'creature.razorbeak': 'common',
  'creature.coral_crawler': 'common',
  'creature.cave_shrieker': 'common',
  'creature.slagback': 'elite',
  'creature.kingclaw': 'miniboss',
  // The sea's creatures (POW-M8-05 part C).
  'creature.reef_eel': 'common',
  'creature.jellyfloat': 'common',
  'creature.reef_shark': 'elite',
  'creature.coilback': 'elite',
};


/** A creature's role, or undefined for one that has none yet. */
export const roleOf = (id: string): Role | undefined => ROLES[id];
