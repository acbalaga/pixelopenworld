import { HOMESTEAD as HS } from '../content/balance/housing';
import { ITEMS_BALANCE } from '../content/balance/items';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import {
  COMPARTMENTS,
  PUT_ORDER,
  compartmentTakes,
  type Compartment,
} from '../content/furniture/storage';
import { addStack, stackSize } from './stacks';
import type { ItemStack, SimState, Storage } from './state';

/**
 * Filtered storage (POW-M7-15). The storage component is one list of slots, each in a compartment
 * (`parts`, parallel to `slots`). A compartment's size is what the player owns: `general` is the
 * square chest, the storehouse and the chests at home; the pantry, wardrobe and seed box each add
 * their slots. Putting an item away picks the first compartment that takes it, then `general`.
 * A compartment over its size (an older save split by the filters, or a piece taken up) lets items
 * out but not in. Nothing here drops an item. Pure.
 */
export type StorageCaps = Record<Compartment, number>;

/** Slots each compartment has, from the storehouse and the storage pieces standing at home. */
export function storageCaps(state: SimState): StorageCaps {
  // An older save may predate the homestead or the rooms.
  const store = state.homestead?.built.find((b) => b.kind === 'store');
  const caps: StorageCaps = {
    general: ITEMS_BALANCE.storage.slots + (store ? (HS.tierStoreSlots[store.tier - 1] ?? 0) : 0),
    pantry: 0,
    wardrobe: 0,
    seeds: 0,
  };
  for (const room of Object.values(state.home?.rooms ?? {}))
    for (const o of room) {
      const p = PIECE_BY_ID[o.piece];
      if (p?.fn === 'storage' && p.holds && p.slots) caps[p.holds] += p.slots;
    }
  return caps;
}

/** The compartment of slot `i`. */
export const partOf = (store: Storage, i: number): Compartment => store.parts?.[i] ?? 'general';

/** The indices of a compartment's slots, in order. */
export function slotsOf(store: Storage, c: Compartment): number[] {
  const out: number[] = [];
  for (let i = 0; i < store.slots.length; i++) if (partOf(store, i) === c) out.push(i);
  return out;
}

/** True when a compartment holds more slots than its size: it lets items out, not in. */
export const overFull = (store: Storage, caps: StorageCaps, c: Compartment): boolean =>
  slotsOf(store, c).length > caps[c];

/**
 * Sizes each compartment to what the player owns: adds empty slots up to its size, and drops empty
 * slots past it. Slots that hold items are never dropped, so a compartment can stay over its size.
 */
export function layoutStorage(store: Storage, caps: StorageCaps): void {
  store.parts ??= [];
  while (store.parts.length < store.slots.length) store.parts.push('general');
  store.parts.length = store.slots.length;
  for (const c of COMPARTMENTS) {
    let n = slotsOf(store, c).length;
    for (; n < caps[c]; n++) {
      store.slots.push(null);
      store.parts.push(c);
    }
    for (let i = store.slots.length - 1; i >= 0 && n > caps[c]; i--)
      if (partOf(store, i) === c && store.slots[i] === null) {
        store.slots.splice(i, 1);
        store.parts.splice(i, 1);
        n--;
      }
  }
}

/** Brings a character's storage to its current sizes. */
export function fitStorage(state: SimState, store: Storage): StorageCaps {
  const caps = storageCaps(state);
  layoutStorage(store, caps);
  return caps;
}

/** The compartments a put-away tries for an item, in order: those that take it, then `general`. */
export function putRoute(caps: StorageCaps, item: string): Compartment[] {
  return [...PUT_ORDER.filter((c) => caps[c] > 0 && compartmentTakes(c, item)), 'general'];
}

/** Adds a stack to one compartment. Returns how many did not fit. */
function addTo(store: Storage, caps: StorageCaps, c: Compartment, add: ItemStack): number {
  if (overFull(store, caps, c)) return add.qty;
  const idx = slotsOf(store, c);
  const view = idx.map((i) => store.slots[i] ?? null);
  const left = addStack(view, add);
  idx.forEach((i, k) => (store.slots[i] = view[k] ?? null));
  return left;
}

/**
 * Puts a stack away: the first compartment that takes it, then `general`. Returns how many did not
 * fit. The caller has fitted the storage (`fitStorage`).
 */
export function putAway(store: Storage, caps: StorageCaps, add: ItemStack): number {
  let left = add.qty;
  for (const c of putRoute(caps, add.item)) {
    if (left === 0) break;
    left = addTo(store, caps, c, { ...add, qty: left });
  }
  return left;
}

/** Units of an item (no quality, mark or affix) that would still fit through a put-away. */
export function roomFor(store: Storage, caps: StorageCaps, item: string): number {
  const max = stackSize(item);
  if (max === 0) return 0;
  let n = 0;
  for (const c of putRoute(caps, item)) {
    if (overFull(store, caps, c)) continue;
    for (const i of slotsOf(store, c)) {
      const s = store.slots[i];
      if (!s) n += max;
      else if (s.item === item && !s.q && !s.mark && !s.affixes?.length)
        n += Math.max(0, max - s.qty);
    }
  }
  return n;
}

/** Empty slots across every compartment that is not over its size. */
export function freeSlots(store: Storage, caps: StorageCaps): number {
  let n = 0;
  for (const c of COMPARTMENTS)
    if (!overFull(store, caps, c))
      for (const i of slotsOf(store, c)) if (store.slots[i] === null) n++;
  return n;
}

/**
 * Splits a storage that was one shared chest by the filters (the schema 53 to 54 migration). Each
 * stack keeps its slot as it was (no merging), in the first compartment that takes it and has an
 * empty slot, else `general`. A stack with no room anywhere stays in `general` past its size. No
 * stack is dropped or changed.
 */
export function splitStorage(store: { slots: (ItemStack | null)[] }, caps: StorageCaps): Storage {
  const out: Storage = { slots: [], parts: [] };
  layoutStorage(out, caps);
  for (const s of store.slots) {
    if (!s) continue;
    let placed = false;
    for (const c of putRoute(caps, s.item)) {
      const i = slotsOf(out, c).find((k) => out.slots[k] === null);
      if (i === undefined) continue;
      out.slots[i] = s;
      placed = true;
      break;
    }
    if (!placed) {
      out.slots.push(s);
      out.parts.push('general');
    }
  }
  return out;
}
