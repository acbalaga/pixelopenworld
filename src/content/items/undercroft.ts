import { item } from './define';
import type { ItemDef } from './types';

/**
 * The Undercroft's own pieces (POW-M9-09, regions/09-the-undercroft): one to a depth, found at the end of it.
 * Different, not stronger. What each does is read by its id: the lantern in `systems/undercroft`, the boots in
 * `sim/undercroft`, the rope in `sim/rope`, the keys in `systems/fixtures`. The jar is a lantern that
 * swims (`render/undercroftView`).
 */
export const UNDERCROFT_ITEMS: readonly ItemDef[] = [
  item('item.cellar_lantern', 'misc', {
    value: 0,
    tier: 3,
    stack: 1,
    bag: 'gear',
    gadget: 'lantern',
    equip: { slot: 'off' },
    noWear: true,
  }),
  item('item.rootwalkers', 'misc', {
    value: 0,
    tier: 4,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'legs', defense: 6, doll: { bottom: 'trousers', bottomColor: 'brown' } },
    noWear: true,
  }),
  item('item.long_rope', 'misc', { value: 0, tier: 4, stack: 1, bag: 'tools', gadget: 'line' }),
  item('item.shoal_jar', 'misc', {
    value: 0,
    tier: 5,
    stack: 1,
    bag: 'gear',
    gadget: 'lantern',
    equip: { slot: 'off' },
    noWear: true,
  }),
  item('item.forty_keys', 'misc', { value: 0, tier: 5, stack: 1, bag: 'tools' }),
];
