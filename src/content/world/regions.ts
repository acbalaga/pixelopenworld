import { CR_BOSS_SPAWNS, CR_DUNGEON_SPAWNS } from './dungeons/crownSpawns';
import { UC_BOSS_SPAWNS, UC_DUNGEON_SPAWNS } from './dungeons/undercroftSpawns';
import { FS_BOSS_SPAWNS, FS_DUNGEON_SPAWNS } from './dungeons/frostspineSpawns';
import { GD_BOSS_SPAWNS, GD_DUNGEON_SPAWNS } from './dungeons/glassDesertSpawns';
import { IV_BOSS_SPAWNS, IV_DUNGEON_SPAWNS } from './dungeons/ironvaleSpawns';
import { SM_BOSS_SPAWNS, SM_DUNGEON_SPAWNS, SM_ROUND_SPAWNS } from './dungeons/sunkenMireSpawns';
import { SR_BOSS_SPAWNS, SR_DUNGEON_SPAWNS } from './dungeons/saltreachSpawns';
import { WW_BOSS_SPAWNS, WW_DUNGEON_SPAWNS } from './dungeons/whisperwoodSpawns';
import { REQUEST_FIXTURES } from '../pois/requestSites';
import { SECRET_FIXTURES } from '../pois/secrets';
import { SR_SECRET_FIXTURES } from '../pois/saltreachSecrets';
import { IV_SECRET_FIXTURES } from '../pois/ironvaleSecrets';
import { CR_SECRET_FIXTURES } from '../pois/crownSecrets';
import { GD_SECRET_FIXTURES } from '../pois/glassDesertSecrets';
import { FS_SECRET_FIXTURES } from '../pois/frostspineSecrets';
import { SM_SECRET_FIXTURES } from '../pois/sunkenMireSecrets';
import { WW_SECRET_FIXTURES } from '../pois/whisperwoodSecrets';
import { DUNGEON_SPAWNS } from '../regions/dawnmeadow/creatures/dungeonSpawners';
import { rosterSpawnerKinds } from './zoneSpawners';
import { MANUALS } from '../items/manuals';
import { ROSTERS } from './rosters';
import { SAND_HATCHES } from './desertFixtures';
/**
 * Regions and what each must supply (design/02, POW-M3-12). The slice is the first map: it is
 * Dawnmeadow's home ground, and it prepares a character for the regions outside it. Everything
 * else a recipe or a request needs lives out there, at a tier that does not forgive an
 * unprepared character.
 *
 * A planned region has no map yet. Its supply is its spec's spawn table in advance: the nodes,
 * spawners and chests its map must place when it is built (M4 for Whisperwood). Content that
 * belongs to no region fails `npm run validate`, so nothing is authored and then forgotten.
 */
export interface RegionDef {
  id: string;
  name: string;
  /** Sets creature strength, material tier and gear tier (design/02). */
  tier: number;
  /** `built` has a baked map and the supply below is what it places. */
  status: 'built' | 'planned';
  supply: {
    /** Gathering node kinds. */
    nodes: readonly string[];
    /** Creature spawner kinds. */
    spawners: readonly string[];
    /** Chest fixture kinds with loot. */
    chests: readonly string[];
  };
}

export const REGIONS: readonly RegionDef[] = [
  {
    id: 'dawnmeadow',
    name: 'Dawnmeadow',
    tier: 1,
    status: 'built',
    supply: {
      nodes: [
        'node.herb_patch',
        'node.berry_bush',
        'node.copper_vein',
        'node.iron_vein',
        'node.oak_tree',
        'node.ash_tree',
        'node.fishing_spot',
        'node.fishing_pond',
        'node.fishing_marsh',
        'node.fishing_estuary',
        // Hay by the pens (POW-M6-33).
        'node.hay_meadow',
      ],
      spawners: [
        'spawner.training_dummy',
        'spawner.mossling',
        'spawner.spitbloom',
        'spawner.bramble_boar',
        'spawner.old_bramblehide',
        'spawner.hollowhorn',
        // The Rootway (M4-21).
        'spawner.rw_glowcap',
        'spawner.rw_bramblehide',
        // Thornwall Pass (M4-11).
        'spawner.tw_warden',
        // Stonecrop Deeps (M4-11).
        'spawner.sd_engine',
        // The Undermill (M4-11).
        'spawner.um_eel',
        // The mini-dungeons (M4-11).
        ...DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        // Zone spawners (M4-05): every kind Dawnmeadow's rosters can place.
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.dm_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        'fixture.chest_key',
        'fixture.chest_side',
        'fixture.satchel',
        // Stand-ins for the firebrick set (M4-20) until the dungeons place it.
        'fixture.chest_firebrick',
        // Found cookbooks (POW-M6-04).
        'fixture.chest_cookbook_old',
        'fixture.chest_cookbook_coast',
        // The secrets in the open (M4-11).
        ...SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
        ...REQUEST_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
        // Manuals (M4-15), stand-ins until M4-11 and M4-21 place them.
        ...MANUALS.filter((m) => !m.via).map((m) => `fixture.chest_${m.id.replace(/^item\./, '')}`),
      ],
    },
  },
  {
    id: 'whisperwood',
    name: 'Whisperwood',
    tier: 2,
    status: 'planned',
    supply: {
      nodes: [
        'node.flax_patch',
        'node.briar_tuft',
        'node.glowcap_cluster',
        'node.nightshade_bush',
        'node.river_bank',
        'node.silk_web',
        'node.wild_vine',
        // Glimmerpool and the Hushbrook (POW-M8-09 part C).
        'node.fishing_lake',
        'node.fishing_whisperwood',
      ],
      spawners: [
        'spawner.thornling',
        'spawner.fogcap',
        'spawner.cinderback_boar',
        // Greymaw, the field boss on its nightly route (POW-M8-03).
        'spawner.greymaw',
        // Lantern Moths: the sim places one at each hung lantern (POW-M8-03).
        'spawner.lantern_moth',
        // Its dungeons' room and boss spawners (POW-M8-03 part B).
        ...WW_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...WW_BOSS_SPAWNS,
        // Zone spawners (POW-M8-03): every kind Whisperwood's rosters can place.
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.ww_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        'fixture.chest_cairn',
        'fixture.chest_hollow',
        // The secrets in the open (POW-M8-03C3).
        ...WW_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
      ],
    },
  },
  // Saltreach (POW-M8-04): the land is baked. The sea's creatures and fishing spots are here
  // (POW-M8-05 part C); the rest of its supply comes with POW-M8-06.
  {
    id: 'saltreach',
    name: 'Saltreach',
    tier: 3,
    status: 'planned',
    supply: {
      nodes: [
        'node.fishing_sea',
        // The land clusters (POW-M8-09 part A, design/14 section 2).
        'node.cobalt_vein',
        'node.sea_coal_seam',
        'node.black_pine',
        'node.hemp_patch',
        'node.driftline',
        'node.oyster_bed',
      ],
      spawners: [
        'spawner.sr_reef_eel',
        'spawner.sr_jellyfloat',
        'spawner.sr_reef_shark',
        'spawner.sr_coilback',
        // Kingclaw, the field boss on the tide line (POW-M8-06).
        'spawner.kingclaw',
        // Its dungeons' room and boss spawners (POW-M8-06 part B1).
        ...SR_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...SR_BOSS_SPAWNS,
        // Zone spawners (POW-M8-06): every kind Saltreach's rosters can place.
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.sr_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        // The secrets in the open (POW-M8-06 part C2c).
        ...SR_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
      ],
    },
  },
  // Ironvale's land is built (POW-M8-07). Its tier 4 nodes exist so design/14's materials have a
  // source to name (POW-M8-09 part A). Its creatures, waters and Cinderwing are POW-M8-08 part A;
  // its secrets' chests are part C2, and its dungeons' come with them.
  {
    id: 'ironvale',
    name: 'Ironvale',
    tier: 4,
    status: 'planned',
    supply: {
      nodes: [
        'node.deepiron_vein',
        'node.ember_vent',
        'node.larch_tree',
        // Its waters (POW-M8-08 part A).
        'node.fishing_hot_spring',
        'node.fishing_ironvale',
      ],
      spawners: [
        // Cinderwing, the field boss on its daily route, and the depot's Tunnel Rats (POW-M8-08).
        'spawner.cinderwing',
        'spawner.rimeback',
        'spawner.iv_depot_rats',
        // The rooms and bosses of Number Nine and the Switchyard (POW-M8-08 part B1).
        ...IV_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...IV_BOSS_SPAWNS,
        // Zone spawners (POW-M8-08): every kind Ironvale's rosters can place.
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.iv_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        // The secrets in the open (POW-M8-08 part C2).
        ...IV_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
      ],
    },
  },
  // Sunken Mire (POW-M9-02): its land, nodes, waters and creatures, and its dungeons (POW-M9-03).
  // Its secrets in the open are part B.
  {
    id: 'sunken_mire',
    name: 'Sunken Mire',
    tier: 5,
    status: 'planned',
    supply: {
      nodes: [
        'node.bog_iron_bed',
        'node.peat_cutting',
        'node.bog_oak',
        'node.bog_cotton',
        'node.tar_pool',
        'node.reed_bed',
        'node.cloudberry_patch',
        'node.moonwort',
        'node.fishing_mire',
        'node.fishing_mire_deep',
      ],
      spawners: [
        // Gulper, the field boss on its nightly route.
        'spawner.gulper',
        // Its dungeons' rooms and bosses (POW-M9-03 part A).
        ...SM_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...SM_ROUND_SPAWNS.map((r) => r.kind),
        ...SM_BOSS_SPAWNS,
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.sm_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        // The secrets in the open (POW-M9-03 part B).
        ...SM_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
        // The upper floor of the Stiltwalkers' hall.
        'fixture.sm_loft_chest',
      ],
    },
  },
  // Frostspine (POW-M9-04): its land, nodes, waters and creatures, and its dungeons (POW-M9-05).
  // Its secrets in the open are part B.
  {
    id: 'frostspine',
    name: 'Frostspine',
    tier: 6,
    status: 'planned',
    supply: {
      nodes: [
        'node.rime_vein',
        'node.blue_coal_seam',
        'node.cloud_pine',
        'node.moonstone_drift',
        'node.snow_wool_tufts',
        'node.frostberry_bush',
        'node.snowcap_patch',
        'node.edelweiss',
        'node.fishing_ice_hole',
        'node.fishing_meltwater',
      ],
      spawners: [
        // Underwhite, the field boss on its nightly route, and the Rimeback up from Ironvale.
        'spawner.underwhite',
        'spawner.fs_rimeback',
        // Its dungeons' rooms and bosses (POW-M9-05 part A).
        ...FS_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...FS_BOSS_SPAWNS,
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.fs_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        // The secrets in the open (POW-M9-05 part B).
        ...FS_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
        // The inner court of the Ninth Bell's hall.
        'fixture.fs_inner_court_chest',
      ],
    },
  },
  // The Glass Desert (POW-M9-06): its land, nodes, waters and creatures. Its dungeons, people and
  // secrets are POW-M9-07.
  {
    id: 'glass_desert',
    name: 'Glass Desert',
    tier: 7,
    status: 'planned',
    supply: {
      nodes: [
        'node.star_iron_fall',
        'node.salt_coal_seam',
        'node.ironpalm',
        'node.lapis_vein',
        'node.resin_beads',
        'node.silk_grass',
        'node.date_palm',
        'node.cactus_fig',
        'node.night_bloom',
        'node.fishing_salt_hole',
        'node.fishing_well',
      ],
      spawners: [
        // Manyfold, the field boss on its nightly round.
        'spawner.manyfold',
        // Its dungeons' rooms and bosses (POW-M9-07 part A).
        ...GD_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...GD_BOSS_SPAWNS,
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.gd_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      chests: [
        // The hatches the sand covers and uncovers.
        ...SAND_HATCHES.map((h) => `fixture.gd_hatch_${h.id}`),
        // The secrets in the open (POW-M9-07 part B).
        ...GD_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
      ],
    },
  },
  // The Crown (POW-M9-08 part A): its land, nodes, waters and creatures. Its dungeons are part B.
  {
    id: 'crown',
    name: 'The Crown',
    tier: 8,
    status: 'planned',
    supply: {
      nodes: [
        'node.skystone_vein',
        'node.sky_geode',
        'node.white_coal_store',
        'node.crownwood',
        'node.silver_sap',
        'node.cloudflax',
        'node.gilt_panel',
        'node.sky_pear',
        'node.crown_truffle',
        'node.cloudcress',
        'node.fishing_palace_pond',
        'node.fishing_flooded_street',
      ],
      spawners: [
        // Overcast, the field boss on its nightly round.
        'spawner.overcast',
        // Its dungeons' rooms and bosses (part B).
        ...CR_DUNGEON_SPAWNS.map((k) => `spawner.${k}`),
        ...CR_BOSS_SPAWNS,
        ...[
          ...new Set(
            Object.keys(ROSTERS)
              .filter((id) => id.startsWith('roster.cr_'))
              .flatMap(rosterSpawnerKinds),
          ),
        ],
      ],
      // The secrets in the open.
      chests: CR_SECRET_FIXTURES.filter((f) => f.type === 'chest').map((f) => f.kind),
    },
  },
  // The Undercroft (POW-M9-09): under all of them, tiers 3 to 8, by how deep it is. Everything in it
  // stands in a room, so its supply is its rooms' own.
  {
    id: 'undercroft',
    name: 'The Undercroft',
    tier: 5,
    status: 'planned',
    supply: {
      nodes: ['node.fishing_underlake'],
      spawners: [...UC_DUNGEON_SPAWNS.map((k) => `spawner.${k}`), ...UC_BOSS_SPAWNS],
      chests: [],
    },
  },
];

/** The region a node, spawner or chest kind belongs to, or undefined. */
export function regionOf(kind: string): RegionDef | undefined {
  return REGIONS.find(
    (r) =>
      r.supply.nodes.includes(kind) ||
      r.supply.spawners.includes(kind) ||
      r.supply.chests.includes(kind),
  );
}
