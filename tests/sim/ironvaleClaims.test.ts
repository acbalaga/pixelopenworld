import { describe, expect, it } from 'vitest';
import { AUTOMATION as A } from '../../src/content/balance/automation';
import { ACTIVITIES } from '../../src/content/automation/activities';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { DIALOGUES } from '../support/content';
import { CLAIMS, claimKinds, claimRegion } from '../../src/content/world/claims';
import { IRONVALE_MINES, MINE_ROW, SHAFT_MOUTHS } from '../../src/content/world/mines/ironvale';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { buyClaim } from '../../src/sim/automation/claims';
import { claimAt } from '../../src/sim/automation/crate';
import { put, storeOf } from '../../src/sim/automation/places';
import { recordManual } from '../../src/sim/automation/rate';
import { advanceRoutine, startRoutine, whyNotRoutine } from '../../src/sim/automation/routine';
import { HOMESTEAD } from '../../src/content/balance/housing';
import { ITEMS } from '../../src/content/items';
import { NODES } from '../../src/content/items/recipes';
import { getComp } from '../../src/sim/kernel/entities';
import { px } from '../../src/sim/kernel/fixed';
import { addRenown } from '../../src/sim/renown';
import { createDemoState, type SimState } from '../../src/sim/state';
import { DAY_TICKS } from '../../src/sim/time';

/**
 * Ironvale's shaft claims (POW-M8-08 part C1): POW-M7-04's claims by region and seller. Greta leases
 * the six shafts for Ironvale Renown and a one-time price; a Routine on a claimed shaft mines any
 * ore its levels hold into the crate, online and offline. Dawnmeadow's claims are as before.
 */
const SHAFTS = Object.values(CLAIMS).filter((c) => claimRegion(c) === 'ironvale');

describe('the shafts as claims', () => {
  it('are the six of the mines module, each over its own rooms, sold by Greta', () => {
    expect(SHAFTS.map((c) => c.id).sort()).toEqual(Object.keys(SHAFT_MOUTHS).sort());
    for (const c of SHAFTS) {
      expect(c.seller).toBe('npc.greta');
      expect(DIALOGUE_STRINGS[c.name], c.id).toBeTruthy();
      expect(c.y0).toBe(MINE_ROW * 32);
      const mine = IRONVALE_MINES.find((m) => m.mine === c.id)!;
      // Every room of the shaft lies inside the claim, and every ore in it is one the claim holds.
      for (const r of mine.spec.rooms) {
        const o = mine.roomOrigin(r.id);
        expect(o.x, `${c.id} ${r.id}`).toBeGreaterThanOrEqual(c.x0);
        expect(o.y, `${c.id} ${r.id}`).toBeGreaterThanOrEqual(c.y0);
        expect(o.x, `${c.id} ${r.id}`).toBeLessThanOrEqual(c.x1);
        expect(o.y, `${c.id} ${r.id}`).toBeLessThanOrEqual(c.y1);
      }
      const ores = new Set(
        mine.stamps.flatMap((s) =>
          (s.objects ?? []).map((o) => o.kind).filter((k) => k.startsWith('node.')),
        ),
      );
      expect([...ores].sort(), c.id).toEqual([...claimKinds(c)].sort());
      for (const k of claimKinds(c)) expect(NODES[k]?.tag, k).toBe('mining');
    }
  });

  it("are offered only at Greta's, and Edda's claims only at Edda's", () => {
    // Three a page (a node shows six choices at most).
    const nodes = DIALOGUES['npc.greta']!.nodes;
    const choices = [...nodes['shafts']!.choices!, ...nodes['shafts_more']!.choices!];
    expect(choices.filter((c) => c.do).map((c) => c.do![0])).toEqual(
      SHAFTS.map((c) => ({ buyClaim: c.id })),
    );
    for (const c of choices) expect(DIALOGUE_STRINGS[c.text], c.text).toBeTruthy();
    const reeve = Object.values(DIALOGUES).find((d) => d.nodes['claims'])!.nodes['claims']!;
    for (const c of reeve.choices!)
      if (c.do)
        expect(claimRegion(CLAIMS[(c.do[0] as { buyClaim: string }).buyClaim]!)).toBe('dawnmeadow');
  });
});

/** A player with Mining at Apprentice and the measured rate a Routine needs, in Ironvale. */
function rig(key: string): { s: SimState; me: number; worker: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: () => 0 };
  s.region = 'ironvale';
  const f = feetAt(20, 20);
  const me = createAvatar(s, f.x, f.y);
  const def = ACTIVITIES[key]!;
  getComp(s.entities, me, 'skills')!.points[def.skill] = 30;
  getComp(s.entities, me, 'journal')!.flags.push(HOMESTEAD.bossFlag);
  const a = s.automation;
  a.workers.push({ id: a.next++, kind: 'hand', name: 'Test', level: 0, paidDay: 999 });
  a.proof[key] = def.proof.count;
  for (let w = 0; w < 4; w++) {
    s.tick = w * A.rate.windowTicks + 10;
    for (let i = 0; i < 6; i++) recordManual(s, me, key, { units: 1, proof: false });
  }
  s.tick = 5 * A.rate.windowTicks;
  recordManual(s, me, key, { units: 1, proof: false });
  s.tick = 0;
  s.worldTick = 0;
  return { s, me, worker: a.workers[0]!.id };
}

describe('leasing a shaft', () => {
  it('needs Ironvale Renown and the price, once, and Dawnmeadow Renown does not count', () => {
    const { s, me } = rig('gather:node.iron_vein');
    const c = CLAIMS['copperbottom_1']!;
    const avatar = getComp(s.entities, me, 'avatar')!;
    avatar.coin = 5000;
    addRenown(s, me, 'dawnmeadow', 50);
    expect(buyClaim(s, me, c.id)).toBe(false);
    addRenown(s, me, 'ironvale', A.shaftClaim.renown);
    expect(buyClaim(s, me, c.id)).toBe(true);
    expect(avatar.coin).toBe(5000 - c.price!);
    expect(s.ledger.coinSpent['claim']).toBe(c.price);
    expect(buyClaim(s, me, c.id)).toBe(false);
    expect(storeOf(s, me, `claim:${c.id}`)).toHaveLength(A.claim.crateSlots);
  });

  it("finds the crate only in the shaft's own region", () => {
    const { s, me } = rig('gather:node.iron_vein');
    const c = CLAIMS['copperbottom_1']!;
    s.automation.claims[c.id] = { id: c.id, crate: [] };
    const p = s.entities.comps.pos[me]!;
    p.x = px((c.x0 + 4) * 16 + 8);
    p.y = px((c.y0 + 4) * 16 + 8);
    expect(claimAt(s, me)).toBe(c.id);
    s.region = 'dawnmeadow';
    expect(claimAt(s, me)).toBeNull();
  });
});

describe('a Routine on a shaft', () => {
  for (const ore of ['node.iron_vein', 'node.cobalt_vein', 'node.deepiron_vein']) {
    it(`mines ${ore} into the crate, online and offline`, () => {
      const key = `gather:${ore}`;
      const { s, me, worker } = rig(key);
      const c = CLAIMS['copperbottom_2']!;
      s.automation.claims[c.id] = { id: c.id, crate: [] };
      const place = `claim:${c.id}`;
      const slots = storeOf(s, me, place)!;
      const tool = Object.entries(ITEMS).find(([, d]) => d.tool?.kind === 'pick');
      if (tool) put(slots, tool[0], 1);
      expect(whyNotRoutine(s, me, key, worker, place)).toBeNull();
      startRoutine(s, me, worker, key, place);
      const out = advanceRoutine(s, me, s.automation.routines[0]!, 0, DAY_TICKS);
      const item = NODES[ore]!.yields[0]!.item;
      expect(out.items[item] ?? 0, ore).toBeGreaterThan(0);
      const off = advanceRoutine(s, me, s.automation.routines[0]!, DAY_TICKS, 2 * DAY_TICKS);
      expect(off.items[item] ?? 0, `${ore} offline`).toBeGreaterThan(0);
    });
  }

  it('refuses an ore the shaft does not hold', () => {
    const { s, me, worker } = rig('gather:node.ember_vent');
    const c = CLAIMS['copperbottom_1']!;
    expect(claimKinds(c)).not.toContain('node.ember_vent');
    s.automation.claims[c.id] = { id: c.id, crate: [] };
    expect(whyNotRoutine(s, me, 'gather:node.ember_vent', worker, `claim:${c.id}`)).toBe('place');
  });
});
