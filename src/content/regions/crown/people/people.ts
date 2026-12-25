import type { DayPhase } from '../../../balance/time';
import { FOUL, type PersonDef, type ScheduleSlot } from '../../../people';

/**
 * The people of the Crown (POW-M9-08, regions/08-the-crown): six hermits, each on their own ground, with
 * a roof beside it for the night and for foul weather. Maud and Roswell may become partners (design/13's
 * rule), so no request, quest line or delivery names them.
 */
const AWAKE: readonly DayPhase[] = ['dawn', 'day', 'dusk'];

const hermit = (work: string, home: string): ScheduleSlot[] => [
  { phases: AWAKE, weather: FOUL, place: home },
  { phases: AWAKE, place: work },
  { phases: ['night'], place: home },
];

const list: PersonDef[] = [
  {
    npc: 'npc.maud',
    role: 'Takes down walls that might fall on somebody',
    home: 'leaning_wall.tent',
    work: 'leaning_wall.wall',
    schedule: hermit('leaning_wall.wall', 'leaning_wall.tent'),
    loved: ['item.maul_skysteel', 'item.lamp_eel_pie', 'item.star_sapphire'],
    liked: [
      'item.white_coal',
      'item.gold_wire',
      'item.skysteel_ingot',
      'item.sky_pear_tart',
      'item.rivets',
    ],
    disliked: ['item.silk_cloth', 'item.honey_cake'],
    partner: true,
  },
  {
    npc: 'npc.aldous',
    role: 'Guard of the western gate',
    home: 'west_gate.guardroom',
    work: 'west_gate.post',
    schedule: hermit('west_gate.post', 'west_gate.guardroom'),
    loved: ['item.cress_sandwiches', 'item.shield_skysteel', 'item.storm_leather'],
    liked: [
      'item.lantern_oil',
      'item.herb_tea',
      'item.whetstone',
      'item.trail_biscuit',
      'item.pear_cordial',
    ],
    disliked: ['item.spiced_cider', 'item.sludge'],
  },
  {
    npc: 'npc.hester',
    role: 'Lives on a drifting stone',
    home: 'hesters_stone.house',
    work: 'hesters_stone.garden',
    schedule: hermit('hesters_stone.garden', 'hesters_stone.house'),
    loved: ['item.sky_pear', 'item.fountain_bream_bake', 'item.skystone_ore'],
    liked: [
      'item.fish_moon_perch',
      'item.herb_tea',
      'item.cloudcress',
      'item.wool_cloth',
      'item.honey_cake',
    ],
    disliked: ['item.storm_broth', 'item.sludge'],
  },
  {
    npc: 'npc.ambrose',
    role: 'Woodward of the crownwood',
    home: 'woodwards_lodge.house',
    work: 'woodwards_lodge.stacks',
    schedule: hermit('woodwards_lodge.stacks', 'woodwards_lodge.house'),
    loved: ['item.axe_skysteel', 'item.crown_truffle', 'item.silver_sap'],
    liked: [
      'item.crownwood_plank',
      'item.lantern_oil',
      'item.crown_omelette',
      'item.rope',
      'item.seed_pod',
    ],
    disliked: ['item.salt_coal', 'item.flask_fire'],
  },
  {
    npc: 'npc.winifred',
    role: 'Led eleven people up here, and saw all eleven home',
    home: 'first_camp.tent',
    work: 'first_camp.fire',
    schedule: hermit('first_camp.fire', 'first_camp.tent'),
    loved: ['item.ice_rope', 'item.last_banquet', 'item.boots_feather'],
    liked: [
      'item.storm_broth',
      'item.linen_cloth',
      'item.lantern_oil',
      'item.rope',
      'item.trail_biscuit',
    ],
    disliked: ['item.sludge', 'item.rags'],
  },
  {
    npc: 'npc.roswell',
    role: 'Keeper of the Lightning House',
    home: 'lightning_house.tower',
    work: 'lightning_house.pens',
    schedule: hermit('lightning_house.pens', 'lightning_house.tower'),
    loved: ['item.fish_crate', 'item.koi_in_silver', 'item.essence_gale_pure'],
    liked: [
      'item.hay',
      'item.fish_gilt_minnow',
      'item.cloudcress',
      'item.brass_fittings',
      'item.sky_pear',
    ],
    disliked: ['item.raw_meat', 'item.flask_storm'],
    partner: true,
  },
];

export const PEOPLE: Readonly<Record<string, PersonDef>> = Object.fromEntries(
  list.map((p) => [p.npc, p]),
);
