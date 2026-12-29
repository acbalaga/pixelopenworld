import type { ItemDef } from './types';
import { item } from './define';

/** Money, keys, keepsakes and the few things that are none of the other kinds. */
export const MISC_ITEMS: readonly ItemDef[] = [
  // Money and odds and ends. Coin is held as a number, not in a slot.
  item('item.coin', 'currency', { value: 1, stack: 9999 }),
  item('item.old_key', 'misc', { value: 0, stack: 1 }),
  // The Rootway's key (M4-21): a knot of dried root, found behind the stump gates.
  item('item.foreman_key', 'misc', { value: 0, stack: 1 }),
  item('item.mill_key', 'misc', { value: 0, stack: 1 }),
  item('item.root_key', 'misc', { value: 0, stack: 1 }),
  // The gorge door's key (POW-M8-08 part B2a), found at the Switchyard's lost terminus.
  item('item.gorge_key', 'misc', { value: 0, stack: 1 }),
  // The Gatekeeper's three control parts (POW-M8-08 part B2b), one atop each Highgate tower.
  item('item.hg_cog', 'misc', { value: 0, stack: 1 }),
  item('item.hg_cam', 'misc', { value: 0, stack: 1 }),
  item('item.hg_spring', 'misc', { value: 0, stack: 1 }),
  // Sunken Mire's dungeons (POW-M9-03 part A): the three finds that plead a case in the Bog Court,
  // and the small bell under the drowned tower.
  item('item.court_writ', 'misc', { value: 0, stack: 1 }),
  item('item.court_seal', 'misc', { value: 0, stack: 1 }),
  item('item.court_glove', 'misc', { value: 0, stack: 1 }),
  item('item.drowned_bell', 'misc', { value: 0, stack: 1 }),
  // What its requests and quest lines hand over, and the folded copy Morwen has never seen (part B).
  item('item.court_rubbing', 'misc', { value: 0, stack: 1 }),
  item('item.night_parcel', 'misc', { value: 0, stack: 6, kept: true }),
  item('item.walk_plank', 'misc', { value: 0, stack: 8, kept: true }),
  item('item.last_cure', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.peat_ring', 'misc', { value: 0, stack: 1, kept: true }),
  // Its hidden quests' rewards. None can be sold or made. The hand bell is never used up.
  item('item.hand_bell', 'misc', { value: 0, stack: 1, bag: 'tools', gadget: 'hush' }),
  item('item.grey_cloak', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.candle_hat', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  // Frostspine (POW-M9-05 part B): what its requests and quest lines hand over.
  item('item.box_trap', 'misc', { value: 0, stack: 3, kept: true }),
  item('item.hut_stores', 'misc', { value: 0, stack: 2, kept: true }),
  item('item.route_flag', 'misc', { value: 0, stack: 5, kept: true }),
  item('item.name_page', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.name_paint', 'misc', { value: 0, stack: 4, kept: true }),
  // A small carving from the bench. It has no use but to be looked at.
  item('item.pine_carving', 'misc', { value: 150, tier: 6, quality: true }),
  // Its hidden quests' rewards. None can be sold or made.
  item('item.tenth_bell', 'misc', { value: 0, stack: 1 }),
  item('item.carrot_hat', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.guest_scarf', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  // The Glass Desert (POW-M9-07 part B): what its requests and quest lines hand over.
  item('item.line_flag', 'misc', { value: 0, stack: 5, kept: true }),
  item('item.wax_paper', 'misc', { value: 0, stack: 4, kept: true }),
  item('item.shade_cloth', 'misc', { value: 0, stack: 5, kept: true }),
  item('item.survey_peg', 'misc', { value: 0, stack: 4, kept: true }),
  item('item.old_sheet', 'misc', { value: 0, stack: 1, kept: true }),
  // The Crown (POW-M9-08): what its requests and quest lines hand over.
  item('item.paper_kite', 'misc', { value: 0, stack: 3, kept: true }),
  item('item.crown_sapling', 'misc', { value: 0, stack: 5, kept: true }),
  item('item.guide_rope', 'misc', { value: 0, stack: 5, kept: true }),
  item('item.camp_kettle', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.late_letter', 'misc', { value: 0, stack: 3, kept: true }),
  item('item.last_letter', 'misc', { value: 0, stack: 1, kept: true }),
  // Its hidden quests' rewards. None can be sold or made.
  item('item.dancing_shoes', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.weather_jar', 'misc', { value: 0, stack: 1 }),
  item('item.glass_bell', 'misc', { value: 0, stack: 1 }),
  // The Glass Desert's hidden quests' rewards. None can be sold or made.
  item('item.camel_bell', 'misc', { value: 0, stack: 1 }),
  item('item.mirage_bead', 'misc', { value: 0, stack: 1 }),
  item('item.paper_parasol', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.river_pebble', 'misc', { value: 1 }),
  // The Glass Desert's dungeons (POW-M9-07 part A): the House of Rules' four signs, carried one at a time,
  // and the Antlion Farm's planks.
  item('item.rule_fall', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.rule_small', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.rule_speak', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.rule_quiet', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.gd_plank', 'misc', { value: 0, stack: 2 }),
  // The Crown's small dungeons (POW-M9-08 part B): a clock's two hands, three seeds and a bar of the Mint's.
  item('item.clock_hand_long', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.clock_hand_short', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.seed_root', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.seed_vine', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.seed_bloom', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.mint_bar', 'misc', { value: 0, stack: 1, kept: true }),
  // Goods for the region's requests (M4-11).
  item('item.fishing_net', 'misc', { value: 14 }),
  item('item.cart_wheel', 'misc', { value: 12 }),
  item('item.pilgrim_letter', 'misc', { value: 0, stack: 1, kept: true }),
  item('item.wren_page', 'misc', { value: 0, stack: 20, kept: true }),
  item('item.crow_feather', 'misc', { value: 2 }),
  item('item.bone_shard', 'misc', { value: 2 }),
  item('item.lantern_oil', 'misc', { value: 5 }),
  // Ballast from Port Brine's quay (POW-M8-06 part B1): worth nothing, and carried two at a time.
  item('item.ballast_barrel', 'misc', { value: 0, stack: 2 }),
  item('item.worn_map', 'misc', { value: 0, stack: 1 }),
  // A tier 1 instrument for the off hand. Performance (M3-13) needs one for the Lullaby.
  item('item.flute_reed', 'misc', {
    value: 20,
    quality: true,
    durability: 40,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'off' },
  }),
  // More instruments for the off hand (POW-M6-10): a lute and a drum, Woodworking, and the fair hat.
  item('item.lute_oak', 'misc', {
    value: 48,
    quality: true,
    durability: 40,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'off' },
  }),
  item('item.drum_hide', 'misc', {
    value: 30,
    quality: true,
    durability: 40,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'off' },
  }),
  // The fair hat is a keepsake worn in the accessory slot: it changes nothing but how you are seen.
  item('item.fair_hat', 'misc', {
    value: 10,
    stack: 1,
    bag: 'gear',
    durability: 60,
    equip: { slot: 'accessory' },
  }),
  // A recipe scroll: read it to learn the recipe (M3-10). Sold by Brin.
  item('item.scroll_sword_iron', 'misc', {
    value: 40,
    stack: 1,
    teaches: 'recipe.sword_iron',
    icon: 'icon.scroll_recipe',
  }),
  // The master smith's notes on the deepiron cuirass, in the Forge of Ash's niche (POW-M8-08 B2a).
  item('item.scroll_cuirass_deepiron', 'misc', {
    value: 160,
    stack: 1,
    teaches: 'recipe.cuirass_deepiron',
    icon: 'icon.scroll_master_smith',
  }),
  item('item.whetstone', 'misc', { value: 8 }),
  // Gadgets (M3-14): the Use button does their one thing. Tinkering makes them.
  ...(
    [
      ['item.spark_flint', 'spark', 18],
      ['item.water_flask', 'flask', 14],
      ['item.smoke_pellet', 'smoke', 22],
      ['item.bell_charm', 'bell', 26],
      ['item.repair_kit', 'repair', 40],
      ['item.snare', 'snare', 24],
      ['item.grit_pouch', 'grit', 12],
    ] as const
  ).map(([id, gadget, value]) =>
    item(id, 'misc', { value, stack: 10, gadget, bag: 'tools', tier: 1 }),
  ),
  // Bags (G4 playtest): made at the loom. Use one to grow the Bag to its size.
  item('item.satchel', 'misc', { value: 40, stack: 1, bag: 'tools', tier: 1, bagSlots: 26 }),
  item('item.pack', 'misc', { value: 110, stack: 1, bag: 'tools', tier: 2, bagSlots: 34 }),
  // The lantern is worn in the off hand and lights dark rooms.
  item('item.lantern', 'misc', {
    value: 45,
    quality: true,
    durability: 60,
    stack: 1,
    bag: 'gear',
    gadget: 'lantern',
    equip: { slot: 'off' },
  }),
  // A hanging lantern (POW-M8-02) goes on a tree trunk and lights it at night until the week ends.
  item('item.hanging_lantern', 'misc', {
    value: 18,
    stack: 12,
    bag: 'tools',
    tier: 1,
    gadget: 'hang',
  }),
  // The Moth Lantern, the Twelve Lanterns' reward (POW-M8-10): hangs, keeps, and draws no moths.
  item('item.moth_lantern', 'misc', { value: 0, stack: 1, bag: 'tools', gadget: 'hang' }),
  // Mother Agaric's cap, the Mushroom Ring's reward (POW-M8-10).
  item('item.agaric_cap', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  // Singular rewards and parts (M4-20).
  item('item.crow_feather_charm', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.wayfarers_cloak', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.bakers_peel', 'misc', { value: 0, stack: 1 }),
  // Saltreach Singular rewards (POW-M8-06 part C2b). None can be sold or made.
  item('item.sea_pennant', 'misc', { value: 0, stack: 1 }),
  item('item.cave_chart', 'misc', { value: 0, stack: 1 }),
  item('item.gull_feather_charm', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.keepers_coat', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  // Ironvale Singular rewards (POW-M8-08 part C2). None can be sold or made.
  item('item.canary_pin', 'misc', {
    value: 0,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory' },
    noWear: true,
  }),
  item('item.gilt_cart_plate', 'misc', { value: 0, stack: 1 }),
  // The miner's tags the Canary's Grave asks for: found one a mine, kept as a set.
  item('item.miners_tag', 'misc', { value: 0, stack: 5 }),
  // The Cold Forge (POW-M8-10). The tongs are Brannoc's to set; the hammer is a hammer of tier 3
  // that never wears; the bell is the recipe with no other source, a good to sell.
  item('item.lost_tongs', 'misc', { value: 0, stack: 3 }),
  item('item.cold_hammer', 'tool', {
    value: 0,
    tier: 3,
    noWear: true,
    tool: { kind: 'hammer', tier: 3 },
  }),
  item('item.anvil_bell', 'misc', { value: 170 }),
  item('item.firebrick', 'misc', { value: 0, stack: 4 }),
  item('item.thread_spool', 'misc', { value: 5 }),
  item('item.chalk_stub', 'misc', { value: 2 }),
  // Asks a partner to share the house (POW-M6-09). Carved at the workbench, Woodworking tier 2.
  item('item.hearth_token', 'misc', { value: 30, stack: 1 }),
  // The three parts of a golem (POW-M7-03): made at the tinker bench, assembled by the player.
  item('item.golem_frame', 'misc', { value: 110, stack: 5, tier: 2 }),
  item('item.golem_limbs', 'misc', { value: 110, stack: 5, tier: 2 }),
  item('item.golem_core', 'misc', { value: 60, stack: 5, tier: 2 }),
];
