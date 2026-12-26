import { item } from './define';
import type { ItemDef } from './types';

/**
 * The Undercroft's own pieces (POW-M9-09, regions/09-the-undercroft): one to a depth, found at the end of it.
 * Different, not stronger. What each does is read by its id: the lantern in `sim/under`, the boots in
 * `sim/undercroft`, the rope in `sim/under/rope`, the keys in `systems/fixtures`, and the last
 * four in `sim/deepPieces`, but for the pan, which is read at a shop's counter. The jar is a lantern that swims
 * (`render/under`). The tenth is a song.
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
  item('item.north_ring', 'misc', {
    value: 0,
    tier: 6,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'accessory', defense: 4 },
    noWear: true,
  }),
  item('item.listeners_bell', 'misc', {
    value: 0,
    tier: 7,
    stack: 1,
    bag: 'tools',
    gadget: 'heed',
  }),
  item('item.honest_pan', 'misc', { value: 0, tier: 8, stack: 1, bag: 'tools' }),
  item('item.yesterdays_coat', 'misc', {
    value: 0,
    tier: 8,
    stack: 1,
    bag: 'gear',
    equip: { slot: 'body', defense: 13, doll: { top: 'tunic', topColor: 'slate' } },
    noWear: true,
  }),
];
