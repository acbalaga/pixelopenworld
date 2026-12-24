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
  'item.black_pine_log': [
    'Black Pine Log',
    'Dark, resinous wood from the heath. It bends before it breaks.',
  ],
  'item.black_pine_plank': ['Black Pine Plank', 'Sawn black pine. Good for bows and hulls.'],
  'item.pine_resin': [
    'Pine Resin',
    'Sticky sap from a felled pine. Tanners and boatwrights want it.',
  ],
  'item.sharkskin': ['Sharkskin', 'Rough as a file one way, smooth the other.'],
  'item.sharkskin_leather': [
    'Sharkskin Leather',
    'Salt-cured sharkskin. Tough, light and slow to wet.',
  ],
  'item.hemp': ['Hemp', 'Long coarse fiber. It makes canvas and the hood of a sailor.'],
  'item.sea_glass': [
    'Sea Glass',
    'Glass the tide has worn smooth. Jewelers and alchemists use it.',
  ],
  'item.pearl': ['Pearl', 'A small pale pearl from an oyster bed.'],
  'item.essence_ember_deep': [
    'Deep Ember',
    'Ember essence drawn down three times. Warm through the glass.',
  ],
  'item.essence_tide_deep': [
    'Deep Tide',
    'Tide essence drawn down three times. It sloshes on its own.',
  ],
  'item.essence_gale_deep': ['Deep Gale', 'Gale essence drawn down three times. The stopper hums.'],
  'item.essence_stone_deep': [
    'Deep Stone',
    'Stone essence drawn down three times. Heavy for its size.',
  ],
  // Materials, tier 4.
  'item.deepiron_ore': [
    'Deepiron Ore',
    'Dark ore from the lowest veins. Smelt it with ember coal.',
  ],
  'item.deepiron_ingot': [
    'Deepiron Ingot',
    'Dense and dark. The best metal a smith can work by hand.',
  ],
  'item.ember_coal': ['Ember Coal', 'Coal from the hot vents. It glows long after the fire.'],
  'item.larch_log': ['Larch Log', 'Straight hill timber that sheds water.'],
  'item.larch_plank': ['Larch Plank', 'Sawn larch. Strong enough for a longbow.'],
  'item.bear_hide': ['Bear Hide', 'A thick hide with the fur still on.'],
  'item.heavy_leather': [
    'Heavy Leather',
    'Bear hide tanned with resin. Stiff, and it turns a blade.',
  ],
  'item.spring_wool': ['Spring Wool', 'Wool felted in the warm springs. Dense and springy.'],
  'item.heat_cloth': ['Heat Cloth', 'Felted wool soaked with ember essence.'],
  'item.garnet': ['Garnet', 'A deep red stone from the dark veins.'],
  'item.fire_opal': ['Fire Opal', 'An opal with a flame inside. Found near the vents.'],
  'item.rivets': ['Rivets', 'Small deepiron pins for joining plate.'],
  'item.brass_fittings': ['Brass Fittings', 'Hinges, rings and buckles cast in brass.'],
  'item.essence_ember_true': [
    'True Ember',
    'Ember essence as strong as it gets. Handle with tongs.',
  ],
  'item.essence_tide_true': ['True Tide', 'Tide essence as strong as it gets. Never quite still.'],
  'item.essence_gale_true': ['True Gale', 'Gale essence as strong as it gets. It wants out.'],
  'item.essence_stone_true': [
    'True Stone',
    'Stone essence as strong as it gets. It will not roll.',
  ],
  // Gear, tier 3 (design/14 section 3).
  'item.sword_cobalt': ['Cobalt Sword', 'A cobalt blade on a black pine grip. Light and keen.'],
  'item.cutlass': ['Cutlass', 'A short curved blade with a sharkskin grip. Quick to swing.'],
  'item.maul_cobalt': [
    'Cobalt Maul',
    'A cobalt head on a black pine haft. It staggers what it hits.',
  ],
  'item.maul_anchor': [
    'Anchor Hammer',
    'A small anchor on a rope-bound haft. Very slow, very hard.',
  ],
  'item.spear_cobalt': ['Cobalt Spear', 'A cobalt point on a long black pine shaft.'],
  'item.harpoon': ['Harpoon', 'A barbed cobalt head on a rope-wrapped shaft.'],
  'item.bow_black_pine': ['Black Pine Bow', 'A long bow of black pine, strung with hemp.'],
  'item.bow_recurve': ['Recurve Bow', 'Tips bent back and bound in sharkskin. It draws harder.'],
  'item.wraps_sharkskin': [
    'Sharkskin Wraps',
    'Sharkskin over the knuckles. Every hit gives breath back.',
  ],
  'item.knuckle_bands': [
    'Knuckle Bands',
    'Cobalt bands sewn into sharkskin. Every hit gives breath back.',
  ],
  'item.buckler_cobalt': ['Cobalt Buckler', 'A small cobalt shield on a pine backing.'],
  'item.shield_kite': ['Kite Shield', 'A tall pointed shield of black pine and cobalt.'],
  'item.hood_sailcloth': ['Sailcloth Hood', 'A close hood of waxed canvas.'],
  'item.robe_sailcloth': ['Sailcloth Robe', 'A long canvas robe, stitched with hemp.'],
  'item.skirt_sailcloth': ['Sailcloth Skirt', 'A canvas skirt, hemmed with hemp.'],
  'item.cap_sharkskin': ['Sharkskin Cap', 'A close cap of salt-cured sharkskin.'],
  'item.jerkin_sharkskin': ['Sharkskin Jerkin', 'A jerkin of sharkskin leather. Light and tough.'],
  'item.chaps_sharkskin': ['Sharkskin Chaps', 'Leg guards of sharkskin leather.'],
  'item.helm_cobalt': ['Cobalt Helm', 'A cobalt helm lined with sharkskin.'],
  'item.cuirass_cobalt': ['Cobalt Cuirass', 'Cobalt plate over the chest and back.'],
  'item.greaves_cobalt': ['Cobalt Greaves', 'Cobalt plates strapped over the legs.'],
  'item.ring_pearl': ['Pearl Ring', 'A pearl set in a cobalt band.'],
  'item.charm_sea_glass': ['Sea Glass Charm', 'Two pieces of sea glass on a cord.'],
  'item.belt_rope': ['Rope Belt', 'A sailor belt of braided rope and sharkskin.'],
  'item.pick_cobalt': [
    'Cobalt Pick',
    'Bites cliff rock easily. Works cobalt veins and coal seams.',
  ],
  'item.axe_cobalt': ['Cobalt Axe', 'A cobalt head that fells black pine.'],
  'item.sickle_cobalt': ['Cobalt Sickle', 'A curved cobalt blade for hemp and herbs.'],
  'item.rod_black_pine': ['Black Pine Rod', 'A stiff rod with a rope line, good at sea.'],
  'item.hammer_cobalt': ['Cobalt Hammer', 'A smith and builder hammer with a cobalt head.'],
  'item.lantern_guarded': [
    'Guarded Lantern',
    'A lantern behind sea glass. Held in the off hand, it lights dark rooms.',
  ],
  // Gear, tier 4.
  'item.sword_deepiron': ['Deepiron Sword', 'A dark deepiron blade on a larch grip.'],
  'item.oathblade': ['Oathblade', 'A long deepiron blade with a garnet in the pommel.'],
  'item.maul_deepiron': [
    'Deepiron Maul',
    'A deepiron head on a larch haft. It staggers what it hits.',
  ],
  'item.maul_forge': ['Forge Hammer', 'A forge hammer with brass bands. Very slow, very hard.'],
  'item.spear_deepiron': ['Deepiron Spear', 'A deepiron point on a larch shaft.'],
  'item.halberd': ['Halberd', 'An axe blade and a spike on a long larch pole.'],
  'item.bow_larch': ['Larch Longbow', 'A tall larch bow strung with spring wool.'],
  'item.bow_horn': ['Horn Bow', 'Layered larch and leather. Short and strong.'],
  'item.wraps_heavy': ['Heavy Wraps', 'Heavy leather and felt. Every hit gives breath back.'],
  'item.cestus_deepiron': [
    'Deepiron Cestus',
    'Deepiron plates over the knuckles. Every hit gives breath back.',
  ],
  'item.shield_deepiron': ['Deepiron Shield', 'A round deepiron shield faced with heavy leather.'],
  'item.shield_wall': ['Wall Shield', 'A tall larch shield bound in deepiron.'],
  'item.hood_heat': ['Heat Cloth Hood', 'A close hood of felted heat cloth.'],
  'item.robe_heat': ['Heat Cloth Robe', 'A long robe of heat cloth, lined with felt.'],
  'item.skirt_heat': ['Heat Cloth Skirt', 'A heat cloth skirt, hemmed with spring wool.'],
  'item.cap_heavy': ['Heavy Leather Cap', 'A stiff cap of tanned bear hide.'],
  'item.jerkin_heavy': ['Heavy Jerkin', 'A jerkin of heavy leather. It turns a blade.'],
  'item.chaps_heavy': ['Heavy Chaps', 'Leg guards of heavy leather.'],
  'item.helm_deepiron': ['Deepiron Helm', 'A riveted deepiron helm.'],
  'item.cuirass_deepiron': ['Deepiron Cuirass', 'Riveted deepiron plate over the chest and back.'],
  'item.greaves_deepiron': ['Deepiron Greaves', 'Riveted deepiron plates over the legs.'],
  'item.ring_garnet': ['Garnet Ring', 'A garnet set in brass.'],
  'item.amulet_fire_opal': ['Fire Opal Amulet', 'A fire opal in a brass cage on a chain.'],
  'item.band_rivet': ['Rivet Band', 'A heavy leather band studded with rivets.'],
  'item.pick_deepiron': [
    'Deepiron Pick',
    'Bites the deepest rock. Works deepiron veins and vents.',
  ],
  'item.axe_deepiron': ['Deepiron Axe', 'A deepiron head that fells larch.'],
  'item.sickle_deepiron': ['Deepiron Sickle', 'A dark curved blade that keeps its edge.'],
  'item.rod_larch': ['Larch Rod', 'A light larch rod with a doubled rope line.'],
  'item.hammer_deepiron': ['Deepiron Hammer', 'A smith hammer with a riveted deepiron head.'],
  'item.climbing_pick': [
    'Climbing Pick',
    'A short deepiron pick on a rope, for ice and sheer rock.',
  ],
  // Potions (design/14 section 4).
  'item.potion_health_l': [
    'Health Draught',
    'A deep red draught. Restores a great deal of Health.',
  ],
  'item.potion_stamina_l': [
    'Greater Stamina Draught',
    'A green draught. Restores a great deal of Stamina.',
  ],
  'item.potion_focus_l': [
    'Greater Focus Draught',
    'A blue draught. Restores a great deal of Focus.',
  ],
  'item.potion_ward_l': ['Greater Ward Draught', 'Raises your Health for a while.'],
  'item.potion_clarity_l': ['Greater Clarity Draught', 'Restores Focus and raises it for a while.'],
  'item.potion_health_xl': ['Health Elixir', 'Restores most of your Health at once.'],
  'item.potion_stamina_xl': [
    'Stamina Elixir',
    'Restores a great deal of Stamina and raises it for a while.',
  ],
  'item.potion_focus_xl': [
    'Focus Elixir',
    'Restores a great deal of Focus and raises it for a while.',
  ],
  'item.potion_ward_xl': ['Ward Elixir', 'Raises your Health a long way, for a while.'],
  'item.potion_vigor_xl': ['Vigor Elixir', 'Restores and raises all three pools for a while.'],
  'item.burn_salve': ['Burn Salve', 'Puts out Burning, heals a little and wards you for a while.'],
};

export const ITEM_T34_STRINGS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(T34).flatMap(([id, [name, desc]]) => [
    [`${id}.name`, name],
    [`${id}.desc`, desc],
  ]),
);
