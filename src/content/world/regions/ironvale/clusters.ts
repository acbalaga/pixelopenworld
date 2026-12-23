import type { Placement } from '../types';

/**
 * Larch groves (POW-M8-10, design/14 section 2): Ironvale's tier 4 wood had a node kind and no
 * tree in the world, so the deepiron axe, the larch planks and Corran's rank 50 Logging Trial had
 * no source. Three larch trees to a grove, in ten chunks of the Fells and the lower hills that held no
 * discoverable yet, on open grass or scree with a free ring of two tiles round each. Generated once from the baked map and
 * kept as data, so the map does not shift if a fill generator changes.
 */
const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });

export const IRONVALE_CLUSTERS: readonly Placement[] = [
  // 4,1
  at('node.larch_tree', 144, 49),
  at('node.larch_tree', 146, 50),
  at('node.larch_tree', 143, 51),
  // 7,1
  at('node.larch_tree', 244, 49),
  at('node.larch_tree', 246, 50),
  at('node.larch_tree', 243, 51),
  // 10,1
  at('node.larch_tree', 332, 50),
  at('node.larch_tree', 334, 51),
  at('node.larch_tree', 331, 52),
  // 4,2
  at('node.larch_tree', 144, 80),
  at('node.larch_tree', 146, 81),
  at('node.larch_tree', 143, 82),
  // 10,5
  at('node.larch_tree', 334, 178),
  at('node.larch_tree', 336, 179),
  at('node.larch_tree', 333, 180),
  // 10,7
  at('node.larch_tree', 336, 240),
  at('node.larch_tree', 338, 241),
  at('node.larch_tree', 335, 242),
  // 3,8
  at('node.larch_tree', 118, 277),
  at('node.larch_tree', 120, 278),
  at('node.larch_tree', 117, 279),
  // 9,8
  at('node.larch_tree', 304, 272),
  at('node.larch_tree', 306, 273),
  at('node.larch_tree', 303, 274),
  // 5,9
  at('node.larch_tree', 181, 296),
  at('node.larch_tree', 183, 297),
  at('node.larch_tree', 180, 298),
  // 7,10
  at('node.larch_tree', 243, 339),
  at('node.larch_tree', 245, 340),
  at('node.larch_tree', 242, 341),
];
