/**
 * Spawn rosters (design/04): the creatures a zone's spawners draw from. A region spec's zones name
 * a roster by id. Dawnmeadow's tier 1 rosters (POW-M4-05, regions/01-dawnmeadow section 3) give a
 * day list, a night list, and the step (a, b, c) whose multipliers scale them. Data only.
 */
export type SpawnStep = 'a' | 'b' | 'c';

export interface RosterDef {
  id: string;
  /** Creature ids, as in `content/creatures`. They spawn by day (dawn and day). */
  creatures: readonly string[];
  /** Creature ids that spawn from dusk to dawn instead. Absent: the day list spawns at all hours. */
  night?: readonly string[];
  /**
   * Sub-step inside the tier (multipliers in `balance/world.ts` `SPAWNS`). The baker places
   * spawners only for a roster with a step; one without (the sample's) only marks the dev map.
   */
  step?: SpawnStep;
}

/*
 * Left out of the open zones until their places exist: the Grain Rat (barns only, the Inn Cellar),
 * the Thistle Wasp (near hives, Hive Hill), Barrow Bones (near barrows) and Hollowhorn (a daily
 * route, not a spawner).
 */

/** Every roster by id. */
export const ROSTERS: Readonly<Record<string, RosterDef>> = Object.fromEntries(
  (
    [
      // The edge of the woods in the baker's sample region: one of each early nature.
      {
        id: 'roster.wood_edge',
        creatures: ['creature.mossling', 'creature.bramble_boar', 'creature.thornling'],
      },
      {
        id: 'roster.dm_commons',
        step: 'a',
        creatures: ['creature.meadow_hare', 'creature.hedge_sparrow', 'creature.mossling'],
        night: ['creature.mossling', 'creature.moor_wisp'],
      },
      {
        id: 'roster.dm_millbrook_fields',
        step: 'a',
        creatures: ['creature.downs_ram', 'creature.fox'],
        night: ['creature.fox', 'creature.strawman'],
      },
      {
        id: 'roster.dm_hollow_downs',
        step: 'b',
        creatures: ['creature.bramble_boar', 'creature.burrow_mole'],
        night: ['creature.bramble_boar'],
      },
      {
        id: 'roster.dm_reedmouth',
        step: 'b',
        creatures: ['creature.reed_crab', 'creature.spitbloom', 'creature.marsh_leech'],
        night: ['creature.moor_wisp', 'creature.marsh_leech'],
      },
      {
        id: 'roster.dm_stonecrop',
        step: 'b',
        creatures: ['creature.rubblet', 'creature.crag_hawk'],
        night: ['creature.rubblet', 'creature.moorhound'],
      },
      {
        id: 'roster.dm_fernside',
        step: 'c',
        creatures: ['creature.thornling_scout', 'creature.spitbloom', 'creature.fox'],
        night: ['creature.moorhound'],
      },
      {
        id: 'roster.dm_cairnmoor',
        step: 'c',
        creatures: ['creature.moorhound', 'creature.crag_hawk'],
        night: ['creature.moorhound'],
      },
      // Whisperwood's tier 2 zones (POW-M8-03, regions/02-whisperwood section 3). Greymaw is a
      // roamer, not a roster entry; Rootling and Hush Bat live only in dungeons; Lantern Moths also
      // gather at hung lanterns at night (`balance/lanterns.ts`).
      {
        id: 'roster.ww_eaves',
        step: 'a',
        creatures: ['creature.moss_deer', 'creature.nutcache_squirrel', 'creature.willow_wisp'],
        night: ['creature.lantern_moth', 'creature.fogcap'],
      },
      {
        id: 'roster.ww_root_walk',
        step: 'a',
        creatures: ['creature.moss_deer', 'creature.barkback_beetle', 'creature.nutcache_squirrel'],
        night: ['creature.lantern_moth', 'creature.hollow_owl'],
      },
      {
        id: 'roster.ww_barkhollow',
        step: 'b',
        creatures: ['creature.cinderback_boar', 'creature.root_weasel', 'creature.barkback_beetle'],
        night: ['creature.cinderback_boar', 'creature.hollow_owl'],
      },
      {
        id: 'roster.ww_glimmerpool',
        step: 'b',
        creatures: ['creature.mire_toad', 'creature.pale_crayfish', 'creature.willow_wisp'],
        night: ['creature.lantern_moth', 'creature.willow_wisp'],
      },
      {
        id: 'roster.ww_old_wood',
        step: 'b',
        // The Fog Wolf's pups keep to their dens by day (POW-M8-09 part C); the pack is out at night.
        creatures: [
          'creature.stumpwalker',
          'creature.sporeling',
          'creature.fogcap',
          'creature.fog_wolf_pup',
        ],
        night: ['creature.hollow_owl', 'creature.fog_wolf'],
      },
      {
        id: 'roster.ww_deep_wood',
        step: 'c',
        creatures: ['creature.thornling', 'creature.briar_lynx', 'creature.gloom_spider'],
        night: ['creature.fog_wolf', 'creature.thornling'],
      },
      {
        id: 'roster.ww_sinks',
        step: 'c',
        creatures: ['creature.mire_toad', 'creature.sinkfly', 'creature.mireling'],
        night: ['creature.fog_wolf', 'creature.willow_wisp'],
      },
      {
        id: 'roster.ww_shore',
        step: 'a',
        creatures: ['creature.driftgull', 'creature.pale_crayfish'],
        night: ['creature.willow_wisp'],
      },
      // Saltreach's tier 3 zones (POW-M8-06, regions/03-saltreach section 3). The sea's creatures have
      // their own spawners (POW-M8-05 part C); Kingclaw is a tide roamer; the Coral Crawler and the
      // Cave Shrieker live only in dungeons. The Jellyfloat of the tide flats is a sea creature and
      // keeps to the sea spawners' shallows.
      {
        id: 'roster.sr_dunes',
        step: 'a',
        creatures: ['creature.sand_hopper', 'creature.shore_otter', 'creature.shellback_tortoise'],
        night: ['creature.saltwisp', 'creature.dune_jackal'],
      },
      {
        id: 'roster.sr_salt_pans',
        step: 'a',
        creatures: ['creature.saltcrab', 'creature.brine_slug', 'creature.sand_hopper'],
        night: ['creature.saltwisp', 'creature.brine_slug'],
      },
      {
        id: 'roster.sr_farms',
        step: 'a',
        creatures: ['creature.cliff_goat', 'creature.gull_raider', 'creature.dune_jackal'],
        night: ['creature.dune_jackal', 'creature.wreck_rat'],
      },
      {
        id: 'roster.sr_flats',
        step: 'b',
        creatures: ['creature.saltcrab', 'creature.kelp_lurker'],
        night: ['creature.drowned_sailor', 'creature.kelp_lurker'],
      },
      {
        id: 'roster.sr_heath',
        step: 'b',
        creatures: ['creature.cliff_goat', 'creature.storm_petrel', 'creature.barnacle_brute'],
        night: ['creature.dune_jackal', 'creature.saltwisp'],
      },
      {
        id: 'roster.sr_cliff_top',
        step: 'c',
        creatures: ['creature.razorbeak', 'creature.cliff_goat', 'creature.slagback'],
        night: ['creature.razorbeak', 'creature.drowned_sailor'],
      },
      {
        id: 'roster.sr_islands',
        step: 'c',
        creatures: ['creature.barnacle_brute', 'creature.razorbeak', 'creature.wreck_rat'],
        night: ['creature.drowned_sailor', 'creature.saltwisp'],
      },
      // Ironvale's tier 4 zones (POW-M8-08 part A, regions/04-ironvale section 3). Tunnel Rats come
      // only from the depot's sheds (`regions/ironvale/spawners.ts`), so the rail yards roster leaves
      // them out. Cinderwing is a roamer. The Tunnel Crawler and the Deep Shrieker live only in
      // dungeons. The Slagback is Saltreach's creature, here at home.
      {
        id: 'roster.iv_lower_hills',
        step: 'a',
        creatures: ['creature.hill_pony', 'creature.fell_ibex', 'creature.rock_beetle'],
        night: ['creature.fell_wolf', 'creature.glowworm_grub'],
      },
      {
        id: 'roster.iv_rail_yards',
        step: 'a',
        creatures: ['creature.ore_hound', 'creature.rock_beetle'],
        night: ['creature.soot_bat'],
      },
      {
        id: 'roster.iv_mine_heads',
        step: 'b',
        creatures: ['creature.slagback', 'creature.scree_snake', 'creature.gravel_golem'],
        night: ['creature.soot_bat', 'creature.slagback'],
      },
      {
        id: 'roster.iv_quarries',
        step: 'b',
        creatures: ['creature.gravel_golem', 'creature.ashhawk', 'creature.fell_ibex'],
        night: ['creature.fell_wolf', 'creature.scree_snake'],
      },
      {
        id: 'roster.iv_hot_springs',
        step: 'b',
        creatures: ['creature.furnace_toad', 'creature.ember_sprite', 'creature.sulfur_slime'],
        night: ['creature.ember_sprite', 'creature.glowworm_grub'],
      },
      {
        id: 'roster.iv_fells',
        step: 'c',
        creatures: ['creature.crag_bear', 'creature.hill_pony', 'creature.ashhawk'],
        night: ['creature.fell_wolf', 'creature.crag_bear'],
      },
      {
        id: 'roster.iv_old_works',
        step: 'c',
        creatures: ['creature.stone_sentinel', 'creature.scree_snake', 'creature.gravel_golem'],
        night: ['creature.stone_sentinel', 'creature.soot_bat'],
      },
      {
        id: 'roster.iv_high_pass',
        step: 'c',
        creatures: ['creature.crag_bear', 'creature.rimeback'],
        night: ['creature.fell_wolf', 'creature.rimeback'],
      },
      // Sunken Mire (POW-M9-02, regions/05 section 3).
      {
        id: 'roster.sm_shallows',
        step: 'a',
        creatures: ['creature.reedbuck', 'creature.stilt_crane', 'creature.snapback'],
        night: ['creature.candlefly', 'creature.blackleech'],
      },
      {
        id: 'roster.sm_drowned_wood',
        step: 'b',
        creatures: ['creature.bog_adder', 'creature.hexcap', 'creature.snapback'],
        night: ['creature.mire_hound', 'creature.candlefly'],
      },
      {
        id: 'roster.sm_peat_fields',
        step: 'b',
        creatures: ['creature.fen_ox', 'creature.bog_adder'],
        night: ['creature.peatman', 'creature.mire_hound'],
      },
      {
        id: 'roster.sm_still_marsh',
        step: 'b',
        creatures: ['creature.rot_toad', 'creature.hexcap'],
        night: ['creature.rot_toad', 'creature.blackleech'],
      },
      {
        id: 'roster.sm_quaking_bog',
        step: 'c',
        creatures: ['creature.reed_mantis', 'creature.rot_toad'],
        night: ['creature.peatman', 'creature.mire_hound'],
      },
      {
        id: 'roster.sm_straight_ruins',
        step: 'c',
        creatures: ['creature.row_sentry'],
        night: ['creature.row_sentry', 'creature.hexcap'],
      },
      {
        id: 'roster.sm_weir_pools',
        step: 'c',
        creatures: ['creature.murk_eel', 'creature.dry_husk'],
        night: ['creature.murk_eel', 'creature.dry_husk'],
      },
      // Frostspine (POW-M9-04, regions/06 section 3).
      {
        id: 'roster.fs_pasture',
        step: 'a',
        creatures: ['creature.woolback', 'creature.snow_hare', 'creature.snow_grouse'],
        night: ['creature.rime_wolf', 'creature.frost_fox'],
      },
      {
        id: 'roster.fs_pines',
        step: 'a',
        creatures: ['creature.pine_marten', 'creature.snow_ape'],
        night: ['creature.rime_wolf', 'creature.ice_moth'],
      },
      {
        id: 'roster.fs_glacier',
        step: 'b',
        creatures: ['creature.glacier_crab', 'creature.ice_sprite'],
        night: ['creature.ice_sprite', 'creature.ice_moth'],
      },
      {
        id: 'roster.fs_valley',
        step: 'b',
        creatures: ['creature.rimehorn', 'creature.snow_hare'],
        night: ['creature.frozen_pilgrim', 'creature.rime_wolf'],
      },
      {
        id: 'roster.fs_crags',
        step: 'c',
        creatures: ['creature.cairnling', 'creature.snow_ape'],
        night: ['creature.snow_leopard', 'creature.cairnling'],
      },
      {
        id: 'roster.fs_white',
        step: 'c',
        creatures: ['creature.rimehorn', 'creature.snow_leopard', 'creature.skyling'],
        night: ['creature.frozen_pilgrim', 'creature.skyling'],
      },
      // The Glass Desert (POW-M9-06, regions/07).
      {
        id: 'roster.gd_dunes',
        step: 'a',
        creatures: ['creature.sand_skink', 'creature.dune_hopper', 'creature.antlion'],
        night: ['creature.moon_jackal', 'creature.fennec'],
      },
      {
        id: 'roster.gd_oasis',
        step: 'a',
        creatures: ['creature.saltback_camel', 'creature.fennec'],
        night: ['creature.saltback_camel'],
      },
      {
        id: 'roster.gd_salt',
        step: 'b',
        creatures: ['creature.salt_golem', 'creature.cinder_vulture'],
        night: ['creature.moon_jackal', 'creature.salt_golem'],
      },
      {
        id: 'roster.gd_canyon',
        step: 'b',
        creatures: ['creature.horned_viper', 'creature.sunray_lizard'],
        night: ['creature.horned_viper'],
      },
      {
        id: 'roster.gd_glass',
        step: 'c',
        creatures: ['creature.glass_scorpion', 'creature.mirrorfly'],
        night: ['creature.glass_scorpion'],
      },
      {
        id: 'roster.gd_city',
        step: 'c',
        creatures: ['creature.dust_clerk'],
        night: ['creature.jar_lurker', 'creature.dust_clerk'],
      },
      {
        id: 'roster.gd_cliffs',
        step: 'c',
        creatures: ['creature.cinder_vulture', 'creature.stone_herald'],
        night: ['creature.stone_herald'],
      },
      // The Crown (POW-M9-08, regions/08). The palace and the streets under it are stamps, where no zone
      // places anything: their creatures stand where the stamps put them.
      {
        id: 'roster.cr_courts',
        step: 'a',
        creatures: ['creature.footman', 'creature.gilt_pheasant'],
        night: ['creature.gargoyle', 'creature.footman', 'creature.lantern_owl'],
      },
      {
        id: 'roster.cr_terraces',
        step: 'a',
        creatures: ['creature.topiary_stag', 'creature.cloudling'],
        night: ['creature.topiary_stag', 'creature.lantern_owl'],
      },
      {
        id: 'roster.cr_wood',
        step: 'b',
        creatures: ['creature.bark_drake', 'creature.thunder_elk'],
        night: ['creature.lantern_owl', 'creature.bark_drake'],
      },
      {
        id: 'roster.cr_drift',
        step: 'b',
        creatures: ['creature.skimmer', 'creature.rift_hawk'],
        night: ['creature.grapnel', 'creature.lantern_owl'],
      },
      {
        id: 'roster.cr_rim',
        step: 'c',
        creatures: ['creature.storm_drake', 'creature.spark_swarm', 'creature.cloudling'],
        night: ['creature.storm_drake', 'creature.spark_swarm', 'creature.lantern_owl'],
      },
      {
        id: 'roster.cr_palace',
        step: 'c',
        creatures: ['creature.court_herald'],
        night: ['creature.court_herald', 'creature.gargoyle'],
      },
      // Beside the King's Road, where nothing picks a fight.
      {
        id: 'roster.cr_verge',
        step: 'a',
        creatures: ['creature.gilt_pheasant', 'creature.cloudling'],
        night: ['creature.lantern_owl'],
      },
      {
        id: 'roster.cr_under',
        step: 'b',
        creatures: ['creature.cloudling'],
        night: ['creature.lantern_owl'],
      },
    ] satisfies RosterDef[]
  ).map((r) => [r.id, r]),
);
