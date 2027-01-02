import { findRequest } from '../content/registry';
import { newBoats } from '../sim/boatState';
import { newQuay } from '../sim/quayState';
import { clerkToWorker } from '../sim/automation/migrate';
import { ITEMS_BALANCE } from '../content/balance/items';
import { REQUEST_BALANCE } from '../content/balance/requests';
import { TIME } from '../content/balance/time';
import { ITEMS } from '../content/items';
import { TECHNIQUES, TECHNIQUE_LIST } from '../content/combat/techniques';
import { PATHS } from '../content/paths';
import { stoneKey } from '../content/world/waystones';
import { SKILLS } from '../content/skills';
import { RECIPES } from '../content/items/recipes';
import { forSale } from '../content/items/recipeSellers';
import { createStream } from '../sim/kernel/rng';
import { intact, type Trust } from './integrity/reasons';
import { newLedger } from '../sim/ledger';
import { addXpExact, xpToNext } from '../sim/skills';
import { modAdd } from '../sim/mods';
import { countRevealed } from '../sim/world/fog';
import { MAP_BALANCE } from '../content/balance/map';
import { FRIENDSHIP } from '../content/balance/people';
import { WEAPONS } from '../content/combat/attacks';
import { syncSignature } from '../sim/combat/knowledge';
import { getComp, query } from '../sim/kernel/entities';
import { NO_FIGHT } from '../sim/fight';
import { dayIndex } from '../sim/time';
import { solutionMax } from '../sim/systems/requests';
import { newDeeds } from '../sim/systems/deeds';
import { newNpc } from '../sim/trade';
import { ARROW_TIERS } from '../content/items/ammo';
import { grantQuiverToBowOwners } from '../sim/quiver';
import { deserializeState, serializeState, type SimState } from '../sim/state';
import { newPatrol } from '../sim/automationState';
import { splitStorage, storageCaps } from '../sim/storage';
import { recomputePools } from '../sim/skills';
import { DEFAULT_ORIGIN } from '../content/world/origins';
import { normalizeDoll } from '../content/dolls/parts';
import { CURRENT_SCHEMA, type SavePlain } from './types';
import { deriveSummary } from '../shared/summary';
import { remapFromSlice } from './sliceRemap';
import { needsEveryRegion } from './regions';

/**
 * Migrations, keyed by the schema they upgrade FROM. Each takes a save at schema N and returns
 * one at schema N + 1. They run in order until the save is current. Schema 1 is the first, so the
 * table started empty.
 *
 * To change saved state: bump CURRENT_SCHEMA, add `MIGRATIONS[oldSchema]`, commit a fixture of the
 * old schema under `tests/fixtures/saves/`, and extend `tests/unit/save.test.ts` with a case that
 * loads it. See `src/save/README.md`.
 */
export const MIGRATIONS: Record<number, (old: SavePlain) => SavePlain> = {
  /**
   * 1 to 2 (M1-10): the avatar gains a `handle`, and the journal gains `hints` and `hint`. An old
   * save keeps playing under the name "Traveler" with no hint ever shown, since it is not new.
   */
  1: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { avatar: unknown[]; journal: unknown[] } };
    };
    const patch = (list: unknown[], add: Record<string, unknown>): void => {
      list.forEach((c) => {
        if (c && typeof c === 'object') Object.assign(c, add);
      });
    };
    patch(raw.entities.comps.avatar, { handle: 'Traveler' });
    patch(raw.entities.comps.journal, { hints: HINT_IDS_V1, hint: null });
    return { ...old, schema: 2, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 2 to 3 (M2-01): the sim gains a `ledger` of lifetime totals, and the save carries a copy. A
   * save made before the ledger has no history, so the ledger starts from what the avatar holds
   * under the source `seed`: coin as earned, items as made, and the XP that its skill points and
   * banked XP add up to. That reconciles by construction, so honest saves are not flagged.
   */
  2: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: Record<string, unknown[]> };
    };
    const comps = raw.entities.comps;
    const who = (comps.avatar ?? []).findIndex((a) => a);
    const ledger = newLedger();
    if (who >= 0) {
      const avatar = comps.avatar?.[who] as { coin: number };
      if (avatar.coin > 0) ledger.coinEarned.seed = avatar.coin;
      const inv = comps.inventory?.[who] as
        | {
            slots: ({ item: string; qty: number } | null)[];
            equipment: Record<string, string | null>;
          }
        | undefined;
      const seeded: Record<string, number> = {};
      for (const st of inv?.slots ?? []) if (st) seeded[st.item] = (seeded[st.item] ?? 0) + st.qty;
      for (const item of Object.values(inv?.equipment ?? {}))
        if (item) seeded[item] = (seeded[item] ?? 0) + 1;
      if (Object.keys(seeded).length > 0) ledger.itemsMade.seed = seeded;
      const sk = comps.skills?.[who] as
        { points: Record<string, number>; xp: Record<string, number> } | undefined;
      for (const id of new Set([...Object.keys(sk?.points ?? {}), ...Object.keys(sk?.xp ?? {})])) {
        let total = sk?.xp[id] ?? 0;
        for (let i = 0; i < (sk?.points[id] ?? 0); i++) total += xpToNext(i);
        if (total > 0) ledger.xpEarned[id] = total;
      }
    }
    const state = deserializeState(JSON.stringify({ ...raw, ledger }));
    return { ...old, schema: 3, sim: serializeState(state), ledger };
  },
  /**
   * 3 to 4 (M2-02): the save records when it was first written and whether it is Intact or
   * Flagged. A save from before has no record of its start, so it is taken to have started
   * `playSeconds` before it was last written, which is the earliest an honest save could have.
   * Every save starts Intact here; the validator runs on load and flags it if it is not.
   */
  3: (old) => ({
    ...old,
    schema: 4,
    startedAt: old.createdAt - old.playSeconds * 1000,
    trust: intact(),
  }),
  /**
   * 4 to 5 (M2-04): the save carries a trusted-time record. The world clock counts from an epoch,
   * and an old save's epoch is picked so the time of day at its last write is what it was under
   * the tick clock, then runs in real time from there. Its trusted time starts at its last write,
   * with no offset and no offline accrual used.
   */
  4: (old) => {
    const tickMs = Math.floor(
      ((JSON.parse(old.sim) as { tick: number }).tick * 60_000) / TIME.ticksPerMinute,
    );
    return {
      ...old,
      schema: 5,
      time: {
        epoch: old.createdAt - tickMs,
        lastTrustedNow: old.createdAt,
        offset: 0,
        accrualUsedMs: 0,
      },
    };
  },
  /**
   * 5 to 6 (M3-02): Cooking pays on the `craft` event instead of `cook`, so its first-time keys
   * `<skill>:cook:<recipe>` become `<skill>:craft:<recipe>` and no bonus is paid twice. Skills
   * gain a `nightAcc` counter (Survival), which starts at 0.
   */
  5: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { skills: ({ seen: string[]; nightAcc?: number } | null)[] } };
    };
    for (const sk of raw.entities.comps.skills) {
      if (!sk) continue;
      sk.seen = sk.seen.map((k) => k.replace(/^([^:]+):cook:/, '$1:craft:'));
      sk.nightAcc = 0;
    }
    return { ...old, schema: 6, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 6 to 7 (M3-05): items become instances. Every worn item (a string until now) becomes a stack
   * with durability at its maximum, gear and tools in the bag gain full durability, the avatar
   * gets wear counters and an empty storage chest, and the ledger gains `masterworks` and
   * `marked`. Nothing is lost: the same items are held, in the same places.
   */
  6: (old) => {
    type Stack = { item: string; qty: number; dur?: number };
    const raw = JSON.parse(old.sim) as {
      entities: {
        capacity: number;
        comps: {
          inventory: ({
            slots: (Stack | null)[];
            equipment: Record<string, string | Stack | null>;
            wear?: unknown;
          } | null)[];
          storage?: ({ slots: null[] } | null)[];
        };
      };
      ledger?: Record<string, unknown>;
    };
    const full = (item: string): number | undefined => ITEMS[item]?.durability;
    const comps = raw.entities.comps;
    const storage: ({ slots: null[] } | null)[] = comps.inventory.map(() => null);
    comps.inventory.forEach((inv, i) => {
      if (!inv) return;
      for (const [slot, item] of Object.entries(inv.equipment)) {
        if (typeof item !== 'string') continue;
        const dur = full(item);
        inv.equipment[slot] = dur === undefined ? { item, qty: 1 } : { item, qty: 1, dur };
      }
      for (const s of inv.slots) {
        const dur = s ? full(s.item) : undefined;
        if (s && dur !== undefined && s.dur === undefined) s.dur = dur;
      }
      inv.wear = { hits: 0, taken: 0, uses: 0 };
      storage[i] = { slots: Array.from({ length: ITEMS_BALANCE.storage.slots }, () => null) };
    });
    comps.storage = storage;
    if (raw.ledger) Object.assign(raw.ledger, { masterworks: {}, marked: {} });
    return {
      ...old,
      schema: 7,
      sim: serializeState(deserializeState(JSON.stringify(raw))),
      ledger: { ...old.ledger, masterworks: {}, marked: {} },
    };
  },
  /**
   * 7 to 8 (M3-03): skills gain Trial progress and the fight record. A Trial that was already
   * offered (the Foraging Trial of M1) starts with no progress.
   */
  7: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: {
          skills: ({
            offered: string[];
            trial?: Record<string, unknown>;
            fight?: unknown;
          } | null)[];
        };
      };
    };
    for (const sk of raw.entities.comps.skills) {
      if (!sk) continue;
      sk.trial = Object.fromEntries(sk.offered.map((id) => [id, { n: 0, t0: 0 }]));
      sk.fight = { id: 0, last: NO_FIGHT };
    }
    return { ...old, schema: 8, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 8 to 9 (M3-04): every fighter gains a guard (down, no ticks) and a stood-still counter.
   */
  8: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: {
          fighter: ({ guard?: boolean; guardT?: number; still?: number } | null)[];
        };
      };
    };
    for (const f of raw.entities.comps.fighter) {
      if (!f) continue;
      f.guard = false;
      f.guardT = 0;
      f.still = 0;
    }
    return { ...old, schema: 9, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 9 to 10 (M3-06): a node's `readyAt` is now in world ticks, so every node starts ready (one
   * free respawn on upgrade is harmless). A gather in progress gains its sweep count, hits, the
   * tool slot (none) and the fishing wait (none).
   */
  9: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: {
          node: ({ readyAt: number } | null)[];
          gather: ({ swing?: number; hits?: number; tool?: number; wait?: number } | null)[];
        };
      };
    };
    for (const n of raw.entities.comps.node) if (n) n.readyAt = 0;
    for (const g of raw.entities.comps.gather) {
      if (!g) continue;
      g.swing = 0;
      g.hits = 0;
      g.tool = -1;
      g.wait = 0;
    }
    return { ...old, schema: 10, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 10 to 11 (M3-07): crafting gets its own RNG stream, seeded from the save's seed the way
   * `createStreams` does, and a `craft` component (no craft under way). A new avatar knows the
   * start recipes of every craft. An old avatar keeps what it knew and gains them too.
   */
  10: (old) => {
    const raw = JSON.parse(old.sim) as {
      seed: number;
      rng: Record<string, unknown>;
      entities: {
        comps: {
          pos: unknown[];
          craft?: unknown[];
          inventory: ({ recipes: string[] } | null)[];
        };
      };
    };
    raw.rng.craft = createStream(raw.seed, 'craft');
    raw.entities.comps.craft = raw.entities.comps.pos.map(() => null);
    const start = Object.values(RECIPES)
      .filter((r) => r.learn === 'start')
      .map((r) => r.id);
    for (const inv of raw.entities.comps.inventory)
      if (inv) for (const id of start) if (!inv.recipes.includes(id)) inv.recipes.push(id);
    return { ...old, schema: 11, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 11 to 12 (M3-09): statuses become a component on every unit. A live `fed` component turns
   * into a `fed` status with the same `until` and meal; the pool bonuses now come from the meal's
   * mods. A meal the build no longer knows is dropped. The steam `cloud` component starts empty.
   */
  11: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: {
          pos: unknown[];
          fed?: ({ item: string; until: number } | null)[];
          statuses?: unknown[];
          cloud?: unknown[];
        };
      };
    };
    const comps = raw.entities.comps;
    const fed = comps.fed ?? [];
    comps.statuses = comps.pos.map((_, i) => {
      const f = fed[i];
      return f && ITEMS[f.item]?.food?.fed
        ? [{ id: 'fed', until: f.until, src: -1, item: f.item }]
        : null;
    });
    comps.cloud = comps.pos.map(() => null);
    delete comps.fed;
    return { ...old, schema: 12, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 12 to 13 (M3-10): trade. A `trade` RNG stream seeded the way `createStreams` does, a
   * `haggle` component (none open), the ledger's `itemsSold` tally, and shop state on every
   * shopkeeper: a full shelf, no lost haggles, an empty buyback, and the save's own day as the
   * restock day (a shop restocks at the first dawn after it, from the world clock).
   */
  12: (old) => {
    const raw = JSON.parse(old.sim) as {
      seed: number;
      tick: number;
      rng: Record<string, unknown>;
      ledger?: Record<string, unknown>;
      entities: {
        comps: { pos: unknown[]; haggle?: unknown[]; npc: ({ id: string } | null)[] };
      };
    };
    raw.rng.trade = createStream(raw.seed, 'trade');
    raw.entities.comps.haggle = raw.entities.comps.pos.map(() => null);
    raw.entities.comps.npc = raw.entities.comps.npc.map((n) =>
      n ? { ...n, ...newNpc(n.id, dayIndex(raw.tick)), purse: (n as { purse?: number }).purse } : n,
    );
    if (raw.ledger) raw.ledger.itemsSold = {};
    return {
      ...old,
      schema: 13,
      sim: serializeState(deserializeState(JSON.stringify(raw))),
      ledger: { ...old.ledger, itemsSold: {} },
    };
  },
  /**
   * 13 to 14 (M3-13): loadouts and channels. Every avatar's current technique slots become
   * loadout 0, loadout 1 starts empty, no channel is running. A technique that was already in a
   * slot and needs teaching (Ember Bolt) is marked as learned, so it stays known.
   */
  13: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: {
          pos: unknown[];
          fighter: ({ slots: (string | null)[] } | null)[];
          avatar: unknown[];
          journal: ({ flags: string[] } | null)[];
          loadouts?: unknown[];
          channel?: unknown[];
        };
      };
    };
    const c = raw.entities.comps;
    c.channel = c.pos.map(() => null);
    c.loadouts = c.pos.map((_, i) => {
      const f = c.fighter[i];
      if (!f || !c.avatar[i]) return null;
      for (const id of f.slots) {
        const t = id ? TECHNIQUES[id] : undefined;
        const j = c.journal[i];
        if (t?.source === 'taught' && j && !j.flags.includes(`learned.${t.id}`))
          j.flags.push(`learned.${t.id}`);
      }
      return {
        active: 0,
        sets: [
          { main: null, off: null, slots: [...f.slots] },
          { main: null, off: null, slots: [null, null, null, null] },
        ],
      };
    });
    const sim = serializeState(deserializeState(JSON.stringify(raw)));
    // The learned flags count in the summary's flag total, so it is kept in step.
    const me = c.avatar.findIndex((a) => a);
    const flags = me >= 0 ? (c.journal[me]?.flags.length ?? 0) : 0;
    return {
      ...old,
      schema: 14,
      sim,
      ...(old.summary ? { summary: { ...old.summary, flags } } : {}),
    };
  },
  /**
   * 14 to 15 (M3-14): Crafting II adds start recipes (the first of Tailoring, Alchemy, Enchanting
   * and Tinkering). An avatar keeps every recipe it knew and gains them too.
   */
  14: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { inventory: ({ recipes: string[] } | null)[] } };
    };
    const start = Object.values(RECIPES)
      .filter((r) => r.learn === 'start')
      .map((r) => r.id);
    for (const inv of raw.entities.comps.inventory)
      if (inv) for (const id of start) if (!inv.recipes.includes(id)) inv.recipes.push(id);
    return { ...old, schema: 15, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 15 to 16 (M3-08): deeds and paths. Every avatar gets an empty record of deeds and no Paths,
   * as if it had just begun: nothing already done is counted, since nothing was recorded.
   */
  15: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: { pos: unknown[]; avatar: unknown[]; deeds?: unknown[]; paths?: unknown[] };
      };
    };
    const c = raw.entities.comps;
    c.deeds = c.pos.map((_, i) => (c.avatar[i] ? newDeeds() : null));
    c.paths = c.pos.map((_, i) => (c.avatar[i] ? { earned: [], worn: [], shown: null } : null));
    return { ...old, schema: 16, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 16 to 17 (M3-11): requests v2. Each request the avatar holds gets solutions and step
   * progress: an active one keeps its count in the step it was on, a ready or finished one has
   * every step done under its first solution. The journal gains Renown (what finished requests
   * and passed Trials were worth, as if it had been counted all along), no trade net, and no pin.
   * A `requests` RNG stream, a `board` component (none placed: the map adds the board), and the
   * ledger's `requestRewards` tally.
   */
  16: (old) => {
    type OldRec = { state: 'active' | 'ready' | 'done'; progress: number };
    const raw = JSON.parse(old.sim) as {
      seed: number;
      rng: Record<string, unknown>;
      ledger?: Record<string, unknown>;
      entities: {
        comps: {
          pos: unknown[];
          board?: unknown[];
          skills: ({ passed: string[] } | null)[];
          journal: ({ requests: Record<string, unknown>; [k: string]: unknown } | null)[];
        };
      };
    };
    raw.rng.requests = createStream(raw.seed, 'requests');
    const c = raw.entities.comps;
    c.board = c.pos.map(() => null);
    c.journal = c.journal.map((j, i) => {
      if (!j) return j;
      let renown = 0;
      const requests: Record<string, unknown> = {};
      for (const [id, r] of Object.entries(j.requests as Record<string, OldRec>)) {
        const def = findRequest(id);
        const sol = def?.solutions[0];
        if (!def || !sol) {
          requests[id] = { state: r.state, solution: null, prog: {}, progress: r.progress };
          continue;
        }
        const finished = r.state !== 'active';
        const prog: Record<string, unknown> = {};
        for (const s of def.solutions)
          prog[s.id] = {
            step: finished && s.id === sol.id ? s.steps.length : 0,
            p: { n: !finished && s.id === sol.id ? r.progress : 0, t0: 0 },
          };
        requests[id] = {
          state: r.state,
          solution: finished ? sol.id : null,
          prog,
          progress: finished ? solutionMax(def, sol.id) : r.progress,
        };
        if (r.state === 'done') renown += def.reward.renown;
      }
      renown += (c.skills[i]?.passed.length ?? 0) * REQUEST_BALANCE.renown.perTrial;
      return {
        ...j,
        requests,
        renown: renown > 0 ? { [REQUEST_BALANCE.homeRegion]: renown } : {},
        tradeCoin: {},
        pinned: null,
      };
    });
    if (raw.ledger) raw.ledger.requestRewards = {};
    return {
      ...old,
      schema: 17,
      sim: serializeState(deserializeState(JSON.stringify(raw))),
      ledger: { ...old.ledger, requestRewards: {} },
    };
  },
  /**
   * 17 to 18 (M4-14): the ledger records which starter kit the character began with. Every save
   * before this began with kit 1 (a rusty sword and two bread), so that is what it gets. The one
   * exception is a save whose `start` ledger already holds a kit 2 item (test states built from
   * current code; no real save can), which is kit 2. Claiming kit 2 gains nothing: kit 2 is the
   * smaller kit, and the check still rejects a rusty sword from `start`. The new `start` rng
   * stream joins, seeded as it would have been for a new character.
   */
  17: (old) => {
    const raw = JSON.parse(old.sim) as {
      seed: number;
      rng: Record<string, unknown>;
      ledger?: Record<string, unknown>;
    };
    const kit2 = Object.keys(old.ledger?.itemsMade?.start ?? {}).some(
      (i) => i === 'item.dagger_wood' || i === 'item.outfit_ragged',
    );
    const startKit = kit2 ? 2 : 1;
    if (raw.ledger) raw.ledger.startKit = startKit;
    raw.rng.start ??= createStream(raw.seed, 'start');
    return {
      ...old,
      schema: 18,
      sim: serializeState(deserializeState(JSON.stringify(raw))),
      ledger: { ...old.ledger, startKit },
    };
  },
  /**
   * 18 to 19 (M4-15): skills awaken and every technique has a source. `awake` is every skill with
   * points or XP. Every technique the old rule called known (its band reached, and taught if it
   * needed that) gets its `learned.<id>` flag so nothing is lost, and its skill awakens with it,
   * so a slotted technique stays valid. Insight starts empty. Nothing came from a manual.
   */
  18: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: {
        comps: {
          avatar: unknown[];
          skills: ({
            points: Record<string, number>;
            xp: Record<string, number>;
            awake?: string[];
            insight?: Record<string, number>;
          } | null)[];
          journal: ({ flags: string[]; learnedVia?: Record<string, string> } | null)[];
        };
      };
    };
    const c = raw.entities.comps;
    c.skills.forEach((sk, i) => {
      const j = c.journal[i];
      if (!sk || !j || !c.avatar[i]) return;
      const awake = new Set<string>();
      for (const id of Object.keys(SKILLS))
        if ((sk.points[id] ?? 0) > 0 || (sk.xp[id] ?? 0) > 0) awake.add(id);
      for (const t of TECHNIQUE_LIST) {
        const known =
          (sk.points[t.skill] ?? 0) >= t.band &&
          (t.source !== 'taught' || j.flags.includes(`learned.${t.id}`));
        if (!known) continue;
        awake.add(t.skill);
        if (t.band === 0 && !j.flags.includes(`learned.${t.id}`)) j.flags.push(`learned.${t.id}`);
      }
      sk.awake = [...awake].sort();
      sk.insight = {};
      j.learnedVia = {};
    });
    // The learned flags count in the summary's flag total, so it is kept in step.
    const me = c.avatar.findIndex((a) => a);
    const flags = c.journal[me]?.flags.length ?? 0;
    return {
      ...old,
      schema: 19,
      sim: serializeState(deserializeState(JSON.stringify(raw))),
      ...(old.summary ? { summary: { ...old.summary, flags } } : {}),
    };
  },
  /**
   * 19 to 20 (M4-19): the look gains height, eyes, brows, mouth, mark, facial hair, accessory and
   * the two own colors, each at its neutral entry so the character looks exactly as before. The
   * avatar gains an origin, `origin.unremembered`: it only ever narrowed where a new character
   * woke, and no old character chose one.
   */
  19: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { avatar: ({ origin?: string } | null)[] } };
    };
    for (const a of raw.entities.comps.avatar) if (a) a.origin = DEFAULT_ORIGIN;
    return {
      ...old,
      schema: 20,
      look: normalizeDoll(old.look),
      sim: serializeState(deserializeState(JSON.stringify(raw))),
    };
  },
  /**
   * 20 to 21 (M4-03): the sim gains `deltas`, what the player changed in each chunk. It starts
   * empty. Fixtures and nodes the old save holds stay as entities. The first streaming step adopts
   * them into the chunks they stand in, and folds them into deltas as those chunks leave the
   * window, so what the player did to the world (a chest opened, a tree felled, a block pushed)
   * is kept.
   */
  20: (old) => ({
    ...old,
    schema: 21,
    sim: serializeState(deserializeState(old.sim)),
  }),
  /**
   * 21 to 22 (M4-08): the entity store gains a `boss` component (none placed: bosses are spawned
   * with their dungeon). Fixtures gain an optional arena record and spawners an optional
   * `clearedDay`, both absent until used, so nothing else changes.
   */
  21: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { pos: unknown[]; boss?: unknown[] } };
    };
    const c = raw.entities.comps;
    c.boss = c.pos.map(() => null);
    return { ...old, schema: 22, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 22 to 23 (M4-04): the game boots into Dawnmeadow, so a save made on the slice map moves to the
   * equivalent place. See `sliceRemap.ts` for the rules. Map objects of the slice are removed (the
   * region places its own and streaming adds them), and the chunk deltas that described them go.
   */
  22: (old) => {
    const s = deserializeState(old.sim);
    remapFromSlice(s);
    return { ...old, schema: 23, sim: serializeState(s) };
  },
  /**
   * 23 to 24 (M4-06): the sim gains `map`, the fog, notes and rumors. A character begins with
   * nothing uncovered. The first steps in the world uncover the ground around the avatar, so the
   * map is never empty for long and nothing is invented for places the player has been.
   */
  23: (old) => ({
    ...old,
    schema: 24,
    sim: serializeState(deserializeState(old.sim)),
  }),
  /**
   * 24 to 25 (M4-07): the map state gains `waystones`, the stones the avatar has attuned. It
   * starts empty. A stone touched before this is attuned again by touching it (which is free), and
   * the respawn point the avatar already has is kept.
   */
  24: (old) => {
    const raw = JSON.parse(old.sim) as { map?: { waystones?: string[] } };
    if (raw.map) raw.map.waystones = [];
    return { ...old, schema: 25, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 25 to 26 (M4-20): the journal gains `singulars`, progress in the hidden questlines. It starts
   * empty: a character has touched none.
   */
  25: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { journal: ({ singulars?: unknown } | null)[] } };
    };
    for (const j of raw.entities.comps.journal) if (j) j.singulars = {};
    return { ...old, schema: 26, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 26 to 27 (M4-05): the journal gains `bestiary`, what the avatar has learned of each creature.
   * It starts empty. Kills are read from the ledger, so a character who has already killed things
   * finds those entries open.
   */
  26: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { journal: ({ bestiary?: unknown } | null)[] } };
    };
    for (const j of raw.entities.comps.journal) if (j) j.bestiary = {};
    return { ...old, schema: 27, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 27 to 28 (M4-23 part A): walking never paid Cartography, because the map ran after the skills
   * system and its `revealed` event was cleared unread. Pay what the fog already shows: every
   * revealed block at `xpPerBlock`, less any Cartography XP the ledger records, never below 0.
   * The grant goes through the sim's XP path (the skill awakens, XP banks at a pending Trial,
   * the ledger records it) without the Rested bonus, so it is exact.
   */
  27: (old) => {
    const s = deserializeState(old.sim);
    let blocks = 0;
    for (const fog of Object.values(s.map.fog)) blocks += countRevealed(fog);
    const owed = blocks * MAP_BALANCE.xpPerBlock - (s.ledger.xpEarned['skill.cartography'] ?? 0);
    if (owed > 0)
      for (const who of query(s.entities, 'avatar', 'skills'))
        addXpExact(s, who, 'skill.cartography', owed);
    const sim = serializeState(s);
    return {
      ...old,
      schema: 28,
      sim,
      summary: deriveSummary(s, old.playSeconds),
      ledger: structuredClone(s.ledger),
    };
  },
  /**
   * 28 to 29 (M4-23 part C): Skills gain `camp`, the camping accumulator, the minutes each camp
   * has paid today and the last sleep that paid (Survival). It starts empty: nothing is owed and
   * nothing has been paid.
   */
  28: (old) => {
    const raw = JSON.parse(old.sim) as {
      entities: { comps: { skills: ({ camp?: unknown } | null)[] } };
    };
    for (const sk of raw.entities.comps.skills)
      if (sk) sk.camp = { at: null, acc: 0, used: {}, sleepHour: -1 };
    return { ...old, schema: 29, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 29 to 30 (M5-02): the sim gains `travelers`, the lives of the 240 Travelers. A save made
   * before has none, so each starts as a fresh generation from the save's world seed (the
   * identities are derived from the same seed and are never saved). The summary gains the Traveler
   * totals, so it is recomputed.
   */
  29: (old) => {
    const s = deserializeState(old.sim);
    return {
      ...old,
      schema: 30,
      sim: serializeState(s),
      summary: deriveSummary(s, old.playSeconds),
    };
  },
  /**
   * 30 to 31 (M5-12): the sim gains `mail`, the mailbox, the duel record and the dungeon entries. A
   * save made before has an empty one. Nothing in it counts as value the ledger has not seen: a
   * letter's goods exist only once claimed, and a claim writes the `mailGift` ledger entry.
   */
  30: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 31, sim: serializeState(s) };
  },
  /**
   * 31 to 32 (M5-08): the sim gains `guild`: no guild, no stash, no goals. A save made before has
   * never been in a guild, so nothing it holds is touched and the ledger has nothing to add.
   */
  31: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 32, sim: serializeState(s) };
  },
  /**
   * 32 to 33 (M5-30): the duel record gains the Pit wins and the Pit honor, both 0. A save made
   * before has won nothing in the Pit, so nothing is granted.
   */
  32: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 33, sim: serializeState(s) };
  },
  /**
   * 33 to 34 (M5-10): the sim gains `market`: no listings, prices that open at their targets on the
   * first hour played. A save made before has sold and bought nothing there, so the ledger is as it was.
   */
  33: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 34, sim: serializeState(s) };
  },
  /**
   * 34 to 35 (M5-11): the sim gains `calendar`, the last world event fired per kind. A save made
   * before has fired none, so the next slot of each fires at its time and nothing is replayed.
   */
  34: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 35, sim: serializeState(s) };
  },
  /**
   * 35 to 36 (M6-02): the sim gains `farm`, the reeve's field. A save made before has leased no
   * plot, tilled none and planted nothing, knows no seeds, and starts with a full can.
   */
  35: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 36, sim: serializeState(s) };
  },
  /**
   * 36 to 37 (M6-05): the sim gains `fishing`, the records page and the legend flag. A save made
   * before has landed nothing by the new rules, so there are no records and Old Gnarl is still out
   * there. Fish already in the bag were made by the ledger and stay.
   */
  36: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 37, sim: serializeState(s) };
  },
  /**
   * 37 to 38 (M6-07): the sim gains `home`, the pieces standing in the player's rooms. A save made
   * before has the inn room as it begins, a straw bed and a small chest, and the integrity rules
   * count that pair as made, so nothing the save holds is touched.
   */
  37: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 38, sim: serializeState(s) };
  },
  /**
   * 38 to 39 (M6-03): the sim gains `husbandry`, the pens at the reeve's field. A save made before
   * has leased no pen and keeps no animal. Eggs, milk and truffles already in the bag were made by
   * the ledger and stay.
   */
  38: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 39, sim: serializeState(s) };
  },
  /**
   * 39 to 40 (M6-25): the farm gains six plots at Millbrook, ids 6 to 11 in `farm.plots`. A save made
   * before has them empty and unleased, at soil 2. The reeve's field is untouched.
   */
  39: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 40, sim: serializeState(s) };
  },
  /**
   * 40 to 41 (M6-32): the avatar gains a quiver. Bows had no ammunition before, so every character
   * who owns a bow gets 200 plain arrows (a `grant` in the ledger) and no one is locked out. One
   * who owns none gets nothing, and their first bow brings 50.
   */
  40: (old) => {
    const s = deserializeState(old.sim);
    grantQuiverToBowOwners(s);
    return {
      ...old,
      schema: 41,
      sim: serializeState(s),
      ledger: s.ledger,
    };
  },
  /**
   * 41 to 42 (M6-13): the home gains `house`, the house plot the player owns. A save made before
   * owns none. The farm gains four garden plots (12 to 15), empty and unleased, at soil 2: they are
   * leased by owning the house. The inn room and every plot made before are untouched.
   */
  41: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 42, sim: serializeState(s) };
  },
  /**
   * 42 to 43 (POW-M6-11): the player's shop. A save from before has no license, rentals, stock,
   * clerk or sales, so it starts with an empty shop, and no ledger tallies for it. Market listings
   * made before carry no expiry hour and take one from the day they went up.
   */
  42: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 43, sim: serializeState(s) };
  },
  /**
   * 43 to 44 (POW-M6-09): friendships. A save from before has no points with anyone, no gifts,
   * no unlocks fired, no partner and an empty basket, so it starts with nobody befriended.
   */
  43: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 44, sim: serializeState(s) };
  },
  /**
   * 44 to 45 (POW-M6-06): taming. A save from before has no companions, an empty stable and no
   * memory of which creatures were hurt today, so nothing has been tamed.
   */
  44: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 45, sim: serializeState(s) };
  },
  /**
   * 45 to 46 (POW-M6-08): the homestead. A save from before has no deed and no structures, and the
   * field and pens grow by the plots and pens a homestead can hold, all empty and unleased.
   */
  45: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 46, sim: serializeState(s) };
  },
  /**
   * 46 to 47 (POW-M6-10): the harvest fair and Performance. A save from before has no tokens, no
   * ribbons, no songs played and no tips, and the ledger has no token tallies.
   */
  46: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 47, sim: serializeState(s) };
  },
  /**
   * 47 to 48 (POW-M7-02): automation. A save from before has done nothing counted as proof, has
   * no measured rates, no workers and no Routines, and has never been settled.
   */
  47: (old) => {
    const s = deserializeState(old.sim);
    return { ...old, schema: 48, sim: serializeState(s) };
  },
  /**
   * 48 to 49 (POW-M7-03): workers. The clerk of the stall becomes a hand on `sell`, with the days
   * already paid. A save with no clerk gains no worker.
   */
  48: (old) => {
    const s = deserializeState(old.sim);
    clerkToWorker(s);
    return { ...old, schema: 49, sim: serializeState(s) };
  },
  /** 49 to 50 (POW-M7-08): the automation section counts the worker time the Routines have worked. */
  49: (old) => {
    const s = deserializeState(old.sim);
    s.automation.active = 0;
    return { ...old, schema: 50, sim: serializeState(s) };
  },
  /** 50 to 51 (POW-M7-14): a chosen sleep is saved. An older save is awake. */
  50: (old) => {
    const s = deserializeState(old.sim);
    s.automation.sleep = null;
    return { ...old, schema: 51, sim: serializeState(s) };
  },
  /** 51 to 52 (POW-M7-05): the Tactics set is saved. An older save has none. */
  51: (old) => {
    const s = deserializeState(old.sim);
    s.automation.tactics = { rules: [] };
    return { ...old, schema: 52, sim: serializeState(s) };
  },
  /** 52 to 53 (POW-M7-06): Patrol is saved. An older save is not patrolling and has no Patrol kills. */
  52: (old) => {
    const s = deserializeState(old.sim);
    s.automation.patrol = newPatrol();
    // The summary gains the Patrol zone, kills and hours.
    return {
      ...old,
      schema: 53,
      sim: serializeState(s),
      summary: deriveSummary(s, old.playSeconds),
    };
  },
  /**
   * 53 to 54 (POW-M7-15): storage gains compartments. The shared chest is split by the filters into
   * the pantry, wardrobe and seed box the player owns; the rest stays in `general`. Nothing is
   * dropped.
   */
  53: (old) => {
    const s = deserializeState(old.sim);
    const caps = storageCaps(s);
    s.entities.comps.storage.forEach((st, i) => {
      if (st) s.entities.comps.storage[i] = splitStorage(st, caps);
    });
    return { ...old, schema: 54, sim: serializeState(s) };
  },
  /** 54 to 55 (POW-M8-02): hung lanterns are saved (tile, region, week). An older save has none hung. */
  54: (old) => {
    const s = deserializeState(old.sim);
    s.lanterns = [];
    return { ...old, schema: 55, sim: serializeState(s) };
  },
  /** 55 to 56 (POW-M8-05 part B): boats are saved (owned, hull, home dock, hold). An older save owns none. */
  55: (old) => {
    const s = deserializeState(old.sim);
    s.boats = newBoats();
    return { ...old, schema: 56, sim: serializeState(s) };
  },
  /** 56 to 57 (POW-M8-06 C2d): the market saves buy orders. An older save has none posted or filled. */
  56: (old) => {
    const s = deserializeState(old.sim);
    s.market.orders = [];
    s.market.orderFilled = {};
    return { ...old, schema: 57, sim: serializeState(s) };
  },
  /** 57 to 58 (POW-M8-06 C2e): the quay stalls remember today's purchases. An older save bought none. */
  57: (old) => {
    const s = deserializeState(old.sim);
    s.quay = newQuay();
    return { ...old, schema: 58, sim: serializeState(s) };
  },
  /**
   * 58 to 59 (POW-M8-09 part B): the third technique band. The ledger counts creatures picked from
   * Hide, which bounds what Pickpocket made. A creature may carry `picked`, a Stoneskin status the
   * hits it has left, and a projectile the statuses it inflicts; absent means none. An older save
   * has picked nothing.
   */
  58: (old) => {
    const s = deserializeState(old.sim);
    s.ledger.picks = {};
    // The save keeps a copy of the ledger beside the sim, and the two must agree.
    return { ...old, schema: 59, ledger: { ...old.ledger, picks: {} }, sim: serializeState(s) };
  },
  /**
   * 59 to 60: a one-time repair of the Old Brine bug (fixed in #285). Landing Old Brine set Old
   * Gnarl's mark too, and the validator then flagged the save FISH_RECORD. A save is cleared only
   * when that bug explains its flag: see {@link oldBrineRepair}.
   */
  59: (old) => ({ ...old, schema: 60, trust: oldBrineRepair(old) }),
  /**
   * 60 to 61: a one-time repair of two faults in the checks themselves (POW-M8-25). A request that
   * handed something over, and a request or Trial step half done, flagged an honest save. A save is
   * cleared only when those faults explain every reason it has: see {@link requestCheckRepair}.
   */
  60: (old) => ({ ...old, schema: 61, trust: requestCheckRepair(old) }),
  /**
   * 61 to 62 (POW-M8-10): a new avatar knows every start recipe, but an avatar made before tiers 2
   * to 4 came in never learned theirs (cobalt ingots, black pine and larch planks and the rest), so
   * an old save could gather the ore and not refine it. Every avatar gains the start recipes it
   * lacks, as 10 to 11 did; one that knew them already is unchanged.
   */
  61: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    return { ...old, schema: 62, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 62 to 63 (POW-M9-10A): the quiver counts five arrow tiers instead of three, the two new ones
   * empty, and every avatar gains the tier 5 and 6 start recipes. What was held stays as it was.
   */
  62: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    for (const a of raw.entities.comps.avatar)
      if (a?.quiver) while (a.quiver.n.length < ARROW_TIERS.length) a.quiver.n.push(0);
    return { ...old, schema: 63, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 63 to 64 (POW-M9-02): Sunken Mire. The save remembers the pools a cleanser holds clean, none in
   * an older one, and every avatar gains the region's start recipes.
   */
  63: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    return { ...old, schema: 64, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 64 to 65 (POW-M9-04): Frostspine. The save remembers how cold the avatar is, a tonic and a hand
   * warmer at work, and the best time down each sled run, none of it in an older one, and every
   * avatar gains the region's start recipes.
   */
  64: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    return { ...old, schema: 65, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 65 to 66 (POW-M9-10B): tiers 7 and 8. The quiver counts seven tiers of arrows, a character may
   * keep a dish of their own, a second draught and a second companion, none of them in an older
   * save, and every avatar gains the new start recipes.
   */
  65: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    for (const a of raw.entities.comps.avatar)
      if (a?.quiver) while (a.quiver.n.length < ARROW_TIERS.length) a.quiver.n.push(0);
    return { ...old, schema: 66, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 66 to 67 (POW-M9-18): caster cloth and charms deepen the Focus pool, so whoever wears one has its
   * pools worked out again, or the validator would find them short. Every avatar gains the first
   * wand, staff and spell rod recipes, and a wand's bolt in flight is marked plain (none in an older
   * one).
   */
  66: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    const sim = deserializeState(JSON.stringify(raw));
    for (const id of query(sim.entities, 'avatar', 'pools')) recomputePools(sim, id);
    return { ...old, schema: 67, sim: serializeState(sim) };
  },
  /**
   * 67 to 68 (POW-M9-06): the Glass Desert. The save remembers how many drinks the water skin holds,
   * none in an older one, and every avatar gains the region's start recipes.
   */
  67: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    return { ...old, schema: 68, sim: serializeState(deserializeState(JSON.stringify(raw))) };
  },
  /**
   * 68 to 69 (POW-M9-19): wands, staves and spell rods have signature moves of their own. The spell a
   * magic weapon used to lend the first button goes to a free one if it has no other, and the first
   * button takes the weapon's. A bolt in flight may be dim, and an Orb's bursts (none in an older one).
   */
  68: (old) => {
    const sim = deserializeState(old.sim);
    for (const id of query(sim.entities, 'avatar', 'fighter', 'combatant')) {
      const f = getComp(sim.entities, id, 'fighter');
      const weapon = WEAPONS[getComp(sim.entities, id, 'combatant')?.weapon ?? ''];
      if (!f || weapon?.family !== 'magic') continue;
      const lent = f.slots[0] ?? null;
      const free = f.slots.findIndex((s, i) => i > 0 && s === null);
      if (lent !== null && free > 0 && !f.slots.includes(lent, 1)) f.slots[free] = lent;
      syncSignature(sim, id);
    }
    return { ...old, schema: 69, sim: serializeState(sim) };
  },
  /**
   * 69 to 70 (POW-M9-08): the Crown. Every avatar knows the recipes it brings that need no teacher.
   * With it, a one-time repair of the fault fixed in #333, which flagged honest saves of players who had
   * been in other regions: see {@link travelRepair}.
   */
  69: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    return {
      ...old,
      schema: 70,
      sim: serializeState(deserializeState(JSON.stringify(raw))),
      trust: travelRepair(old),
    };
  },
  /**
   * 70 to 71 (POW-M9-22): caster cloth gives Health, so whoever wears it has its pools worked out
   * again, or the validator would find them short. Every avatar gains the first recipe of each
   * off-hand piece.
   */
  70: (old) => {
    const raw = JSON.parse(old.sim) as RawStart;
    learnStart(raw);
    const sim = deserializeState(JSON.stringify(raw));
    for (const id of query(sim.entities, 'avatar', 'pools')) recomputePools(sim, id);
    return { ...old, schema: 71, sim: serializeState(sim) };
  },
  /**
   * 71 to 72: a one-time repair of the check on what purchases cost (POW-M9-26). It knew no recipe
   * bought from a person, no price but Dawnmeadow's and no friend's discount, and flagged honest
   * saves PURCHASE_MISMATCH: see {@link purchaseRepair}.
   */
  71: (old) => ({ ...old, schema: 72, trust: purchaseRepair(old) }),
  // Old writing (POW-M10-02): a save from before has found none, and its state says nothing of it.
  72: (old) => ({ ...old, schema: 73 }),
  // The player's own piles, and what they led to (POW-M10-05 to 08): there were none, and reading says so.
  73: (old) => ({ ...old, schema: 74 }),
  // The shapes (POW-M10-09): which one is on is said only while one is, so there is nothing to change.
  74: (old) => ({ ...old, schema: 75 }),
  /**
   * 75 to 76 (POW-M9-29): a one-time repair of two faults that flagged honest saves. The check on
   * slotted techniques asked what was in hand now: see {@link heldRepair}. And Health, Stamina and
   * Focus were not worked out again when a Path was earned, worn or taken off, or a broken piece was
   * mended while worn: see {@link refitPools}.
   */
  75: (old) => {
    const trust = heldRepair(old);
    const sim = deserializeState(old.sim);
    return refitPools(sim)
      ? { ...old, schema: 76, sim: serializeState(sim), trust }
      : { ...old, schema: 76, trust };
  },
  /**
   * 76 to 77 (POW-M11-07): what the player has done in the Unwritten (`SimState.far`), and coin and goods
   * from its finds in the ledger. Nobody has been there yet, so an older save has none of either.
   */
  76: (old) => ({ ...old, schema: 77 }),
  /**
   * 77 to 78 (POW-M9-32): a one-time repair of the check on paces measured by hand, which was set by a
   * slow bot and flagged honest saves ROUTINE_RATE_CEILING: see {@link rateRepair}. And a craft's pace
   * counts crafts, as a Routine does, where it counted what came of them: see {@link countCrafts}.
   */
  77: (old) => {
    const trust = rateRepair(old);
    const sim = deserializeState(old.sim);
    return countCrafts(sim)
      ? { ...old, schema: 78, sim: serializeState(sim), trust }
      : { ...old, schema: 78, trust };
  },
  /**
   * 78 to 79 (POW-M12-20): a second slot for an accessory, empty in an older save. A belt adds Health
   * now, so the pools are worked out again.
   */
  78: (old) => {
    const raw = JSON.parse(old.sim) as RawWorn;
    for (const inv of raw.entities.comps.inventory)
      if (inv) inv.equipment = { ...inv.equipment, accessory2: null };
    const sim = deserializeState(JSON.stringify(raw));
    for (const id of query(sim.entities, 'avatar', 'pools')) recomputePools(sim, id);
    return { ...old, schema: 79, sim: serializeState(sim) };
  },
  /**
   * 79 to 80 (POW-M11-06B and 09): land claimed in the Unwritten, the plots and pens there, and what towns
   * still want. Empty in an older save, where the homestead stays as it stood.
   */
  79: (old) => ({ ...old, schema: 80, sim: serializeState(deserializeState(old.sim)) }),
  /**
   * 80 to 81 (POW-M11-05 and 08): the lands walked, the great foes, and more of what was come to out in the
   * Unwritten, each left out of a save until there is some. A claim made before has no land written down, so
   * its workers go on as they were.
   */
  80: (old) => ({ ...old, schema: 81, sim: serializeState(deserializeState(old.sim)) }),
  /**
   * 81 to 82 (POW-M12-36): the drops in the dungeons could be walked over, so a save may stand on one, or
   * past one with no way back. Whoever is in such a dungeon wakes at its way in, once (`offTheDrops`).
   */
  81: (old) => {
    const sim = deserializeState(old.sim);
    sim.overDrops = true;
    return { ...old, schema: 82, sim: serializeState(sim) };
  },
  /**
   * 82 to 83 (POW-M12-35): a plan for the player's land, which nobody has yet. A homestead's Waystone had no
   * name, so the map never offered a trip to it: whoever built one has it among their stones.
   */
  82: (old) => {
    const state = deserializeState(old.sim);
    if (state.homestead.built.some((b) => b.kind === 'waystone')) {
      const key = stoneKey('dawnmeadow', 'homestead');
      if (!state.map.waystones.includes(key)) state.map.waystones.push(key);
    }
    return { ...old, schema: 83, sim: serializeState(state) };
  },
};

/** The part of a raw sim that the second accessory slot touches. */
interface RawWorn {
  entities: { comps: { inventory: ({ equipment: Record<string, unknown> } | null)[] } };
}

/** The part of a raw sim that `learnStart` and the arrow tiers touch. */
interface RawStart {
  entities: {
    comps: {
      inventory: ({ recipes: string[] } | null)[];
      avatar: ({ quiver?: { n: number[] } } | null)[];
    };
  };
}

/** Every avatar gains the start recipes it lacks, in the recipe table's order. */
function learnStart(raw: RawStart): void {
  const start = Object.values(RECIPES)
    .filter((r) => r.learn === 'start')
    .map((r) => r.id);
  for (const inv of raw.entities.comps.inventory)
    if (inv) for (const id of start) if (!inv.recipes.includes(id)) inv.recipes.push(id);
}

/**
 * The trust a save has after the Old Brine repair. It goes back to Intact only when FISH_RECORD is
 * its one and only reason and the save holds Old Brine's record and none of Old Gnarl's, the mark
 * the bug left. Every other save keeps its trust as it is. The validator runs again straight after
 * the migration on every load, so a fish record that is wrong for any other reason flags it again.
 */
export function oldBrineRepair(old: SavePlain): Trust {
  const t = old.trust;
  if (t.state !== 'flagged' || t.reasons.length !== 1 || t.reasons[0] !== 'FISH_RECORD') return t;
  let records: Record<string, unknown> | undefined;
  try {
    const raw = JSON.parse(old.sim) as { fishing?: { records?: Record<string, unknown> } };
    records = raw.fishing?.records ?? undefined;
  } catch {
    return t;
  }
  const byBrine =
    records !== undefined &&
    records['item.old_brine'] !== undefined &&
    records['item.old_gnarl'] === undefined;
  return byBrine ? intact() : t;
}

/**
 * What the validator said of an honest save while the content of the regions its goods came from was
 * not loaded (fixed in #333): the rules that ask a region's pack what a creature drops, what a request
 * is or pays, and what a rumor points to, or that fail outright without it. The two about coin go by
 * how many shopkeepers and requests there are to earn it from.
 */
const TRAVEL_REASONS: ReadonlySet<string> = new Set([
  'MALFORMED_STATE',
  'REQUEST_STATE',
  'RENOWN_RANGE',
  'MAP_STATE',
  'ITEM_SOURCE_LOCKED',
  'LOOT_WITHOUT_KILL',
  'REQUEST_PAYOUT_MISMATCH',
  'REQUEST_REWARD_UNMATCHED',
  'SALE_RATE',
  'COIN_IMPLAUSIBLE',
]);

/**
 * The trust a save has after that repair. It goes back to Intact only when every reason is one the
 * fault gave and the player has been out of Dawnmeadow. Every other save keeps its trust. The validator
 * runs again straight after the migration, now with every region loaded, so a save that is wrong for
 * any other cause is flagged again at once.
 */
export function travelRepair(old: SavePlain): Trust {
  const t = old.trust;
  if (t.state !== 'flagged' || t.reasons.length === 0) return t;
  if (!t.reasons.every((r) => TRAVEL_REASONS.has(r))) return t;
  return needsEveryRegion(old) ? intact() : t;
}

/** The requests that hand something over when taken, as of schema 60. */
const GIVING_V60 = ['request.pilgrim_errand', 'request.rw_relight', 'request.lamp_watch'];

/** The requests with a step whose half-done count the checks of schema 60 took for a fault. */
const COUNTED_V60 = [
  'request.readings_wren',
  'request.stock_stalls',
  'request.pages_map',
  'request.ww_squirrels',
  'request.ww_chart_sinks',
  'request.ww_ring_readings',
  'request.ww_bough_stock',
  'request.road_marks',
  'request.road_end',
  'request.seat_rival',
];

/** The Trials with the same fault, by id while open and by key once passed. */
const TRIALS_V60 = [
  ['trial.farming.15', 'skill.farming@15'],
  ['trial.cartography.15', 'skill.cartography@15'],
  ['trial.taming.30', 'skill.taming@30'],
  ['trial.taming.50', 'skill.taming@50'],
  ['trial.cartography.30', 'skill.cartography@30'],
  ['trial.farming.30', 'skill.farming@30'],
].flat();

/**
 * The trust a save has after the request check repair. It goes back to Intact only when each of its
 * reasons is one the faulty checks gave and the save holds what set them off: a request that hands
 * something over for REQUEST_REWARD_UNMATCHED, a counted one for REQUEST_STATE. Every other save
 * keeps its trust as it is. The validator, now right, runs again straight after the migration, so
 * a save that is wrong for any reason still in it is flagged again.
 */
export function requestCheckRepair(old: SavePlain): Trust {
  const t = old.trust;
  if (t.state !== 'flagged' || t.reasons.length === 0) return t;
  const has = (ids: readonly string[]): boolean => ids.some((id) => old.sim.includes(`"${id}"`));
  const explained = t.reasons.every(
    (r) =>
      (r === 'REQUEST_REWARD_UNMATCHED' && has(GIVING_V60)) ||
      (r === 'REQUEST_STATE' && has(COUNTED_V60)) ||
      (r === 'TRIAL_PROGRESS_ORPHAN' && has(TRIALS_V60)),
  );
  return explained ? intact() : t;
}

/**
 * The trust a save has after the purchase check repair. PURCHASE_MISMATCH is put down to the fault
 * only when the save holds what set it off: coin spent on a recipe with one for sale known, or coin
 * spent in shops by a player who has left Dawnmeadow or made a friend. Any reasons beside it must be
 * ones an earlier repair would have cleared, had this mark not stood in its way. Every other save
 * keeps its trust. The validator, now right, runs again straight after the migration, so a save that
 * is wrong for any reason still in it is flagged again.
 */
export function purchaseRepair(old: SavePlain): Trust {
  const t = old.trust;
  if (t.state !== 'flagged' || !t.reasons.includes('PURCHASE_MISMATCH')) return t;
  let explained: boolean;
  try {
    const s = deserializeState(old.sim);
    const spent = s.ledger.coinSpent;
    const recipes = s.entities.comps.inventory.flatMap((i) => i?.recipes ?? []);
    const friend = Object.values(s.friends.points).some((n) => n >= FRIENDSHIP.heartAt[0]);
    explained =
      ((spent.recipe ?? 0) > 0 && recipes.some((id) => RECIPES[id] && forSale(RECIPES[id]))) ||
      ((spent.purchase ?? 0) > 0 && (needsEveryRegion(old) || friend));
  } catch {
    return t;
  }
  if (!explained) return t;
  const rest = t.reasons.filter((r) => r !== 'PURCHASE_MISMATCH');
  if (rest.length === 0) return intact();
  const without: SavePlain = { ...old, trust: { ...t, reasons: rest } };
  return [oldBrineRepair, requestCheckRepair, travelRepair].some(
    (repair) => repair(without).state === 'intact',
  )
    ? intact()
    : t;
}

const POOLS = ['hpMax', 'staMax', 'focMax'] as const;

/** What a Path's gift adds to a pool. */
const poolGift = (path: string, k: (typeof POOLS)[number]): number =>
  modAdd(PATHS[path]?.gift ?? [], k);

/** True if any of the player's goods, held now or once, is one `is` says yes to. */
const everMade = (s: SimState, is: (item: string) => boolean): boolean =>
  Object.values(s.ledger.itemsMade).some((made) => Object.keys(made).some(is));

/** A weapon with a move of its own that comes with it: a staff, a wand or a spell rod. */
const lendsMove = (item: string): boolean => {
  const sig = WEAPONS[ITEMS[item]?.equip?.weapon ?? '']?.signature;
  return !!sig && TECHNIQUES[sig]?.requires?.weapon !== undefined;
};

/** Gear that raises a pool, and does less of it once it is broken. */
const poolGear = (item: string): boolean => {
  const def = ITEMS[item];
  return (
    def?.durability !== undefined &&
    POOLS.some((k) => (def.equip?.mods ?? []).some((m) => m.stat === k))
  );
};

/** What each fault of schema 75 needs to have happened, by the reason it gave. */
const HELD_FAULTS: Record<string, (s: SimState) => boolean> = {
  // A button or the other loadout kept the move of a magic weapon put away: so there was such a weapon.
  // Nothing more is asked, since the move may be gone from the buttons by now. Anything held was made
  // (ITEMS_EXCEED_MADE), so the ledger knows of it wherever it came from.
  TECHNIQUE_UNKNOWN: (s) => everMade(s, lendsMove),
  // A Path or a mended piece changed a pool.
  POOL_MAX_MISMATCH: (s) =>
    everMade(s, poolGear) ||
    s.entities.comps.paths.some((p) => p?.earned.some((id) => POOLS.some((k) => poolGift(id, k)))),
};

/**
 * The trust a save has after the repair of the checks on what is held and worn. A reason is put down to
 * its fault only when the save holds what set it off. Any reasons beside it must be ones an earlier
 * repair would have cleared, had this mark not stood in its way. Every other save keeps its trust. The
 * validator, now right, runs again straight after the migration, so a save that is wrong for any
 * reason still in it is flagged again.
 */
export function heldRepair(old: SavePlain): Trust {
  const t = old.trust;
  if (t.state !== 'flagged' || !t.reasons.some((r) => HELD_FAULTS[r])) return t;
  let rest: Trust['reasons'];
  try {
    const s = deserializeState(old.sim);
    rest = t.reasons.filter((r) => !HELD_FAULTS[r]?.(s));
  } catch {
    return t;
  }
  if (rest.length === 0) return intact();
  if (rest.length === t.reasons.length) return t;
  const without: SavePlain = { ...old, trust: { ...t, reasons: rest } };
  return [oldBrineRepair, requestCheckRepair, travelRepair, purchaseRepair].some(
    (repair) => repair(without).state === 'intact',
  )
    ? intact()
    : t;
}

/**
 * Works a player's pools out again where the fault left them behind. Only a maximum the fault can give
 * is changed: one below what is due, or above it by no more than the gifts of earned Paths not worn. A
 * maximum that is higher still is left for the validator to find. Returns whether anything changed.
 */
export function refitPools(sim: SimState): boolean {
  let changed = false;
  for (const id of query(sim.entities, 'avatar', 'pools')) {
    const p = getComp(sim.entities, id, 'pools');
    if (!p) continue;
    const was = { ...p };
    recomputePools(sim, id);
    const paths = getComp(sim.entities, id, 'paths');
    const off = (paths?.earned ?? []).filter((x) => !paths?.worn.includes(x));
    const over = POOLS.some(
      (k) => was[k] > p[k] + off.reduce((n, path) => n + poolGift(path, k), 0),
    );
    if (over) Object.assign(p, was);
    else changed ||= POOLS.some((k) => was[k] !== p[k]);
  }
  return changed;
}

/**
 * The trust a save has after the repair of the check on paces measured by hand. The check is now right
 * and runs again straight after the migration, so a pace nobody could reach flags the save again. Any
 * reasons beside it must be ones an earlier repair would have cleared, had this mark not stood in its
 * way. Every other save keeps its trust.
 */
export function rateRepair(old: SavePlain): Trust {
  const t = old.trust;
  const rest = t.reasons.filter((r) => r !== 'ROUTINE_RATE_CEILING');
  if (t.state !== 'flagged' || rest.length === t.reasons.length) return t;
  if (rest.length === 0) return intact();
  const without: SavePlain = { ...old, trust: { ...t, reasons: rest } };
  return [oldBrineRepair, requestCheckRepair, travelRepair, purchaseRepair, heldRepair].some(
    (repair) => repair(without).state === 'intact',
  )
    ? intact()
    : t;
}

/**
 * Turns the pace of every craft that makes several at once from pieces into crafts. Returns whether
 * there was one. A pace that is not honest stays too high by as much as it was.
 */
export function countCrafts(sim: SimState): boolean {
  let changed = false;
  for (const [key, r] of Object.entries(sim.automation.rates)) {
    const n = key.startsWith('craft:') ? (RECIPES[key.slice('craft:'.length)]?.qty ?? 1) : 1;
    if (n <= 1) continue;
    for (const w of r.windows) w.u /= n;
    r.cu /= n;
    r.rate = Math.round(r.rate / n);
    r.xpPerKilo *= n;
    changed = true;
  }
  return changed;
}

/** Every hint that existed in schema 2, marked as seen for a save made before hints existed. */
const HINT_IDS_V1: string[] = [
  'hint.move',
  'hint.lock',
  'hint.dodge',
  'hint.technique',
  'hint.gather',
  'hint.cook',
  'hint.menu',
];

/** Brings a save up to the current schema. Throws for a save from the future or a missing step. */
export function migrate(
  plain: SavePlain,
  table: Record<number, (old: SavePlain) => SavePlain> = MIGRATIONS,
  target: number = CURRENT_SCHEMA,
): SavePlain {
  if (plain.schema > target) throw new Error(`save schema ${plain.schema} is newer than ${target}`);
  let cur = plain;
  while (cur.schema < target) {
    const step = table[cur.schema];
    if (!step) throw new Error(`no migration from schema ${cur.schema}`);
    const next = step(cur);
    if (next.schema !== cur.schema + 1)
      throw new Error(`migration from ${cur.schema} produced schema ${next.schema}`);
    cur = next;
  }
  return cur;
}
