import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRIENDSHIP as F } from '../../src/content/balance/people';
import { DIALOGUES } from '../../src/content/dialogue';
import { FRIEND_DEFS } from '../../src/content/people/friends';
import { SCENE_LIST } from '../../src/content/people/scenes';
import { PEOPLE } from '../../src/content/people';
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { JsonCodec } from '../../src/save/codec';
import { validateSave } from '../../src/save/integrity';
import { MIGRATIONS, migrate } from '../../src/save/migrations';
import { CURRENT_SCHEMA, type SavePlain } from '../../src/save/types';
import { createAvatar } from '../../src/sim/avatar';
import {
  addPoints,
  askHelp,
  askPartner,
  endPartner,
  giftKind,
  giveGift,
  heartsFor,
  heartsOf,
  helpReady,
  onFestival,
  onTalkTo,
  partnerSystem,
  pendingScene,
  seeScene,
} from '../../src/sim/friendship';
import { DAY_TICKS } from '../../src/sim/farming';
import { countItem, give } from '../../src/sim/items';
import { startNode } from '../../src/sim/journal';
import { getComp } from '../../src/sim/kernel/entities';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { createDemoState, deserializeState, hashState, type SimState } from '../../src/sim/state';
import { REQUESTS } from '../../src/content/requests';
import { AUTHORED_TRIALS } from '../../src/content/skills/dawnmeadowTrials';
import { NPCS } from '../../src/content/dialogue';
import type { Effect } from '../../src/content/dialogue/types';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';
import { plainFor } from '../support/saves';

function rig(npc = 'npc.smith'): { s: SimState; me: number } {
  const s = createDemoState(11, 0);
  const me = createAvatar(s, 0, 0);
  spawnNpc(s, npc, 0, 0);
  s.worldTick = 5 * DAY_TICKS;
  return { s, me };
}

const events = (s: SimState, type: string): unknown[] =>
  s.events.list.filter((e) => e.type === type);

describe('hearts and points (POW-M6-09)', () => {
  it('five hearts at the thresholds, no more', () => {
    expect(F.hearts).toHaveLength(5);
    expect(heartsFor(0)).toBe(0);
    F.hearts.forEach((t, i) => {
      expect(heartsFor(t - 1)).toBe(i);
      expect(heartsFor(t)).toBe(i + 1);
    });
    expect(heartsFor(10_000)).toBe(5);
  });

  it('a talk adds points once per in-game day', () => {
    const { s, me } = rig();
    onTalkTo(s, me, 'npc.smith');
    onTalkTo(s, me, 'npc.smith');
    expect(s.friends.pts['npc.smith']).toBe(F.talk);
    s.worldTick += DAY_TICKS;
    onTalkTo(s, me, 'npc.smith');
    expect(s.friends.pts['npc.smith']).toBe(F.talk * 2);
    expect(s.friends.met).toContain('npc.smith');
  });

  it('a gift lands as loved, liked, neutral or disliked, once per person per day', () => {
    const { s, me } = rig();
    const d = FRIEND_DEFS['npc.smith']!;
    give(s, me, d.loved[0]!, 3, 'dialogue');
    give(s, me, d.liked[0]!, 3, 'dialogue');
    give(s, me, d.disliked[0]!, 3, 'dialogue');
    expect(giftKind('npc.smith', d.loved[0]!)).toBe('loved');
    expect(giveGift(s, me, 'npc.smith', d.loved[0]!)).toBe(true);
    expect(s.friends.pts['npc.smith']).toBe(F.gift.loved);
    // A second gift the same day is refused and costs nothing.
    expect(giveGift(s, me, 'npc.smith', d.liked[0]!)).toBe(false);
    expect(s.friends.pts['npc.smith']).toBe(F.gift.loved);
    s.worldTick += DAY_TICKS;
    expect(giveGift(s, me, 'npc.smith', d.liked[0]!)).toBe(true);
    expect(s.friends.pts['npc.smith']).toBe(F.gift.loved + F.gift.liked);
    s.worldTick += DAY_TICKS;
    expect(giveGift(s, me, 'npc.smith', d.disliked[0]!)).toBe(true);
    expect(s.friends.pts['npc.smith']).toBe(F.gift.loved + F.gift.liked + F.gift.disliked);
    const inv = getComp(s.entities, me, 'inventory')!;
    expect(countItem(inv, d.loved[0]!)).toBe(2);
  });

  it('points never go below nothing, and a gift needs the person near and the item in the bag', () => {
    const { s, me } = rig();
    const d = FRIEND_DEFS['npc.smith']!;
    expect(giveGift(s, me, 'npc.smith', d.loved[0]!)).toBe(false);
    give(s, me, d.disliked[0]!, 1, 'dialogue');
    giveGift(s, me, 'npc.smith', d.disliked[0]!);
    expect(s.friends.pts['npc.smith']).toBe(0);
    const far = rig('npc.cook');
    give(far.s, far.me, 'item.salt', 1, 'dialogue');
    expect(giveGift(far.s, far.me, 'npc.smith', 'item.salt')).toBe(false);
  });

  it('every unlock fires once, at its heart, however the points arrive', () => {
    const { s, me } = rig();
    for (const npc of Object.keys(FRIEND_DEFS)) {
      addPoints(s, me, npc, 1000);
      addPoints(s, me, npc, 1000);
    }
    const unlocks = events(s, 'friendUnlock') as { npc: string; level: number }[];
    expect(unlocks).toHaveLength(Object.keys(FRIEND_DEFS).length * 3);
    for (const npc of Object.keys(FRIEND_DEFS))
      expect(unlocks.filter((u) => u.npc === npc).map((u) => u.level)).toEqual([1, 3, 5]);
    // Heart 3 taught the recipe.
    const inv = getComp(s.entities, me, 'inventory')!;
    for (const d of Object.values(FRIEND_DEFS))
      if (d.recipe) expect(inv.recipes).toContain(d.recipe);
  });

  it('the festival pays once per festival', () => {
    const { s, me } = rig();
    onFestival(s, me, 10);
    onFestival(s, me, 10);
    expect(s.friends.pts['npc.smith']).toBe(F.fair);
    onFestival(s, me, 11);
    expect(s.friends.pts['npc.smith']).toBe(F.fair * 2);
  });
});

describe('heart events', () => {
  it('a scene is pending at its hearts, plays once, and a talk starts at it', () => {
    const { s, me } = rig('npc.smith');
    expect(pendingScene(s, 'scene.smith.2')).toBe(false);
    addPoints(s, me, 'npc.smith', F.hearts[1]!);
    expect(heartsOf(s, 'npc.smith')).toBe(2);
    expect(pendingScene(s, 'scene.smith.2')).toBe(true);
    expect(pendingScene(s, 'scene.smith.4')).toBe(false);
    // The scene waits for its phase. Find a tick in the day it names.
    const sc = SCENE_LIST.find((x) => x.id === 'scene.smith.2')!;
    let found = false;
    for (let t = 0; t < DAY_TICKS && !found; t += 600) {
      s.worldTick = 5 * DAY_TICKS + t;
      if (startNode(s, me, 'npc.smith') === 'fs.scene.smith.2.0') found = true;
    }
    expect(sc.phases).toBeDefined();
    expect(found).toBe(true);
    seeScene(s, me, 'scene.smith.2');
    seeScene(s, me, 'scene.smith.2');
    expect(events(s, 'sceneSeen')).toHaveLength(1);
    expect(pendingScene(s, 'scene.smith.2')).toBe(false);
  });
});

describe('help at five hearts', () => {
  it('is locked until five hearts and then once per period', () => {
    const { s, me } = rig('npc.guard');
    expect(helpReady(s, 'npc.guard')).toBe(false);
    addPoints(s, me, 'npc.guard', F.hearts[4]!);
    expect(helpReady(s, 'npc.guard')).toBe(true);
    expect(askHelp(s, me, 'npc.guard')).toBe(true);
    expect(askHelp(s, me, 'npc.guard')).toBe(false);
    s.worldTick += DAY_TICKS;
    expect(askHelp(s, me, 'npc.guard')).toBe(true);
  });
});

describe('the partner (POW-M6-09)', () => {
  const ready = (npc: string, house: number): { s: SimState; me: number } => {
    const r = rig(npc);
    addPoints(r.s, r.me, npc, 1000);
    for (const sc of SCENE_LIST) if (sc.npc === npc) seeScene(r.s, r.me, sc.id);
    give(r.s, r.me, F.token, 1, 'craft');
    r.s.home.house = house;
    return r;
  };

  it('without a house they wait, and nothing is spent', () => {
    const { s, me } = ready('npc.carpenter', 0);
    expect(askPartner(s, me, 'npc.carpenter')).toBe(false);
    expect(s.friends.partner).toBeNull();
    expect(events(s, 'partnerWaits')).toHaveLength(1);
    expect(getComp(s.entities, me, 'inventory')!.slots.some((x) => x?.item === F.token)).toBe(true);
  });

  it('only the flagged are asked, and only at five hearts with the scene seen and a token', () => {
    const a = ready('npc.smith', 1);
    expect(askPartner(a.s, a.me, 'npc.smith')).toBe(false);
    const b = rig('npc.carpenter');
    give(b.s, b.me, F.token, 1, 'craft');
    b.s.home.house = 1;
    expect(askPartner(b.s, b.me, 'npc.carpenter')).toBe(false);
    addPoints(b.s, b.me, 'npc.carpenter', 1000);
    expect(askPartner(b.s, b.me, 'npc.carpenter')).toBe(false);
    seeScene(b.s, b.me, 'scene.carpenter.5');
    expect(askPartner(b.s, b.me, 'npc.carpenter')).toBe(true);
    expect(b.s.friends.partner?.id).toBe('npc.carpenter');
    expect(getComp(b.s.entities, b.me, 'inventory')!.slots.some((x) => x?.item === F.token)).toBe(
      false,
    );
  });

  it('the routine waters the kitchen garden for every day away, and never runs without a house', () => {
    const { s, me } = ready('npc.tinker', 1);
    expect(askPartner(s, me, 'npc.tinker')).toBe(true);
    const plot = s.farm.plots[12]!;
    plot.crop = 'crop.turnip';
    plot.tilled = true;
    plot.paidUntil = Number.MAX_SAFE_INTEGER;
    plot.at = s.worldTick;
    plot.planted = s.worldTick;
    // Three days pass with the game closed.
    s.worldTick += 3 * DAY_TICKS;
    partnerSystem(s);
    expect(s.friends.partner!.routineDay).toBe(8);
    expect(plot.watered).toBeGreaterThan(5 * DAY_TICKS);
    expect(events(s, 'partnerSays').length).toBeGreaterThan(0);
    // Once a day only.
    const n = events(s, 'partnerSays').length;
    partnerSystem(s);
    expect(events(s, 'partnerSays')).toHaveLength(n);
    // Selling the house is not a thing, but a state with none runs nothing.
    const none = ready('npc.tinker', 1);
    askPartner(none.s, none.me, 'npc.tinker');
    none.s.home.house = 0;
    none.s.worldTick += 2 * DAY_TICKS;
    const before = JSON.stringify(none.s.friends);
    partnerSystem(none.s);
    expect(JSON.stringify(none.s.friends)).toBe(before);
  });

  it('ending it is kind: the hearts stay', () => {
    const { s, me } = ready('npc.carpenter', 1);
    askPartner(s, me, 'npc.carpenter');
    const pts = s.friends.pts['npc.carpenter'];
    expect(endPartner(s, me)).toBe(true);
    expect(s.friends.partner).toBeNull();
    expect(s.friends.pts['npc.carpenter']).toBe(pts);
  });
});

describe('the friendship content', () => {
  const people = Object.keys(PEOPLE);

  it('all 16 people have a track, with 3 loved, 5 liked, 2 disliked, all real and distinct', () => {
    expect(people).toHaveLength(16);
    for (const npc of people) {
      const d = FRIEND_DEFS[npc]!;
      expect(d, npc).toBeDefined();
      expect(d.loved).toHaveLength(3);
      expect(d.liked).toHaveLength(5);
      expect(d.disliked).toHaveLength(2);
      const all = [...d.loved, ...d.liked, ...d.disliked];
      expect(new Set(all).size, npc).toBe(all.length);
      for (const i of all) expect(ITEMS[i], `${npc} ${i}`).toBeDefined();
      // The schedule data's likes are the start of the liked set.
      expect(d.liked.slice(0, 3)).toEqual([...PEOPLE[npc]!.likes]);
      if (d.recipe) expect(RECIPES[d.recipe], d.recipe).toBeDefined();
      expect(d.deeds.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('32 scenes at 2 and 4 hearts, of 4 to 8 lines each, and one partner scene per partner', () => {
    const normal = SCENE_LIST.filter((s) => !s.partner);
    expect(normal).toHaveLength(32);
    for (const npc of people) {
      expect(
        normal
          .filter((s) => s.npc === npc)
          .map((s) => s.hearts)
          .sort(),
      ).toEqual([2, 4]);
    }
    for (const s of SCENE_LIST) {
      expect(s.lines.length, s.id).toBeGreaterThanOrEqual(4);
      expect(s.lines.length, s.id).toBeLessThanOrEqual(8);
      for (const l of s.lines) expect(l, s.id).not.toContain('—');
    }
    const partners = Object.values(FRIEND_DEFS).filter((d) => d.partner);
    for (const p of partners)
      expect(SCENE_LIST.filter((s) => s.npc === p.npc && s.partner)).toHaveLength(1);
  });

  it('the partner flag is Pell and Juniper only', () => {
    expect(
      Object.values(FRIEND_DEFS)
        .filter((d) => d.partner)
        .map((d) => d.npc)
        .sort(),
    ).toEqual(['npc.carpenter', 'npc.tinker']);
  });

  it('the dialogue with friendship in it still validates', () => {
    expect(validateDialogue(DIALOGUES)).toEqual([]);
  });
});

describe('schema 43 to 44 (POW-M6-09)', () => {
  const f = JSON.parse(
    readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-43.json'), 'utf8'),
  ) as { plain: SavePlain; expectedHash: string };

  it('gives an old save no friends, and nothing else changes', async () => {
    expect(f.plain.schema).toBe(43);
    expect(JSON.parse(f.plain.sim)).not.toHaveProperty('friends');
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const at44 = migrate(plain, MIGRATIONS, 44);
    expect(at44.schema).toBe(44);
    const s = deserializeState(at44.sim);
    expect(s.friends.pts).toEqual({});
    expect(s.friends.partner).toBeNull();
    delete (s as { friends?: unknown }).friends;
    delete (s as { fair?: unknown }).fair;
    expect(hashState(s)).toBe(f.expectedHash);
  });

  it('reaches the current schema and passes every integrity layer', async () => {
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const now = migrate(plain);
    expect(now.schema).toBe(CURRENT_SCHEMA);
    expect(validateSave(now).reasons).toEqual([]);
  });

  it('friends round trip through a save', () => {
    const { s, me } = rig();
    addPoints(s, me, 'npc.smith', 50);
    s.friends.seen.push('scene.smith.2');
    const back = deserializeState(plainFor(s).sim);
    expect(back.friends).toEqual(s.friends);
  });
});

/** Every person a request, thread step, Trial or delivery names. */
function named(): Set<string> {
  const out = new Set<string>();
  for (const r of Object.values(REQUESTS)) {
    if ('npc' in r.giver) out.add(r.giver.npc);
    for (const sol of r.solutions)
      for (const st of sol.steps) {
        if (st.kind === 'talk') out.add(st.npc);
        const o = st as { npc?: string; to?: string };
        if (typeof o.npc === 'string') out.add(o.npc);
        if (typeof o.to === 'string' && o.to.startsWith('npc.')) out.add(o.to);
      }
  }
  return out;
}

describe('the partner rule (design/13 section 7)', () => {
  const partners = Object.values(FRIEND_DEFS)
    .filter((d) => d.partner)
    .map((d) => d.npc);

  it('no flagged person is named by a request, thread step or delivery, and none gives a request', () => {
    const names = named();
    for (const p of partners) expect(names.has(p), p).toBe(false);
    for (const p of partners) {
      const fx: Effect[] = Object.values(DIALOGUES[p]!.nodes).flatMap((n) => [
        ...(n.do ?? []),
        ...(n.choices ?? []).flatMap((c) => c.do ?? []),
      ]);
      expect(
        fx.filter((e) => 'startRequest' in e || 'turnIn' in e),
        p,
      ).toEqual([]);
    }
  });

  it('their only fixed duty is a Trial at their own workplace', () => {
    for (const p of partners) {
      const trials = AUTHORED_TRIALS.filter((t) => t.giver === p);
      expect(trials.length, p).toBeGreaterThan(0);
      expect(PEOPLE[p]!.work, p).toBe(PEOPLE[p]!.home);
    }
  });

  it('the test fails if a person who is named gets flagged', () => {
    const names = named();
    const flagged = Object.values(FRIEND_DEFS).filter((d) => names.has(d.npc) && d.partner);
    expect(flagged).toEqual([]);
    // Every person a request names is a real person, and none of them is flagged.
    for (const n of names) if (n.startsWith('npc.')) expect(NPCS[n], n).toBeDefined();
  });

  it('with a partner moved in, every request, Trial and thread can still be started and finished', () => {
    const r = rig('npc.carpenter');
    addPoints(r.s, r.me, 'npc.carpenter', 1000);
    for (const sc of SCENE_LIST) if (sc.npc === 'npc.carpenter') seeScene(r.s, r.me, sc.id);
    give(r.s, r.me, F.token, 1, 'craft');
    r.s.home.house = 1;
    const before = r.s.entities.comps.npc.filter(Boolean).map((n) => n!.id);
    expect(askPartner(r.s, r.me, 'npc.carpenter')).toBe(true);
    // Nobody leaves the world to move in: the people the work depends on are where they were.
    expect(r.s.entities.comps.npc.filter(Boolean).map((n) => n!.id)).toEqual(before);
    for (const q of Object.values(REQUESTS)) {
      if ('npc' in q.giver) {
        expect(q.giver.npc).not.toBe('npc.carpenter');
        expect(q.giver.npc).not.toBe('npc.tinker');
        // The giver can offer it: some node or door starts it.
        const fx = Object.values(DIALOGUES[q.giver.npc]!.nodes).flatMap((n) =>
          (n.choices ?? []).flatMap((c) => c.do ?? []),
        );
        if (q.kind === 'authored')
          expect(
            fx.some((e) => 'startRequest' in e && e.startRequest === q.id),
            q.id,
          ).toBe(true);
      }
    }
    for (const t of AUTHORED_TRIALS) {
      const fx = Object.values(DIALOGUES[t.giver]!.nodes).flatMap((n) =>
        (n.choices ?? []).flatMap((c) => c.do ?? []),
      );
      expect(
        fx.some((e) => 'offerTrial' in e),
        t.giver,
      ).toBe(true);
    }
  });
});
