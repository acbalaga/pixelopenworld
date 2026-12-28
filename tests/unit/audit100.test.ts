import { describe, expect, it } from 'vitest';
import { ITEMS } from '../../src/content/items';
import { TALLIES } from '../../src/content/late/lands';
import { audit } from '../../tools/audit-100/reach';
import { buildTallies } from '../../tools/audit-100/lands';

/** The 100% audit (POW-M10-10, `tools/audit-100`). */
describe('the tally of everything', () => {
  it('counts what the packs and the maps hold: `npx tsx tools/audit-100/index.ts --write` brings it up to date', () => {
    expect(TALLIES).toEqual(buildTallies());
  });

  it('has nothing on it that cannot be had', () => {
    for (const r of audit()) expect(r.unreachable, r.id).toEqual([]);
  });

  it('is as large as design/10 says', () => {
    const sum = (of: (l: (typeof TALLIES.lands)[number]) => number): number =>
      TALLIES.lands.reduce((n, l) => n + of(l), 0);
    expect({
      requests: sum((l) => l.requests.length),
      threads: sum((l) => l.threads.length),
      dungeons: sum((l) => l.dungeons.length),
      people: sum((l) => l.people.length),
      halls: sum((l) => l.halls.length),
      lore: sum((l) => l.lore.length),
    }).toEqual({ requests: 200, threads: 40, dungeons: 138, people: 120, halls: 12, lore: 144 });
    expect(TALLIES.apart.filter((id) => !ITEMS[`item.${id}`])).toEqual([]);
  });
});
