/**
 * Names and descriptions of the off-hand support pieces (POW-M9-23). Plain, names under 20
 * characters, no lore, no em dashes. Spread into `ITEM_STRINGS`.
 */
const OFF_HAND: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  orb_spark: ['Spark Orb', 'Spark dust baked into clay. Hold it, and spells hit harder.'],
  orb_quartz: ['Quartz Orb', 'Cut quartz in an iron claw. Spells pass through it and grow.'],
  orb_pearl: ['Pearl Orb', 'One big pearl under sea glass. It is always a little damp.'],
  orb_garnet: ['Garnet Orb', 'Deep violet, held in deepiron. It warms before a spell does.'],
  orb_amber: ['Amber Orb', 'Something small is asleep in it. Spells leave it stronger.'],
  orb_moonstone: ['Moonstone Orb', 'Pale and cold. It lights your palm at night.'],
  orb_sunstone: ['Sunstone Orb', 'Set in glass resin. Do not leave it on dry grass.'],
  orb_sapphire: ['Sapphire Orb', 'A star turns inside it. No orb lends a spell more.'],
  tome_linen: ['Linen Tome', 'A mage reads while walking. Focus comes back faster.'],
  tome_silk: ['Silk Tome', 'Soft pages, neat hand. The first one is a ward.'],
  tome_sailcloth: ['Sailcloth Tome', 'It has been dropped in the sea and still opens.'],
  tome_heat: ['Heatproof Tome', 'Singed at the corners only. A calm book for a hot place.'],
  tome_waxed: ['Waxed Tome', 'Rain runs off it. So does worry.'],
  tome_snowfelt: ['Snowfelt Tome', 'Thick, quiet pages. Good company on a long climb.'],
  tome_sunweave: ['Sunweave Tome', 'The words are easiest to read at noon.'],
  tome_skycloth: ['Skycloth Tome', 'It weighs nothing. The ward in it is the best there is.'],
  sideblade_copper: [
    'Copper Sideblade',
    'For the other hand. It finds the gap the first blade made.',
  ],
  sideblade_iron: [
    'Iron Sideblade',
    'Wide guards, short edge. Lighter on your feet than a shield.',
  ],
  sideblade_cobalt: ['Cobalt Sideblade', 'Sailors carry one for rope. And for other things.'],
  sideblade_deepiron: ['Deepiron Sideblade', 'Short, dark and very sharp.'],
  sideblade_bog_iron: ['Bog Iron Sideblade', 'Red metal in an eelskin grip. It does not slip.'],
  sideblade_froststeel: ['Frost Sideblade', 'It cuts first and is felt later.'],
  sideblade_star_iron: ['Star Iron Sideblade', 'It fell from the sky and kept its edge.'],
  sideblade_skysteel: ['Skysteel Sideblade', 'So thin that the light bends round it.'],
  quiver_strap: ['Strap Quiver', 'Arrows sit straight and come out clean.'],
  quiver_leather: ['Leather Quiver', 'Stiff sides, soft bottom. Fewer arrows break in it.'],
  quiver_sharkskin: ['Sharkskin Quiver', 'Rough outside, dry inside, even in a storm.'],
  quiver_heavy: ['Heavy Quiver', 'Two hides thick. It has outlived several bows.'],
  quiver_eelskin: ['Eelskin Quiver', 'Slick and silent. The next arrow is already in your hand.'],
  quiver_rime: ['Rime Quiver', 'Frost keeps the points hard.'],
  quiver_viper: ['Viper Quiver', 'The scales lie the way the arrows fly.'],
  quiver_storm: ['Storm Quiver', 'Arrows leave it humming.'],
  bracer_copper: ['Copper Bracer', 'A plate for the forearm. Every blow has more behind it.'],
  bracer_iron: ['Iron Bracer', 'Three plates and two buckles. Swing harder, stand longer.'],
  bracer_cobalt: ['Cobalt Bracer', 'Blue plates on sharkskin. Good for hauling, too.'],
  bracer_deepiron: ['Deepiron Bracer', 'Heavy on the arm. Heavier on whatever it meets.'],
  bracer_bog_iron: ['Bog Iron Bracer', 'It creaks once, then never again.'],
  bracer_froststeel: ['Frost Bracer', 'Cold plates, warm lining.'],
  bracer_star_iron: ['Star Iron Bracer', 'It rings when you swing.'],
  bracer_skysteel: ['Skysteel Bracer', 'Bright, light, and nothing gets past it easily.'],
};

export const ITEM_OFF_HAND_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(OFF_HAND).flatMap(([id, [name, desc]]) => [
    [`item.${id}.name`, name],
    [`item.${id}.desc`, desc],
  ]),
);
