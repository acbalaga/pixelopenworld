import { handsOver } from '../../sim/systems/requestGoods';
import {
  creatureTable,
  derived,
  dialogueTable,
  friendList,
  partnerGiftTable,
  requestTable,
  shopTable,
} from '../../content/registry';
/**
 * Where each item can legitimately come from, derived from content so it cannot drift from the
 * game: creature drop tables, gathering nodes, recipes, request rewards, chests, shop stock and
 * dialogue gifts. The ledger records the source of every item the sim creates; a rule compares.
 */

import { CRAFTING } from '../../content/balance/crafting';
import { ITEMS_BALANCE } from '../../content/balance/items';
import { ITEMS } from '../../content/items';
import { NODES, RECIPES } from '../../content/items/recipes';
import { FIXTURES } from '../../content/world/fixtures';
import { CROP_LIST } from '../../content/farming/crops';
import { ANIMAL_ITEMS } from '../../content/husbandry/animals';
import { FISH } from '../../content/fishing/fish';
import { PIECES } from '../../content/furniture/pieces';
import { SINGULARS } from '../../content/singulars';
import { STALL_GOODS } from '../../content/festivals';
import { PATROL_ZONES, commonDrops } from '../../content/automation/patrol';
import { FAR_FOES } from '../../content/world/unwritten/foes';
import type { ItemSource } from '../../sim/ledger';
import { QUAY_STALL_DATA } from '../../content/quay/stalls';
import { breakdownItems } from '../../sim/breakdown';
import { boundsFor } from '../../sim/market';

/** The item a failed cook makes. */
export const BURNT = 'item.burnt_mess';

function build(): Map<string, Set<ItemSource>> {
  const out = new Map<string, Set<ItemSource>>();
  const add = (item: string, source: ItemSource): void => {
    let s = out.get(item);
    if (!s) out.set(item, (s = new Set()));
    s.add(source);
  };
  for (const c of Object.values(creatureTable())) for (const d of c.drops) add(d.item, 'loot');
  for (const n of Object.values(NODES)) for (const y of n.yields) add(y.item, 'gather');
  // The chests and packs of the Unwritten hold what its ground gives (POW-M11-04).
  for (const n of Object.values(NODES))
    if (n.tier >= 5) for (const y of n.yields) add(y.item, 'find');
  // The great foes leave what they would have dropped, and a piece there is one of (POW-M11-08).
  for (const f of Object.values(FAR_FOES)) {
    add(f.piece, 'find');
    for (const d of creatureTable()[f.creature]?.drops ?? []) add(d.item, 'find');
  }
  // Every fish, the legend included, is landed through gathering (M6-05).
  for (const f of FISH) add(f.item, 'gather');
  // Crops come from the field (M6-02).
  for (const c of CROP_LIST) add(c.result, 'harvest');
  // Animals in pens give their goods, and a cleaned pen gives manure (M6-03).
  for (const i of ANIMAL_ITEMS) add(i, 'animal');
  add('item.manure', 'animal');
  // A potted herb grows in a planter at home (M6-13).
  for (const p of PIECES) if (p.herb) add(p.herb, 'pot');
  // A character's first bow, or the migration to the quiver, grants plain arrows (M6-32).
  add('item.arrow_t0', 'grant');
  // What the fair stall sells, for tokens (M6-10).
  for (const g of STALL_GOODS) add(g.item, 'fair');
  // Aldo mills wheat to flour (M6-04).
  add('item.flour', 'mill');
  // Crafting pays under `craft`. Old saves recorded cooking under `cook`, so cooking keeps it.
  for (const r of Object.values(RECIPES)) {
    if (!r.result) continue;
    add(r.result, 'craft');
    if (r.craft === 'cooking') add(r.result, 'cook');
  }
  add(BURNT, 'cook');
  for (const fail of Object.values(CRAFTING.failItem)) add(fail, 'craft');
  // A rune that did not take left dust until POW-M9-23. Now it comes from old gear.
  add('item.rune_dust', 'craft');
  for (const i of breakdownItems()) add(i, 'breakdown');
  for (const r of Object.values(requestTable())) {
    for (const i of r.reward.items) add(i.item, 'request');
    // Items handed over when the request is taken (a letter to carry).
    for (const i of handsOver(r)) add(i.item, 'request');
  }
  for (const f of Object.values(FIXTURES)) {
    for (const i of f.loot?.items ?? []) add(i.item, f.find ? 'find' : 'chest');
    // What a hook or a slot is built holding (POW-M9-07).
    if (f.slot?.starts) add(f.slot.starts, 'chest');
  }
  for (const s of Object.values(shopTable())) for (const i of s.stock) add(i.item, 'shop');
  // The quay stalls' tables are bought like a shop's shelves (C2e).
  for (const s of QUAY_STALL_DATA) for (const i of s.pool) add(i, 'shop');
  // What the market trades can be bought from a Traveler's listing or a buy order (M5-10, C2d).
  for (const id of Object.keys(ITEMS)) if (boundsFor(id)) add(id, 'market');
  // Anything with a value can be sold and bought back.
  for (const i of Object.values(ITEMS)) if (i.value > 0) add(i.id, 'buyback');
  for (const d of Object.values(dialogueTable())) {
    for (const n of Object.values(d.nodes)) {
      const effects = [...(n.do ?? []), ...(n.choices ?? []).flatMap((c) => c.do ?? [])];
      for (const e of effects) if ('give' in e) add(e.give, 'dialogue');
    }
  }
  // What friends give: the gifts at their hearts, their help, a partner's morning gift (M6-09).
  for (const f of friendList()) {
    for (const u of f.unlocks) {
      if (u.grant && 'item' in u.grant) add(u.grant.item, 'dialogue');
      if (u.help?.kind === 'item') add(u.help.item, 'dialogue');
    }
  }
  for (const g of Object.values(partnerGiftTable())) add(g.item, 'dialogue');
  // Singular gifts and rewards (M4-20).
  for (const def of Object.values(SINGULARS))
    for (const e of [
      ...(def.trigger.then ?? []),
      ...def.steps.flatMap((s) => s.then ?? []),
      ...def.reward,
    ])
      if ('give' in e) add(e.give, 'singular');
  // Both kits can come from `start`. The exact kit is checked against the one the save began with.
  for (const kit of [ITEMS_BALANCE.starter, ITEMS_BALANCE.starterV1]) {
    for (const s of kit.bag) add(s.item, 'start');
    for (const item of Object.values(kit.equipment)) add(item, 'start');
  }
  // Patrol (M7-06) rolls only the common drops of the critters and commons of a zone.
  for (const z of Object.values(PATROL_ZONES))
    for (const c of [...z.day, ...(z.night ?? [])])
      for (const d of commonDrops(c)) add(d.item, 'patrol');
  // A Routine (M7) repeats what its worker can make by hand: gathering, farming, pens and crafts.
  for (const sources of out.values())
    if (['gather', 'harvest', 'animal', 'craft'].some((k) => sources.has(k as ItemSource)))
      sources.add('routine');
  return out;
}

const sources = derived(build);

/** Whether `item` can come from `source`. `seed` is allowed for anything: see the plausibility layer. */
export function canCome(item: string, source: string): boolean {
  if (source === 'seed') return true;
  return (
    sources()
      .get(item)
      ?.has(source as ItemSource) ?? false
  );
}

/** Every way `item` can come into the game. */
export const whereFrom = (item: string): readonly ItemSource[] => [...(sources().get(item) ?? [])];

/** Creatures whose drop table includes `item`. */
export function droppedBy(item: string): string[] {
  return Object.values(creatureTable())
    .filter((c) => c.drops.some((d) => d.item === item))
    .map((c) => c.id);
}

/** Every source `item` can come from, as the ledger names them. Empty when nothing makes it. */
export function sourcesOf(item: string): ItemSource[] {
  return [...(sources().get(item) ?? [])];
}
