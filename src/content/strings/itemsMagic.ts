/**
 * Names and descriptions of wands, staves and spell rods (POW-M9-18). Plain, names under 20
 * characters, no lore, no em dashes. Spread into `ITEM_STRINGS`.
 */
const MAGIC_GEAR: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  'item.wand_oak': ['Oak Wand', 'A short oak wand. Spells cast with it cost less Focus.'],
  'item.staff_oak': ['Oak Staff', 'A tall oak staff. Spells cast with it hit harder.'],
  'item.spell_rod_copper': [
    'Copper Spell Rod',
    'A copper rod that crackles. Striking with it gives Focus back.',
  ],
  'item.wand_ash': ['Ash Wand', 'Pale ash with a quartz tip. Light on Focus.'],
  'item.staff_ash': ['Ash Staff', 'Ash with a warm ember in its head. Spells land hard.'],
  'item.spell_rod_iron': [
    'Iron Spell Rod',
    'A heavy rod set with quartz. Each blow gives Focus back.',
  ],
  'item.wand_black_pine': ['Black Pine Wand', 'Dark wood, one pearl. It asks for little Focus.'],
  'item.staff_black_pine': [
    'Black Pine Staff',
    'It drips a little, even indoors. Spells land hard.',
  ],
  'item.spell_rod_cobalt': [
    'Cobalt Spell Rod',
    'Blue metal and sea glass. Strike with it and breathe in.',
  ],
  'item.wand_larch': ['Larch Wand', 'Orange wood with a garnet. Spells come cheap from it.'],
  'item.staff_larch': ['Larch Staff', 'A fire opal sits in the top. It is never quite cool.'],
  'item.spell_rod_deepiron': [
    'Deepiron Spell Rod',
    'Heavy enough to swing, bright enough to cast by.',
  ],
  'item.wand_bog_oak': ['Bog Oak Wand', 'Black wood, amber tip. It wastes nothing.'],
  'item.staff_bog_oak': ['Bog Oak Staff', 'Old, black and heavy. So are the spells.'],
  'item.spell_rod_bog_iron': [
    'Bog Iron Spell Rod',
    'The amber hums when it hits. Focus comes back.',
  ],
  'item.wand_cloud_pine': ['Cloud Pine Wand', 'Almost weightless. So is the cost of a spell.'],
  'item.staff_cloud_pine': ['Cloud Pine Staff', 'White wood under a moonstone. Hits like weather.'],
  'item.spell_rod_froststeel': ['Frost Spell Rod', 'Cold sparks run down it when it strikes.'],
  'item.wand_ironpalm': ['Ironpalm Wand', 'Hard as iron, light on Focus. The tip glows like noon.'],
  'item.staff_ironpalm': [
    'Ironpalm Staff',
    'Yellow-green wood, deep blue stone. Spells land hard.',
  ],
  'item.spell_rod_star_iron': ['Star Iron Spell Rod', 'Each blow rings, and gives Focus back.'],
  'item.wand_crownwood': ['Crownwood Wand', 'White wood, one diamond. A spell costs it little.'],
  'item.staff_crownwood': [
    'Crownwood Staff',
    'A star sapphire in white wood. Nothing casts harder.',
  ],
  'item.spell_rod_skysteel': [
    'Skysteel Spell Rod',
    'Pale steel, white spark. Each blow gives Focus back.',
  ],
};

export const ITEM_MAGIC_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(MAGIC_GEAR).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
