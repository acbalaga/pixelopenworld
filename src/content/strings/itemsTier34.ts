/**
 * Names and descriptions of the tier 3 and 4 shared items (design/14, POW-M8-09 part A). Plain,
 * names under 20 characters, no lore, no em dashes. Keyed by item id without the `.name` and
 * `.desc` suffix, spread into `ITEM_STRINGS`.
 */
const T34: Readonly<Record<string, readonly [name: string, desc: string]>> = {
  // Materials, tier 3.
  'item.cobalt_ore': ['Cobalt Ore', 'Blue-grey ore from the sea cliffs. Smelt it with sea coal.'],
  'item.cobalt_ingot': ['Cobalt Ingot', 'Harder than iron and lighter. Takes a fine edge.'],
  'item.sea_coal': ['Sea Coal', 'Soft black coal washed out of the cliff seams. Burns hot.'],
  'item.black_pine_log': ['Black Pine Log', 'Dark, resinous wood from the heath. It bends before it breaks.'],
  'item.black_pine_plank': ['Black Pine Plank', 'Sawn black pine. Good for bows and hulls.'],
  'item.pine_resin': ['Pine Resin', 'Sticky sap from a felled pine. Tanners and boatwrights want it.'],
  'item.sharkskin': ['Sharkskin', 'Rough as a file one way, smooth the other.'],
  'item.sharkskin_leather': ['Sharkskin Leather', 'Salt-cured sharkskin. Tough, light and slow to wet.'],
  'item.hemp': ['Hemp', 'Long coarse fiber. It makes canvas and the hood of a sailor.'],
  'item.sea_glass': ['Sea Glass', 'Glass the tide has worn smooth. Jewelers and alchemists use it.'],
  'item.pearl': ['Pearl', 'A small pale pearl from an oyster bed.'],
  'item.essence_ember_deep': ['Deep Ember', 'Ember essence drawn down three times. Warm through the glass.'],
  'item.essence_tide_deep': ['Deep Tide', 'Tide essence drawn down three times. It sloshes on its own.'],
  'item.essence_gale_deep': ['Deep Gale', 'Gale essence drawn down three times. The stopper hums.'],
  'item.essence_stone_deep': ['Deep Stone', 'Stone essence drawn down three times. Heavy for its size.'],
  // Materials, tier 4.
  'item.deepiron_ore': ['Deepiron Ore', 'Dark ore from the lowest veins. Smelt it with ember coal.'],
  'item.deepiron_ingot': ['Deepiron Ingot', 'Dense and dark. The best metal a smith can work by hand.'],
  'item.ember_coal': ['Ember Coal', 'Coal from the hot vents. It glows long after the fire.'],
  'item.larch_log': ['Larch Log', 'Straight hill timber that sheds water.'],
  'item.larch_plank': ['Larch Plank', 'Sawn larch. Strong enough for a longbow.'],
  'item.bear_hide': ['Bear Hide', 'A thick hide with the fur still on.'],
  'item.heavy_leather': ['Heavy Leather', 'Bear hide tanned with resin. Stiff, and it turns a blade.'],
  'item.spring_wool': ['Spring Wool', 'Wool felted in the warm springs. Dense and springy.'],
  'item.heat_cloth': ['Heat Cloth', 'Felted wool soaked with ember. Cool to wear by a furnace.'],
  'item.garnet': ['Garnet', 'A deep red stone from the dark veins.'],
  'item.fire_opal': ['Fire Opal', 'An opal with a flame inside. Found near the vents.'],
  'item.rivets': ['Rivets', 'Small deepiron pins for joining plate.'],
  'item.brass_fittings': ['Brass Fittings', 'Hinges, rings and buckles cast in brass.'],
  'item.essence_ember_true': ['True Ember', 'Ember essence as strong as it gets. Handle with tongs.'],
  'item.essence_tide_true': ['True Tide', 'Tide essence as strong as it gets. Never quite still.'],
  'item.essence_gale_true': ['True Gale', 'Gale essence as strong as it gets. It wants out.'],
  'item.essence_stone_true': ['True Stone', 'Stone essence as strong as it gets. It will not roll.'],
};

export const ITEM_T34_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(T34).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
