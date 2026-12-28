import type { SingularDef } from './types';
import { FORM_SINGULARS } from './forms';
import {
  CANARY_FLAGS,
  COLD_FORGE_FLAGS,
  GREAT_FORGE_AREA,
  IV_CANARY_CAIRN,
  IV_HIDDEN_SWITCH,
  IV_JUNCTIONS,
  IV_LOST_TONGS,
  IV_MINERS_TAG,
  IV_SHIFT_BELL,
} from '../pois/ironvaleSingularSites';
import {
  AGARIC_GIFTS,
  WHITE_FAWN_FLAG,
  WW_AGARIC_POT,
  WW_FAIRY_RING,
  WW_FAWN_GLADE,
  WW_FAWN_TRACKS,
  WW_RIDDLE_STONE,
  WW_THIRTEENTH_LANTERN,
  WW_WOOD_CHUNKS,
} from '../pois/whisperwoodSingularSites';

import {
  SM_BELL,
  SM_HIDDEN_FLAGS,
  SM_LIGHT_JAR,
  SM_REED_SHRINE,
} from '../pois/sunkenMireSingularSites';

import {
  FS_GUEST_NOTE,
  FS_GUEST_TABLE,
  FS_HIDDEN_FLAGS,
  FS_LEDGE_BELL,
  FS_SNOW_HEAP,
  FS_SNOWMEN,
  FS_TENTH_BELL,
} from '../pois/frostspineSingularSites';

import {
  GD_BELL_POST,
  GD_CHAIR,
  GD_FULL_JAR,
  GD_HIDDEN_FLAGS,
  GD_MIRAGE_TRAVELER,
  GD_SECOND_CHAIR,
} from '../pois/glassDesertSingularSites';

import {
  CR_BALL_CHAIR,
  CR_DANCING_SHOES,
  CR_HIDDEN_FLAGS,
  CR_SILENT_BELL,
} from '../pois/crownSingularSites';

export type { SingularDef, SingularStep, SingularPred, SingularEffect } from './types';

/** Flags the Cold Oven sets, read by Tobin's dialogue (never by a UI string). */
export const COLD_OVEN_FLAGS = {
  bricks: 'singular.cold_oven.bricks',
  set: 'singular.cold_oven.set',
} as const;

/** The bottle's and the gull's fixtures (`content/pois/saltreachSingularSites`). */
const BOTTLE = 'fixture.sr_bottle';
const TIDE_BOARD = 'fixture.tide_board';
/** Lampwick's verse stone stands by the landing, and a night on the isle is a night within reach of it. */
const LAMPWICK = { fixture: 'fixture.sr_verse_lampwick', px: 160 } as const;

/**
 * Saltreach's three Singulars (regions/03-saltreach section 11). None is posted, hinted or
 * marked. Each starts from an odd action at an odd hour, and the tide or the day count decides
 * whether the action counts.
 */
const SALTREACH_SINGULARS: SingularDef[] = [
  {
    id: 'singular.message_in_glass',
    region: 'saltreach',
    estMinutes: 40,
    // A bottle on the dunes, opened at the week's lowest tide.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: BOTTLE,
      when: [{ tide: 'lowest' }],
    },
    steps: [
      // Six more bottles, each in a different place.
      { id: 'bottles', on: 'fixtureUsed', subject: BOTTLE, count: { n: 6, by: 'spot' } },
      // The writer's boat is at the Gannet landing at dawn.
      {
        id: 'boat',
        on: 'fixtureUsed',
        subject: 'fixture.sr_bottle_boat',
        when: [{ phase: ['dawn'] }],
      },
    ],
    reward: [
      { give: 'item.sea_pennant', qty: 1 },
      { give: 'item.cave_chart', qty: 1 },
    ],
  },
  {
    id: 'singular.gull_who_owes_you',
    region: 'saltreach',
    estMinutes: 30,
    // Bread left by the one-legged gull on the long pier, on three different days.
    trigger: {
      id: 'trigger',
      on: 'itemDropped',
      subject: 'item.bread',
      when: [{ near: { fixture: 'fixture.sr_pier_gull', px: 40 } }],
      count: { n: 3, by: 'day' },
    },
    steps: [
      // Seven days in a row.
      {
        id: 'days',
        on: 'itemDropped',
        subject: 'item.bread',
        when: [{ near: { fixture: 'fixture.sr_pier_gull', px: 40 } }],
        count: { n: 7, by: 'day', consecutive: true },
      },
      // It leads to a ledge on Gannet Rock.
      { id: 'ledge', on: 'fixtureUsed', subject: 'fixture.sr_gull_ledge' },
    ],
    reward: [{ give: 'item.gull_feather_charm', qty: 1 }],
  },
  {
    id: 'singular.every_tide_table',
    region: 'saltreach',
    estMinutes: 45,
    // On the tide board at Port Brine as the tide turns.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: TIDE_BOARD,
      when: [{ tide: 'turn' }],
    },
    steps: [
      // All four turns, one after another.
      {
        id: 'turns',
        on: 'fixtureUsed',
        subject: TIDE_BOARD,
        when: [{ tide: 'turn' }],
        count: { n: 4, by: 'turn', consecutive: true },
      },
      // A night on Lampwick.
      { id: 'sleep', on: 'slept', when: [{ near: LAMPWICK }] },
      // The stair, at the lowest tide.
      {
        id: 'stair',
        on: 'fixtureUsed',
        subject: 'fixture.sr_keeper_stair',
        when: [{ tide: 'lowest' }],
      },
    ],
    reward: [{ give: 'item.keepers_coat', qty: 1 }],
  },
];

/**
 * Ironvale's Singulars (POW-M8-08 part C2, regions/04-ironvale section 11). None is posted, hinted
 * or marked. The Cold Forge came last (POW-M8-10), once Number Nine, the Forge of Ash and the Old
 * Works Hall were built to hide its tongs.
 *
 * The table's Canary's Grave reward is "a Delving technique's second source", but Delving has no
 * techniques today, so the canary pin comes with a guarded lantern. Every Junction's table reward
 * (a cart look and a private siding) needs cart art and a line of track: for now the Singular sets
 * `singular.every_junction.siding` and gives a gilt cart plate, and the look and the siding read the
 * flag when they are drawn.
 */
const IRONVALE_SINGULARS: SingularDef[] = [
  {
    id: 'singular.canarys_grave',
    region: 'ironvale',
    estMinutes: 30,
    // A seed left at the small cairn behind the canteen, on three different days.
    trigger: {
      id: 'trigger',
      on: 'itemDropped',
      when: [{ itemTag: 'seed' }, { near: { fixture: IV_CANARY_CAIRN, px: 40 } }],
      count: { n: 3, by: 'day' },
      then: [{ setFlag: CANARY_FLAGS.story }],
    },
    steps: [
      // Nan tells the story once (her dialogue sets the flag).
      { id: 'story', on: 'flagSet', subject: CANARY_FLAGS.told },
      // A miner's tag in each of five shafts.
      {
        id: 'tags',
        on: 'fixtureUsed',
        subject: IV_MINERS_TAG,
        count: { n: 5, by: 'spot' },
        then: [{ give: 'item.miners_tag', qty: 5 }],
      },
      // The shift bell, rung at midnight.
      { id: 'bell', on: 'fixtureUsed', subject: IV_SHIFT_BELL, when: [{ phase: ['night'] }] },
    ],
    reward: [
      { give: 'item.canary_pin', qty: 1 },
      { give: 'item.lantern_guarded', qty: 1 },
    ],
  },
  {
    id: 'singular.every_junction',
    region: 'ironvale',
    estMinutes: 30,
    // Every junction's lever in the network, each thrown at least once.
    trigger: {
      id: 'trigger',
      on: 'railLever',
      count: { n: IV_JUNCTIONS.length, by: 'spot' },
    },
    steps: [
      // A lever in the switch tower that was not there before.
      { id: 'switch', on: 'fixtureUsed', subject: IV_HIDDEN_SWITCH },
    ],
    reward: [
      { setFlag: 'singular.every_junction.siding' },
      { give: 'item.gilt_cart_plate', qty: 1 },
    ],
  },
  {
    id: 'singular.cold_forge',
    region: 'ironvale',
    estMinutes: 40,
    // The great forge's anvil, struck at dawn while the forge is cold, on three different days.
    trigger: {
      id: 'trigger',
      on: 'stationUsed',
      subject: 'fixture.anvil',
      when: [{ area: GREAT_FORGE_AREA }, { phase: ['dawn'] }],
      count: { n: 3, by: 'day' },
      then: [{ setFlag: COLD_FORGE_FLAGS.story }],
    },
    steps: [
      // Three pairs of tongs, lost in Number Nine, the Forge of Ash and the old works.
      {
        id: 'tongs',
        on: 'fixtureUsed',
        subject: IV_LOST_TONGS,
        count: { n: 3, by: 'spot' },
        then: [{ give: 'item.lost_tongs', qty: 3 }],
      },
      // Brannoc sets them (his dialogue takes the tongs and sets this flag).
      { id: 'set', on: 'flagSet', subject: COLD_FORGE_FLAGS.set },
      // Strike the anvil at dawn.
      {
        id: 'strike',
        on: 'stationUsed',
        subject: 'fixture.anvil',
        when: [{ area: GREAT_FORGE_AREA }, { phase: ['dawn'] }],
      },
    ],
    reward: [{ give: 'item.cold_hammer', qty: 1 }, { learnRecipe: 'recipe.anvil_bell' }],
  },
];

/** Mother Agaric's fire: within reach of her pot is within reach of her. */
const AGARIC = { fixture: WW_AGARIC_POT, px: 48 } as const;

/**
 * Whisperwood's three Singulars (POW-M8-10, regions/02-whisperwood section 11). None is posted,
 * hinted or marked. Each starts from a quiet thing done in the wood, and the fog or the hour
 * decides whether it counts.
 */
const WHISPERWOOD_SINGULARS: SingularDef[] = [
  {
    id: 'singular.mushroom_ring',
    region: 'whisperwood',
    estMinutes: 30,
    // Stand in the fairy ring at night, in fog, on three nights.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: WW_FAIRY_RING,
      when: [{ phase: ['night'] }, { weather: ['fog'] }],
      count: { n: 3, by: 'day' },
    },
    steps: [
      // One of each thing the wood grows, left at Mother Agaric's fire. She takes each.
      {
        id: 'gifts',
        on: 'itemDropped',
        when: [{ itemIn: AGARIC_GIFTS }, { near: AGARIC }],
        count: { n: AGARIC_GIFTS.length, by: 'item' },
        takes: true,
      },
      // Her stew, from the pot.
      { id: 'stew', on: 'fixtureUsed', subject: WW_AGARIC_POT },
      // Sleep in the ring and wake with a riddle.
      { id: 'sleep', on: 'slept', when: [{ near: { fixture: WW_FAIRY_RING, px: 64 } }] },
      // Answer it at the Fog Ring, in the fog.
      { id: 'answer', on: 'fixtureUsed', subject: WW_RIDDLE_STONE, when: [{ weather: ['fog'] }] },
    ],
    reward: [
      { give: 'item.manual_hex', qty: 1 },
      { give: 'item.agaric_cap', qty: 1 },
    ],
  },
  {
    id: 'singular.twelve_lanterns',
    region: 'whisperwood',
    estMinutes: 30,
    // Your own lanterns, hung in twelve different chunks of the old and deep wood.
    trigger: {
      id: 'trigger',
      on: 'lanternHung',
      when: [{ chunks: WW_WOOD_CHUNKS }],
      count: { n: 12, by: 'spot' },
    },
    steps: [
      // All twelve still lit when the dawn comes.
      {
        id: 'night',
        on: 'dayBegan',
        subject: 'dawn',
        when: [{ lanternsIn: { chunks: WW_WOOD_CHUNKS, n: 12 } }],
      },
      // The moths gather at a thirteenth lantern no one hung. It shows itself only at night.
      {
        id: 'moths',
        on: 'fixtureUsed',
        subject: WW_THIRTEENTH_LANTERN,
        when: [{ phase: ['night'] }],
      },
    ],
    reward: [{ give: 'item.moth_lantern', qty: 1 }],
  },
  {
    id: 'singular.white_fawn',
    region: 'whisperwood',
    estMinutes: 30,
    // Feed a Moss Deer by hand on five days. Hurting a deer starts it over.
    resetOnHurt: 'creature.moss_deer',
    trigger: {
      id: 'trigger',
      on: 'animalFed',
      subject: 'creature.moss_deer',
      count: { n: 5, by: 'day' },
    },
    steps: [
      // A white fawn's tracks in the Eaves at dawn.
      { id: 'tracks', on: 'fixtureUsed', subject: WW_FAWN_TRACKS, when: [{ phase: ['dawn'] }] },
      // Follow it through the fog to the glade at the wood's edge.
      { id: 'glade', on: 'fixtureUsed', subject: WW_FAWN_GLADE, when: [{ weather: ['fog'] }] },
      // Stay until the day is up.
      { id: 'stay', on: 'fixtureUsed', subject: WW_FAWN_GLADE, when: [{ phase: ['day'] }] },
    ],
    reward: [
      { setFlag: WHITE_FAWN_FLAG },
      // The glade is the Cartography secret's too: whoever the fawn led there may open its chest.
      { setFlag: 'secret.ww_glade' },
      { xp: { skill: 'skill.taming', amount: 400 } },
    ],
  },
];

/**
 * Sunken Mire's hidden quests (POW-M9-03 part B, regions/05-sunken-mire section 11). None is posted,
 * hinted or marked. The shrine the ten lights lead to stays empty until M10.
 */
const SUNKEN_MIRE_SINGULARS: SingularDef[] = [
  {
    id: 'singular.bell_below',
    region: 'sunken_mire',
    estMinutes: 30,
    // The drowned bell, rung at dusk on two different days: the water answers.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: SM_BELL,
      when: [{ phase: ['dusk'] }],
      count: { n: 2, by: 'day' },
    },
    // And a third day.
    steps: [
      {
        id: 'third',
        on: 'fixtureUsed',
        subject: SM_BELL,
        when: [{ phase: ['dusk'] }],
        count: { n: 3, by: 'day' },
        inherit: true,
      },
    ],
    reward: [{ give: 'item.hand_bell', qty: 1 }],
  },
  {
    id: 'singular.same_step',
    region: 'sunken_mire',
    estMinutes: 30,
    // A Row Sentry's whole round, watched unseen, three times over.
    trigger: {
      id: 'trigger',
      on: 'roundWatched',
      subject: 'creature.row_sentry',
      count: { n: 3, by: 'none' },
    },
    // And twice more.
    steps: [
      {
        id: 'more',
        on: 'roundWatched',
        subject: 'creature.row_sentry',
        count: { n: 2, by: 'none' },
      },
    ],
    reward: [
      { give: 'item.grey_cloak', qty: 1 },
      { give: 'item.manual_ambush', qty: 1 },
    ],
  },
  {
    id: 'singular.ten_lights',
    region: 'sunken_mire',
    estMinutes: 30,
    // The ten jars at the Last Posts, opened one by one.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: SM_LIGHT_JAR,
      count: { n: 10, by: 'spot' },
      then: [{ setFlag: SM_HIDDEN_FLAGS.freed }],
    },
    steps: [
      // Where they went, after dark: a shrine in the reeds with nothing on it.
      {
        id: 'shrine',
        on: 'fixtureUsed',
        subject: SM_REED_SHRINE,
        when: [{ phase: ['dusk', 'night'] }],
      },
    ],
    reward: [{ give: 'item.candle_hat', qty: 1 }],
  },
];

/** Dishes that come hot from a pot or an oven: what a guest would be glad of. */
const HOT_MEALS = [
  'item.hearth_soup',
  'item.char_in_crust',
  'item.burbot_chowder',
  'item.glass_pike_roast',
  'item.monks_porridge',
  'item.long_night_supper',
  'item.herders_toast',
  'item.hearty_stew',
  'item.fen_stew',
] as const;
const GUEST = { fixture: FS_GUEST_TABLE, px: 48 } as const;
const [WALK1, WALK2, WALK3, GONE] = FS_HIDDEN_FLAGS.walks;

/**
 * Frostspine's hidden quests (POW-M9-05 part B, regions/06-frostspine section 11). None is posted,
 * hinted or marked. The table's reward for The Guest is "a second way to learn a Survival technique",
 * but Survival has no techniques, so the note comes with a scarf and Survival experience.
 */
const FROSTSPINE_SINGULARS: SingularDef[] = [
  {
    id: 'singular.tenth_bell',
    region: 'frostspine',
    estMinutes: 30,
    // The nine bells of the Ledgewalk, all rung in one day's climb.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: FS_LEDGE_BELL,
      count: { n: 9, by: 'spot', sameDay: true },
    },
    // The one that answers has no bell to be seen, and answers only after dark.
    steps: [
      {
        id: 'tenth',
        on: 'fixtureUsed',
        subject: FS_TENTH_BELL,
        when: [{ phase: ['dusk', 'night'] }],
      },
    ],
    reward: [{ give: 'item.tenth_bell', qty: 1 }],
  },
  {
    id: 'singular.snowman',
    region: 'frostspine',
    estMinutes: 30,
    // The same heap, built up on four different days while it snows.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: FS_SNOW_HEAP,
      when: [{ weather: ['snow', 'blizzard'] }],
      count: { n: 4, by: 'day' },
      then: [{ setFlag: WALK1 }],
    },
    // He is somewhere else each morning.
    steps: [
      {
        id: 'first',
        on: 'fixtureUsed',
        subject: FS_SNOWMEN[0],
        when: [{ phase: ['dawn', 'day'] }],
        then: [{ setFlag: WALK2 }],
      },
      {
        id: 'second',
        on: 'fixtureUsed',
        subject: FS_SNOWMEN[1],
        when: [{ phase: ['dawn', 'day'] }],
        then: [{ setFlag: WALK3 }],
      },
      {
        id: 'third',
        on: 'fixtureUsed',
        subject: FS_SNOWMEN[2],
        when: [{ phase: ['dawn', 'day'] }],
        then: [{ setFlag: GONE }],
      },
    ],
    reward: [{ give: 'item.carrot_hat', qty: 1 }],
  },
  {
    id: 'singular.the_guest',
    region: 'frostspine',
    estMinutes: 30,
    // A hot meal left on the table of the empty hut, five nights running. It is always gone.
    trigger: {
      id: 'trigger',
      on: 'itemDropped',
      when: [{ itemIn: HOT_MEALS }, { near: GUEST }, { phase: ['dusk', 'night'] }],
      count: { n: 5, by: 'day', consecutive: true },
      takes: true,
      then: [{ setFlag: FS_HIDDEN_FLAGS.note }],
    },
    steps: [{ id: 'note', on: 'fixtureUsed', subject: FS_GUEST_NOTE }],
    reward: [
      { give: 'item.guest_scarf', qty: 1 },
      { xp: { skill: 'skill.survival', amount: 400 } },
    ],
  },
];

/**
 * The Glass Desert's hidden quests (POW-M9-07 part B, regions/07-glass-desert). None is posted, hinted or
 * marked.
 */
const GLASS_DESERT_SINGULARS: SingularDef[] = [
  {
    id: 'singular.empty_chair',
    region: 'glass_desert',
    estMinutes: 30,
    // The chair in the dunes, sat in at dusk on three different days.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: GD_CHAIR,
      when: [{ phase: ['dusk'] }],
      count: { n: 3, by: 'day' },
      then: [{ setFlag: GD_HIDDEN_FLAGS.company }],
    },
    steps: [
      {
        id: 'company',
        on: 'fixtureUsed',
        subject: GD_SECOND_CHAIR,
        when: [{ phase: ['dusk'] }],
      },
    ],
    reward: [{ give: 'item.paper_parasol', qty: 1 }],
  },
  {
    id: 'singular.thirsty_mirage',
    region: 'glass_desert',
    estMinutes: 30,
    // A bowl of water set down for a wanderer who isn't there, on three different days.
    trigger: {
      id: 'trigger',
      on: 'itemDropped',
      subject: 'item.water_bowl',
      when: [
        { near: { fixture: GD_MIRAGE_TRAVELER, px: 160 } },
        { phase: ['day'] },
        { weather: ['clear', 'heat'] },
      ],
      count: { n: 3, by: 'day' },
      takes: true,
      then: [{ setFlag: GD_HIDDEN_FLAGS.jar }],
    },
    steps: [
      {
        id: 'jar',
        on: 'fixtureUsed',
        subject: GD_FULL_JAR,
        then: [{ setFlag: GD_HIDDEN_FLAGS.drunk }],
      },
    ],
    reward: [
      { give: 'item.mirage_bead', qty: 1 },
      { xp: { skill: 'skill.survival', amount: 500 } },
    ],
  },
  {
    id: 'singular.three_wells',
    region: 'glass_desert',
    estMinutes: 30,
    // A night slept out beside each of the three wells, in any order.
    trigger: {
      id: 'trigger',
      on: 'slept',
      when: [{ near: { fixture: 'fixture.gd_well', px: 240 } }],
      count: { n: 3, by: 'spot' },
      then: [{ setFlag: GD_HIDDEN_FLAGS.bell }],
    },
    steps: [
      {
        id: 'bell',
        on: 'fixtureUsed',
        subject: GD_BELL_POST,
        then: [{ setFlag: GD_HIDDEN_FLAGS.taken }],
      },
    ],
    reward: [{ give: 'item.camel_bell', qty: 1 }],
  },
];

/**
 * The Crown's hidden quests (POW-M9-08, regions/08-the-crown). None is posted, hinted or marked.
 */
const CROWN_SINGULARS: SingularDef[] = [
  {
    id: 'singular.last_dance',
    region: 'crown',
    estMinutes: 30,
    // The chair by the ballroom wall, waited in at dusk on three different days.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: CR_BALL_CHAIR,
      when: [{ phase: ['dusk'] }],
      count: { n: 3, by: 'day' },
      then: [{ setFlag: CR_HIDDEN_FLAGS.shoes }],
    },
    steps: [
      {
        id: 'shoes',
        on: 'fixtureUsed',
        subject: CR_DANCING_SHOES,
        then: [{ setFlag: CR_HIDDEN_FLAGS.worn }],
      },
    ],
    reward: [
      { give: 'item.dancing_shoes', qty: 1 },
      { xp: { skill: 'skill.performance', amount: 600 } },
    ],
  },
  {
    id: 'singular.small_weather',
    region: 'crown',
    estMinutes: 30,
    // A Cloudling fed by hand on three different days, and then once more in a storm.
    trigger: {
      id: 'trigger',
      on: 'animalFed',
      subject: 'creature.cloudling',
      count: { n: 3, by: 'day' },
    },
    steps: [
      {
        id: 'storm',
        on: 'animalFed',
        subject: 'creature.cloudling',
        when: [{ weather: ['storm'] }],
      },
    ],
    reward: [{ give: 'item.weather_jar', qty: 1 }],
  },
  {
    id: 'singular.four_bells',
    region: 'crown',
    estMinutes: 30,
    // The four silent bells of the lower streets, each pulled in one night, and any one at dawn.
    trigger: {
      id: 'trigger',
      on: 'fixtureUsed',
      subject: CR_SILENT_BELL,
      when: [{ phase: ['dusk', 'night'] }],
      count: { n: 4, by: 'spot', sameDay: true },
    },
    steps: [
      { id: 'dawn', on: 'fixtureUsed', subject: CR_SILENT_BELL, when: [{ phase: ['dawn'] }] },
    ],
    reward: [{ give: 'item.glass_bell', qty: 1 }],
  },
];

const SCARECROW = { fixture: 'fixture.scarecrow', px: 48 } as const;

/**
 * Dawnmeadow's three Singulars (regions/01-dawnmeadow section 11). None is posted, hinted or
 * marked. Each starts from an odd action and never expires: time predicates are phases, which
 * come round every in-game day.
 */
export const SINGULARS: Readonly<Record<string, SingularDef>> = Object.fromEntries(
  (
    [
      {
        id: 'singular.crows_due',
        region: 'dawnmeadow',
        estMinutes: 30,
        // A shiny thing left for the crow on the scarecrow at Millbrook, on three different days.
        trigger: {
          id: 'trigger',
          on: 'itemDropped',
          when: [{ itemTag: 'shiny' }, { near: SCARECROW }],
          count: { n: 3, by: 'day' },
        },
        steps: [
          // Seven different shiny things, one a day.
          {
            id: 'gifts',
            on: 'itemDropped',
            when: [{ itemTag: 'shiny' }, { near: SCARECROW }],
            count: { n: 7, by: 'item', oncePerDay: true },
          },
          // Follow it at dusk and dig where it lands. Digging needs Survival.
          {
            id: 'dig',
            on: 'fixtureUsed',
            subject: 'fixture.crow_mound',
            when: [{ phase: ['dusk'] }, { skill: { id: 'skill.survival', atLeast: 1 } }],
            then: [{ give: 'item.manual_hex', qty: 1 }],
          },
          // Read the book that was found.
          { id: 'read', on: 'manualRead', subject: 'item.manual_hex' },
        ],
        reward: [{ give: 'item.crow_feather_charm', qty: 1 }],
      },
      {
        id: 'singular.eight_beds',
        region: 'dawnmeadow',
        estMinutes: 30,
        // Bed down outdoors at three different wake points, a night each.
        trigger: {
          id: 'trigger',
          on: 'slept',
          when: [{ wake: true }, { phase: ['dusk', 'night'] }],
          count: { n: 3, by: 'place', oncePerDay: true },
        },
        steps: [
          // All eight, one per night. The first three count again: the trigger told nothing.
          {
            id: 'beds',
            on: 'slept',
            when: [{ wake: true }, { phase: ['dusk', 'night'] }],
            count: { n: 8, by: 'place', oncePerDay: true },
            inherit: true,
          },
        ],
        // A bundle is left beside you at the last.
        reward: [{ give: 'item.wayfarers_cloak', qty: 1 }],
      },
      {
        id: 'singular.cold_oven',
        region: 'dawnmeadow',
        estMinutes: 30,
        // The old cook pot in the empty house on the market street, at dawn, three times.
        trigger: {
          id: 'trigger',
          on: 'stationUsed',
          subject: 'camp_pot',
          when: [{ area: 'area.empty_house' }, { phase: ['dawn'] }],
          count: { n: 3, by: 'day' },
        },
        steps: [
          // Find the baker's firebricks. Three places hold one set (Rootway R9, the Deeps, the Undermill).
          {
            id: 'bricks',
            on: 'itemGained',
            subject: 'item.firebrick',
            then: [{ setFlag: COLD_OVEN_FLAGS.bricks }],
          },
          // Have Tobin set them (his dialogue sets this flag, Smithing 10).
          { id: 'set', on: 'flagSet', subject: COLD_OVEN_FLAGS.set },
          // Bake at dawn in the empty house.
          {
            id: 'bake',
            on: 'stationUsed',
            subject: 'camp_pot',
            when: [{ area: 'area.empty_house' }, { phase: ['dawn'] }],
          },
        ],
        reward: [{ give: 'item.bakers_peel', qty: 1 }, { learnRecipe: 'recipe.bakers_loaf' }],
      },
      ...SALTREACH_SINGULARS,
      ...IRONVALE_SINGULARS,
      ...WHISPERWOOD_SINGULARS,
      ...SUNKEN_MIRE_SINGULARS,
      ...FROSTSPINE_SINGULARS,
      ...GLASS_DESERT_SINGULARS,
      ...CROWN_SINGULARS,
      ...FORM_SINGULARS,
    ] satisfies SingularDef[]
  ).map((d) => [d.id, d]),
);
