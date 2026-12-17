import { describe, expect, it } from 'vitest';
import { DOCKS, sailTiles, sailable } from '../../tools/sea-report/graph';
import { BOAT_TIERS } from '../../src/content/balance/boats';

const home = DOCKS[0]!;

describe('Saltreach sea reachability (baked map)', () => {
  it('a Skiff reaches every dock and landing from the Port Brine berth through coastal water', () => {
    for (const d of DOCKS.slice(1)) {
      expect(sailTiles(home, d, 'skiff'), d.id).not.toBeNull();
    }
  });

  it('every other tier can too', () => {
    for (const t of BOAT_TIERS)
      for (const d of DOCKS.slice(1)) expect(sailTiles(home, d, t), `${t} ${d.id}`).not.toBeNull();
  });

  it('every island has a landing', () => {
    for (const id of ['lampwick_landing', 'twins_beach', 'wreck_isle_beach', 'gannet_ledge'])
      expect(
        DOCKS.some((d) => d.id === id),
        id,
      ).toBe(true);
  });

  it('the Twins channel reef is not sailable while rocks and reefs are blocked', () => {
    expect(sailable(336, 140, 'cutter')).toBe(false);
  });
});
