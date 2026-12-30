import { itemName } from '../../content/items/name';
import { fill } from '../../content/strings/skills';
import { FAR_STRINGS as F } from '../../content/strings/unwritten';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import type { EntityId } from '../../sim/kernel/entities';
import type { SimEvent } from '../../sim/kernel/events';
import { placeName } from '../menu/farModel';
import { stoneName } from '../../sim/waystoneAt';

/** How hard a land is, by how many tiers it stands over what somebody wears. */
export const landWords = (over: number): string =>
  over < 0 ? F.land.easy : over === 0 ? F.land.even : over === 1 ? F.land.hard : F.land.far;

/** What the player is told of the Unwritten when something happens there, or null (POW-M11-06). */
export function farNotice(who: EntityId, e: SimEvent): string | null {
  if (e.type === 'landTold') return e.who === who ? landWords(e.tier - e.gear) : null;
  if (e.type === 'farFound') {
    const name = e.who === who ? placeName(e.place) : null;
    return name ? fill(F.found, { name }) : null;
  }
  if (e.type !== 'stoneMend' || e.who !== who) return null;
  if (e.missing.length === 0) return fill(F.mended, { name: stoneName(UNWRITTEN, e.stone) ?? '' });
  const items = e.missing.map((i) => fill(F.item, { n: i.qty, name: itemName(i.item) }));
  return fill(F.broken, { items: items.join(F.and) });
}
