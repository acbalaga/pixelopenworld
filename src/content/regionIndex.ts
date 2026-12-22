/**
 * The region index (POW-M8-00): what every region has, whether its pack is loaded or not. Per
 * region, the ids, display names and tiers of its creatures, bosses, places, POIs and named
 * people, and nothing else. It stays in the boot bundle, so the abstract crowd (Travelers in a region the player is
 * not in) and World chat about other regions can name things without the region's pack, and a
 * lookup of something whose pack is not loaded can say which region it is in.
 *
 * Kept by hand, and held to the packs by a test (`tests/unit/regionIndex.test.ts`). The order of
 * the creatures and of the places is saved (a Traveler's memory names a creature by its place in
 * the list; a Traveler's place is an index), so new ones are only ever appended.
 */

export type IndexKind = 'creature' | 'boss' | 'place' | 'poi' | 'npc' | 'region';

export interface IndexEntry {
  id: string;
  region: string;
  name: string;
  tier: number;
}

/** The regions with packs. A place's or a POI's tier is its region's. */
export const INDEX_REGIONS: readonly { id: string; name: string; tier: number }[] = [
  { id: 'dawnmeadow', name: 'Dawnmeadow', tier: 1 },
  { id: 'whisperwood', name: 'Whisperwood', tier: 2 },
  { id: 'saltreach', name: 'Saltreach', tier: 3 },
  { id: 'ironvale', name: 'Ironvale', tier: 4 },
  // The developer and test map (dev and test builds).
  { id: 'slice', name: 'The slice', tier: 1 },
];

/**
 * The regions a player can earn Renown in: every region with a pack but the developer map
 * (POW-M8-03C2). Requests, Trials, trade and dialogue name one of these.
 */
export const RENOWN_REGIONS: ReadonlySet<string> = new Set(
  INDEX_REGIONS.filter((r) => r.id !== 'slice').map((r) => r.id),
);

/** Every creature, in its saved order: append only. */
export const INDEX_CREATURES: readonly IndexEntry[] = [
  { id: 'creature.meadow_hare', region: 'dawnmeadow', name: 'Meadow Hare', tier: 1 },
  { id: 'creature.hedge_sparrow', region: 'dawnmeadow', name: 'Hedge Sparrow', tier: 1 },
  { id: 'creature.moor_wisp', region: 'dawnmeadow', name: 'Moor Wisp', tier: 1 },
  { id: 'creature.downs_ram', region: 'dawnmeadow', name: 'Downs Ram', tier: 1 },
  { id: 'creature.grain_rat', region: 'dawnmeadow', name: 'Grain Rat', tier: 1 },
  { id: 'creature.fox', region: 'dawnmeadow', name: 'Fox', tier: 1 },
  { id: 'creature.strawman', region: 'dawnmeadow', name: 'Strawman', tier: 1 },
  { id: 'creature.burrow_mole', region: 'dawnmeadow', name: 'Burrow Mole', tier: 1 },
  { id: 'creature.thistle_wasp', region: 'dawnmeadow', name: 'Thistle Wasp', tier: 1 },
  { id: 'creature.barrow_bones', region: 'dawnmeadow', name: 'Barrow Bones', tier: 1 },
  { id: 'creature.reed_crab', region: 'dawnmeadow', name: 'Reed Crab', tier: 1 },
  { id: 'creature.marsh_leech', region: 'dawnmeadow', name: 'Marsh Leech', tier: 1 },
  { id: 'creature.rubblet', region: 'dawnmeadow', name: 'Rubblet', tier: 1 },
  { id: 'creature.crag_hawk', region: 'dawnmeadow', name: 'Crag Hawk', tier: 1 },
  { id: 'creature.moorhound', region: 'dawnmeadow', name: 'Moorhound', tier: 1 },
  { id: 'creature.thornling_scout', region: 'dawnmeadow', name: 'Thornling Scout', tier: 2 },
  { id: 'creature.hollowhorn', region: 'dawnmeadow', name: 'Hollowhorn', tier: 1 },
  { id: 'creature.root_grub', region: 'dawnmeadow', name: 'Root Grub', tier: 1 },
  { id: 'creature.glowcap', region: 'dawnmeadow', name: 'Glowcap', tier: 1 },
  { id: 'creature.boarlet', region: 'dawnmeadow', name: 'Boarlet', tier: 1 },
  { id: 'creature.millrace_eel', region: 'dawnmeadow', name: 'Millrace Eel', tier: 1 },
  { id: 'creature.foremans_engine', region: 'dawnmeadow', name: "Foreman's Engine", tier: 1 },
  { id: 'creature.hedge_warden', region: 'dawnmeadow', name: 'Hedge Warden', tier: 1 },
  { id: 'creature.mossling', region: 'dawnmeadow', name: 'Mossling', tier: 1 },
  { id: 'creature.spitbloom', region: 'dawnmeadow', name: 'Spitbloom', tier: 1 },
  { id: 'creature.bramble_boar', region: 'dawnmeadow', name: 'Bramble Boar', tier: 1 },
  { id: 'creature.thornling', region: 'whisperwood', name: 'Thornling', tier: 2 },
  { id: 'creature.fogcap', region: 'whisperwood', name: 'Fogcap', tier: 2 },
  { id: 'creature.cinderback_boar', region: 'whisperwood', name: 'Cinderback Boar', tier: 2 },
  { id: 'creature.training_dummy', region: 'dawnmeadow', name: 'Training Dummy', tier: 1 },
  { id: 'creature.old_bramblehide', region: 'dawnmeadow', name: 'Old Bramblehide', tier: 1 },
  // Whisperwood's roster (POW-M8-03).
  { id: 'creature.moss_deer', region: 'whisperwood', name: 'Moss Deer', tier: 2 },
  { id: 'creature.nutcache_squirrel', region: 'whisperwood', name: 'Nutcache Squirrel', tier: 2 },
  { id: 'creature.willow_wisp', region: 'whisperwood', name: 'Willow Wisp', tier: 2 },
  { id: 'creature.lantern_moth', region: 'whisperwood', name: 'Lantern Moth', tier: 2 },
  { id: 'creature.barkback_beetle', region: 'whisperwood', name: 'Barkback Beetle', tier: 2 },
  { id: 'creature.hollow_owl', region: 'whisperwood', name: 'Hollow Owl', tier: 2 },
  { id: 'creature.root_weasel', region: 'whisperwood', name: 'Root Weasel', tier: 2 },
  { id: 'creature.mire_toad', region: 'whisperwood', name: 'Mire Toad', tier: 2 },
  { id: 'creature.pale_crayfish', region: 'whisperwood', name: 'Pale Crayfish', tier: 2 },
  { id: 'creature.stumpwalker', region: 'whisperwood', name: 'Stumpwalker', tier: 2 },
  { id: 'creature.sporeling', region: 'whisperwood', name: 'Sporeling', tier: 2 },
  { id: 'creature.fog_wolf', region: 'whisperwood', name: 'Fog Wolf', tier: 2 },
  { id: 'creature.briar_lynx', region: 'whisperwood', name: 'Briar Lynx', tier: 2 },
  { id: 'creature.gloom_spider', region: 'whisperwood', name: 'Gloom Spider', tier: 2 },
  { id: 'creature.sinkfly', region: 'whisperwood', name: 'Sinkfly', tier: 2 },
  { id: 'creature.mireling', region: 'whisperwood', name: 'Mireling', tier: 3 },
  { id: 'creature.driftgull', region: 'whisperwood', name: 'Driftgull', tier: 2 },
  { id: 'creature.rootling', region: 'whisperwood', name: 'Rootling', tier: 2 },
  { id: 'creature.hush_bat', region: 'whisperwood', name: 'Hush Bat', tier: 2 },
  { id: 'creature.greymaw', region: 'whisperwood', name: 'Greymaw', tier: 2 },
  // Whisperwood's dungeon bosses (POW-M8-03 part B).
  { id: 'creature.mothwife', region: 'whisperwood', name: 'the Mothwife', tier: 2 },
  { id: 'creature.sea_hags_crab', region: 'saltreach', name: "the Sea Hag's Crab", tier: 3 },
  { id: 'creature.drowned_captain', region: 'saltreach', name: 'the Drowned Captain', tier: 3 },
  { id: 'creature.razorbeak_queen', region: 'saltreach', name: 'the Razorbeak Queen', tier: 3 },
  { id: 'creature.old_coil', region: 'saltreach', name: 'Old Coil', tier: 3 },
  { id: 'creature.mother_gloom', region: 'whisperwood', name: 'Mother Gloom', tier: 2 },
  { id: 'creature.canopy_talon', region: 'whisperwood', name: 'the Canopy Talon', tier: 2 },
  { id: 'creature.veiled_stag', region: 'whisperwood', name: 'the Veiled Stag', tier: 2 },
  { id: 'creature.stag_image', region: 'whisperwood', name: 'Fog Image', tier: 2 },
  // The creatures of Saltreach's sea (POW-M8-05 part C).
  { id: 'creature.reef_eel', region: 'saltreach', name: 'Reef Eel', tier: 3 },
  { id: 'creature.jellyfloat', region: 'saltreach', name: 'Jellyfloat', tier: 3 },
  { id: 'creature.reef_shark', region: 'saltreach', name: 'Reef Shark', tier: 3 },
  { id: 'creature.coilback', region: 'saltreach', name: 'Coilback', tier: 3 },
  // Saltreach's land and shore roster (POW-M8-06 part A).
  { id: 'creature.sand_hopper', region: 'saltreach', name: 'Sand Hopper', tier: 3 },
  { id: 'creature.shore_otter', region: 'saltreach', name: 'Shore Otter', tier: 3 },
  { id: 'creature.shellback_tortoise', region: 'saltreach', name: 'Shellback Tortoise', tier: 3 },
  { id: 'creature.saltwisp', region: 'saltreach', name: 'Saltwisp', tier: 3 },
  { id: 'creature.dune_jackal', region: 'saltreach', name: 'Dune Jackal', tier: 3 },
  { id: 'creature.saltcrab', region: 'saltreach', name: 'Saltcrab', tier: 3 },
  { id: 'creature.brine_slug', region: 'saltreach', name: 'Brine Slug', tier: 3 },
  { id: 'creature.cliff_goat', region: 'saltreach', name: 'Cliff Goat', tier: 3 },
  { id: 'creature.gull_raider', region: 'saltreach', name: 'Gull Raider', tier: 3 },
  { id: 'creature.wreck_rat', region: 'saltreach', name: 'Wreck Rat', tier: 3 },
  { id: 'creature.kelp_lurker', region: 'saltreach', name: 'Kelp Lurker', tier: 3 },
  { id: 'creature.drowned_sailor', region: 'saltreach', name: 'Drowned Sailor', tier: 3 },
  { id: 'creature.storm_petrel', region: 'saltreach', name: 'Storm Petrel', tier: 3 },
  { id: 'creature.barnacle_brute', region: 'saltreach', name: 'Barnacle Brute', tier: 3 },
  { id: 'creature.razorbeak', region: 'saltreach', name: 'Razorbeak', tier: 3 },
  { id: 'creature.slagback', region: 'saltreach', name: 'Slagback', tier: 4 },
  { id: 'creature.coral_crawler', region: 'saltreach', name: 'Coral Crawler', tier: 3 },
  { id: 'creature.cave_shrieker', region: 'saltreach', name: 'Cave Shrieker', tier: 3 },
  { id: 'creature.kingclaw', region: 'saltreach', name: 'Kingclaw', tier: 3 },
  // Ironvale (POW-M8-08 part A).
  { id: 'creature.hill_pony', region: 'ironvale', name: 'Hill Pony', tier: 4 },
  { id: 'creature.fell_ibex', region: 'ironvale', name: 'Fell Ibex', tier: 4 },
  { id: 'creature.rock_beetle', region: 'ironvale', name: 'Rock Beetle', tier: 4 },
  { id: 'creature.fell_wolf', region: 'ironvale', name: 'Fell Wolf', tier: 4 },
  { id: 'creature.glowworm_grub', region: 'ironvale', name: 'Glowworm Grub', tier: 4 },
  { id: 'creature.ore_hound', region: 'ironvale', name: 'Ore Hound', tier: 4 },
  { id: 'creature.tunnel_rat', region: 'ironvale', name: 'Tunnel Rat', tier: 4 },
  { id: 'creature.soot_bat', region: 'ironvale', name: 'Soot Bat', tier: 4 },
  { id: 'creature.scree_snake', region: 'ironvale', name: 'Scree Snake', tier: 4 },
  { id: 'creature.gravel_golem', region: 'ironvale', name: 'Gravel Golem', tier: 4 },
  { id: 'creature.ashhawk', region: 'ironvale', name: 'Ashhawk', tier: 4 },
  { id: 'creature.furnace_toad', region: 'ironvale', name: 'Furnace Toad', tier: 4 },
  { id: 'creature.ember_sprite', region: 'ironvale', name: 'Ember Sprite', tier: 4 },
  { id: 'creature.sulfur_slime', region: 'ironvale', name: 'Sulfur Slime', tier: 4 },
  { id: 'creature.crag_bear', region: 'ironvale', name: 'Crag Bear', tier: 4 },
  { id: 'creature.stone_sentinel', region: 'ironvale', name: 'Stone Sentinel', tier: 4 },
  { id: 'creature.rimeback', region: 'ironvale', name: 'Rimeback', tier: 5 },
  { id: 'creature.tunnel_crawler', region: 'ironvale', name: 'Tunnel Crawler', tier: 4 },
  { id: 'creature.deep_shrieker', region: 'ironvale', name: 'Deep Shrieker', tier: 4 },
  { id: 'creature.cinderwing', region: 'ironvale', name: 'Cinderwing', tier: 4 },
];

/** Every boss. Its name and tier are its creature's. */
export const INDEX_BOSSES: readonly IndexEntry[] = [
  { id: 'boss.sample', region: 'slice', name: 'Old Bramblehide', tier: 1 },
  { id: 'boss.old_bramblehide', region: 'dawnmeadow', name: 'Old Bramblehide', tier: 1 },
  { id: 'boss.millrace_eel', region: 'dawnmeadow', name: 'Millrace Eel', tier: 1 },
  { id: 'boss.foremans_engine', region: 'dawnmeadow', name: "Foreman's Engine", tier: 1 },
  { id: 'boss.hedge_warden', region: 'dawnmeadow', name: 'Hedge Warden', tier: 1 },
  { id: 'boss.mothwife', region: 'whisperwood', name: 'the Mothwife', tier: 2 },
  { id: 'boss.sea_hags_crab', region: 'saltreach', name: "the Sea Hag's Crab", tier: 3 },
  { id: 'boss.drowned_captain', region: 'saltreach', name: 'the Drowned Captain', tier: 3 },
  { id: 'boss.razorbeak_queen', region: 'saltreach', name: 'the Razorbeak Queen', tier: 3 },
  { id: 'boss.old_coil', region: 'saltreach', name: 'Old Coil', tier: 3 },
  { id: 'boss.mother_gloom', region: 'whisperwood', name: 'Mother Gloom', tier: 2 },
  { id: 'boss.canopy_talon', region: 'whisperwood', name: 'the Canopy Talon', tier: 2 },
  { id: 'boss.veiled_stag', region: 'whisperwood', name: 'the Veiled Stag', tier: 2 },
];

/** Every place people and Travelers spend their hours at, in its saved order: append only. */
export const INDEX_PLACES: readonly IndexEntry[] = [
  { id: 'hearthford.square', region: 'dawnmeadow', name: 'the square', tier: 1 },
  { id: 'hearthford.market_street', region: 'dawnmeadow', name: 'market street', tier: 1 },
  { id: 'hearthford.brin_shop', region: 'dawnmeadow', name: "Brin's shop", tier: 1 },
  { id: 'hearthford.smithy', region: 'dawnmeadow', name: 'the smithy', tier: 1 },
  { id: 'hearthford.carpentry', region: 'dawnmeadow', name: 'the carpentry', tier: 1 },
  { id: 'hearthford.tailor', region: 'dawnmeadow', name: 'the tailor', tier: 1 },
  { id: 'hearthford.apothecary', region: 'dawnmeadow', name: 'the apothecary', tier: 1 },
  { id: 'hearthford.tinker_shed', region: 'dawnmeadow', name: 'the tinker shed', tier: 1 },
  { id: 'hearthford.rune_house', region: 'dawnmeadow', name: 'the rune house', tier: 1 },
  { id: 'hearthford.bell_tower', region: 'dawnmeadow', name: 'the bell tower', tier: 1 },
  { id: 'hearthford.guard_yard', region: 'dawnmeadow', name: 'the guard yard', tier: 1 },
  { id: 'hearthford.inn', region: 'dawnmeadow', name: 'the inn', tier: 1 },
  { id: 'millbrook.mill', region: 'dawnmeadow', name: 'the mill', tier: 1 },
  { id: 'millbrook.farm_one', region: 'dawnmeadow', name: 'the farm', tier: 1 },
  { id: 'millbrook.fields', region: 'dawnmeadow', name: 'Millbrook fields', tier: 1 },
  { id: 'reedmouth.jetty', region: 'dawnmeadow', name: 'the Reedmouth jetty', tier: 1 },
  { id: 'reedmouth.hut', region: 'dawnmeadow', name: 'the Reedmouth hut', tier: 1 },
  { id: 'stonecrop.quarry', region: 'dawnmeadow', name: 'the quarry', tier: 1 },
  { id: 'stonecrop.foreman_tent', region: 'dawnmeadow', name: "the foreman's tent", tier: 1 },
  { id: 'cairnmoor.well', region: 'dawnmeadow', name: 'the Cairnmoor well', tier: 1 },
  { id: 'cairnmoor.shelter', region: 'dawnmeadow', name: 'the Cairnmoor shelter', tier: 1 },
  { id: 'wayside.chapel', region: 'dawnmeadow', name: 'the wayside chapel', tier: 1 },
  { id: 'wayside.river_camp', region: 'dawnmeadow', name: 'the river camp', tier: 1 },
  { id: 'wayside.meadow_camp', region: 'dawnmeadow', name: 'the meadow camp', tier: 1 },
  { id: 'stonecrop.pit', region: 'dawnmeadow', name: 'pit', tier: 1 },
  { id: 'hearthford.hall_lantern', region: 'dawnmeadow', name: 'hall lantern', tier: 1 },
  { id: 'hearthford.hall_hearth', region: 'dawnmeadow', name: 'hall hearth', tier: 1 },
  { id: 'hearthford.inn_back_room', region: 'dawnmeadow', name: 'inn back room', tier: 1 },
  { id: 'hearthford.gate_n', region: 'dawnmeadow', name: 'gate n', tier: 1 },
  { id: 'wayside.woods_camp', region: 'dawnmeadow', name: 'the woods camp', tier: 1 },
  // Whisperwood's people's places (POW-M8-03C), appended so the saved order holds.
  { id: 'mossgate.root_square', region: 'whisperwood', name: 'Root Square', tier: 2 },
  { id: 'mossgate.burl_row', region: 'whisperwood', name: 'Burl Row', tier: 2 },
  { id: 'mossgate.smithy', region: 'whisperwood', name: 'the Mossgate smithy', tier: 2 },
  { id: 'mossgate.carpentry', region: 'whisperwood', name: 'carpentry', tier: 2 },
  { id: 'mossgate.tinker_shed', region: 'whisperwood', name: 'tinker shed', tier: 2 },
  { id: 'mossgate.tailor', region: 'whisperwood', name: 'tailor', tier: 2 },
  { id: 'mossgate.apothecary', region: 'whisperwood', name: 'apothecary', tier: 2 },
  { id: 'mossgate.rune_house', region: 'whisperwood', name: 'rune house', tier: 2 },
  { id: 'mossgate.inn', region: 'whisperwood', name: 'the Lantern Hollow', tier: 2 },
  { id: 'mossgate.osric_counter', region: 'whisperwood', name: 'osric counter', tier: 2 },
  { id: 'mossgate.stalls', region: 'whisperwood', name: 'the Bough Market', tier: 2 },
  { id: 'mossgate.home_1', region: 'whisperwood', name: 'home 1', tier: 2 },
  { id: 'mossgate.home_2', region: 'whisperwood', name: 'home 2', tier: 2 },
  { id: 'mossgate.home_3', region: 'whisperwood', name: 'home 3', tier: 2 },
  { id: 'mossgate.home_4', region: 'whisperwood', name: 'home 4', tier: 2 },
  { id: 'mossgate.home_5', region: 'whisperwood', name: 'home 5', tier: 2 },
  { id: 'mossgate.home_6', region: 'whisperwood', name: 'home 6', tier: 2 },
  { id: 'mossgate.home_7', region: 'whisperwood', name: 'home 7', tier: 2 },
  { id: 'mossgate.home_8', region: 'whisperwood', name: 'home 8', tier: 2 },
  { id: 'mossgate.crown', region: 'whisperwood', name: 'crown', tier: 2 },
  { id: 'mossgate.east_arch', region: 'whisperwood', name: 'east arch', tier: 2 },
  { id: 'barkhollow.sawpit', region: 'whisperwood', name: 'the Barkhollow sawpit', tier: 2 },
  { id: 'barkhollow.range', region: 'whisperwood', name: 'the Barkhollow range', tier: 2 },
  { id: 'barkhollow.bowyer_shed', region: 'whisperwood', name: 'bowyer shed', tier: 2 },
  { id: 'glimmerpool.jetty', region: 'whisperwood', name: 'the Glimmerpool jetty', tier: 2 },
  { id: 'glimmerpool.hut', region: 'whisperwood', name: 'hut', tier: 2 },
  { id: 'lodge.hall', region: 'whisperwood', name: "the Wardens' Lodge", tier: 2 },
  { id: 'lodge.pens', region: 'whisperwood', name: "the Wardens' pens", tier: 2 },
  { id: 'lodge.lookout', region: 'whisperwood', name: 'lookout', tier: 2 },
  { id: 'whisperwood.root_walk', region: 'whisperwood', name: 'the Root Walk', tier: 2 },
  { id: 'whisperwood.hermit_stump', region: 'whisperwood', name: 'hermit stump', tier: 2 },
  { id: 'whisperwood.eaves', region: 'whisperwood', name: 'the Eaves', tier: 2 },
  // Saltreach's people's places (POW-M8-06 part C1), appended so the saved order holds.
  { id: 'portbrine.harbor_square', region: 'saltreach', name: 'Harbor Square', tier: 3 },
  { id: 'portbrine.bell_tower', region: 'saltreach', name: 'the harbor bell tower', tier: 3 },
  { id: 'portbrine.smithy', region: 'saltreach', name: 'the Port Brine smithy', tier: 3 },
  { id: 'portbrine.shipwright', region: 'saltreach', name: "the shipwright's yard", tier: 3 },
  { id: 'portbrine.sail_loft', region: 'saltreach', name: 'the sail loft', tier: 3 },
  { id: 'portbrine.apothecary', region: 'saltreach', name: 'the Port Brine apothecary', tier: 3 },
  { id: 'portbrine.tinker_shed', region: 'saltreach', name: "the tinker's shed", tier: 3 },
  { id: 'portbrine.rune_house', region: 'saltreach', name: 'the rune house', tier: 3 },
  { id: 'portbrine.inn', region: 'saltreach', name: 'the Salted Anchor', tier: 3 },
  { id: 'portbrine.ledger_house', region: 'saltreach', name: 'the Ledger house', tier: 3 },
  { id: 'portbrine.market_hall', region: 'saltreach', name: 'the Market Hall', tier: 3 },
  { id: 'portbrine.quay', region: 'saltreach', name: 'the quay', tier: 3 },
  { id: 'portbrine.guard_house', region: 'saltreach', name: 'the guard house', tier: 3 },
  { id: 'portbrine.rope_loft', region: 'saltreach', name: 'the Rope Loft', tier: 3 },
  { id: 'portbrine.home_1', region: 'saltreach', name: 'home 1', tier: 3 },
  { id: 'portbrine.home_2', region: 'saltreach', name: 'home 2', tier: 3 },
  { id: 'portbrine.home_3', region: 'saltreach', name: 'home 3', tier: 3 },
  { id: 'portbrine.home_4', region: 'saltreach', name: 'home 4', tier: 3 },
  { id: 'portbrine.home_5', region: 'saltreach', name: 'home 5', tier: 3 },
  { id: 'portbrine.home_6', region: 'saltreach', name: 'home 6', tier: 3 },
  { id: 'portbrine.home_7', region: 'saltreach', name: 'home 7', tier: 3 },
  { id: 'portbrine.home_8', region: 'saltreach', name: 'home 8', tier: 3 },
  { id: 'portbrine.home_9', region: 'saltreach', name: 'home 9', tier: 3 },
  { id: 'portbrine.home_10', region: 'saltreach', name: 'home 10', tier: 3 },
  { id: 'portbrine.home_11', region: 'saltreach', name: 'home 11', tier: 3 },
  { id: 'portbrine.home_12', region: 'saltreach', name: 'home 12', tier: 3 },
  { id: 'piers.long_pier', region: 'saltreach', name: 'the long pier', tier: 3 },
  { id: 'piers.quiet_hooks', region: 'saltreach', name: 'the Quiet Hooks hall', tier: 3 },
  { id: 'tideflats.shrine', region: 'saltreach', name: 'the sea shrine', tier: 3 },
  { id: 'gullrock.ledge', region: 'saltreach', name: 'the Gullrock ledge', tier: 3 },
  { id: 'gullrock.house_2', region: 'saltreach', name: 'a Gullrock house', tier: 3 },
  { id: 'lampwick.lighthouse', region: 'saltreach', name: 'the Lampwick lighthouse', tier: 3 },
  { id: 'lampwick.cottage', region: 'saltreach', name: "the keeper's cottage", tier: 3 },
  { id: 'brinefield.yard', region: 'saltreach', name: 'the Brinefield well', tier: 3 },
  { id: 'brinefield.farm_1', region: 'saltreach', name: 'a Brinefield farm', tier: 3 },
  // Ironvale (POW-M8-08 part C1).
  { id: 'anvilrest.stamp_square', region: 'ironvale', name: 'Stamp Square', tier: 4 },
  { id: 'anvilrest.great_forge', region: 'ironvale', name: 'the great forge', tier: 4 },
  { id: 'anvilrest.apothecary', region: 'ironvale', name: 'the Forge Street apothecary', tier: 4 },
  { id: 'anvilrest.tailor', region: 'ironvale', name: 'the Forge Street tailor', tier: 4 },
  { id: 'anvilrest.carpentry', region: 'ironvale', name: 'the Forge Street carpentry', tier: 4 },
  {
    id: 'anvilrest.brass_union_works',
    region: 'ironvale',
    name: "the Brass Union's works",
    tier: 4,
  },
  { id: 'anvilrest.brass_union_hall', region: 'ironvale', name: "the Brass Union's hall", tier: 4 },
  { id: 'anvilrest.rune_house', region: 'ironvale', name: 'the rune house', tier: 4 },
  { id: 'anvilrest.inn', region: 'ironvale', name: 'the Broken Pick', tier: 4 },
  { id: 'anvilrest.marta_counter', region: 'ironvale', name: "Marta's counter", tier: 4 },
  { id: 'anvilrest.assay_office', region: 'ironvale', name: 'the assay office', tier: 4 },
  { id: 'anvilrest.mayors_house', region: 'ironvale', name: "the mayor's house", tier: 4 },
  { id: 'anvilrest.home_1', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_2', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_3', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_4', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_5', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_6', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_7', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_8', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_9', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'anvilrest.home_10', region: 'ironvale', name: 'a house in Anvil Rest', tier: 4 },
  { id: 'yards.switch_tower', region: 'ironvale', name: 'the switch tower', tier: 4 },
  { id: 'yards.cart_depot', region: 'ironvale', name: 'the cart depot', tier: 4 },
  { id: 'copperbottom.yard', region: 'ironvale', name: 'the Copperbottom yard', tier: 4 },
  { id: 'copperbottom.canteen', region: 'ironvale', name: 'the Copperbottom canteen', tier: 4 },
  { id: 'copperbottom.hut_1', region: 'ironvale', name: 'a hut in Copperbottom', tier: 4 },
  { id: 'copperbottom.hut_2', region: 'ironvale', name: 'a hut in Copperbottom', tier: 4 },
  { id: 'copperbottom.hut_3', region: 'ironvale', name: 'a hut in Copperbottom', tier: 4 },
  { id: 'copperbottom.hut_4', region: 'ironvale', name: 'a hut in Copperbottom', tier: 4 },
  { id: 'copperbottom.hut_5', region: 'ironvale', name: 'a hut in Copperbottom', tier: 4 },
  { id: 'cinderwell.smelters', region: 'ironvale', name: 'the Cinderwell smelters', tier: 4 },
  { id: 'cinderwell.bathhouse', region: 'ironvale', name: 'the bathhouse', tier: 4 },
  { id: 'cinderwell.bathhouse_2', region: 'ironvale', name: 'the upper bathhouse', tier: 4 },
  { id: 'oathhold.yard', region: 'ironvale', name: 'the Oathhold yard', tier: 4 },
  { id: 'oathhold.muster', region: 'ironvale', name: 'the muster ground', tier: 4 },
  { id: 'oathhold.hall', region: 'ironvale', name: "the Iron Oath's hall", tier: 4 },
  { id: 'oathhold.barracks', region: 'ironvale', name: 'the Oathhold barracks', tier: 4 },
  { id: 'oathhold.armory', region: 'ironvale', name: 'the Oathhold armory', tier: 4 },
  { id: 'quarry.cut', region: 'ironvale', name: 'the Quarry Cut', tier: 4 },
  { id: 'fells.pony_pens', region: 'ironvale', name: 'the pony pens', tier: 4 },
];

/** Every point of interest. */
export const INDEX_POIS: readonly IndexEntry[] = [
  { id: 'poi.river_shrine', region: 'dawnmeadow', name: 'River shrine', tier: 1 },
  { id: 'poi.wayside_chapel', region: 'dawnmeadow', name: 'Wayside chapel', tier: 1 },
  { id: 'poi.windmill_hill_cairn', region: 'dawnmeadow', name: 'Windmill Hill cairn', tier: 1 },
  { id: 'poi.quarry_altar', region: 'dawnmeadow', name: 'Quarry camp altar', tier: 1 },
  { id: 'poi.burnt_shed', region: 'dawnmeadow', name: 'Burnt-out shed', tier: 1 },
  { id: 'poi.mill_loft', region: 'dawnmeadow', name: 'Old Mill loft', tier: 1 },
  { id: 'poi.inn_songsheet', region: 'dawnmeadow', name: 'Inn cellar songsheet', tier: 1 },
  { id: 'poi.guardhouse_notes', region: 'dawnmeadow', name: 'Guardhouse notes', tier: 1 },
  { id: 'poi.roadside_idol', region: 'dawnmeadow', name: 'Roadside idol', tier: 1 },
  { id: 'poi.tree_shrine', region: 'dawnmeadow', name: 'Tree shrine', tier: 1 },
  { id: 'poi.windmill_hill', region: 'dawnmeadow', name: 'Windmill Hill', tier: 1 },
  { id: 'poi.sea_cliffs', region: 'dawnmeadow', name: 'The sea cliffs', tier: 1 },
  { id: 'poi.crane_top', region: 'dawnmeadow', name: 'Stonecrop crane top', tier: 1 },
  { id: 'poi.lark_spring', region: 'dawnmeadow', name: 'The Lark spring', tier: 1 },
  { id: 'poi.delta_lookout', region: 'dawnmeadow', name: 'Delta lookout', tier: 1 },
  { id: 'poi.cart_in_the_ditch', region: 'dawnmeadow', name: 'Cart in the ditch', tier: 1 },
  { id: 'poi.fallen_tower', region: 'dawnmeadow', name: 'Fallen tower', tier: 1 },
  { id: 'poi.beached_boat', region: 'dawnmeadow', name: 'Beached boat', tier: 1 },
  { id: 'poi.burnt_barn', region: 'dawnmeadow', name: 'Burnt barn', tier: 1 },
  { id: 'poi.painter_cliffs', region: 'dawnmeadow', name: "Painter's cliff", tier: 1 },
  { id: 'poi.beekeeper', region: 'dawnmeadow', name: "Beekeeper's garden", tier: 1 },
  { id: 'poi.travelers_camp', region: 'dawnmeadow', name: "Lost traveler's camp", tier: 1 },
  { id: 'poi.stone_circle', region: 'dawnmeadow', name: 'Stone circle', tier: 1 },
  { id: 'poi.lever_pond', region: 'dawnmeadow', name: 'Lever pond', tier: 1 },
  { id: 'poi.sundial', region: 'dawnmeadow', name: 'Sundial', tier: 1 },
  { id: 'poi.hedge_maze', region: 'dawnmeadow', name: 'Hedge maze', tier: 1 },
  { id: 'poi.bell_stone', region: 'dawnmeadow', name: 'Bell stone', tier: 1 },
  { id: 'poi.scarecrow_line', region: 'dawnmeadow', name: 'Scarecrow line', tier: 1 },
  { id: 'poi.old_fen_well', region: 'dawnmeadow', name: "Old Fen's well", tier: 1 },
  { id: 'poi.cairnmoor_ring', region: 'dawnmeadow', name: 'Cairnmoor ring', tier: 1 },
  { id: 'poi.moss_shrine', region: 'whisperwood', name: 'The Moss Shrine', tier: 2 },
  { id: 'poi.bole_root_shrine', region: 'whisperwood', name: 'Root shrine of the Bole', tier: 2 },
  { id: 'poi.wind_chime_glade', region: 'whisperwood', name: 'Wind chime glade', tier: 2 },
  { id: 'poi.stag_stone', region: 'whisperwood', name: 'The stag stone', tier: 2 },
  { id: 'poi.glimmer_spring', region: 'whisperwood', name: 'Glimmerpool spring', tier: 2 },
  { id: 'poi.fog_ring', region: 'whisperwood', name: 'The Fog Ring', tier: 2 },
  { id: 'poi.lookout_pine', region: 'whisperwood', name: 'The Lookout Pine', tier: 2 },
  { id: 'poi.fern_ledge', region: 'whisperwood', name: 'The Fern ledge', tier: 2 },
  { id: 'poi.hollow_oak_crown', region: 'whisperwood', name: "The Hollow Oak's crown", tier: 2 },
  { id: 'poi.glimmerpool_shine', region: 'whisperwood', name: 'Glimmerpool shine', tier: 2 },
  { id: 'poi.cove_cliffs', region: 'whisperwood', name: 'The cove cliffs', tier: 2 },
  { id: 'poi.causeway_roof', region: 'whisperwood', name: 'Gatehouse roof', tier: 2 },
  { id: 'poi.fallen_giant', region: 'whisperwood', name: 'Fallen giant', tier: 2 },
  { id: 'poi.hushbrook_bridge', region: 'whisperwood', name: 'Broken Hushbrook bridge', tier: 2 },
  { id: 'poi.beached_longboat', region: 'whisperwood', name: 'Beached longboat', tier: 2 },
  { id: 'poi.warden_camp', region: 'whisperwood', name: 'Abandoned Warden camp', tier: 2 },
  { id: 'poi.agaric_stump', region: 'whisperwood', name: "Mother Agaric's stump", tier: 2 },
  { id: 'poi.old_wood_beekeeper', region: 'whisperwood', name: 'Old wood beekeeper', tier: 2 },
  { id: 'poi.woodcarver', region: 'whisperwood', name: "Woodcarver's yard", tier: 2 },
  { id: 'poi.lost_camp', region: 'whisperwood', name: 'Camp in the deep wood', tier: 2 },
  { id: 'poi.echo_stones', region: 'whisperwood', name: 'Echo stones', tier: 2 },
  { id: 'poi.root_gate', region: 'whisperwood', name: 'Root gate', tier: 2 },
  { id: 'poi.moth_path', region: 'whisperwood', name: 'Moth-lit path', tier: 2 },
  { id: 'poi.deer_stones', region: 'whisperwood', name: 'Deer-stone circle', tier: 2 },
  { id: 'poi.log_bridge', region: 'whisperwood', name: 'Weighted log bridge', tier: 2 },
  { id: 'poi.mushroom_clock', region: 'whisperwood', name: 'Mushroom clock', tier: 2 },
  { id: 'poi.door_tree', region: 'whisperwood', name: 'Tree with a door', tier: 2 },
  { id: 'poi.bottle_garden', region: 'whisperwood', name: 'Bottle garden', tier: 2 },
  { id: 'poi.hundred_names', region: 'whisperwood', name: 'Stump of a hundred names', tier: 2 },
  { id: 'poi.following_fox', region: 'whisperwood', name: "Fox's clearing", tier: 2 },
  { id: 'poi.sea_shrine', region: 'saltreach', name: 'Sea shrine', tier: 3 },
  { id: 'poi.cliff_cairn', region: 'saltreach', name: 'Cliff cairn', tier: 3 },
  { id: 'poi.fishers_idol', region: 'saltreach', name: "Fishers' idol", tier: 3 },
  { id: 'poi.salt_shrine', region: 'saltreach', name: 'Salt shrine', tier: 3 },
  { id: 'poi.drowned_bell', region: 'saltreach', name: 'Drowned bell', tier: 3 },
  { id: 'poi.shell_circle', region: 'saltreach', name: 'Shell circle', tier: 3 },
  { id: 'poi.gullrock_lookout', region: 'saltreach', name: 'Gullrock lookout', tier: 3 },
  { id: 'poi.lighthouse_gallery', region: 'saltreach', name: 'Lighthouse gallery', tier: 3 },
  {
    id: 'poi.wyrmstair_landing',
    region: 'saltreach',
    name: "The Wyrmstair's first landing",
    tier: 3,
  },
  { id: 'poi.gannet_summit', region: 'saltreach', name: 'Gannet Rock summit', tier: 3 },
  { id: 'poi.dunes_sunset', region: 'saltreach', name: 'The dunes at sunset', tier: 3 },
  { id: 'poi.market_roof', region: 'saltreach', name: 'Market Hall roof', tier: 3 },
  { id: 'poi.whaler_ribs', region: 'saltreach', name: "Whaler's ribs", tier: 3 },
  { id: 'poi.capsized_ferry', region: 'saltreach', name: 'Capsized ferry', tier: 3 },
  { id: 'poi.salt_pan_anchor', region: 'saltreach', name: 'Anchor in the salt pans', tier: 3 },
  { id: 'poi.cliff_lifeboat', region: 'saltreach', name: 'Lifeboat on the cliff', tier: 3 },
  { id: 'poi.beachcomber', region: 'saltreach', name: "Beachcomber's shack", tier: 3 },
  { id: 'poi.retired_captain', region: 'saltreach', name: "The retired captain's house", tier: 3 },
  { id: 'poi.kelp_wife', region: 'saltreach', name: "Kelp-wife's yard", tier: 3 },
  { id: 'poi.sr_lost_camp', region: 'saltreach', name: "Lost traveler's camp", tier: 3 },
  { id: 'poi.stack_bells', region: 'saltreach', name: 'Bells on the stacks', tier: 3 },
  { id: 'poi.tide_door', region: 'saltreach', name: 'Tide-gated door', tier: 3 },
  { id: 'poi.pier_lanterns', region: 'saltreach', name: 'Pier lanterns', tier: 3 },
  { id: 'poi.weighted_crane', region: 'saltreach', name: 'Weighted crane', tier: 3 },
  { id: 'poi.shell_mosaic', region: 'saltreach', name: 'Shell mosaic', tier: 3 },
  { id: 'poi.wheel_lock', region: 'saltreach', name: "Ship's wheel", tier: 3 },
  { id: 'poi.drifting_rowboat', region: 'saltreach', name: 'Drifting rowboat', tier: 3 },
  { id: 'poi.gull_in_a_hat', region: 'saltreach', name: 'Gull in a hat', tier: 3 },
  { id: 'poi.doorless_room', region: 'saltreach', name: 'Room with no door', tier: 3 },
  { id: 'poi.market_sign', region: 'saltreach', name: 'Fish market sign', tier: 3 },
];

/**
 * Every named person (NPC), so a Traveler's handle never takes a person's name whichever packs are
 * loaded (POW-M8-00). Order is not saved.
 */
export const INDEX_NPCS: readonly IndexEntry[] = [
  { id: 'npc.shopkeeper', region: 'dawnmeadow', name: 'Brin', tier: 1 },
  { id: 'npc.smith', region: 'dawnmeadow', name: 'Tobin', tier: 1 },
  { id: 'npc.outfitter', region: 'dawnmeadow', name: 'Mara', tier: 1 },
  { id: 'npc.herbalist', region: 'dawnmeadow', name: 'Ilse', tier: 1 },
  { id: 'npc.cook', region: 'dawnmeadow', name: 'Hesper', tier: 1 },
  { id: 'npc.guard', region: 'dawnmeadow', name: 'Orla', tier: 1 },
  { id: 'npc.scholar', region: 'dawnmeadow', name: 'Wren', tier: 1 },
  { id: 'npc.pilgrim', region: 'dawnmeadow', name: 'Pilgrim', tier: 1 },
  { id: 'npc.carpenter', region: 'dawnmeadow', name: 'Pell', tier: 1 },
  { id: 'npc.tinker', region: 'dawnmeadow', name: 'Juniper', tier: 1 },
  { id: 'npc.miller', region: 'dawnmeadow', name: 'Aldo', tier: 1 },
  { id: 'npc.farmer', region: 'dawnmeadow', name: 'Tamsin', tier: 1 },
  { id: 'npc.fisher', region: 'dawnmeadow', name: 'Nessa', tier: 1 },
  { id: 'npc.foreman', region: 'dawnmeadow', name: 'Garrick', tier: 1 },
  { id: 'npc.hermit', region: 'dawnmeadow', name: 'Old Fen', tier: 1 },
  { id: 'npc.reeve', region: 'dawnmeadow', name: 'Edda', tier: 1 },
  { id: 'npc.thessaly', region: 'whisperwood', name: 'Thessaly', tier: 2 },
  { id: 'npc.sorrel', region: 'whisperwood', name: 'Sorrel', tier: 2 },
  { id: 'npc.ysolde', region: 'whisperwood', name: 'Ysolde', tier: 2 },
  { id: 'npc.hob', region: 'whisperwood', name: 'Hob', tier: 2 },
  { id: 'npc.corran', region: 'whisperwood', name: 'Corran', tier: 2 },
  { id: 'npc.pim', region: 'whisperwood', name: 'Pim', tier: 2 },
  { id: 'npc.wick', region: 'whisperwood', name: 'Wick', tier: 2 },
  { id: 'npc.greythorn', region: 'whisperwood', name: 'Greythorn', tier: 2 },
  { id: 'npc.nightjar', region: 'whisperwood', name: 'Nightjar', tier: 2 },
  { id: 'npc.ondine', region: 'whisperwood', name: 'Ondine', tier: 2 },
  { id: 'npc.liss', region: 'whisperwood', name: 'Liss', tier: 2 },
  { id: 'npc.kestrel', region: 'whisperwood', name: 'Kestrel', tier: 2 },
  { id: 'npc.tansy', region: 'whisperwood', name: 'Tansy', tier: 2 },
  { id: 'npc.osric', region: 'whisperwood', name: 'Osric', tier: 2 },
  { id: 'npc.edwy', region: 'whisperwood', name: 'Edwy', tier: 2 },
  { id: 'npc.wynn', region: 'whisperwood', name: 'Wynn', tier: 2 },
  { id: 'npc.fidget', region: 'whisperwood', name: 'Fidget', tier: 2 },
  { id: 'npc.hale', region: 'whisperwood', name: 'Hale', tier: 2 },
  { id: 'npc.agaric', region: 'whisperwood', name: 'Mother Agaric', tier: 2 },
  // Saltreach's people (POW-M8-06 part C1), appended.
  { id: 'npc.quill', region: 'saltreach', name: 'Quill', tier: 3 },
  { id: 'npc.gannet', region: 'saltreach', name: 'Gannet', tier: 3 },
  { id: 'npc.ottilie', region: 'saltreach', name: 'Ottilie', tier: 3 },
  { id: 'npc.ebb', region: 'saltreach', name: 'Sister Ebb', tier: 3 },
  { id: 'npc.dagny', region: 'saltreach', name: 'Dagny', tier: 3 },
  { id: 'npc.perrin', region: 'saltreach', name: 'Perrin', tier: 3 },
  { id: 'npc.vell', region: 'saltreach', name: 'Vell', tier: 3 },
  { id: 'npc.halvard', region: 'saltreach', name: 'Halvard', tier: 3 },
  { id: 'npc.brannagh', region: 'saltreach', name: 'Brannagh', tier: 3 },
  { id: 'npc.sprat', region: 'saltreach', name: 'Sprat', tier: 3 },
  { id: 'npc.maren', region: 'saltreach', name: 'Maren', tier: 3 },
  { id: 'npc.abel', region: 'saltreach', name: 'Abel', tier: 3 },
  { id: 'npc.ruth', region: 'saltreach', name: 'Ruth', tier: 3 },
  { id: 'npc.dunstan', region: 'saltreach', name: 'Dunstan', tier: 3 },
  { id: 'npc.orrin', region: 'saltreach', name: 'Orrin', tier: 3 },
  { id: 'npc.iona', region: 'saltreach', name: 'Iona', tier: 3 },
  { id: 'npc.tibbet', region: 'saltreach', name: 'Tibbet', tier: 3 },
  { id: 'npc.juno', region: 'saltreach', name: 'Juno', tier: 3 },
  // Ironvale (POW-M8-08 part C1), in the order of its dialogue LOOKS.
  { id: 'npc.greta', region: 'ironvale', name: 'Greta', tier: 4 },
  { id: 'npc.dirk', region: 'ironvale', name: 'Dirk', tier: 4 },
  { id: 'npc.brannoc', region: 'ironvale', name: 'Brannoc', tier: 4 },
  { id: 'npc.ada', region: 'ironvale', name: 'Ada', tier: 4 },
  { id: 'npc.gunnhild', region: 'ironvale', name: 'Gunnhild', tier: 4 },
  { id: 'npc.bjarte', region: 'ironvale', name: 'Bjarte', tier: 4 },
  { id: 'npc.teodor', region: 'ironvale', name: 'Teodor', tier: 4 },
  { id: 'npc.hask', region: 'ironvale', name: 'Hask', tier: 4 },
  { id: 'npc.cass', region: 'ironvale', name: 'Cass', tier: 4 },
  { id: 'npc.vintor', region: 'ironvale', name: 'Vintor', tier: 4 },
  { id: 'npc.nan', region: 'ironvale', name: 'Nan', tier: 4 },
  { id: 'npc.bryn', region: 'ironvale', name: 'Bryn', tier: 4 },
  { id: 'npc.hogg', region: 'ironvale', name: 'Hogg', tier: 4 },
  { id: 'npc.marta', region: 'ironvale', name: 'Marta', tier: 4 },
  { id: 'npc.jory', region: 'ironvale', name: 'Jory', tier: 4 },
  { id: 'npc.sulla', region: 'ironvale', name: 'Sulla', tier: 4 },
  { id: 'npc.fen', region: 'ironvale', name: 'Fen', tier: 4 },
  { id: 'npc.lark', region: 'ironvale', name: 'Lark', tier: 4 },
  { id: 'npc.sabine', region: 'ironvale', name: 'Sabine', tier: 4 },
];

/**
 * The crowd's home (POW-M8-00): the abstract crowd reads this region's places, drops and pit, and
 * every claim, house and Patrol zone is here, so its pack is always loaded, wherever the player is.
 */
export const CROWD_HOME = 'dawnmeadow';

/**
 * Packs a region reads besides its own (POW-M8-08 part A): a creature that visits from another
 * region is defined once, in its home region's pack. Ironvale's mine heads hold the Slagback,
 * Saltreach's creature.
 */
export const PACK_USES: Readonly<Record<string, readonly string[]>> = {
  ironvale: ['saltreach'],
};

/** Every pack a game in `region` needs: the crowd's home, the region and what it uses. */
export function packsFor(region: string): string[] {
  return [...new Set([CROWD_HOME, region, ...(PACK_USES[region] ?? [])])];
}

const LISTS: Readonly<Record<Exclude<IndexKind, 'region'>, readonly IndexEntry[]>> = {
  creature: INDEX_CREATURES,
  boss: INDEX_BOSSES,
  place: INDEX_PLACES,
  poi: INDEX_POIS,
  npc: INDEX_NPCS,
};

const BY_ID: Readonly<Record<IndexKind, ReadonlyMap<string, IndexEntry>>> = {
  creature: new Map(INDEX_CREATURES.map((e) => [e.id, e])),
  boss: new Map(INDEX_BOSSES.map((e) => [e.id, e])),
  place: new Map(INDEX_PLACES.map((e) => [e.id, e])),
  poi: new Map(INDEX_POIS.map((e) => [e.id, e])),
  npc: new Map(INDEX_NPCS.map((e) => [e.id, e])),
  region: new Map(INDEX_REGIONS.map((r) => [r.id, { ...r, region: r.id }])),
};

/** The index entry of an id, or undefined for one no region has. */
export const indexed = (kind: IndexKind, id: string): IndexEntry | undefined => BY_ID[kind].get(id);

/** The region an id belongs to, or undefined for one no region has. */
export const indexedRegion = (kind: IndexKind, id: string): string | undefined =>
  BY_ID[kind].get(id)?.region;

/** A region's entries of one kind, in index order. */
export const indexOf = (
  region: string,
  kind: Exclude<IndexKind, 'region'>,
): readonly IndexEntry[] => LISTS[kind].filter((e) => e.region === region);

/** Creature ids in their saved order. */
export const CREATURE_IDS: readonly string[] = INDEX_CREATURES.map((c) => c.id);

/** Place ids in their saved order: a Traveler's place is an index into this list. */
export const PLACE_IDS: readonly string[] = INDEX_PLACES.map((p) => p.id);

/** A creature's display name from the index, or undefined for an id no region has. */
export const creatureName = (id: string): string | undefined => BY_ID.creature.get(id)?.name;
