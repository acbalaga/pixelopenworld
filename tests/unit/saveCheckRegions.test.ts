import { afterEach, describe, expect, it } from 'vitest';
import { registerPack, resetRegistry } from '../../src/content/registry';
import { JsonCodec } from '../../src/save/codec';
import { needsEveryRegion } from '../../src/save/regions';
import { exportBytes, planImport } from '../../src/save/exportImport';
import { SaveManager } from '../../src/save/manager';
import { loadCommitted } from '../../src/save/seal/registry';
import { MemoryStorage } from '../../src/save/storage';
import type { SavePlain } from '../../src/save/types';
import { findAvatar } from '../../src/shared/summary';
import { give } from '../../src/sim/items';
import { recordKill } from '../../src/sim/ledger';
import type { SimState } from '../../src/sim/state';
import { DAWNMEADOW_PACK, PACKS, registerBootPacks } from '../support/packs';
import { LOOK, T0, honestState, plainFor } from '../support/saves';

/**
 * A save is checked against every region it has goods from (POW-M9-20). The game used to check it
 * with only the region it stood in loaded, so honest loot from anywhere else was flagged for good.
 */

/** An honest state back home in Dawnmeadow with loot from Ironvale and the Mire. */
function traveled(): SimState {
  const s = honestState();
  const me = findAvatar(s)!;
  for (const [creature, item] of [
    ['creature.crag_bear', 'item.bear_hide'],
    ['creature.snapback', 'item.eelskin'],
  ] as const) {
    recordKill(s, creature);
    give(s, me, item, 1, 'loot');
  }
  s.visited = ['ironvale', 'sunken_mire'];
  return s;
}

const loadWith = async (s: SimState, ready?: (raw: SavePlain) => Promise<void>) => {
  const storage = new MemoryStorage();
  const make = () =>
    new SaveManager({
      codec: new JsonCodec(),
      storage,
      now: () => T0,
      newId: () => 'cc'.repeat(16),
      ...(ready ? { ready } : {}),
    });
  await make().commit({ sim: s, look: LOOK, playSeconds: s.tick / 30 });
  // A new page: only the home region's content is loaded.
  resetRegistry();
  registerPack(DAWNMEADOW_PACK);
  return make().load();
};
const loadAll = (raw: SavePlain): Promise<void> => {
  if (needsEveryRegion(raw)) for (const p of PACKS) registerPack(p);
  return Promise.resolve();
};

afterEach(() => registerBootPacks());

describe('checking a save from a player who has traveled', () => {
  it('leaves it Intact once the content it needs is loaded first', async () => {
    const got = await loadWith(traveled(), loadAll);
    expect(got!.plain.trust).toEqual({ state: 'intact', reasons: [], flaggedAt: null });
  });

  it('would flag it for good without that', async () => {
    const got = await loadWith(traveled());
    expect(got!.plain.trust.reasons).toContain('MALFORMED_STATE');
  });

  it('asks for nothing more for a save that never left Dawnmeadow', async () => {
    const asked: boolean[] = [];
    const got = await loadWith(honestState(), (raw) => {
      asked.push(needsEveryRegion(raw));
      return Promise.resolve();
    });
    expect(asked).toEqual([false]);
    expect(got!.plain.trust.state).toBe('intact');
  });

  it('never blames the save for content that did not load', async () => {
    await expect(loadWith(traveled(), () => Promise.reject(new Error('offline')))).rejects.toThrow(
      'offline',
    );
  });

  it('opens a backup of it at the title, which refused it before', async () => {
    const v1 = (await loadCommitted(1))!;
    const src = { current: 1, fragments: () => Promise.resolve(v1) };
    const s = traveled();
    const bytes = await exportBytes(plainFor(s), src);
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    await expect(planImport(bytes, src)).rejects.toThrow();
    const plan = await planImport(bytes, src, () => T0, loadAll);
    expect(plan.trust.state).toBe('intact');
  });
});
