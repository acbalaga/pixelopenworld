/**
 * Materials whose source belongs to a region ticket that has not merged yet (POW-M8-09 part A).
 * Each names the region and what the region ticket adds. The ticket that adds the source removes
 * the entry: a test fails while an item here also has a real source, and while an entry names a
 * region whose map is built.
 *
 * Tier 4 ores, coal, gems and larch already have node kinds (`node.deepiron_vein`,
 * `node.ember_vent`, `node.larch_tree`) in Ironvale's planned supply, so they are not listed.
 */
export const PENDING_SOURCES: Readonly<Record<string, { region: string; source: string }>> = {
  'item.spring_wool': {
    region: 'ironvale',
    source: 'Cinderwell felting at the hot springs (POW-M8-07, POW-M8-08)',
  },
  // Tier 7 and 8 (design/16 section 2, POW-M9-10B).
  'item.star_iron_ore': { region: 'glass_desert', source: 'fallen iron on the glass flats' },
  'item.salt_coal': { region: 'glass_desert', source: 'coal seams under the salt pan' },
  'item.ironpalm_log': { region: 'glass_desert', source: 'ironpalms round the wells' },
  'item.viperskin': { region: 'glass_desert', source: 'vipers and other desert creatures' },
  'item.dune_silk': { region: 'glass_desert', source: 'silk grass on the dunes' },
  'item.sunstone': { region: 'glass_desert', source: 'star iron falls' },
  'item.lapis': { region: 'glass_desert', source: 'the red canyons' },
  'item.glass_resin': { region: 'glass_desert', source: 'resin beads on the flats' },
  'item.sinew_cord': { region: 'glass_desert', source: 'sold by the caravan tanners' },
  'item.skystone_ore': { region: 'crown', source: 'floating stone, near the edges' },
  'item.white_coal': { region: 'crown', source: 'old fuel stores' },
  'item.crownwood_log': { region: 'crown', source: 'crownwoods gone wild in the courts' },
  'item.stormhide': { region: 'crown', source: 'creatures of the high ruins' },
  'item.cloudflax': { region: 'crown', source: 'flax on the hanging terraces' },
  'item.diamond': { region: 'crown', source: 'floating stone, deep' },
  'item.star_sapphire': { region: 'crown', source: 'floating stone, deep' },
  'item.gold_wire': { region: 'crown', source: 'gilded halls' },
  'item.silver_sap': { region: 'crown', source: 'tapped from crownwoods' },
};
