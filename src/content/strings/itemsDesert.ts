/** The Glass Desert's plants and catches in words (POW-M9-06): a name and a line each. */
const DESERT: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.dune_date': [
    'Dune Date',
    'Brown, wrinkled and very sweet. A drover can live on six a day.',
  ],
  'item.cactus_fig': [
    'Cactus Fig',
    'Rose red inside. Roll it in the sand first, or you will be picking spines out until market day.',
  ],
  'item.night_bloom': [
    'Night Bloom',
    'It opens after sunset, smells of rain, and is gone by breakfast.',
  ],
  'item.fish_pan_pupfish': [
    'Pan Pupfish',
    'As long as a thumbnail and as blue as paint. It lives in water that would pickle you.',
  ],
  'item.fish_salt_bream': [
    'Salt Bream',
    'It comes up with a white crust on its back, ready seasoned.',
  ],
  'item.fish_mirror_carp': [
    'Mirror Carp',
    'Eight scales, each as big as a coin. You can see your hat in them.',
  ],
  'item.fish_white_eel': [
    'White Eel',
    'No eyes, and no use for them under a mile of salt. It moves after dark all the same.',
  ],
  'item.fish_crystal_gar': [
    'Crystal Gar',
    'Hard as a bottle and nearly as clear. It bites when the light is changing.',
  ],
  'item.fish_well_barb': ['Well Barb', 'Every well has them. Nobody knows who put them there.'],
  'item.fish_oasis_tilapia': [
    'Oasis Tilapia',
    'Green gold and fat. It carries its young in its mouth, so look before you cook.',
  ],
  'item.fish_cistern_cat': [
    'Cistern Catfish',
    'All mouth and whiskers. It keeps the water clean and expects to be thanked.',
  ],
  'item.fish_sand_lungfish': [
    'Sand Lungfish',
    'It sleeps in a ball of dry mud for years, and wakes when the weather is at its worst.',
  ],
  'item.water_bowl': [
    'Bowl of Water',
    'A wide clay bowl, full to the brim. Set it down on the glass and see who comes to look at themselves.',
  ],
  'item.grandmother_carp': [
    'Grandmother Carp',
    'Gold gone white, and older than any wagon in the caravan. She goes where the city goes. Nobody has worked out how.',
  ],
  'item.rule_fall': [
    'Sign: Nothing Falls Here',
    'A brass plate on a chain. The house takes it at its word.',
  ],
  'item.rule_small': [
    'Sign: Only the Small',
    'A brass plate on a chain. Where it hangs, anybody large finds somewhere else to stand.',
  ],
  'item.rule_speak': [
    'Sign: Speak and Be Heard',
    'A brass plate on a chain. Somebody has polished the word Speak nearly off it.',
  ],
  'item.rule_quiet': [
    'Sign: Quiet, Please',
    'A brass plate on a chain. It does not swing, however you hold it.',
  ],
  'item.gd_plank': ['Farm Plank', 'Long enough for one gap. The farm has two.'],
};

export const ITEM_DESERT_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(DESERT).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
