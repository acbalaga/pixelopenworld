import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GOALS } from '../../src/content/balance/guilds';
import { TRIALS } from '../../src/content/skills';
import { indexedRegion } from '../../src/content/regionIndex';
import { trialRegion } from '../../src/sim/skills';
import { decodeChunk } from '../../src/sim/world/chunk';
import { REQUESTS, SPAWNERS } from '../support/content';

/**
 * Whoever asks for creatures to be defeated asks for some that are there (POW-M8-30). Two requests
 * came up short: the rats in the inn cellar, one from each pack, and the Rimeback on Ironvale's high
 * pass, which was in its zone's list and on no tile. This reads the baked maps, as the game does.
 */
const WORLD = join(__dirname, '..', '..', 'baked', 'world');
const REGIONS = [
  'dawnmeadow',
  'whisperwood',
  'saltreach',
  'ironvale',
  'sunken_mire',
  'frostspine',
  'glass_desert',
  'crown',
  'undercroft',
];

/** How many of each creature a region can show in one day, or Infinity where they come back sooner. */
const supply = Object.fromEntries(
  REGIONS.map((r) => {
    const out: Record<string, number> = {};
    for (const f of readdirSync(join(WORLD, r)).filter((x) => /^chunk-.*\.bin$/.test(x)))
      for (const o of decodeChunk(readFileSync(join(WORLD, r, f))).objects) {
        const d = SPAWNERS[o.kind];
        if (d) out[d.creature] = (out[d.creature] ?? 0) + (d.daily ? d.cap : Infinity);
      }
    return [r, out];
  }),
);

describe('creatures asked for are there', () => {
  it('for every request that names one, in its own region, in one day', () => {
    for (const q of Object.values(REQUESTS))
      for (const sol of q.solutions)
        for (const o of sol.steps)
          if ((o.kind === 'defeat' || o.kind === 'feed') && o.creature && supply[q.region])
            expect(
              // Hearthford asks for what lives in the Undercroft, since nobody lives down there (POW-M9-09).
              supply[
                indexedRegion('creature', o.creature) === 'undercroft' ? 'undercroft' : q.region
              ]![o.creature] ?? 0,
              `${q.id}: ${o.count} ${o.creature}`,
            ).toBeGreaterThanOrEqual(o.count);
  });

  it('for every Trial that names one, in its giver’s region, or anywhere for the last one', () => {
    for (const t of Object.values(TRIALS)) {
      const o = t.objective;
      if (o.kind !== 'defeat' || !o.creature) continue;
      // A rank 100 Trial sends a Master wherever the hardest of its kind lives.
      const where = t.threshold === 100 ? REGIONS : [trialRegion(t)];
      expect(
        Math.max(...where.map((r) => supply[r]?.[o.creature!] ?? 0)),
        `${t.id}: ${o.creature}`,
      ).toBeGreaterThan(0);
    }
  });

  it('for every weekly guild goal that names one, somewhere in the game', () => {
    for (const g of Object.values(GOALS).flat())
      if (g.kind === 'clear')
        expect(
          REGIONS.some((r) => (supply[r]![g.thing] ?? 0) > 0),
          g.id,
        ).toBe(true);
  });
});
