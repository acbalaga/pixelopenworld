/**
 * The capstones and what a Grandmaster is called (POW-M9-10 part C): the technique's name, one plain
 * sentence, and the title shown over the avatar (at most 16 characters).
 */
const ROWS: Readonly<Record<string, readonly [name: string, desc: string, title: string]>> = {
  blades_the_sentence: [
    'The Sentence',
    'A killing blow with a blade makes every blade technique ready again, and gives back some Stamina.',
    'The Clean Edge',
  ],
  heavy_arms_wall_coming_down: [
    'A Wall Coming Down',
    'When a heavy blow fells a foe, those close by are Dazed.',
    'The Leaning Wall',
  ],
  polearms_where_it_will_be: [
    'Where It Will Be',
    'A polearm hits 20 percent harder at the far end of its reach.',
    'The Long Point',
  ],
  archery_the_first_word: [
    'The First Word',
    'An arrow into a foe that nobody has hurt yet hits half as hard again.',
    'The Patient Bow',
  ],
  unarmed_knock: [
    'Knock',
    'Each blow of your hands in a row on one foe hits a little harder than the last.',
    'The Open Hand',
  ],
  shieldcraft_the_gate: [
    'The Gate',
    'A parry gives back Stamina and wards you against the next blow.',
    'The Kept Gate',
  ],
  evasion_somewhere_better: [
    'Somewhere Better to Be',
    'A perfect dodge brings every technique two seconds closer to ready.',
    'The Near Miss',
  ],
  ember_spill: [
    'Spill',
    'When a burning foe falls, the fire jumps to those near it.',
    'The Steady Flame',
  ],
  tide_all_the_way_down: [
    'All the Way Down',
    'A Wet foe takes 12 percent more from every blow of yours.',
    'The Weir Hand',
  ],
  gale_wind_agreed: [
    'What the Wind Agreed',
    'Every Gale technique carries you along for three seconds.',
    'The Good Ear',
  ],
  stone_from_family: [
    'From Family',
    'While you stand still, a blow does 15 percent less to you.',
    'The Standing One',
  ],
  mending_started_already: [
    'Started Already',
    'Every Mending technique also gives Stamina to you and to friends near you.',
    'The Good Chair',
  ],
  hexing_signed: [
    'Signed',
    'When a Hexed foe falls, the hex goes to the nearest one.',
    'The Signed Name',
  ],
  mining_light_stone: [
    'Lighter Than the Hole',
    'The sweet moment on a vein is easier to hit.',
    'The Quiet Pick',
  ],
  logging_first_light: ['First Light', 'Your axe hardly wears on trees.', 'The First Light'],
  foraging_where_to_step: ['Where Not to Step', 'Hidden things near you glint.', 'The Soft Step'],
  fishing_it_can_be_done: [
    'It Can Be Done',
    'Of two fish that would have bitten, the longer one does.',
    'The Long Line',
  ],
  farming_the_long_way_round: [
    'Round by the Path',
    'Your crops come in at a better quality, as if from better soil.',
    'The Good Soil',
  ],
  husbandry_kettle_on: [
    'Kettle On',
    'Your animals keep their good mood twice as long.',
    'The Good Name',
  ],
  smithing_no_doorstops: [
    'No Doorstops',
    'Nothing you smith by hand comes out below Fine.',
    'The Hot Hand',
  ],
  woodworking_it_hums: [
    'It Hums',
    'One arrow in four that you shoot is not used up.',
    'The True Grain',
  ],
  tailoring_where_the_seams_are: [
    'Where the Seams Are',
    'A dodge costs a tenth less Stamina.',
    'The Closed Eye',
  ],
  cooking_my_chair: ['My Chair', 'A meal keeps you Fed 25 percent longer.', 'The Good Table'],
  alchemy_something_else: [
    'Thinking of Something Else',
    'An elixir lasts half as long again.',
    'The Sure Hand',
  ],
  enchanting_steady_hands: [
    'Steady Hands',
    'Every technique that costs Focus costs a little less.',
    'The Late Lamp',
  ],
  tinkering_what_it_looks_like: [
    'What It Looks Like',
    'A bell or a rope that rests between uses is ready in little more than half the time.',
    'The Honest Glass',
  ],
  bartering_the_second_time: [
    'The Second Time',
    'Every counter asks 5 percent less of you.',
    'The Welcome Back',
  ],
  performance_the_good_bit: [
    'The Good Bit',
    'Your songs last 40 percent longer.',
    'The Whole Room',
  ],
  leadership_the_same_number: [
    'The Same Number',
    'Everybody in your party hits 12 percent harder.',
    'The Same Number',
  ],
  taming_what_they_were_like: [
    'What They Were Like',
    'Creatures of a kind that you have tamed never start a fight with you.',
    'The Listener',
  ],
  stealth_third_step: [
    'The Third Step',
    'Everything notices you from a fifth less far, hidden or not.',
    'The Quiet Door',
  ],
  survival_at_home: [
    'At Home',
    'You cannot be Chilled, and the sun tires you a quarter slower.',
    'The Open Sky',
  ],
  athletics_the_record: ['The Record', 'You walk and run 5 percent faster.', 'The Record'],
  cartography_one_left: [
    'One Left',
    'You uncover more of the map on every side as you go.',
    'The Full Sheet',
  ],
  deciphering_read_again: [
    'Read It Again',
    'Your Focus comes back 25 percent faster.',
    'The Second Read',
  ],
  delving_going_home: ['Going Home', 'A fall costs you no Health.', 'The Same Steps'],
};

export const TECHNIQUE_100_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ROWS).flatMap(([id, [name, desc]]) => [
    [`technique.${id}.name`, name],
    [`technique.${id}.desc`, desc],
  ]),
);

/** What a Grandmaster of a skill is called, by the capstone's technique id. */
export const GRANDMASTER_TITLES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ROWS).map(([id, [, , title]]) => [`technique.${id}`, title]),
);
