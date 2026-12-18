/**
 * How chat names places and dungeons in running text (POW-M5-05). Only places that are baked are
 * here (D25): a Traveler cannot mention a place that does not exist yet. Each name reads inside a
 * sentence ("at {place}", "head to {place}").
 */
export const PLACE_NAMES: Readonly<Record<string, string>> = {
  'hearthford.square': 'the square',
  'hearthford.market_street': 'market street',
  'hearthford.brin_shop': "Brin's shop",
  'hearthford.smithy': 'the smithy',
  'hearthford.carpentry': 'the carpentry',
  'hearthford.tailor': 'the tailor',
  'hearthford.apothecary': 'the apothecary',
  'hearthford.tinker_shed': 'the tinker shed',
  'hearthford.rune_house': 'the rune house',
  'hearthford.bell_tower': 'the bell tower',
  'hearthford.guard_yard': 'the guard yard',
  'hearthford.inn': 'the inn',
  'millbrook.mill': 'the mill',
  'millbrook.farm_one': 'the farm',
  'millbrook.fields': 'Millbrook fields',
  'reedmouth.jetty': 'the Reedmouth jetty',
  'reedmouth.hut': 'the Reedmouth hut',
  'stonecrop.quarry': 'the quarry',
  'stonecrop.foreman_tent': "the foreman's tent",
  'cairnmoor.well': 'the Cairnmoor well',
  'cairnmoor.shelter': 'the Cairnmoor shelter',
  'wayside.chapel': 'the wayside chapel',
  'wayside.river_camp': 'the river camp',
  'wayside.meadow_camp': 'the meadow camp',
  'wayside.woods_camp': 'the woods camp',
  // Whisperwood (POW-M8-03C3).
  'mossgate.root_square': 'Root Square',
  'mossgate.burl_row': 'Burl Row',
  'mossgate.smithy': 'the Mossgate smithy',
  'mossgate.inn': 'the Lantern Hollow',
  'mossgate.stalls': 'the Bough Market',
  'barkhollow.sawpit': 'the Barkhollow sawpit',
  'barkhollow.range': 'the Barkhollow range',
  'glimmerpool.jetty': 'the Glimmerpool jetty',
  'lodge.hall': "the Wardens' Lodge",
  'lodge.pens': "the Wardens' pens",
  'whisperwood.root_walk': 'the Root Walk',
  'whisperwood.eaves': 'the Eaves',
  // Saltreach (POW-M8-06 part C1).
  'portbrine.harbor_square': 'Harbor Square',
  'portbrine.bell_tower': 'the harbor bell tower',
  'portbrine.smithy': 'the Port Brine smithy',
  'portbrine.shipwright': "the shipwright's yard",
  'portbrine.sail_loft': 'the sail loft',
  'portbrine.apothecary': 'the Port Brine apothecary',
  'portbrine.tinker_shed': "the tinker's shed",
  'portbrine.rune_house': 'the rune house',
  'portbrine.inn': 'the Salted Anchor',
  'portbrine.ledger_house': 'the Ledger house',
  'portbrine.market_hall': 'the Market Hall',
  'portbrine.quay': 'the quay',
  'portbrine.guard_house': 'the guard house',
  'portbrine.rope_loft': 'the Rope Loft',
  'piers.long_pier': 'the long pier',
  'piers.quiet_hooks': 'the Quiet Hooks hall',
  'tideflats.shrine': 'the sea shrine',
  'gullrock.ledge': 'the Gullrock ledge',
  'gullrock.house_2': 'a Gullrock house',
  'lampwick.lighthouse': 'the Lampwick lighthouse',
  'lampwick.cottage': "the keeper's cottage",
  'brinefield.yard': 'the Brinefield well',
  'brinefield.farm_1': 'a Brinefield farm',
};

/** Dungeons a Traveler may look for a group in. */
export const DUNGEON_NAMES: Readonly<Record<string, string>> = {
  'dungeon.rootway': 'the Rootway',
  'dungeon.undermill': 'the Undermill',
  'dungeon.thornwall': 'Thornwall Pass',
};

/** Words for the in-game day phase inside a sentence. */
export const TIME_WORDS: Readonly<Record<string, string>> = {
  dawn: 'this morning',
  day: 'today',
  dusk: 'this evening',
  night: 'tonight',
};

/**
 * Names of things the game does not have yet (the other regions, their hubs). No template may
 * contain one (D25), whatever the slots fill. The validator checks the text for them.
 */
export const UNBAKED_NAMES: readonly string[] = [
  'Whisperwood',
  'Saltreach',
  'Ironvale',
  'Sunken Mire',
  'Frostspine',
  'Glass Desert',
  'The Crown',
  'Mossgate',
  'Port Brine',
  'Anvil Rest',
  'Stiltwater',
  'Highhearth',
  'Mirage',
  'Undercroft',
];
