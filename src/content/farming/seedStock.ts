import type { ShopDef } from '../dialogue/types';
import { CROP_LIST } from './crops';

/** The seeds a shop sells, from the crop table: ten of each on the shelf after each dawn. */
export const seedStock = (shop: string): ShopDef['stock'] =>
  CROP_LIST.filter((c) => 'shop' in c.seedFrom && c.seedFrom.shop === shop).map((c) => ({
    item: c.seed,
    max: 10,
  }));
