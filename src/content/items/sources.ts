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
  // Tier 5 and 6 (design/15 section 2, POW-M9-10A).
  'item.bog_iron_ore': { region: 'sunken_mire', source: 'bog iron beds in the fen' },
  'item.peat_brick': { region: 'sunken_mire', source: 'peat cuttings' },
  'item.bog_oak_log': { region: 'sunken_mire', source: 'bog oak dug from the peat' },
  'item.eelskin': { region: 'sunken_mire', source: 'eels and mire creatures' },
  'item.bog_cotton': { region: 'sunken_mire', source: 'bog cotton stands' },
  'item.amber': { region: 'sunken_mire', source: 'amber in the peat' },
  'item.jet': { region: 'sunken_mire', source: 'jet in the peat' },
  'item.bog_tar': { region: 'sunken_mire', source: 'tar pools' },
  'item.reed_cord': {
    region: 'sunken_mire',
    source: 'reed beds, sold as cord by the reed cutters',
  },
  'item.rime_ore': { region: 'frostspine', source: 'rime veins' },
  'item.blue_coal': { region: 'frostspine', source: 'blue coal seams' },
  'item.cloud_pine_log': { region: 'frostspine', source: 'cloud pines on the high slopes' },
  'item.rimehide': { region: 'frostspine', source: 'mountain creatures' },
  'item.snow_wool': { region: 'frostspine', source: 'snow goats' },
  'item.blue_topaz': { region: 'frostspine', source: 'rime veins' },
  'item.moonstone': { region: 'frostspine', source: 'rime veins, deep' },
  'item.horn_glue': { region: 'frostspine', source: 'boiled horn from the herders' },
};
