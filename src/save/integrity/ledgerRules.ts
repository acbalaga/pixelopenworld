import { findRequest } from '../../content/registry';
import { COMBAT } from '../../content/balance/combat';
import { worldBound } from './plausibility';
import { COOKING } from '../../content/balance/cooking';
import { CRAFTING } from '../../content/balance/crafting';
import { FARMING } from '../../content/balance/farming';
import { HUSBANDRY } from '../../content/balance/husbandry';
import { HOMESTEAD, HOUSING, OUTPOST, type HomeKind } from '../../content/balance/housing';
import { footprint, totalCoin } from '../../sim/homestead';
import { HOUSES, MIRAGE_WAGON } from '../../content/world/interiors';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import { stoneKey } from '../../content/world/waystones';
import { claimSite, homeSite } from '../../sim/sites';
import { ITEMS_BALANCE } from '../../content/balance/items';
import { FAR_BOUNTY } from '../../content/balance/unwritten';
import { REQUEST_BALANCE as RB } from '../../content/balance/requests';
import { ARROW_TIERS } from '../../content/items/ammo';
import { RECIPES } from '../../content/items/recipes';
import { forSale } from '../../content/items/recipeSellers';
import { SINGULARS } from '../../content/singulars';
import { ITEMS } from '../../content/items';
import { INTERIOR_BY_ID, whyNot } from '../../sim/home';
import { PIECE_BY_ID, STARTER_PIECES } from '../../content/furniture/pieces';
import { FISH_BY_ITEM } from '../../content/fishing/fish';
import { FISH_PLACES } from '../../content/fishing/places';
import { CONTESTS, FAIR, PERFORM } from '../../content/balance/festivals';
import { STALL_GOODS } from '../../content/festivals';
import { SONG_BY_ID } from '../../content/festivals/songs';
import { dayIndex } from '../../sim/time';
import { MAX_STANDING_COIN } from '../../sim/requestGen';
import { handsOver } from '../../sim/systems/requestGoods';
import { xpToNext } from '../../sim/skills';
import { RECIPE_COIN_MAX, maxItemPerKill, purchaseRange } from './bounds';
import type { Reason } from './reasons';
import { canCome, droppedBy } from './sources';
import type { View } from './view';

const sum = (t: Record<string, number>): number => Object.values(t).reduce((a, b) => a + b, 0);

/** Layer 2. What the avatar holds reconciles with what the sim recorded. */
export function ledgerRules(v: View): Reason[] {
  const out: Reason[] = [];
  const fail = (code: Reason['code'], detail: string): void => {
    out.push({ code, layer: 'ledger', detail });
  };
  const { avatar, inv, storage, skills, journal, ledger } = v;

  // Coin held equals earned minus spent.
  const expected = sum(ledger.coinEarned) - sum(ledger.coinSpent);
  if (avatar.coin !== expected)
    fail('COIN_RECONCILE', `holds ${avatar.coin}, ledger says ${expected}`);
  if ((ledger.coinEarned.echo ?? 0) > (ledger.coinSpent.echo ?? 0))
    fail('ECHO_EXCEEDS_DROPPED', 'more echo coin picked up than was ever left');

  // XP held (banked, plus what the points cost) never exceeds XP earned.
  for (const id of new Set([...Object.keys(skills.points), ...Object.keys(skills.xp)])) {
    let held = skills.xp[id] ?? 0;
    for (let i = 0; i < (skills.points[id] ?? 0); i++) held += xpToNext(i);
    if (held > (ledger.xpEarned[id] ?? 0))
      fail('XP_EXCEEDS_EARNED', `${id} holds ${held}, earned ${ledger.xpEarned[id] ?? 0}`);
  }

  // Items held never exceed items made, and every item came from a source that can make it.
  const held: Record<string, number> = {};
  for (const s of inv.slots) if (s) held[s.item] = (held[s.item] ?? 0) + s.qty;
  for (const s of storage.slots) if (s) held[s.item] = (held[s.item] ?? 0) + s.qty;
  for (const s of Object.values(inv.equipment)) if (s) held[s.item] = (held[s.item] ?? 0) + 1;
  // Furniture standing in a room is still held (M6-07), and the inn room's own bed and chest are
  // made by the room: they are the pieces it starts with.
  for (const list of Object.values(v.sim.home.rooms))
    for (const o of list) {
      const item = PIECE_BY_ID[o.piece]?.item;
      if (item) held[item] = (held[item] ?? 0) + 1;
    }
  // So is what an outpost's storehouse keeps, and what a caravan carries; what caravans sold is gone for good.
  for (const c of v.sim.homestead.claims)
    for (const s of c.store) if (s) held[s.item] = (held[s.item] ?? 0) + s.qty;
  for (const r of v.sim.automation.routines)
    for (const s of r.trip?.cart ?? []) held[s.item] = (held[s.item] ?? 0) + s.qty;
  for (const [item, n] of Object.entries(ledger.carted ?? {})) held[item] = (held[item] ?? 0) + n;
  const made: Record<string, number> = {};
  for (const id of STARTER_PIECES) {
    const item = PIECE_BY_ID[id]?.item;
    if (item) made[item] = 1;
  }
  for (const [src, items] of Object.entries(ledger.itemsMade)) {
    for (const [item, n] of Object.entries(items)) {
      made[item] = (made[item] ?? 0) + n;
      if (n > 0 && !canCome(item, src))
        fail('ITEM_SOURCE_LOCKED', `${item} cannot come from ${src}`);
    }
  }
  for (const [item, n] of Object.entries(held))
    if (n > (made[item] ?? 0))
      fail('ITEMS_EXCEED_MADE', `${item} held ${n}, made ${made[item] ?? 0}`);

  // Milling (M6-04): every sack of flour was paid for at the mill, at the mill's fee.
  const milled = ledger.itemsMade.mill?.['item.flour'] ?? 0;
  if (milled * COOKING.mill.fee !== (ledger.coinSpent.mill ?? 0))
    fail('MILL_MISMATCH', `${milled} flour, ${ledger.coinSpent.mill ?? 0} coin paid`);

  // Fishing (M6-05): each record names a species, a place, and a length inside that species'
  // range, and counts no more fish than gathering made. Old Gnarl is landed once, and the flag and
  // her record agree.
  const fishing = v.sim.fishing;
  for (const [item, r] of Object.entries(fishing.records)) {
    const fd = FISH_BY_ITEM[item];
    const gathered = ledger.itemsMade.gather?.[item] ?? 0;
    if (!fd) fail('FISH_RECORD', `${item} is not a fish`);
    else if (!(r.best >= fd.size[0] && r.best <= fd.size[1]))
      fail('FISH_RECORD', `${item} ${r.best} cm outside ${fd.size[0]} to ${fd.size[1]}`);
    else if (!Number.isInteger(r.n) || r.n < 1 || r.n > gathered)
      fail('FISH_RECORD', `${item} landed ${r.n}, gathered ${gathered}`);
    else if (!FISH_PLACES.some((p) => p.id === r.where))
      fail('FISH_RECORD', `${item} from ${r.where}`);
    else if (fd.legend && r.n > 1) fail('FISH_RECORD', `${item} landed ${r.n} times`);
  }
  if (fishing.gnarl !== (fishing.records['item.old_gnarl'] !== undefined))
    fail('FISH_RECORD', 'Old Gnarl flag and record disagree');

  // Rooms (M6-07): every piece is a known piece in a room that exists, standing where the rules
  // of the room let it stand, given the pieces before it in the list.
  for (const [room, list] of Object.entries(v.sim.home.rooms)) {
    const r = INTERIOR_BY_ID[room];
    if (!r) {
      fail('HOME_LAYOUT', `no room ${room}`);
      continue;
    }
    list.forEach((o, i) => {
      const p = PIECE_BY_ID[o.piece];
      const why = p ? whyNot(r, p, o.x, o.y, o.rot, list.slice(0, i)) : 'unknown piece';
      if (why) fail('HOME_LAYOUT', `${room} ${o.piece} at ${o.x},${o.y}: ${why}`);
    });
  }

  // A house (M6-13): owned only if it was paid for, once, at its price; and only the owned house
  // has a furnished room. Its kitchen garden is leased for good, and nothing else is.
  const house = v.sim.home.house;
  const housePaid = ledger.coinSpent.house ?? 0;
  // The wagon in the caravan is a home beside it, owned once its room is there (POW-M9-07 part B).
  const wagon = v.sim.home.rooms[MIRAGE_WAGON.id] !== undefined;
  const due = (house > 0 ? HOUSING.price : 0) + (wagon ? HOUSING.wagon.price : 0);
  if (house < 0 || house > HOUSES.length || housePaid !== due)
    fail('HOUSE_UNPAID', `house ${house}, wagon ${wagon}, ${housePaid} coin paid`);
  HOUSES.forEach((h, k) => {
    if (k + 1 !== house && (v.sim.home.rooms[h.id]?.length ?? 0) > 0)
      fail('HOUSE_UNPAID', `${h.id} is furnished and not owned`);
  });
  v.sim.farm.plots.forEach((p, i) => {
    if (i < FARMING.garden.first || i >= FARMING.homestead.first) return;
    const mine =
      house > 0 && Math.floor((i - FARMING.garden.first) / FARMING.garden.perHouse) === house - 1;
    if (p.paidUntil > 0 && !mine) fail('HOUSE_UNPAID', `garden plot ${i} is leased and not yours`);
  });

  // The homestead and the outposts (M6-08, M11-06B): every claim and structure was paid for, stands on its
  // own land, inside the caps, apart from the others, and the plots and pens in use are the ones it built.
  const hs = v.sim.homestead;
  const off = (detail: string): void => fail('HOMESTEAD_UNPAID', detail);
  const claims = hs.claims.flatMap((c) => claimSite(c) ?? []);
  const sites = [homeSite(v.sim), ...claims];
  const sunk =
    hs.gone +
    hs.claims.reduce((a, c) => a + c.coin, 0) +
    sites.flatMap((on) => on.built).reduce((a, b) => a + totalCoin(b), 0);
  const putIn = ledger.coinSpent.homestead ?? 0;
  if (putIn !== sunk) off(`${putIn} coin paid, ${sunk} owed`);
  if (!hs.deed && hs.built.length > 0) off('built without the deed');
  // Claims are paid for at the price of their turn. One given up leaves its turn to the next, so a price is
  // only known to be one on the list.
  if (claims.length !== hs.claims.length) off('a claim on no outpost');
  if (claims.length > OUTPOST.claim.length) off(`${claims.length} claims`);
  for (const c of hs.claims) {
    if (!OUTPOST.claim.includes(c.coin)) off(`${c.id} claimed for ${c.coin}`);
    if (!v.sim.map.waystones.includes(stoneKey(UNWRITTEN, c.id)))
      off(`${c.id} claimed with its Waystone broken`);
    const store = c.built.find((b) => b.kind === 'store');
    const room = store ? (HOMESTEAD.tierStoreSlots[store.tier - 1] ?? 0) : 0;
    if (c.store.length > room) off(`${c.id} stores ${c.store.length} of ${room}`);
  }
  const refs = new Set<string>();
  for (const on of sites) {
    const counts: Partial<Record<HomeKind, number>> = {};
    on.built.forEach((b, i) => {
      const name = `${on.id} ${b.kind} ${b.id}`;
      counts[b.kind] = (counts[b.kind] ?? 0) + 1;
      const f = footprint(b);
      const s = on.area;
      if (b.tier < 1 || b.tier > HOMESTEAD.kinds[b.kind].tiers.length)
        off(`${name} tier ${b.tier}`);
      if (f.x < s.x || f.y < s.y || f.x + f.w > s.x + s.w || f.y + f.h > s.y + s.h)
        off(`${name} stands off the land`);
      for (const o of on.built.slice(0, i)) {
        const g = footprint(o);
        if (f.x < g.x + g.w && g.x < f.x + f.w && f.y < g.y + g.h && g.y < f.y + f.h)
          off(`${name} overlaps ${o.id}`);
      }
      if (b.kind !== 'plot' && b.kind !== 'pen') return;
      const { first, n } = b.kind === 'plot' ? on.plots : on.pens;
      const ref = `${b.kind} ${b.ref}`;
      if (b.ref < first || b.ref >= first + n || refs.has(ref))
        off(`${name} has the place ${b.ref}`);
      refs.add(ref);
    });
    for (const [k, n] of Object.entries(counts))
      if (n > on.most[k as HomeKind]) off(`${on.id}: ${n} of ${k}`);
  }
  v.sim.farm.plots.forEach((p, i) => {
    if (i >= FARMING.homestead.first && p.paidUntil > 0 && !refs.has(`plot ${i}`))
      off(`plot ${i} is worked and not built`);
  });
  v.sim.husbandry.pens.forEach((p, i) => {
    if (i >= HUSBANDRY.homestead.first && p.paidUntil > 0 && !refs.has(`pen ${i}`))
      off(`pen ${i} is kept and not built`);
  });

  // The fair (M6-10). Tokens held are tokens earned less tokens spent; what was spent is exactly
  // what the stall's goods cost for the goods the ledger says it made; this fair's earnings and
  // purchases are inside their caps; a ribbon was won with tokens that were earned; a song played
  // is a song the Performance skill could play; and the day's tips are inside the day's cap.
  const fest = v.sim.festival;
  const tEarned = ledger.tokensEarned ?? 0;
  const tSpent = ledger.tokensSpent ?? 0;
  if (fest.tokens !== tEarned - tSpent)
    fail('FAIR_IMPLAUSIBLE', `${fest.tokens} tokens held, ${tEarned} earned, ${tSpent} spent`);
  let owed = 0;
  for (const g of STALL_GOODS)
    owed += Math.floor((ledger.itemsMade.fair?.[g.item] ?? 0) / g.qty) * g.tokens;
  if (tSpent !== owed) fail('FAIR_IMPLAUSIBLE', `${tSpent} tokens spent, the goods cost ${owed}`);
  if (fest.earnedFair > FAIR.tokens.perFair || fest.earnedFair > tEarned)
    fail('FAIR_IMPLAUSIBLE', `${fest.earnedFair} tokens in one fair`);
  for (const g of STALL_GOODS)
    if ((fest.bought[g.id] ?? 0) > FAIR.limit[g.kind])
      fail('FAIR_IMPLAUSIBLE', `${g.id} bought ${fest.bought[g.id]} times`);
  for (const c of CONTESTS) {
    const e = fest.entries[c];
    if (e && (e.place < 0 || e.place > FAIR.rivals + 1))
      fail('FAIR_IMPLAUSIBLE', `${c} place ${e.place}`);
  }
  if (fest.ribbons.length * FAIR.tokens.place[0]! > tEarned)
    fail('FAIR_IMPLAUSIBLE', `${fest.ribbons.length} ribbons, ${tEarned} tokens earned`);
  const perf = v.sim.perform;
  for (const [id, n] of Object.entries(perf.plays)) {
    const song = SONG_BY_ID[id];
    if (!song || n < 1) fail('FAIR_IMPLAUSIBLE', `song ${id} played ${n} times`);
    else if ((skills.points['skill.performance'] ?? 0) < song.points)
      fail('FAIR_IMPLAUSIBLE', `song ${id} needs Performance ${song.points}`);
  }
  if (perf.tips > PERFORM.tipsPerDayMax || perf.tipsDay > dayIndex(worldBound(v)))
    fail('FAIR_IMPLAUSIBLE', `${perf.tips} coin in tips on day ${perf.tipsDay}`);

  // Every affix on a held piece came from an enchant: no more of them than Enchanting crafts made.
  let affixes = 0;
  for (const s of [...inv.slots, ...storage.slots, ...Object.values(inv.equipment)])
    affixes += s?.affixes?.length ?? 0;
  let enchants = 0;
  for (const [rid, n] of Object.entries(ledger.crafts)) if (RECIPES[rid]?.enchant) enchants += n;
  if (affixes > enchants) fail('AFFIX_WITHOUT_ENCHANT', `${affixes} affixes, ${enchants} enchants`);

  // The quiver (POW-M6-32). Arrows held never exceed arrows made, bought or granted, tier by
  // tier, and the grants are bounded: the migration's 200 or a first bow's 50, never both.
  const q = avatar.quiver;
  if (q) {
    const made = ARROW_TIERS.map(() => 0);
    for (const by of Object.values(ledger.itemsMade))
      for (const [item, n] of Object.entries(by)) {
        const ammo = ITEMS[item]?.ammo;
        if (ammo) made[ammo.tier] = (made[ammo.tier] ?? 0) + n * ammo.per;
      }
    for (const t of ARROW_TIERS)
      if ((q.n[t] ?? 0) > (made[t] ?? 0))
        fail('QUIVER_IMPLAUSIBLE', `tier ${t} holds ${q.n[t]}, ${made[t]} were made`);
    const grant = ledger.itemsMade.grant?.['item.arrow_t0'] ?? 0;
    if (grant > Math.max(COMBAT.quiver.migrationGrant, COMBAT.quiver.firstBow))
      fail('QUIVER_IMPLAUSIBLE', `${grant} arrows granted`);
  }

  // The starter kit is exactly the starter kit.
  // A save names the kit it began with. A missing field counts as the current kit, never the old.
  const start = ledger.startKit === 1 ? ITEMS_BALANCE.starterV1 : ITEMS_BALANCE.starter;
  const kit: Record<string, number> = {};
  for (const s of start.bag) kit[s.item] = (kit[s.item] ?? 0) + s.qty;
  for (const item of Object.values(start.equipment)) kit[item] = (kit[item] ?? 0) + 1;
  for (const [item, n] of Object.entries(ledger.itemsMade.start ?? {}))
    if (n > (kit[item] ?? 0)) fail('START_KIT_MISMATCH', `${item} x${n}`);

  // A technique read from a manual needs a copy of that manual found in the world (a chest or a
  // pickup). The manual is made from `chest` when the chest is opened, so the ledger holds it.
  for (const [technique, via] of Object.entries(journal.learnedVia ?? {})) {
    if (via !== 'manual') continue;
    const copies = Object.values(ITEMS).filter((i) => i.manual?.technique === technique);
    const found = copies.reduce(
      (a, i) =>
        a + (ledger.itemsMade.chest?.[i.id] ?? 0) + (ledger.itemsMade.singular?.[i.id] ?? 0),
      0,
    );
    if (found < 1) fail('MANUAL_READ_UNSOURCED', technique);
  }

  // Singular gifts (M4-20): no more than the steps the avatar has finished, and the reward only
  // once the Singular is done.
  const allowed: Record<string, number> = {};
  for (const def of Object.values(SINGULARS)) {
    const p = journal.singulars?.[def.id];
    if (!p) continue;
    const stages = [def.trigger, ...def.steps];
    // `step` is the index of the step in hand, so the trigger and `step` steps are behind it.
    const behind = p.done ? stages.length : p.step + 1;
    for (const s of stages.slice(0, behind))
      for (const e of s.then ?? [])
        if ('give' in e) allowed[e.give] = (allowed[e.give] ?? 0) + e.qty;
    if (p.done)
      for (const e of def.reward) if ('give' in e) allowed[e.give] = (allowed[e.give] ?? 0) + e.qty;
  }
  for (const [item, n] of Object.entries(ledger.itemsMade.singular ?? {}))
    if (n > (allowed[item] ?? 0))
      fail('SINGULAR_REWARD_UNEARNED', `${item} made ${n}, earned ${allowed[item] ?? 0}`);

  // Loot needs kills of something that drops it, in numbers that could have dropped it.
  for (const [item, n] of Object.entries(ledger.itemsMade.loot ?? {})) {
    const from = droppedBy(item);
    const kills = from.reduce((a, c) => a + (ledger.kills[c] ?? 0), 0);
    const most = from.reduce((a, c) => a + (ledger.kills[c] ?? 0) * maxItemPerKill(c, item), 0);
    if (n > 0 && (kills === 0 || n > most))
      fail('LOOT_WITHOUT_KILL', `${item} x${n} from ${kills} kills of ${from.join(', ')}`);
  }

  // Pickpocket (POW-M8-09B): items taken need picks of something that drops them, in numbers one
  // roll of the table each could give.
  for (const [item, n] of Object.entries(ledger.itemsMade.pickpocket ?? {})) {
    const from = droppedBy(item);
    const picks = from.reduce((a, c) => a + (ledger.picks?.[c] ?? 0), 0);
    const most = from.reduce((a, c) => a + (ledger.picks?.[c] ?? 0) * maxItemPerKill(c, item), 0);
    if (n > 0 && (picks === 0 || n > most))
      fail('LOOT_WITHOUT_KILL', `${item} x${n} picked from ${picks} picks of ${from.join(', ')}`);
  }

  // Requests: a finished request paid out exactly its reward, and its kill steps were met. A
  // standing request is made at the board, so its reward is counted in `requestRewards` as it is
  // paid, and that tally is bounded by what a board can post.
  let coin = 0;
  // Coin a request paid before its reward was raised: an older save was paid the smaller sum.
  let raised = 0;
  const gifts: Record<string, number> = {};
  // Handed over as a request is taken or a step is done, so it counts from the moment it is held.
  const handed: Record<string, number> = {};
  for (const [id, r] of Object.entries(journal.requests)) {
    const def = findRequest(id) ?? r.gen;
    if (!def) continue;
    if (!r.gen) for (const g of handsOver(def)) handed[g.item] = (handed[g.item] ?? 0) + g.qty;
    if (r.state !== 'done' && r.state !== 'ready') continue;
    const sol = def.solutions.find((s) => s.id === r.solution);
    for (const o of sol?.steps ?? []) {
      if (o.kind !== 'defeat' || !o.creature) continue;
      if ((ledger.kills[o.creature] ?? 0) < o.count)
        fail('REQUEST_STATE', `${id} finished with ${ledger.kills[o.creature] ?? 0} kills`);
    }
    if (r.state !== 'done' || r.gen) continue;
    coin += def.reward.coin;
    raised += def.reward.coin - (def.reward.coinBefore ?? def.reward.coin);
    for (const i of def.reward.items) gifts[i.item] = (gifts[i.item] ?? 0) + i.qty;
  }
  const standing = ledger.requestRewards ?? {};
  const n = standing.n ?? 0;
  const days = Math.max(0, v.plain.createdAt - v.plain.startedAt) / (48 * 60_000);
  const posted = RB.boardSize * Object.keys(RB.boards).length * (Math.ceil(days) + 2);
  if (n > posted || (standing.coin ?? 0) > n * MAX_STANDING_COIN)
    fail('REQUEST_REWARD_UNMATCHED', `standing rewards n ${n}, coin ${standing.coin ?? 0}`);
  for (const [k, q] of Object.entries(standing))
    if (!['n', 'coin', 'bounties', 'bountyCoin'].includes(k) && q > 0)
      fail('REQUEST_REWARD_UNMATCHED', `standing requests pay no ${k}`);
  coin += standing.coin ?? 0;
  // Bounties (POW-M11-08) are posted beside them, on three boards, and have their own pay.
  const [bounties, paidOut] = [standing.bounties ?? 0, standing.bountyCoin ?? 0];
  const up =
    FAR_BOUNTY.reach.length * Object.keys(FAR_BOUNTY.boards).length * (Math.ceil(days) + 2);
  if (bounties > up || paidOut > bounties * Math.max(...Object.values(FAR_BOUNTY.coin)))
    fail('REQUEST_REWARD_UNMATCHED', `bounties ${bounties}, coin ${paidOut}`);
  coin += paidOut;
  const earned = ledger.coinEarned.request ?? 0;
  if (earned > coin || earned < coin - raised)
    fail('REQUEST_PAYOUT_MISMATCH', `coin ${earned}, expected ${coin}`);
  const paid = ledger.itemsMade.request ?? {};
  for (const item of new Set([
    ...Object.keys(gifts),
    ...Object.keys(handed),
    ...Object.keys(paid),
  ])) {
    const got = paid[item] ?? 0;
    // A ceiling only for what was handed over: a job may have been taken before it gave anything.
    const want = gifts[item] ?? 0;
    const most = want + (handed[item] ?? 0);
    if (got > most) fail('REQUEST_REWARD_UNMATCHED', `${item} paid ${got}, rewards ${most}`);
    else if (got < want) fail('REQUEST_PAYOUT_MISMATCH', `${item} paid ${got}, expected ${want}`);
  }

  // Crafts: every successful craft made exactly its recipe's result, `qty` times. Old saves
  // recorded cooking under `cook`, so both sources count. Failed crafts leave only their fail item.
  const crafted: Record<string, number> = {};
  for (const src of ['cook', 'craft'])
    for (const [item, n] of Object.entries(ledger.itemsMade[src] ?? {}))
      crafted[item] = (crafted[item] ?? 0) + n;
  const results: Record<string, number> = {};
  for (const [rid, n] of Object.entries(ledger.crafts)) {
    const r = RECIPES[rid];
    if (r?.result) results[r.result] = (results[r.result] ?? 0) + n * r.qty;
  }
  const fails = new Set<string>([...Object.values(CRAFTING.failItem), 'item.rune_dust']);
  for (const item of new Set([...Object.keys(results), ...Object.keys(crafted)])) {
    if (fails.has(item)) continue;
    if ((crafted[item] ?? 0) !== (results[item] ?? 0))
      fail(
        'CRAFT_MISMATCH',
        `${item} crafted ${crafted[item] ?? 0}, crafts say ${results[item] ?? 0}`,
      );
  }

  // Purchases cost no more than the opening price and no less than the lowest price a full haggle,
  // the Haggler Path and a friend can reach, in the lands that sell the thing. Recipe scrolls are a
  // sink of their own.
  const range: Record<'purchase' | 'recipe', [number, number]> = {
    purchase: [0, 0],
    recipe: [0, 0],
  };
  for (const [item, n] of Object.entries(ledger.itemsMade.shop ?? {})) {
    const r = range[ITEMS[item]?.teaches ? 'recipe' : 'purchase'];
    const [least, most] = purchaseRange(item);
    r[0] += least * n;
    r[1] += most * n;
  }
  // A recipe bought from a person makes no item (POW-M9-23). What is known doesn't say how it was
  // learned, so each one that is for sale may have been paid for, and none has to have been.
  for (const id of inv.recipes) {
    const def = RECIPES[id];
    if (def && forSale(def)) range.recipe[1] += RECIPE_COIN_MAX;
  }
  for (const sink of ['purchase', 'recipe'] as const) {
    const spent = ledger.coinSpent[sink] ?? 0;
    const [lo, hi] = range[sink];
    if (spent < lo || spent > hi)
      fail('PURCHASE_MISMATCH', `${sink} spent ${spent}, items cost between ${lo} and ${hi}`);
  }

  // Buyback can only return what was sold.
  for (const [item, n] of Object.entries(ledger.itemsMade.buyback ?? {}))
    if (n > (ledger.itemsSold[item] ?? 0))
      fail('BUYBACK_EXCEEDS_SOLD', `${item} bought back ${n}, sold ${ledger.itemsSold[item] ?? 0}`);

  return out;
}
