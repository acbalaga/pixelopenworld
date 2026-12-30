import type { FarLand } from './lands';

/** What lives and grows in each land of the Unwritten (POW-M11-03, design/17). */
export interface FarLife {
  /** The land's own two, met once it is tier 8. */
  own: readonly string[];
  /** The Continent's that would live here, any tier from 5 to 8. They are scaled to the land. */
  met: readonly string[];
  /** Small shy things. */
  shy: readonly string[];
  /** What can be gathered, any tier from 5 to 8. */
  nodes: readonly string[];
}

export const FAR_LIFE_OF: Readonly<Record<FarLand, FarLife>> = {
  grey_marsh: {
    own: ['creature.mist_heron', 'creature.bog_walker'],
    met: [
      'creature.bog_adder',
      'creature.hexcap',
      'creature.mire_hound',
      'creature.peatman',
      'creature.rot_toad',
      'creature.reed_mantis',
    ],
    shy: ['creature.reedbuck', 'creature.stilt_crane', 'creature.candlefly'],
    nodes: [
      'node.bog_iron_bed',
      'node.bog_oak',
      'node.reed_bed',
      'node.cloudberry_patch',
      'node.moonwort',
      'node.bog_cotton',
      'node.silver_sap',
      'node.cloudcress',
    ],
  },
  white_fells: {
    own: ['creature.fell_bear', 'creature.drift_hound'],
    met: [
      'creature.mire_hound',
      'creature.fen_ox',
      'creature.woolback',
      'creature.rime_wolf',
      'creature.snow_ape',
      'creature.ice_sprite',
      'creature.rimehorn',
      'creature.snow_leopard',
      'creature.storm_drake',
    ],
    shy: ['creature.reedbuck', 'creature.snow_hare', 'creature.snow_grouse', 'creature.frost_fox'],
    nodes: [
      'node.bog_iron_bed',
      'node.rime_vein',
      'node.moonstone_drift',
      'node.snow_wool_tufts',
      'node.frostberry_bush',
      'node.edelweiss',
      'node.blue_coal_seam',
      'node.skystone_vein',
    ],
  },
  red_waste: {
    own: ['creature.pillar_lizard', 'creature.waste_strider'],
    met: [
      'creature.bog_adder',
      'creature.reed_mantis',
      'creature.antlion',
      'creature.moon_jackal',
      'creature.salt_golem',
      'creature.cinder_vulture',
      'creature.horned_viper',
      'creature.sunray_lizard',
      'creature.glass_scorpion',
    ],
    shy: ['creature.candlefly', 'creature.sand_skink', 'creature.dune_hopper', 'creature.fennec'],
    nodes: [
      'node.bog_iron_bed',
      'node.moonwort',
      'node.star_iron_fall',
      'node.lapis_vein',
      'node.cactus_fig',
      'node.resin_beads',
      'node.silk_grass',
      'node.sky_geode',
    ],
  },
  long_grass: {
    own: ['creature.grass_cat', 'creature.great_crane'],
    met: [
      'creature.fen_ox',
      'creature.mire_hound',
      'creature.reed_mantis',
      'creature.rimehorn',
      'creature.moon_jackal',
      'creature.horned_viper',
      'creature.thunder_elk',
      'creature.rift_hawk',
    ],
    shy: ['creature.reedbuck', 'creature.candlefly', 'creature.fennec', 'creature.gilt_pheasant'],
    nodes: [
      'node.bog_cotton',
      'node.moonwort',
      'node.cloudberry_patch',
      'node.edelweiss',
      'node.silk_grass',
      'node.night_bloom',
      'node.cloudflax',
      'node.crown_truffle',
    ],
  },
  stone_wood: {
    own: ['creature.stonebark', 'creature.trunk_crawler'],
    met: [
      'creature.hexcap',
      'creature.reed_mantis',
      'creature.bog_adder',
      'creature.snow_leopard',
      'creature.salt_golem',
      'creature.bark_drake',
      'creature.gargoyle',
    ],
    shy: ['creature.candlefly', 'creature.pine_marten', 'creature.lantern_owl'],
    nodes: [
      'node.bog_iron_bed',
      'node.peat_cutting',
      'node.rime_vein',
      'node.moonstone_drift',
      'node.star_iron_fall',
      'node.lapis_vein',
      'node.skystone_vein',
      'node.sky_geode',
    ],
  },
  warm_ground: {
    own: ['creature.mud_toad', 'creature.vent_crab'],
    met: [
      'creature.rot_toad',
      'creature.hexcap',
      'creature.bog_adder',
      'creature.snow_ape',
      'creature.antlion',
      'creature.horned_viper',
      'creature.sunray_lizard',
    ],
    shy: ['creature.candlefly', 'creature.frost_fox', 'creature.sand_skink'],
    nodes: [
      'node.tar_pool',
      'node.moonwort',
      'node.bog_iron_bed',
      'node.blue_coal_seam',
      'node.salt_coal_seam',
      'node.resin_beads',
      'node.cloudcress',
      'node.white_coal_store',
    ],
  },
};

/** Its own creatures that are worth a fight by themselves: never more than one at a spawner. */
export const FAR_ELITES: ReadonlySet<string> = new Set([
  'creature.fell_bear',
  'creature.stonebark',
]);

/**
 * The tier of everything above. The chunk worker makes a chunk with no region's content loaded, so the
 * tiers are written down here (`farLife.test` holds them to the content).
 */
export const FAR_TIER_OF: Readonly<Record<string, number>> = Object.fromEntries(
  (
    [
      [
        5,
        'bog_adder hexcap mire_hound peatman rot_toad reed_mantis reedbuck stilt_crane candlefly fen_ox',
        'bog_iron_bed bog_oak reed_bed cloudberry_patch moonwort bog_cotton peat_cutting tar_pool',
      ],
      [
        6,
        'woolback rime_wolf snow_ape ice_sprite rimehorn snow_leopard snow_hare snow_grouse frost_fox pine_marten',
        'rime_vein moonstone_drift snow_wool_tufts frostberry_bush edelweiss blue_coal_seam',
      ],
      [
        7,
        'antlion moon_jackal salt_golem cinder_vulture horned_viper sunray_lizard glass_scorpion sand_skink dune_hopper fennec',
        'star_iron_fall lapis_vein cactus_fig resin_beads silk_grass night_bloom salt_coal_seam',
      ],
      [
        8,
        'storm_drake thunder_elk rift_hawk gilt_pheasant bark_drake gargoyle lantern_owl mist_heron bog_walker fell_bear drift_hound pillar_lizard waste_strider grass_cat great_crane stonebark trunk_crawler mud_toad vent_crab',
        'silver_sap cloudcress skystone_vein sky_geode cloudflax crown_truffle white_coal_store',
      ],
    ] as const
  ).flatMap(([tier, creatures, nodes]) => [
    ...creatures.split(' ').map((c) => [`creature.${c}`, tier] as const),
    ...nodes.split(' ').map((n) => [`node.${n}`, tier] as const),
  ]),
);
