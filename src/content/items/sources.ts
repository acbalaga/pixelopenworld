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
  'item.bear_hide': { region: 'ironvale', source: 'Crag Bear drop (POW-M8-08 part A)' },
  'item.spring_wool': {
    region: 'ironvale',
    source: 'Cinderwell felting at the hot springs (POW-M8-07, POW-M8-08)',
  },
};
